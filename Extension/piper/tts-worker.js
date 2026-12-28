importScripts('./ort.min.js', './piper_phonemize.js');
// `ort` and `createPiperPhonemize` are now globals

// Static `import` isn't allowed in classic workers, but dynamic import() is.
let CONFIG, makeEnglish;
const modulesReady = (async () => {
  ({ CONFIG } = await import('./config.js'));
  ({ makeEnglish } = await import('./g2p-en.js'));
})();
// Tell ONNX where to dynamically fetch the correct WASM files 
// (It will automatically fetch the special .jsep.wasm version when WebGPU is selected)
//ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/";

ort.env.wasm.wasmPaths = "/piper/";
ort.env.logLevel = "error";

// This build of the voice also returns the per-token frame counts of its duration predictor (the same numbers the
// model uses to lay out the audio), so word timestamps come straight from the model: no speech recognizer needed.
const MODEL_URL = "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx";
const DURATION_OUTPUT = "/Cast_output_0";   // int64 [tokens]; falls back to "any other int64 output" if renamed
const SAMPLE_RATE = 24000;

const SENTENCE_BREAK = /(?<=[.!?…])\s+|\n+/;  
const MAX_PHONEMES = 510;

const IPA_CHARS = new Set(
  "ʊæɛɑɐɒɓʙβɔɕçɗɖðʤəɘɚɜɝɞɟʄɡɠɢʛɦɧħɥʜɨɪʝɭɬɫɮʟɱɯɰŋɳɲɴøɵɸθœɶʘɹɺɾɻʀʁɽʂʃʈʧʉʋⱱʌɣɤʍχʎʏʑʐʒʔʡʕʢ" +
  "ǀǁǂǃˈˌːˑʼʴʰʱʲʷˠˤ˞↓↑→↗↘ᵻᵊᵝ\u0303\u0329"
);
const isPhoneme = (word) => [...word].some(ch => IPA_CHARS.has(ch));

const IPA_TO_KOKORO = [
  ["eɪ", "A"], ["aɪ", "I"], ["oʊ", "O"], ["əʊ", "O"],
  ["aʊ", "W"], ["ɔɪ", "Y"], ["dʒ", "ʤ"], ["tʃ", "ʧ"],
  ["ɝ", "ɜɹ"], ["ː", ""], ["r", "ɹ"], ["‘", ""], ["’", ""],
];
function ipaToKokoro(word) {
  for (const [src, dst] of IPA_TO_KOKORO) word = word.replaceAll(src, dst);
  return word;
}

// ── word timing helpers (pure) ──────────────────────────────────────────────
const isWordText = s => /[\p{L}\p{N}]/u.test(s);

function trimArr(chars, owners) {
  let a = 0, b = chars.length;
  while (a < b && /\s/.test(chars[a])) a++;
  while (b > a && /\s/.test(chars[b - 1])) b--;
  return { chars: chars.slice(a, b), owners: owners.slice(a, b) };
}

// Normal words -> g2p; words containing IPA characters -> passed through as-is.
// Returns { chars, owners, words }: the phoneme characters, and for each one the index of the word it belongs
// to (null for spaces / punctuation), plus the word texts. The owners are what turn durations into word times.
function phonemizeWords(g2p, text) {
  const chars = [], owners = [], words = [];

  const addSegment = (str, toks) => {
    const seg = { chars: [], owners: [] };
    const push = (s, w = null) => { for (const c of s) { seg.chars.push(c); seg.owners.push(w); } };
    if (toks) {
      for (const tk of toks) {
        const ph = tk.phonemes ?? "";
        let w = null;
        if (ph && isWordText(tk.text)) { w = words.length; words.push(tk.text); }
        push(ph, w);
        push(tk.whitespace || "");
      }
    } else push(str);                                 // older g2p-en.js without lastTokens: no word timings
    const t = trimArr(seg.chars, seg.owners);
    if (!t.chars.length) return;
    if (chars.length) { chars.push(" "); owners.push(null); }
    for (let i = 0; i < t.chars.length; i++) { chars.push(t.chars[i]); owners.push(t.owners[i]); }
  };

  let run = [];
  const flush = () => {
    if (run.length) {
      const str = g2p(run.join(" ")) || "";
      addSegment(str, g2p.lastTokens);
    }
    run = [];
  };
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (isPhoneme(word)) {
      flush();

      const originalWord = word;
      const phonemes = ipaToKokoro(word);

      addSegment(phonemes, [{
        text: originalWord,
        phonemes,
        whitespace: ""
      }]);
    } else {
      run.push(word);
    }
  }
  flush();

//   console.log("[phonemizeWords result]", {
//   input: text,
//   chars: chars.join(""),
//   owners,
//   words,
//   ownerWordPairs: owners.map((owner, i) => ({
//     char: chars[i],
//     owner,
//     word: owner === null ? null : words[owner]
//   }))
// });


  return { chars, owners, words };
}

const rawUtt = ps => { const chars = [...ps]; return { chars, owners: chars.map(() => null), words: [] }; };

// Split at spaces so no piece exceeds MAX_PHONEMES; keeps the owners aligned with the characters.
function splitPhonemes(u) {
  const out = [];
  let rest = trimArr(u.chars, u.owners);
  while (rest.chars.length > MAX_PHONEMES) {
    let cut = rest.chars.lastIndexOf(" ", MAX_PHONEMES);
    if (cut <= 0) cut = MAX_PHONEMES;
    out.push(trimArr(rest.chars.slice(0, cut), rest.owners.slice(0, cut)));
    rest = trimArr(rest.chars.slice(cut), rest.owners.slice(cut));
  }
  if (rest.chars.length) out.push(rest);
  return out;
}

// dur[i] = frames the model gave input token i; owners[i] = word index of token i (or null).
// Returns Vosk-shaped words [{ word, start, end, conf }], seconds from the start of this chunk's audio.
function wordTimes(dur, owners, words, audioSec) {
  let total = 0;
  for (const d of dur) total += Number(d);
  if (!(total > 0) || dur.length !== owners.length) return null;
  const spf = audioSec / total;                       // seconds per frame (600 samples = 25 ms for this model)
  const spans = new Map();
  let t = 0;
  for (let i = 0; i < dur.length; i++) {
    const d = Number(dur[i]), w = owners[i];
    if (w !== null) {
      const s = spans.get(w);
      if (s) s.end = (t + d) * spf; else spans.set(w, { start: t * spf, end: (t + d) * spf });
    }
    t += d;
  }
  const out = [];
  for (const [w, s] of [...spans].sort((a, b) => a[0] - b[0])) {
    // Same shape the recognizer used: lowercase, no punctuation. Compounds ("well-known") are split by length.
    const parts = words[w].toLowerCase().replace(/[’‘]/g, "'").split(/[^\p{L}\p{N}']+/u).filter(p => p.replace(/'/g, ""));
    if (!parts.length) continue;
    const lenTot = parts.reduce((a, p) => a + p.length, 0);
    let cur = s.start;
    for (const p of parts) {
      const span = (s.end - s.start) * p.length / lenTot;
      out.push({ word: p, start: cur, end: cur + span, conf: 1 });
      cur += span;
    }
  }
  return out;
}

function durationsOf(out) {
  if (out[DURATION_OUTPUT]) return out[DURATION_OUTPUT];
  for (const [name, tensor] of Object.entries(out)) if (name !== "waveform" && tensor?.type === "int64") return tensor;
  return null;
}
// ── end word timing helpers ─────────────────────────────────────────────────

let runtime = null;          
let english = null;
const voices = new Map();    
let current = 0;             
let queue = Promise.resolve();

const post = (msg, transfer = []) => self.postMessage(msg, transfer);


async function fetchBytes(url, expectedBytes, label) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const reader = res.body.getReader();
  const parts = [];
  let loaded = 0;
  
  const contentLength = res.headers.get('content-length');
  const totalBytes = contentLength ? parseInt(contentLength, 10) : expectedBytes;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    post({ type: "progress", label, loaded, total: Math.max(totalBytes || 0, loaded) });
  }
  const out = new Uint8Array(loaded);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}


function set_voice(){}

// Load piper_phonemize.js (classic Emscripten script) inside a module worker.
// importScripts() isn't available in module workers, so fetch + global eval.
async function loadPiperScript(url) {
  if (self.createPiperPhonemize) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const src = await res.text();
  (0, eval)(`${src}\n;self.createPiperPhonemize = createPiperPhonemize;`);
}



// ── Piper phonemizer (eSpeak) lifecycle ────────────────────────────────────
// This module's heap is fixed-size (memory growth is disabled in the build: a full heap aborts with "OOM"),
// and every callMain() re-runs Piper's main(), which can leak. So the instance is swappable: after
// PHONEMIZER_RECYCLE_CALLS calls (or after any failure) a fresh instance replaces it and the old one,
// no longer referenced by anything, is garbage-collected. The ONNX session and lexicons are untouched.
// Tune the number with `await probePhonemizer()` (see bottom of file).
const PHONEMIZER_RECYCLE_CALLS = 60;      // probe: a fresh instance died after 155 calls; this leaves a wide margin
// A NEW options object per instance: Emscripten uses the object you pass as the Module itself (it mutates it and
// returns it), so sharing one object between instances makes them trample each other's state.
const piperOpts = () => ({ locateFile: (path) => new URL(`./${path}`, self.location.href).href });
const phon = { instance: null, calls: 0 };

function loadRuntime() {
  runtime ??= (async () => {
    await modulesReady;
    phon.instance = await createPiperPhonemize(piperOpts());
    phon.calls = 0;
    return { espeak: makePiperEspeakShim() };    // deliberately no reference to the instance itself
  })().catch(e => { runtime = null; throw e; });
  return runtime;
}

async function recyclePhonemizer() {
  const fresh = await createPiperPhonemize(piperOpts());
  phon.instance = fresh;                          // the old instance is now unreachable
  phon.calls = 0;
  console.log("[tts] phonemizer recycled");
}

// Run Piper's phonemizer once on `inst` and return the parsed result.
function runPiper(inst, text, lang = "en-us") {
  inst.clearStoredPhonemes();                     // drop leftovers from an earlier failed call
  try {
    const exitCode = inst.callMain([
      "--espeak_data", "/espeak-ng-data",
      "--language", lang,
      "--input", JSON.stringify([{ text }]),
    ]);
    if (exitCode !== 0) throw new Error("Phonemization failed");
    return JSON.parse(inst.getStoredPhonemes());
  } finally {
    inst.clearStoredPhonemes();                   // also runs when the call above throws
  }
}

function piperPhonemize(text, lang = "en-us") {
  phon.calls++;
  return runPiper(phon.instance, text, lang);
}

// Stand-in for the old `new m.eSpeakNGWorker()` object that g2p-en.js calls
// for out-of-vocabulary words. Returns an IPA string. Always uses the *current* instance.
function makePiperEspeakShim() {
  return {
    phonemize(text, lang = "en-us") {
      const p = piperPhonemize(text, lang);
      const ph = p.phonemes;
      if (typeof ph === "string") return ph;
      if (!Array.isArray(ph)) {
        throw new Error("piper_phonemize returned no `phonemes` field; keys: " + Object.keys(p));
      }
      // Nested (one array per sentence): join characters, then sentences with a space.
      if (ph.length && ph.every(Array.isArray)) {
        return ph.map(s => s.join("")).join(" ");
      }
      // Flat array of characters, with " " entries marking word boundaries.
      return ph.join("");
    },
  };
}

// Phonemize one sentence, recycling the phonemizer first if its call budget is used up, and once more
// (with a retry) if it fails, e.g. the heap filled and the module aborted.
async function phonemizeSafe(g2p, sentence) {
  if (phon.calls >= PHONEMIZER_RECYCLE_CALLS) await recyclePhonemizer();
  try {
    return phonemizeWords(g2p, sentence);
  } catch (e) {
    console.warn("[tts] phonemizer failed, recreating it and retrying once:", e);
    await recyclePhonemizer();
    return phonemizeWords(g2p, sentence);
  }
}

function loadG2P(rt) {
  english ??= (async () => {
    await modulesReady;
    const dec = new TextDecoder();
    const [gold, silver] = await Promise.all([
      fetchBytes(CONFIG.lexicon.gold.url, CONFIG.lexicon.gold.bytes, "lexicon-gold"),
      fetchBytes(CONFIG.lexicon.silver.url, CONFIG.lexicon.silver.bytes, "lexicon-silver"),
    ]);
    return makeEnglish(null, rt.espeak, JSON.parse(dec.decode(gold)), JSON.parse(dec.decode(silver)));
  })().catch(e => { english = null; throw e; });
  return english;
}

async function fetchModelCached(url) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("model-cache", 1);

    req.onupgradeneeded = () => {
      req.result.createObjectStore("models");
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  const key = url;

  const cached = await new Promise((resolve, reject) => {
    const req = db.transaction("models", "readonly")
      .objectStore("models").get(key);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (cached) {
    db.close();
    return cached;
  }

  const response = await fetch(url);
  if (!response.ok) {
    db.close();
    throw new Error(`Model download failed: ${response.status}`);
  }

  const bytes = await response.arrayBuffer();

  await new Promise((resolve, reject) => {
    const tx = db.transaction("models", "readwrite");
    tx.objectStore("models").put(bytes, key);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

  db.close();
  return bytes;
}

// timing helper: logs how long a promise takes to resolve
const t = (label, p) => {
  const s = performance.now();
  return p.then(r => {
    console.log(`[tts] ${label}: ${(performance.now() - s).toFixed(0)} ms`);
    return r;
  });
};

function loadVoice(voice, provider = "wasm", modelUrl = MODEL_URL) {
  const url = modelUrl || MODEL_URL;
  const key = `${url}_${provider}`;
  if (!voices.has(key)) {
    voices.set(key, (async () => {
      const t0 = performance.now();

      // Starts immediately, runs in parallel with everything below
      const model = t("model bytes", fetchModelCached(url));

      const rt = await t("phonemizer runtime", loadRuntime());
      const [bytes, g2p] = await Promise.all([model, t("g2p + lexicons", loadG2P(rt))]);
      console.log(`[tts] all inputs ready: ${(performance.now() - t0).toFixed(0)} ms`);

       const options = {
        executionProviders: [provider],
        logSeverityLevel: 3, // errors only; hides the "nodes not assigned" warning
      };
      if (provider === "wasm") {
        ort.env.wasm.numThreads = 1;
      }

      const s = performance.now();
      const session = await ort.InferenceSession.create(bytes, options);
      console.log(`[tts] session.create (${provider}): ${(performance.now() - s).toFixed(0)} ms`);
      console.log(`[tts] TOTAL loadVoice: ${(performance.now() - t0).toFixed(0)} ms`);

      return { session, g2p };
    })().catch(e => { voices.delete(key); throw e; }));
  }
  return voices.get(key);
}

async function speak({ id, voice, modelUrl, text, phonemes, speed, provider }) {
  const t0 = performance.now();
  const { session, g2p } = await loadVoice(voice, provider, modelUrl);
  post({ type: "ready", voice, provider, ms: performance.now() - t0 });

  const items = (text ?? "").trim().split(SENTENCE_BREAK)
    .filter(s => s.trim())
    .map(s => ({ sentence: s }));
  if (phonemes?.trim()) items.push({ sentence: "", utt: rawUtt(ipaToKokoro(phonemes.trim())) });

  let index = 0;
  for (const item of items) {
    if (id !== current) return;
    const tg = performance.now();
    const utt = item.utt ?? await phonemizeSafe(g2p, item.sentence);
    const pieces = splitPhonemes(utt);
    const g2pMs = performance.now() - tg;
    if (id !== current) return;
    for (const [k, piece] of pieces.entries()) {
      if (id !== current) return;
      const ids = [0], idOwn = [null];                 // idOwn[i] = word index of token i (null for BOS/EOS/space/punct)
      for (let n = 0; n < piece.chars.length; n++) {
        const c = piece.chars[n];
        if (c in CONFIG.vocab) { ids.push(CONFIG.vocab[c]); idOwn.push(piece.owners[n]); }
      }
      ids.push(0); idOwn.push(null);
      const tr = performance.now();
      const out = await session.run({
        input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, x => BigInt(x)), [1, ids.length]),
        speed: new ort.Tensor("float32", new Float32Array([speed]), [1]),
      });
      const runMs = performance.now() - tr;
      const audio = new Float32Array(out.waveform.data);
      const durT = durationsOf(out);
      let words = null;                                // null -> the page falls back to the speech recognizer
      if (durT) {
        try { words = wordTimes(durT.data, idOwn, utt.words, audio.length / SAMPLE_RATE); }
        catch (e) { console.warn("[tts] word timings failed:", e); }
      }
      post({ type: "chunk", id, index: index++, text: k === 0 ? item.sentence : "", phonemes: piece.chars.join(""), audio,
             words, part: k, parts: pieces.length, g2pMs: k === 0 ? g2pMs : 0, runMs }, [audio.buffer]);
    }
  }
  post({ type: "done", id });
}

self.onmessage = ({ data: msg }) => {
  if (msg.type === "load") {
    loadVoice(msg.voice, msg.provider, msg.modelUrl).then(() => post({ type: "ready", voice: msg.voice, provider: msg.provider }),
                              e => post({ type: "error", message: String(e?.message ?? e) }));
  } else if (msg.type === "cancel") {
    current = -1;
  } else if (msg.type === "speak") {
    current = msg.id;
    queue = queue.then(() => (msg.id === current ? speak(msg) : null))
      .catch(e => post({ type: "error", id: msg.id, message: String(e?.message ?? e) }));
  }
};

// Measure how many callMain() calls a fresh phonemizer survives before the heap is exhausted and it aborts.
// Chrome DevTools: Console -> choose the "tts-worker.js" context in the dropdown, then run:  await probePhonemizer()
// Set PHONEMIZER_RECYCLE_CALLS to roughly half of the result. Uses a throwaway instance; the live one is untouched.
self.probePhonemizer = async (words = ["Zephyrine", "Hiltunen", "Kokoro", "Brannon"], max = 200000) => {
  await modulesReady;
  const inst = await createPiperPhonemize(piperOpts());
  let n = 0;
  try {
    for (; n < max; n++) runPiper(inst, words[n % words.length]);
    console.log(`[tts] probe: no failure after ${n} calls`);
  } catch (e) {
    console.log(`[tts] probe: failed after ${n} successful calls (${e?.message ?? e})`);
  }
  return n;
};
