let session = null;
let config = null;
let lastModel = null;
const blobCache = {}; // Global or higher-scope cache
var workerPath = "worker.js";
var kokoroWorkerPath = "kokoroWorker.js";

// Create a phonemizer object with a reusable phonemize method
let instancePromise;
 

const OFFSCREEN_IDLE_MS = 60 * 1000; // after Nth seconds of idle it unloades the offscreen
let idleTimer = null;

function armIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(async () => {
    try {
      const res = await chrome.runtime.sendMessage({ type: "OFFSCREEN_IDLE" });
      if (res?.close) return;            // background is closing us
    } catch { /* no answer: stay open */ }
    armIdleTimer();                      // vetoed: ask again after another idle period
  }, OFFSCREEN_IDLE_MS);
}
armIdleTimer();

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== "OFFSCREEN_TOUCH") return;
  armIdleTimer();
  sendResponse({ ok: true });
});

const reusableWorkers = new Map(); // or []

function countPunctuationGroups(text) {
  const regex = /[.!?]{1,}/g;
  const matches = text.match(regex);

  // If no matches found, return 0
  return matches ? matches.length : 0;
}

function getSentenceStartIndices(sentences) {
  let indices = [];
  let index = 0;

  for (let sentence of sentences) {
    indices.push(index);
    index += sentence.length;
  }

  return indices;
}

function splitSentences(text) {
  const sentences = [];
  const delimiterPositions = [];

  // Match real sentence-ending [.!?] not followed by number
  const delimiterRegex = /[.!?](?!\d)/g;
  let lastIndex = 0;
  let match;

  text = text.replace(/…/g, ".");
  //text = text.replace(/(?<=[.?!])['"\u201C\u201D\u2018\u2019]+/g, " ");
  text = text.trim();

  const realSentenceCount = countPunctuationGroups(text);

  if (1 == 1 || "We're not splitting anything") {
    let allSentences = [];
    let allDelimiterPositions = [];
    allDelimiterPositions.push(0);
    allSentences.push(text.trim());
    return mergeExcess(sentences, delimiterPositions, allSentences, allDelimiterPositions, "");
  }

  if (realSentenceCount <= 1 && text.length > 300) {
    const chunks = chunkTextWithIndices(text, 150);

    const allSentences = chunks.map((chunk) => chunk.text);
    const allDelimiterPositions = chunks.map((chunk) => chunk.startIndex);
    return mergeExcess(sentences, delimiterPositions, allSentences, allDelimiterPositions, "");
  }

  // First pass: collect all potential sentences
  const allSentences = [];
  const allDelimiterPositions = [];

  while ((match = delimiterRegex.exec(text)) !== null) {
    const end = match.index + 1; // include the delimiter
    let sentence = text.slice(lastIndex, end).trim();

    // If sentence is longer than 166 characters, split it by commas, semicolons, or colons
    if (sentence.length > 166 && realSentenceCount < 3) {
      const subDelimiterPositions = [];
      const subSentences = [];
      let subLastIndex = lastIndex;

      // Find all commas, semicolons, and colons in this sentence
      const subDelimiterRegex = /[,;:]/g;
      let subDelimiterMatch;
      let subText = text.slice(lastIndex, end);

      while ((subDelimiterMatch = subDelimiterRegex.exec(subText)) !== null) {
        const subEnd = subDelimiterMatch.index + 1; // include the delimiter
        let subSentence = subText.slice(subLastIndex - lastIndex, subEnd).trim();

        if (subSentence.trim()) {
          subSentences.push(subSentence);
          subDelimiterPositions.push(lastIndex + (subLastIndex - lastIndex));
        }

        subLastIndex = lastIndex + subEnd;
      }

      // If we found sub-delimiters, add them
      if (subSentences.length > 0) {
        // Add any remaining text as the last sub-sentence
        if (subLastIndex < end) {
          const remainingText = text.slice(subLastIndex, end).trim();
          if (remainingText) {
            subSentences.push(remainingText);
            subDelimiterPositions.push(subLastIndex);
          }
        }

        // Add all sub-sentences and their positions
        allSentences.push(...subSentences);
        allDelimiterPositions.push(...subDelimiterPositions);
      } else {
        // If no sub-delimiters were found, add the whole sentence
        if (sentence.trim() && !/^[.!?]+$/.test(sentence.trim())) {
          allSentences.push(sentence);
          allDelimiterPositions.push(lastIndex);
        }
      }
    } else {
      // For sentences under 166 characters, keep as is
      if (sentence.trim() && !/^[.!?]+$/.test(sentence.trim())) {
        allSentences.push(sentence);
        allDelimiterPositions.push(lastIndex);
      }
    }

    lastIndex = end;

    // Skip spaces
    while (text[lastIndex] === " " && lastIndex < text.length) {
      lastIndex++;
    }
  }

  // Capture any leftover text
  if (lastIndex < text.length) {
    let lastSentence = text.slice(lastIndex).trim();

    // If leftover text is longer than 166 characters, split by commas, semicolons, colons
    if (lastSentence.length > 166 && realSentenceCount < 4) {
      const subDelimiterPositions = [];
      const subSentences = [];
      let subLastIndex = lastIndex;

      // Find all commas, semicolons, and colons in this sentence
      const subDelimiterRegex = /[,;:](?!\d)/g;
      let subDelimiterMatch;
      let subText = text.slice(lastIndex);

      while ((subDelimiterMatch = subDelimiterRegex.exec(subText)) !== null) {
        const subEnd = subDelimiterMatch.index + 1; // include the delimiter
        let subSentence = subText.slice(subLastIndex - lastIndex, subEnd).trim();

        if (subSentence.trim()) {
          subSentences.push(subSentence);
          subDelimiterPositions.push(lastIndex + (subLastIndex - lastIndex));
        }

        subLastIndex = lastIndex + subEnd;
      }

      // If we found sub-delimiters, add them
      if (subSentences.length > 0) {
        // Add any remaining text as the last sub-sentence
        if (subLastIndex < text.length) {
          const remainingText = text.slice(subLastIndex).trim();
          if (remainingText) {
            subSentences.push(remainingText);
            subDelimiterPositions.push(subLastIndex);
          }
        }

        // Add all sub-sentences and their positions
        allSentences.push(...subSentences);
        allDelimiterPositions.push(...subDelimiterPositions);
      } else {
        // If no sub-delimiters were found, add the whole sentence
        if (lastSentence) {
          allSentences.push(lastSentence);
          allDelimiterPositions.push(lastIndex);
        }
      }
    } else {
      // For sentences under 166 characters, keep as is
      if (lastSentence) {
        allSentences.push(lastSentence);
        allDelimiterPositions.push(lastIndex);
      }
    }
  }

  return mergeExcess(sentences, delimiterPositions, allSentences, allDelimiterPositions, " ");
}

function mergeExcess(sentences, delimiterPositions, allSentences, allDelimiterPositions, trimval) {
  let availableCores = navigator.hardwareConcurrency;
  let maxProcesses = typeof availableCores === "number" && availableCores > 0 ? availableCores : 4; // Default to 4 cores if not available or invalid
  maxProcesses = Math.min(maxProcesses, 1);
  maxProcesses = Math.max(maxProcesses, 1);
  if (allSentences.length <= maxProcesses) {
    // If we have maxProcesses or fewer sentences, return them as is
    return {
      sentences: allSentences,
      delimiterPositions: allDelimiterPositions,
    };
  } else {
    // We need to merge sentences to reduce to maxProcesses or fewer
    const mergeCount = Math.ceil(allSentences.length / maxProcesses);

    for (let i = 0; i < allSentences.length; i += mergeCount) {
      const sentencesToMerge = allSentences.slice(i, i + mergeCount);
      const mergedSentence = sentencesToMerge.join(trimval);
      sentences.push(mergedSentence);

      // Keep only the first delimiter position from each merged group
      delimiterPositions.push(allDelimiterPositions[i]);
    }

    return { sentences, delimiterPositions };
  }
}

async function loadModel(onnxVoiceList) {
  console.log("Loading model...");
  try {
    const modelArrayBuffer = await fetch(onnxVoiceList.onnxPath).then((res) => res.arrayBuffer());
    config = await fetch(onnxVoiceList.jsonPath).then((res) => res.json());

    try {
      // Try WebGPU first

      const useWebGPU = onnxVoiceList.voiceName.toLowerCase().includes("webgpu");
      const providerType = useWebGPU ? "webgpu" : "wasm";

      session = await ort.InferenceSession.create(modelArrayBuffer, {
        executionProviders: [providerType],
        graphOptimizationLevel: "all",
      });
    } catch (error) {
      console.log("WebGPU failed, falling back to WebAssembly:", error);
      // Fall back to WebAssembly
      session = await ort.InferenceSession.create(modelArrayBuffer, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });
    }

    console.log("Model loaded.");
    document.getElementById("status").textContent = "Model loaded. Ready to generate audio.";
  } catch (e) {
    console.error("Failed to load model:", e);
    document.getElementById("status").textContent = "Error loading model: " + e.message;
  }
}

// Helper function to slice a Blob into chunks
function sliceBlob(blob, chunkSize) {
  const chunks = [];
  let offset = 0;

  while (offset < blob.size) {
    const chunk = blob.slice(offset, offset + chunkSize);
    chunks.push(chunk);
    offset += chunkSize;
  }

  return chunks;
}

async function getBlobs(voiceName) {
  if (!blobCache[voiceName]) {
    const { jsonBlob, onnxBlob } = await loadMessages(voiceName);
    blobCache[voiceName] = { jsonBlob, onnxBlob };
  }
  return blobCache[voiceName];
}

function terminateWorkers() {
  for (const worker of reusableWorkers.values()) {
    worker.terminate();
  }
  reusableWorkers.clear(); // remove all references
}

let terminateFlag = false;
let intervalId;

// Set interval to terminate after 1 minute
function startInterval() {
  intervalId = setInterval(() => {
    //terminateFlag = true;
  }, 60 * 1000);
}

// Reset the interval
function resetInterval() {
  clearInterval(intervalId); // Stop the current interval
  startInterval(); // Start a new interval
}

startInterval(); // Initially start the interval



async function generateAudio(text, onnxVoiceList, speed, retries = 0, webGPUAvailable) {
  if (!text?.trim()) return;

  if (onnxVoiceList?.jsonPath.toLowerCase() === "none:til") {
    return generateAudioWebGPU(text, onnxVoiceList, speed, "wasm");
  }
  
  const useKokoro8M =  onnxVoiceList?.voiceName === "Onnx - Af heart WASM (beta)";
  const useWebGPU = (webGPUAvailable ?? await isWebGPUAvailable());

  if (useKokoro8M && useWebGPU) {
    try {
      return await generateAudioWebGPU(text, onnxVoiceList, speed);
    } catch (error) {
      console.warn("WebGPU TTS failed; falling back to WASM:", error);
    }
  }
    return generateAudioLegacy(text, onnxVoiceList, speed, retries);

}

async function isWebGPUAvailable() {
  try {
    if (!navigator.gpu) return false;
    const adapter = await navigator.gpu.requestAdapter();
    return adapter !== null;
  } catch {
    return false;
  }
}


const TTS_SAMPLE_RATE = 24000; // Kokoro output rate (same as SR in app.js)
let ttsWorker = null;

function getTtsWorker() {
  if (!ttsWorker) {
    ttsWorker = new Worker(chrome.runtime.getURL("piper/tts-worker.js"));
  }
  return ttsWorker;
}

function resetTtsWorker() {
  if (ttsWorker) ttsWorker.terminate();
  ttsWorker = null;
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function findChunk(text, chunkText, from) {
  const needle = chunkText.trim();

  // Whitespace-only chunk: it "owns" the whitespace run at the cursor.
  if (!needle) {
    let end = from;
    while (end < text.length && /\s/.test(text[end])) end++;
    return { idx: from, len: end - from, blank: true };
  }

  // 1. exact match
  const exact = text.indexOf(needle, from);
  if (exact >= 0) return { idx: exact, len: needle.length, blank: false };

  // 2. whitespace-tolerant match
  const pattern = needle.split(/\s+/).map(escapeRegex).join("\\s+");
  const re = new RegExp(pattern, "g");
  re.lastIndex = from;
  const m = re.exec(text);
  if (m) return { idx: m.index, len: m[0].length, blank: false };

  // 3. last resort: skip whitespace from the cursor
  let idx = from;
  while (idx < text.length && /\s/.test(text[idx])) idx++;
  return { idx, len: needle.length, blank: false };
}

// Subtract `amount` from every position after `fromIndex` (cumulative shift)
function shiftPositions(timingInfo, fromIndex, amount) {
  if (!amount) return;
  for (let i = fromIndex; i < timingInfo.length; i++) {
    timingInfo[i].delimiterPositions -= amount;
  }
}


// ── Word-level timing ────────────────────────────────────────────────────────
// For every chunk the TTS worker sends `words` = [{ word, start, end }] (seconds from the start of that chunk), straight
// from the model's own durations. Each word is located in the original text so it can be reported with its position.
function lowerForSearch(s) {
  // Lowercase + curly apostrophes -> ', keeping the length identical so indices carry over to the original text.
  let out = "";
  for (const ch of s) { const l = ch.toLowerCase(); out += l.length === ch.length ? l : ch; }
  return out.replace(/[’‘]/g, "'");
}

const isAlnumChar = (ch) => !!ch && /[\p{L}\p{N}]/u.test(ch);

// Find `word` in lower[from, to). Prefers a whole-word hit so "a" doesn't land inside "ladder".
function findWord(lower, word, from, to) {
  for (let i = lower.indexOf(word, from); i >= 0 && i + word.length <= to; i = lower.indexOf(word, i + 1)) {
    if (!isAlnumChar(lower[i - 1]) && !isAlnumChar(lower[i + word.length])) return i;
  }
  const i = lower.indexOf(word, from);
  return i >= 0 && i + word.length <= to ? i : -1;
}

// Append one entry per word of `words` that can be found in the current sentence. Returns how many were added.
// state = { cursor, end }: where the search continues and where the sentence ends in the original text.
function pushWordEntries(starts, words, lower, state, chunkTime, sentStart, sentence) {
  let made = 0;
  for (const w of words) {
    if (!w || !w.word) continue;
    const p = findWord(lower, w.word, state.cursor, state.end);
    if (p < 0) continue;                                  // number words etc. that aren't in the text: skip
    state.cursor = p + w.word.length;
    // The first word of a sentence starts at position p
    const pos = p;
    const prev = starts[starts.length - 1];
    if (prev && pos <= prev.start) continue;              // positions must strictly increase
    starts.push({ start: pos,  wordStart: p,  wordLength: w.word.length,  startTime: chunkTime + w.start,  duration: Math.max(0, w.end - w.start),  sentence });
    made++;
  }
  return made;
}
// ─────────────────────────────────────────────────────────────────────────────

function buildTimingInfo(chunks, originalText) {
  const starts = [];       // { start, startTime, duration, sentence }: one entry per spoken WORD
  const lower = lowerForSearch(originalText);
  let sampleCursor = 0;
  let textCursor = 0;
  let leadingSilence = 0;  // audio from blank chunks before the first sentence
  let sentence = -1;       // index of the sentence being spoken
  const state = { cursor: 0, end: 0 };

  for (const c of chunks) {
    const startTime = sampleCursor / TTS_SAMPLE_RATE;
    const duration = c.audio.length / TTS_SAMPLE_RATE;
    sampleCursor += c.audio.length;

    const chunkText = c.text || "";
    const hasWords = Array.isArray(c.words) && c.words.length > 0;
    let sentStart = null;

    if (chunkText.trim()) {
      const { idx, len } = findChunk(originalText, chunkText, textCursor);
      const start = Math.min(Math.max(idx, textCursor), originalText.length);
      textCursor = Math.min(start + len, originalText.length);

      // Same position as the previous entry would give a zero-length span,
      // so fold this chunk's audio into the previous entry.
      if (starts.length && start <= starts[starts.length - 1].start) {
        starts[starts.length - 1].duration += duration;
        continue;
      }
      sentence++;
      sentStart = start;
      state.cursor = start;
      state.end = textCursor;
    } else if (!hasWords || sentence < 0) {
      // Blank / continuation chunk without word data: its audio extends the previous entry.
      if (starts.length) starts[starts.length - 1].duration += duration;
      else leadingSilence += duration;
      continue;
    }
    // From here on: a sentence chunk, or a continuation piece of a long sentence that carries words.

    const made = hasWords ? pushWordEntries(starts, c.words, lower, state, startTime, sentStart, sentence) : 0;
    if (made) continue;

    if (sentStart !== null) {
      // No usable word data: report the whole sentence as one entry (the old behaviour).
      const entry = { start: sentStart, startTime, duration, sentence };
    if (!starts.length && leadingSilence) {
      entry.startTime = 0;
      entry.duration += leadingSilence;
      leadingSilence = 0;
    }
      starts.push(entry);
    } else if (starts.length) {
      starts[starts.length - 1].duration += duration;
    }
  }

  // The first entry starts the clip, so whatever lead-in silence there is belongs to it.
  if (starts.length) starts[0].startTime = 0;

  // Each entry spans [its start, next entry's start). The last one runs to
  // the end of the text (minus trailing whitespace).
  const textEnd = originalText.trimEnd().length;

  return starts.map((entry) => {
    const span = originalText.slice(
      entry.wordStart,
      entry.wordStart + entry.wordLength
    );

    return {
      text: span,
      startTime: entry.startTime,
      duration: entry.duration,
      delimiterPositions: entry.start,
      sentence: entry.sentence,
    };
  });
}

async function generateAudioWebGPU(text, onnxVoiceList, speed, provider = "webgpu") {
  // Single source of truth: what the worker reads and every position we
  // report all refer to this exact string.
  const originalText = text.replace(/^\s+/, "");

  const worker = getTtsWorker();
  const id = Date.now() + Math.random();

  let chunks;
  try {
    chunks = await new Promise((resolve, reject) => {
      const collected = [];
      const cleanup = () => {
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
      };
      const onMessage = ({ data }) => {
        if (data.type === "error" && (data.id === undefined || data.id === id)) {
          cleanup();
          reject(new Error(data.message || "TTS worker failed"));
        } else if (data.type === "chunk" && data.id === id) {
          collected.push({ index: data.index, text: data.text || "", audio: data.audio, words: data.words || null });
        } else if (data.type === "done" && data.id === id) {
          cleanup();
          resolve(collected);
        }
      };
      const onError = (e) => {
        cleanup();
        reject(new Error(`${e.message || "Worker error"} @ ${e.filename}:${e.lineno}`));
      };
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      const isTil = onnxVoiceList?.jsonPath?.trim().toLowerCase() === "none:til";
      worker.postMessage({
        type: "speak",
        id,
        voice: isTil ? (onnxVoiceList?.voiceName || onnxVoiceList?.onnxPath) : "af_heart",
        modelUrl: isTil ? onnxVoiceList?.onnxPath : undefined,
        text: originalText,
        speed: speed / 100,
        provider,
      });
    });
  } catch (err) {
    resetTtsWorker();
    throw err;
  }

  if (!chunks.length) throw new Error("No audio was generated");
  chunks.sort((a, b) => a.index - b.index);

  const totalSamples = chunks.reduce((sum, c) => sum + c.audio.length, 0);
  const waveform = new Float32Array(totalSamples);
  let offset = 0;
  for (const c of chunks) {
    waveform.set(c.audio, offset);
    offset += c.audio.length;
  }

  const wavBytes = new Uint8Array(floatPcmToWav(waveform, TTS_SAMPLE_RATE));
  const audio = `data:audio/wav;base64,${uint8ArrayToBase64(wavBytes)}`;
  const cumulativeTime = waveform.length / TTS_SAMPLE_RATE;

  // Always on: the model reports when every word starts, so word-by-word boundaries are available for every voice setting.
  const useTiming = true;

  let coresUsed = 1;
  let textdata;

  if (useTiming) {
    const timingInfo = buildTimingInfo(chunks, originalText);
    coresUsed = (timingInfo.length ? timingInfo[timingInfo.length - 1].sentence + 1 : 0) || 1;   // sentences, not words
    textdata = formatTimingInfo(timingInfo);
  } else {
    textdata =
      "0.000 " +
      originalText.trimEnd().replace(/\s/g, "_") +
      " 0\nWORD BOUNDARY DATA WITH INDEX";
  }

  lastModel = onnxVoiceList.voiceName;

  return {
    audio,
    textdata,
    checksum: audio.length,
    cumulativeTime,
    coresUsed,
  };
}


async function generateAudioLegacy(text, onnxVoiceList, speed, retries = 0) {
  const MAX_RETRIES = 1;
  if (!text?.trim()) return;

  const { jsonBlob, onnxBlob } = await getBlobs(onnxVoiceList.voiceName);
  lastModel = onnxVoiceList.voiceName;

  const values = splitSentences(text);
  const [sentences, delimiterPositions] = values.sentences
    .map((s, i) => [s, values.delimiterPositions[i]])
    .filter(([s]) => s !== "")
    .reduce(([sArr, dArr], [s, d]) => [
      [...sArr, s],
      [...dArr, d],
    ], [[], []]);

  const realSpeed = speed / 100;
  const length_scale = 1 / realSpeed;
  const allAudioBuffers = [];
  const timingInfo = [];
  const coresUsed = sentences.length;

  const workerPromises = sentences.map((sentence, i) => {
    return new Promise((resolve, reject) => {
      try {
        if (terminateFlag) {
          terminateWorkers();
          resetInterval();
          terminateFlag = false;
        }

        const workerKey = i + lastModel;
        let worker;

        if (reusableWorkers.has(workerKey)) {
          worker = reusableWorkers.get(workerKey);
        } else {
          worker = new Worker(chrome.runtime.getURL(workerPath));
          reusableWorkers.set(workerKey, worker);
        }

        const jsonPart = jsonBlob.slice(0);
        const onnxPart = onnxBlob.slice(0);

        worker.postMessage(
          { sentence, lang: onnxVoiceList.region, jsonBlob: jsonPart, onnxBlob: onnxPart, length_scale },
          [jsonPart, onnxPart]
        );

        worker.onmessage = (e) => {
          if (e.data.type === "oom") {
            console.log(`Worker OOM for sentence ${i}`);
            worker.terminate();
            reusableWorkers.delete(workerKey);
            reject(new Error("Worker ran out of memory"));
            return;
          }

          if (!e.data.audioDataArray) {
            reject(new Error(`No audio data for sentence ${i}`));
            return;
          }

          resolve({ audioDataArray: e.data.audioDataArray, index: i });
        };

        worker.onerror = (e) => {
          console.error(`Worker error for sentence ${i}:`, e);
          reject(e);
        };
      } catch (e) {
        reject(e);
      }
    });
  });

  try {
    const results = await Promise.all(workerPromises);
    let cumulativeTime = 0;

    results.sort((a, b) => a.index - b.index);

    for (const result of results) {
      let wholeText = result.audioDataArray[0].processedText;
      let splitTextArray = wholeText;
      let indexOffset = 0;

      for (let i = 0; i < result.audioDataArray.length; i++) {
        const data = result.audioDataArray[i];
        allAudioBuffers.push(new Uint8Array(data.audioBuffer));

        if (Array.isArray(data.words) && data.words.length) {
          // Word-level timestamps from the worker (seconds from the start of this audio chunk).
          const base = delimiterPositions[result.index] + indexOffset;
          for (const w of data.words) {
            timingInfo.push({
              text: w.word,
              startTime: cumulativeTime + w.start,
              duration: Math.max(0, w.end - w.start),
              delimiterPositions: base + w.charStart,
              isWord: true,
            });
          }
        } else {
          // No word data (worker couldn't compute it): old sentence-level entry.
          timingInfo.push({
            text: splitTextArray[i].trimEnd(),
            startTime: cumulativeTime,
            duration: data.durationSeconds,
            delimiterPositions: delimiterPositions[result.index] + indexOffset,
          });
        }

        cumulativeTime += data.durationSeconds;
        indexOffset += splitTextArray[i].length;
      }
    }

    for (let i = 0; i < timingInfo.length - 1; i++) {
      if (timingInfo[i].isWord) continue;   // word entries are already exact; only sentence entries get padded
      const currentSentence = timingInfo[i].text;
      const currentPosition = timingInfo[i].delimiterPositions;
      const nextPosition = timingInfo[i + 1].delimiterPositions;
      let actualLength = nextPosition - currentPosition;
      let difference = actualLength - currentSentence.length;

      if (difference > 3) {
        timingInfo[i].text += "_".repeat(difference - 1);
      }
    }

    if (allAudioBuffers.length === 0) {
      throw new Error("No audio was generated");
    }

    let finalWav = allAudioBuffers.length === 1 
      ? allAudioBuffers[0] 
      : concatenateWavs(allAudioBuffers);
      
    const base64String = uint8ArrayToBase64(new Uint8Array(finalWav));
    const base64Url = `data:audio/wav;base64,${base64String}`;
    const textdata = formatTimingInfo(timingInfo);

    return {
      audio: base64Url,
      textdata,
      checksum: base64Url.length,
      cumulativeTime,
      coresUsed,
    };
  } catch (error) {
    // Check if it's an OOM error and we haven't exceeded retries
    if (error.message.includes("out of memory") && retries < MAX_RETRIES) {
      console.log(`Retrying entire generateAudio (attempt ${retries + 2}/${MAX_RETRIES + 1})`);
      // Terminate all workers before retry
      terminateWorkers();
      // Wait a bit before retrying
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return generateAudio(text, onnxVoiceList, speed, retries + 1);
    }
    
    console.log("Error generating audio:", error);
    document.getElementById("status").textContent = "Error: " + error.message;
    throw error;
  }
}

function formatTimingInfo(timingInfo) {

  // console.log( timingInfo );   // one entry per word now: far too much output for long texts
  
  let textdata = "";
  let combinedLength = 0;

  timingInfo.forEach((item, index) => {
    let underscoredText = item.text.replace(/\s+/g, "_");

    if (underscoredText.length > 1) {
      underscoredText = underscoredText.replace(/_$/, "");
    }

    textdata += `${item.startTime.toFixed(3)} ${underscoredText} ${item.delimiterPositions}\n`;
    combinedLength += item.text.length + 1;
  });

  textdata += "WORD BOUNDARY DATA WITH INDEX\n";
  return textdata;
}

function concatenateWavs(wavBuffers) {
  // First buffer keeps header, strip headers from all other buffers
  const firstWav = wavBuffers[0];
  const header = firstWav.slice(0, 44); // Extract header from first WAV

  // Get PCM data from all buffers
  const pcmData = wavBuffers.map((wav, i) => wav.slice(44)); // Strip headers from all

  // Calculate total PCM data length
  const totalPcmLength = pcmData.reduce((sum, buf) => sum + buf.length, 0);

  // Create final buffer with correct size
  const finalBuffer = new ArrayBuffer(44 + totalPcmLength);
  const finalView = new Uint8Array(finalBuffer);

  // Copy the header
  finalView.set(header, 0);

  // Update data chunk size in header (at position 40, 4 bytes, little-endian)
  const dataView = new DataView(finalBuffer);
  dataView.setUint32(40, totalPcmLength, true);
  // Update overall file size in header (at position 4, 4 bytes, little-endian)
  dataView.setUint32(4, 36 + totalPcmLength, true);

  // Copy all PCM data
  let offset = 44;
  for (const pcm of pcmData) {
    finalView.set(pcm, offset);
    offset += pcm.length;
  }

  return finalBuffer;
}

function mergeWavBuffers(buffers) {
  if (buffers.length === 0) return null;
  if (buffers.length === 1) return buffers[0];

  const headerLength = 44;
  let totalLength = headerLength; // start with header size

  // Sum all data chunk sizes (exclude headers)
  for (const buffer of buffers) {
    totalLength += buffer.byteLength - headerLength;
  }

  const mergedBuffer = new Uint8Array(totalLength);
  // Copy the first header intact, will fix sizes later
  mergedBuffer.set(new Uint8Array(buffers[0].slice(0, headerLength)), 0);

  let offset = headerLength;

  // Copy each buffer's data part (after header)
  for (const buffer of buffers) {
    mergedBuffer.set(new Uint8Array(buffer, headerLength), offset);
    offset += buffer.byteLength - headerLength;
  }

  const view = new DataView(mergedBuffer.buffer);

  // Update RIFF chunk size (file size - 8)
  view.setUint32(4, totalLength - 8, true);
  // Update data chunk size (file size - header size)
  view.setUint32(40, totalLength - headerLength, true);

  return mergedBuffer.buffer;
}

// More efficient base64 encoding
function uint8ArrayToBase64(uint8Array) {
  // Use a faster approach for converting to base64
  let binary = "";
  const len = uint8Array.length;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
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

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + pcm16.byteLength, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, pcm16.byteLength, true);

  const pcmView = new Uint8Array(buffer, 44);
  pcmView.set(new Uint8Array(pcm16.buffer));

  return buffer;
}

// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   if (message.type === 'customMessage' && message.target === 'offscreen') {
//     const receivedText = message.data;
//     const start = performance.now();
//         generateAudio(receivedText, message.onnxVoiceList, message.speed ).then((response) => {
//           const end = performance.now();
//           response.elapsedTime = `${(response.cumulativeTime).toFixed(2)} s audio | ${((end - start) / 1000).toFixed(2)} s gen time`;
//           sendResponse(response);
//         });

//     return true; // Important: tells Chrome you will send response asynchronously
//   }
// });

async function handleCustomMessage(message, path = "worker.js", kokoroPath = "kokoroWorker.js") {
  path = "piper/worker.js";
  kokoroPath = "piper/kokoroWorker.js";

  workerPath = path;
  if (kokoroWorker && kokoroWorkerPath != kokoroPath) {
    kokoroWorker.terminate();
    kokoroWorker = null;
  }

  kokoroWorkerPath = kokoroPath;
  const receivedText = message.data;
  const start = performance.now();

  //{"voice":"af_heart", "speed":1, "voice_hash:":1}
  let isKokoroSpeaking = false;

  let kokoroJsonData = null;
  if (message?.onnxVoiceList?.jsonPath && message.onnxVoiceList.jsonPath.trim().startsWith("{")) {
    isKokoroSpeaking = true;
    kokoroJsonData = JSON.parse(message.onnxVoiceList.jsonPath);
  }

  if (!isKokoroSpeaking) {
    const response = await generateAudio(receivedText, message.onnxVoiceList, message.speed, 0, message.webGPUAvailable);
    const end = performance.now();
    response.elapsedTime = `${response.cumulativeTime.toFixed(2)} s audio | ${((end - start) / 1000).toFixed(2)} s gen time`;
    return response;
  } else {
    const normalizedData = normalizeKeys(kokoroJsonData);
    const chunkSize = Math.min(normalizedData.chunksize || 120, 500);

    const chunks = chunkTextWithIndices(receivedText, chunkSize);
    //const allSentences = chunks.map((c) => c.text);
    const allDelimiterPositions = chunks.map((chunk) => chunk.startIndex);
    let allSentences = [];
    for (let i = 0; i < allDelimiterPositions.length; i++) {
      let start = allDelimiterPositions[i];
      let end = (i + 1 < allDelimiterPositions.length) 
                ? allDelimiterPositions[i + 1] 
                : receivedText.length;
      
      let sentence = receivedText.substring(start, end);
      allSentences.push(sentence);
    }
    
    return await runKokoroWorker(message, kokoroJsonData, allSentences, allDelimiterPositions, chrome.runtime.getURL("piper/"));
  }
}

let kokoroWorker;

function runKokoroWorker(message, kokoroJsonData, allSentences, allDelimiterPositions, passedInWasmPath) {
  if (!kokoroWorker) {
    //kokoroWorker = new Worker(kokoroWorkerPath);
    kokoroWorker = new Worker(chrome.runtime.getURL(kokoroWorkerPath));
  }

  return new Promise((resolve, reject) => {
    const handleMessage = (e) => {
      kokoroWorker.removeEventListener("message", handleMessage);
      kokoroWorker.removeEventListener("error", handleError);
      if (e.data.error) {
        reject(new Error(e.data.error));
      } else {
        resolve(e.data);
      }
    };

    const handleError = (err) => {
      kokoroWorker.removeEventListener("message", handleMessage);
      kokoroWorker.removeEventListener("error", handleError);
      reject(err);
    };

    kokoroWorker.addEventListener("message", handleMessage);
    kokoroWorker.addEventListener("error", handleError);

    kokoroWorker.postMessage({
      message,
      kokoroJsonData,
      allSentences,
      allDelimiterPositions,
      passedInWasmPath,
    });
  });
}

// Usage in your listener function
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "customMessage" && message.target === "offscreen") {
    handleCustomMessage(message)
      .then(response => sendResponse(response || {})) // <--- Fixed
      .catch(err => sendResponse({ error: err.message })); // <--- Added
    return true;
  }
});

let koko_initialized = false;
let runner; // declared once here

function normalizeKeys(obj) {
  const normalized = {};
  for (const key in obj) {
    normalized[key.toLowerCase()] = obj[key];
  }
  return normalized;
}

async function initKokorRunner() {
  try {
    if (!koko_initialized) {
      koko_initialized = true;
      const { KokoroRunner } = await import("./bundle.js");
      runner = new KokoroRunner(); // assign once here
      await runner.init();
    }
    return runner;
  } catch (error) {
    console.log(error);
    return false;
  }
}

async function loadMessages(voiceName) {
  try {
    const db = await openDatabase();
    const tx = db.transaction("messages", "readonly");
    const store = tx.objectStore("messages");

    function getBlob(key) {
      return new Promise((resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => {
          if (request.result === undefined) {
            console.error(`Blob with key ${key} not found in database`);
            resolve(null); // Return null instead of undefined
          } else {
            resolve(request.result);
          }
        };
        request.onerror = () => reject(request.error);
      });
    }

    const jsonBlob = await getBlob(voiceName + ".json");
    const onnxBlob = await getBlob(voiceName + ".onnx");

    await tx.complete; // Ensure the transaction completes
    db.close(); // Close the DB

    // Check if blobs were found
    if (!jsonBlob || !onnxBlob) {
      throw new Error(`Could not find all required resources for voice: ${voiceName}`);
    }

    return { jsonBlob, onnxBlob }; // Return both blobs
  } catch (error) {
    console.error("Error in loadMessages:", error);
    throw error; // Re-throw to be caught by the caller
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ReadXDB", 1);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("messages")) {
        db.createObjectStore("messages");
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Firefox loads this file as a module, so share what other files call.
globalThis.handleCustomMessage = handleCustomMessage;