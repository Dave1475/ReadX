importScripts('ort.min.js'); // ONNX.js
importScripts('piper_phonemize.js'); // your phonemizer script

let session = null;
let config = null;
let instance = null; // <-- Add this at the top
let idMaps = null;   // phoneme-id <-> char tables, built from config.phoneme_id_map (used for word timing)
 
onmessage = async (e) => {
  const { type, sentence, lang, jsonBlob, onnxBlob, length_scale } = e.data;
    
  // Handle initialization separately
  if (type === 'init') {
    try {
      if (!instance) {
        instance = await createPiperPhonemize();
      }
      
      if (!session) {
        await generateSession( { jsonBlob, onnxBlob }  );
      }

      //postMessage({ type: 'init-complete' });
    } catch (error) {
      console.error("Worker init error:", error);
      //postMessage({ type: 'init-error', error: error.message });
    }
    return;
  }

  try {
    if (!session) {
      await generateSession( { jsonBlob, onnxBlob }  );
    }


    const regex = /[.!?](?=\s+[^\p{Ll}\p{C}\p{Z}])/gu;
    let sentences = [];
    let lastIndex = 0;
    for (const match of sentence.matchAll(regex)) {
      const end = match.index + 1; // punctuation included
      sentences.push(sentence.substring(lastIndex, end));
      lastIndex = end;
    }
    if (lastIndex < sentence.length) {
      sentences.push(sentence.substring(lastIndex));
    }

  
    let globalPhonemeResult = [];
    let finalPhonemizedResult = {};
    
    // Initialize Piper instance once (similar to session)
    if (!instance) {
      console.log("Initializing Piper phonemizer...");
      instance = await createPiperPhonemize();
    }

    // Loop through each sentence
    for (let i = 0; i < sentences.length; i++) {
      // Each sentence gets at most ONE rebuild of the phonemizer if it runs out of WASM memory (2 attempts total).
      let phonemized = false;
      for (let attempt = 0; attempt < 2 && !phonemized; attempt++) {
        try {
          const exitCode = instance.callMain([
            "--espeak_data", "/espeak-ng-data",
            "--language", lang,
            "--input", JSON.stringify([{ text: sentences[i] }])
          ]);

          if (exitCode !== 0) throw new Error("Phonemization failed");
          phonemized = true;

        } catch (error) {
          console.warn("Phonemization failed:", error);
          if (attempt === 0 /*&& isOomError(error)*/) {
            //console.warn("Phonemizer out of memory on sentence " + i + ", recreating it (one retry).");
            instance = null; // drop the exhausted instance so its WASM memory can be reclaimed
            try {
              instance = await createPiperPhonemize();
            } catch (rebuildError) {
              postMessage({ type: "oom", message: rebuildError?.message || error.message });
              return;
            }
            continue; // retry this same sentence once on the fresh instance
          }
          if (isOomError(error)) {
            // WASM out-of-memory detected (and the single retry already used)
            postMessage({ type: "oom", message: error.message });
            return; // stop processing this worker
          } else {
            postMessage({ type: "error", message: error.message, stack: error.stack });
            return;
          }
        }
      }

      const results = instance.getStoredPhonemes();
      instance.clearStoredPhonemes();
      const parsed = JSON.parse(results);
    
      globalPhonemeResult.push(parsed.phoneme_ids);
      if (i === 0) finalPhonemizedResult = parsed;
    }
    
    finalPhonemizedResult.phoneme_ids = globalPhonemeResult;
    finalPhonemizedResult.processed_text = sentences;
    let audioDataArray = [];
    for( let i = 0; i < finalPhonemizedResult.phoneme_ids.length; i++ ){
      const phonemeIds = finalPhonemizedResult.phoneme_ids[i];

      const phonemeIdsArray = new BigInt64Array(phonemeIds.map(BigInt));
      const phonemeIdsLengths = new BigInt64Array([BigInt(phonemeIdsArray.length)]);
      const scales = new Float32Array([0.667, length_scale, 0.8]);
      
      const inputTensor = new ort.Tensor('int64', phonemeIdsArray, [1, phonemeIdsArray.length]);
      const lengthTensor = new ort.Tensor('int64', phonemeIdsLengths, [1]);
      const scaleTensor = new ort.Tensor('float32', scales, [3]);
      
      const inputs = {
        "input": inputTensor,
        "input_lengths": lengthTensor,
        "scales": scaleTensor,
      };
      
      const output = await session.run(inputs);

      // A converted model has a 2nd output called "durations". OHF-Voice models output "alignments".
      const hasDurations = session.outputNames.includes(DURATIONS_OUTPUT);
      const hasAlignments = session.outputNames.includes(ALIGNMENTS_OUTPUT);
      
      const audioName = session.outputNames.find((n) => n !== DURATIONS_OUTPUT && n !== ALIGNMENTS_OUTPUT) || session.outputNames[0];
      const audioData = output[audioName].data;
      
      let durationFrames = null;
      if (hasDurations) {
        // We pass `Number` to safely cast BigInt64Array to floats if the ONNX graph outputs Int64
        durationFrames = Float32Array.from(output[DURATIONS_OUTPUT].data, Number);
      } else if (hasAlignments) {
        durationFrames = Float32Array.from(output[ALIGNMENTS_OUTPUT].data, Number);
      }
      
      // Dispose tensors to avoid memory leaks
      inputTensor.dispose();
      lengthTensor.dispose();
      scaleTensor.dispose();
      for (const key in output) {
        output[key]?.dispose?.();
      }
 
      
      const wavBuffer = floatPcmToWav(audioData, config.audio.sample_rate);
      const durationSeconds = audioData.length / config.audio.sample_rate;

      // Word timestamps. Never allowed to break audio generation: on any failure `words` is simply null.
      let words = null;
      let timingSource = null;
      try {
        if (idMaps && durationFrames) {   // no durations output = no word data (sentence-level behaviour)
          const timing = await computeWordTimings({
            text: finalPhonemizedResult.processed_text[i],
            ids: Array.from(phonemeIds),
            durations: durationFrames,
            audioSeconds: durationSeconds,
            maps: idMaps,
            phonemize: (t) => phonemizeToIds(t, lang),
          });
          if (timing) { words = timing.words; timingSource = timing.source; }
        }
      } catch (err) {
        console.warn("Word timing failed:", err);
      }

      audioDataArray.push( {
        audioBuffer: wavBuffer,
        durationSeconds,
        processedText: finalPhonemizedResult.processed_text,
        words,          // null unless the model exposes durations. [{ word, start, end, charStart, charEnd }] seconds from the start of THIS audio chunk; char offsets into processedText[i]
        timingSource,   // 'model' when words came from the model's durations, otherwise null
      });

    }

    postMessage({ audioDataArray:audioDataArray });
  } catch (error) {
    console.error("Worker error:", error);

    if (error?.message?.includes("OOM")) {
        // Send a special OOM message
        postMessage({ type: "oom", message: error.message });
    } else {
        postMessage({ type: "error", message: error.message, stack: error.stack });
    }
  }
};

function isOomError(error) {
  return /OOM|out of memory|enlarge memory|could not allocate/i.test(error?.message || '');
}

async function generateSession( { jsonBlob, onnxBlob } ){

  console.log("NO SESSION");
  // Use the blob data directly without creating new Blobs
  let onnxArrayBuffer, jsonData;
  
  // Process the ONNX model data
  onnxArrayBuffer = onnxBlob instanceof ArrayBuffer ? onnxBlob : await onnxBlob.arrayBuffer();
  
  // Process the JSON configuration data
  if (jsonBlob instanceof ArrayBuffer) {
    const textDecoder = new TextDecoder();
    jsonData = JSON.parse(textDecoder.decode(jsonBlob));
  } else if (jsonBlob instanceof Blob) {
    const text = await jsonBlob.text();
    jsonData = JSON.parse(text);
  } else {
    // Assume it's already JSON or can be parsed
    jsonData = typeof jsonBlob === 'string' ? JSON.parse(jsonBlob) : jsonBlob;
  }
  
  config = jsonData;
  idMaps = buildIdMaps(config);

  // Create the inference session with the ONNX model

  let availableCores = navigator.hardwareConcurrency;
  console.log( "availableCores:" + availableCores );
  let maxProcesses = (typeof availableCores === 'number' && availableCores > 0) ? availableCores : 4;  // Default to 4 cores if not available or invalid
  maxProcesses = Math.max(maxProcesses, 4);
  //maxProcesses = Math.max(maxProcesses, 8); 

  ort.env.wasm.numThreads = maxProcesses; // Use 8 threads
  ort.env.wasm.simd = true; // Optional: enable SIMD if supported
  
  session = await ort.InferenceSession.create(onnxArrayBuffer, {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  });

}

function floatPcmToWav(floatPcmData, sampleRate = 22050) {
  const pcm16 = new Int16Array(floatPcmData.length);
  for (let i = 0; i < floatPcmData.length; i++) {
    const s = Math.max(-1, Math.min(1, floatPcmData[i]));
    pcm16[i] = s < 0 ? s * 32768 : s * 32767;
  }

  const buffer = new ArrayBuffer(44 + pcm16.byteLength);
  const view = new DataView(buffer);

  function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + pcm16.byteLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, pcm16.byteLength, true);

  new Uint8Array(buffer, 44).set(new Uint8Array(pcm16.buffer));

  return buffer;
}


// ═════════════════════════════════════════════════════════════════════════════
//  Word timestamps
//
//  Durations come only from the converted model's "durations" output (VITS w_ceil, frames per input id).
//  An unconverted model gets no word data (words: null) and the caller keeps its sentence-level behaviour.
//
//  Word boundaries (which phonemes belong to which word):
//    1. Split espeak's phonemes on the space token. If that gives exactly one chunk per word, done.
//    2. Otherwise espeak merged (or expanded) something. Phonemize the sentence twice more, once with only
//       the even-numbered words and once with only the odd-numbered words, and diff each against the full
//       sentence. A phoneme that matches the even pass belongs to an even word, one that matches the odd pass
//       belongs to an odd word. Words alternate, so each run of same-parity phonemes is exactly one word.
//       A small DP turns those (noisy) labels into clean boundaries, preferring cuts at spaces/punctuation
//       and never cutting between a stress/length mark and its phoneme.
// ═════════════════════════════════════════════════════════════════════════════

const DURATIONS_OUTPUT = 'durations';
const ALIGNMENTS_OUTPUT = '/Ceil_output_0'; // <-- Add this


function buildIdMaps(cfg) {
  const map = cfg && cfg.phoneme_id_map;
  if (!map) return null;
  const idToChar = new Map();
  for (const [ch, ids] of Object.entries(map)) {
    for (const id of (Array.isArray(ids) ? ids : [ids])) if (!idToChar.has(Number(id))) idToChar.set(Number(id), ch);
  }
  const one = (ch, dflt) => (map[ch] === undefined ? dflt : Number(Array.isArray(map[ch]) ? map[ch][0] : map[ch]));
  return { idToChar, padId: one('_', 0), bosId: one('^', 1), eosId: one('$', 2), spaceId: one(' ', 3) };
}

// Phonemize `text` with the already-created espeak instance and return its phoneme ids.
function phonemizeToIds(text, lang) {
  const exitCode = instance.callMain([
    "--espeak_data", "/espeak-ng-data",
    "--language", lang,
    "--input", JSON.stringify([{ text }])
  ]);
  if (exitCode !== 0) throw new Error("Phonemization failed");
  const parsed = JSON.parse(instance.getStoredPhonemes());
  instance.clearStoredPhonemes();
  return Array.from(parsed.phoneme_ids);
}

const SPEAKABLE_RE = /[\p{L}\p{N}\p{S}&%@#]/u;   // letters, digits, symbols (espeak reads "&", "%", "+" aloud)
const CORE_RE = /[\p{L}\p{N}\p{S}&%@#](?:.*[\p{L}\p{N}\p{S}&%@#])?/su;

// Whitespace-separated "units" (one per spoken word as written). Punctuation-only pieces ("—", "...") are folded
// into the unit before them. u.start/u.end span the unit incl. attached punctuation; charStart/charEnd the word itself.
function splitUnits(text) {
  const units = [];
  for (const m of text.matchAll(/\S+/gu)) {
    const s = m.index, e = s + m[0].length;
    if (!SPEAKABLE_RE.test(m[0])) {
      if (units.length) units[units.length - 1].end = e;
      continue;
    }
    units.push({ start: s, end: e });
  }
  for (const u of units) {
    const raw = text.slice(u.start, u.end);
    const core = CORE_RE.exec(raw);
    u.charStart = u.start + core.index;
    u.charEnd = u.charStart + core[0].length;
    u.word = core[0];
  }
  return units;
}

const STRESS_CHARS = new Set(['ˈ', 'ˌ']);

// One slot per non-pad id. Pad durations are folded into the id before them.
function buildSlots(ids, frames, maps) {
  const slots = [];
  let carry = 0;
  for (let p = 0; p < ids.length; p++) {
    const id = ids[p];
    const f = frames ? frames[p] : 0;
    if (id === maps.padId) {
      if (slots.length) slots[slots.length - 1].frames += f; else carry += f;
      continue;
    }
    const ch = maps.idToChar.get(id) || '?';
    const c = [...ch][0] || '?';
    let type = 'ph';
    if (id === maps.bosId) type = 'bos';
    else if (id === maps.eosId) type = 'eos';
    else if (id === maps.spaceId) type = 'space';
    else if (STRESS_CHARS.has(c)) type = 'stress';
    else if (/^\p{P}$/u.test(c)) type = 'punct';
    else if (/^[\p{Lm}\p{Mn}\p{Cf}]$/u.test(c)) type = 'mod';
    slots.push({ ch, type, frames: f + carry });
    carry = 0;
  }
  return slots;
}

// Split slots into chunks at the space token; chunks with no speech (just punctuation) join their neighbour.
function chunkBySpaces(slots) {
  const segs = [];
  let cur = { first: 0, speech: false };
  for (let i = 0; i < slots.length; i++) {
    if (slots[i].type === 'ph' || slots[i].type === 'mod') cur.speech = true;
    if (slots[i].type === 'space' || i === slots.length - 1) {
      cur.last = i;
      segs.push(cur);
      cur = { first: i + 1, speech: false };
    }
  }
  // Chunks with no speech (leading BOS, bare punctuation) join the chunk before them, or the one after if first.
  const merged = [];
  let pendingFirst = null;
  for (const s of segs) {
    if (!s.speech) {
      if (merged.length) merged[merged.length - 1].last = s.last;
      else if (pendingFirst === null) pendingFirst = s.first;
    } else {
      merged.push({ first: pendingFirst === null ? s.first : pendingFirst, last: s.last });
      pendingFirst = null;
    }
  }
  return merged;
}

// Longest-common-subsequence diff of `a` (full sentence) against `b` (a pass). Returns two flags arrays over `a`:
// the match placed as EARLY as possible and as LATE as possible. Where they differ, the diff is ambiguous
// (e.g. the two t's in "want to"), so callers should only trust positions where both agree.
function lcsMatches(a, b) {
  const n = a.length, m = b.length, w = m + 1;
  const dp = new Uint16Array((n + 1) * w);
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i * w + j] = a[i - 1] === b[j - 1]
        ? dp[(i - 1) * w + j - 1] + 1
        : Math.max(dp[(i - 1) * w + j], dp[i * w + j - 1]);
    }
  }
  const backtrack = (skipAFirst) => {
    const matched = new Uint8Array(n);
    let i = n, j = m;
    while (i > 0 && j > 0) {
      const v = dp[i * w + j];
      const skipA = dp[(i - 1) * w + j] === v, skipB = dp[i * w + j - 1] === v;
      if (skipAFirst ? skipA : (!skipB && skipA)) i--;
      else if (skipB) j--;
      else if (skipA) i--;
      else { matched[i - 1] = 1; i--; j--; }
    }
    return matched;
  };
  return { early: backtrack(true), late: backtrack(false) };
}

// label[slot] = 0 (belongs to an even-numbered word), 1 (odd-numbered word) or -1 (unknown)
async function parityLabels(slots, units, text, maps, phonemize) {
  const speechSlots = [];
  const fullChars = [];
  slots.forEach((s, i) => { if (s.type === 'ph' || s.type === 'mod') { speechSlots.push(i); fullChars.push(s.ch); } });
  if (fullChars.length * fullChars.length > 12e6) return null;   // keeps the diff tables small

  const result = [new Int8Array(fullChars.length), new Int8Array(fullChars.length)];
  for (let parity = 0; parity < 2; parity++) {
    const passText = units.filter((_, k) => k % 2 === parity).map((u) => text.slice(u.start, u.end)).join(' ');
    const passSlots = buildSlots(await phonemize(passText), null, maps);
    const passChars = passSlots.filter((s) => s.type === 'ph' || s.type === 'mod').map((s) => s.ch);
    // Identical neighbouring sounds ("want to": t|t) make the diff ambiguous: keep only matches that hold whether
    // the diff is placed as early or as late as possible. Ambiguous ones stay unknown and are settled by spaces/position.
    const { early, late } = lcsMatches(fullChars, passChars);
    result[parity] = late.map((v, k) => v & early[k]);
  }
  const labels = new Int8Array(slots.length).fill(-1);
  speechSlots.forEach((slotIdx, k) => {
    const e = result[0][k], o = result[1][k];
    if (e && !o) labels[slotIdx] = 0;
    else if (o && !e) labels[slotIdx] = 1;     // matched in both passes = contradictory = unknown
  });
  return labels;
}

// Monotonic assignment of slots to units (min-cost). Cost = parity-label mismatches + a cost for cutting in the
// middle of a word + a weak pull toward where the text lengths say the boundary should be.
function assignTokens(slots, units, labels) {
  const n = slots.length, T = units.length;
  if (T === 1) return new Int32Array(n);
  if (n * T > 2e7) return null;
  const MAXSKIP = 3, EMPTY = 4, MISMATCH = 1, LAMBDA = 0.03;

  let total = 0; for (const u of units) total += u.end - u.start;
  const cumStart = new Float64Array(T + 1);
  { let acc = 0; for (let t = 0; t < T; t++) { cumStart[t] = acc / total; acc += units[t].end - units[t].start; } cumStart[T] = 1; }
  const expected = new Int32Array(n);
  { let t = 0; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; while (t < T - 1 && cumStart[t + 1] <= f) t++; expected[i] = t; } }

  const step = new Float64Array(n);   // cost of starting a new word between slot i and slot i+1
  for (let i = 0; i < n - 1; i++) {
    const a = slots[i].type, b = slots[i + 1].type;
    let c = 0.35;
    if (a === 'space') c = 0; else if (a === 'punct') c = 0.05;
    if (a === 'stress') c += 0.8;
    if (b === 'mod') c += 0.8;
    if (b === 'space' || b === 'punct' || b === 'eos') c += 0.3;
    step[i] = c;
  }
  const local = (i, t) => {
    const L = labels ? labels[i] : -1;
    return (L >= 0 && (t & 1) !== L ? MISMATCH : 0) + LAMBDA * Math.abs(t - expected[i]);
  };

  let prev = new Float64Array(T).fill(Infinity), cur = new Float64Array(T);
  const back = new Uint8Array(n * T);
  for (let t = 0; t <= Math.min(T - 1, MAXSKIP); t++) prev[t] = EMPTY * t + local(0, t);
  for (let i = 1; i < n; i++) {
    for (let t = 0; t < T; t++) {
      let best = Infinity, bs = 0;
      for (let s = 0; s <= MAXSKIP && t - s >= 0; s++) {
        const p = prev[t - s];
        if (p === Infinity) continue;
        const c = p + (s > 0 ? step[i - 1] + EMPTY * (s - 1) : 0);
        if (c < best) { best = c; bs = s; }
      }
      cur[t] = best === Infinity ? Infinity : best + local(i, t);
      back[i * T + t] = bs;
    }
    [prev, cur] = [cur, prev];
  }
  let tEnd = -1, bestEnd = Infinity;
  for (let t = Math.max(0, T - 1 - MAXSKIP); t < T; t++) {
    const c = prev[t] + EMPTY * (T - 1 - t);
    if (c < bestEnd) { bestEnd = c; tEnd = t; }
  }
  if (tEnd < 0) return null;
  const tokenOf = new Int32Array(n);
  for (let i = n - 1, t = tEnd; i >= 0; i--) { tokenOf[i] = t; t -= back[i * T + t]; }
  return tokenOf;
}

function buildWords(slots, tokenOf, secs, units) {
  const n = slots.length, T = units.length;
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + secs[i];
  const firstSlot = new Int32Array(T).fill(-1);
  for (let i = n - 1; i >= 0; i--) firstSlot[tokenOf[i]] = i;
  const start = new Float64Array(T + 1);
  start[T] = cum[n];
  for (let t = T - 1; t >= 0; t--) start[t] = firstSlot[t] >= 0 ? cum[firstSlot[t]] : start[t + 1];
  start[0] = 0;
  const r = (x) => Math.round(x * 10000) / 10000;
  return units.map((u, t) => ({ word: u.word, start: r(start[t]), end: r(start[t + 1]), charStart: u.charStart, charEnd: u.charEnd }));
}

async function computeWordTimings({ text, ids, durations, audioSeconds, maps, phonemize }) {
  if (!durations) return null;                       // never invent timings: only the model's own durations are used
  const units = splitUnits(text || '');
  if (!units.length) return { words: [], source: 'model', tokenOf: null };
  const slots = buildSlots(ids, durations, maps);
  if (!slots.length) return null;

  const sumFrames = slots.reduce((a, s) => a + s.frames, 0);
  if (!(sumFrames > 0)) return null;
  const k = audioSeconds / sumFrames;
  const secs = slots.map((s) => s.frames * k);
  const source = 'model';

  let tokenOf = null;
  const segs = chunkBySpaces(slots);
  if (segs.length === units.length) {
    tokenOf = new Int32Array(slots.length);
    segs.forEach((s, k) => { for (let i = s.first; i <= s.last; i++) tokenOf[i] = k; });
  } else {
    let labels = null;
    if (units.length > 1) {
      try { labels = await parityLabels(slots, units, text, maps, phonemize); }
      catch (err) { console.warn('Alternating-word pass failed, using text proportions:', err); }
    }
    tokenOf = assignTokens(slots, units, labels);
  }
  if (!tokenOf) return null;
  return { words: buildWords(slots, tokenOf, secs, units), source, tokenOf };
}
