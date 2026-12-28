let lastModel = null;
const blobCache = {}; // Cache for voice model blobs
const reusableWorkers = new Map(); // Reusable worker pool
const workerPath = "piper/worker.js";

let terminateFlag = false;
let intervalId;

// Worker lifecycle management - terminate after 1 minute of inactivity
function startInterval() {
  intervalId = setInterval(() => {
    //terminateFlag = true;
  }, 60 * 1000);
}
 
function resetInterval() {
  clearInterval(intervalId);
  startInterval();
}

startInterval();

function terminateWorkers() {
  for (const worker of reusableWorkers.values()) {
    worker.terminate();
  }
  reusableWorkers.clear();
}

// Text processing utilities
function splitSentences(text) {
  const allSentences = [];
  const allDelimiterPositions = [0];
  
  text = text.replace(/…/g, ".").trim();
  allSentences.push(text);
  
  return mergeExcess([], [], allSentences, allDelimiterPositions, "");
}

function mergeExcess(sentences, delimiterPositions, allSentences, allDelimiterPositions, trimval) {
  let availableCores = navigator.hardwareConcurrency || 4;
  let maxProcesses = Math.min(Math.max(availableCores, 1), 1);

  if (allSentences.length <= maxProcesses) {
    return {
      sentences: allSentences,
      delimiterPositions: allDelimiterPositions,
    };
  }

  const mergeCount = Math.ceil(allSentences.length / maxProcesses);
  for (let i = 0; i < allSentences.length; i += mergeCount) {
    const sentencesToMerge = allSentences.slice(i, i + mergeCount);
    sentences.push(sentencesToMerge.join(trimval));
    delimiterPositions.push(allDelimiterPositions[i]);
  }

  return { sentences, delimiterPositions };
}

// Blob caching
async function getBlobs(voiceName) {
  if (!blobCache[voiceName]) {
    const { jsonBlob, onnxBlob } = await loadMessages(voiceName);
    blobCache[voiceName] = { jsonBlob, onnxBlob };
  }
  return blobCache[voiceName];
}

const TTS_SAMPLE_RATE = 24000; // Kokoro output rate
const ttsWorkerPath = "piper/tts-worker.js";
let ttsWorker = null;
let webgpuInFlight = 0;
let lastProvider = "webgpu"; 
let lastVoice = "af_heart";
let lastModelUrl;

async function generateAudio(text, onnxVoiceList, speed, retries = 0) {
  if (!text?.trim()) return;

  if (onnxVoiceList?.jsonPath.toLowerCase() === "none:til") {
    return generateAudioWebGPU(text, onnxVoiceList, speed, "wasm");
  }

  const useWebGPU =
    onnxVoiceList?.voiceName === "Onnx - Af heart WASM (beta)" &&
    (await isWebGPUAvailable());

  if (useWebGPU) {
    try {
      return await generateAudioWebGPU(text, onnxVoiceList, speed);
    } catch (error) {
      console.warn("WebGPU TTS failed; falling back to WASM:", error);
    }
  }

  return generateAudioLegacy(text, onnxVoiceList, speed, retries);
}

function getTtsWorker() {
  if (!ttsWorker) {
    ttsWorker = new Worker(chrome.runtime.getURL(ttsWorkerPath));
  }
  return ttsWorker;
}

function resetTtsWorker() {
  if (ttsWorker) ttsWorker.terminate();
  ttsWorker = null;
}

// Same 1-minute lifecycle as the WASM workers. Recreated lazily on the next call.
function recycleTtsWorkerIfNeeded() {
  if (!terminateFlag || webgpuInFlight > 0) return;
  terminateFlag = false;
  resetTtsWorker();
  resetInterval();

  // Respawn and preload the voice so the next request doesn't pay for it
  try {
    getTtsWorker().postMessage({
      type: "load",
      voice: lastVoice,
      modelUrl: lastModelUrl,
      provider: lastProvider,
    });
  } catch (e) {
    console.warn("TTS worker pre-warm failed; will load lazily:", e);
  }
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Locate a worker chunk inside the original text, tolerating whitespace
// differences (collapsed spaces, trimmed newlines, etc.)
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
      continue;
    }
    // From here on: a sentence chunk, or a continuation piece of a long sentence that carries words.

    const made = hasWords ? pushWordEntries(starts, c.words, lower, state, startTime, sentStart, sentence) : 0;
    if (made) continue;

    if (sentStart !== null) {
      // No usable word data: report the whole sentence as one entry (the old behaviour).
      const entry = { start: sentStart, startTime, duration, sentence };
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
  // Single source of truth: everything below (what the worker reads and
  // every position we report) refers to this exact string.
  const originalText = text.replace(/^\s+/, "");
  lastProvider = provider; 

  webgpuInFlight++;
  try {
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
        lastVoice = isTil ? (onnxVoiceList?.voiceName || onnxVoiceList?.onnxPath) : "af_heart";
        lastModelUrl = isTil ? onnxVoiceList?.onnxPath : undefined;

        worker.postMessage({
          type: "speak",
          id,
          voice: lastVoice,
          modelUrl: lastModelUrl,
          text: originalText,
          speed: speed / 100,
          provider,
        });
      });
    } catch (err) {
      resetTtsWorker(); // start clean next time
      throw err;
    }

    if (!chunks.length) throw new Error("No audio was generated");

    chunks.sort((a, b) => a.index - b.index);

    // Combine all chunks into one waveform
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

    return {
      audio,
      textdata,
      checksum: audio.length,
      cumulativeTime,
      coresUsed,
    };
  } finally {
    webgpuInFlight--;
    recycleTtsWorkerIfNeeded();
  }
}

function floatPcmToWav(floatPcmData, sampleRate = 22050) {
  const pcm16 = new Int16Array(floatPcmData.length);
  for (let i = 0; i < floatPcmData.length; i++) {
    const s = Math.max(-1, Math.min(1, floatPcmData[i]));
    pcm16[i] = s < 0 ? s * 32768 : s * 32767;
  }

  const buffer = new ArrayBuffer(44 + pcm16.byteLength);
  const view = new DataView(buffer);
  const writeString = (o, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i));
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + pcm16.byteLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, pcm16.byteLength, true);

  new Uint8Array(buffer, 44).set(new Uint8Array(pcm16.buffer));
  return buffer;
}

// Core audio generation
async function generateAudioLegacy(text, onnxVoiceList, speed, retries = 0) {
  const MAX_RETRIES = 1;
  console.log( "retries: " + retries);
  
  if (!text?.trim()) return;

  const { jsonBlob, onnxBlob } = await getBlobs(onnxVoiceList.voiceName);
  lastModel = onnxVoiceList.voiceName;

  const values = splitSentences(text);
  const [sentences, delimiterPositions] = values.sentences
    .map((s, i) => [s, values.delimiterPositions[i]])
    .filter(([s]) => s !== "")
    .reduce(
      ([sArr, dArr], [s, d]) => [
        [...sArr, s],
        [...dArr, d],
      ],
      [[], []]
    );

  const realSpeed = speed / 100;
  const length_scale = 1 / realSpeed;
  const allAudioBuffers = [];
  const timingInfo = [];
  const coresUsed = sentences.length;

  const workerPromises = sentences.map((sentence, i) => {
    return new Promise(async (resolve, reject) => {
      try {
        const workerKey = i + lastModel;
        let worker;

        if (reusableWorkers.has(workerKey)) {
          console.log( "existing: " + workerKey );
          worker = reusableWorkers.get(workerKey);
        } else {  
          console.log( workerKey );
          worker = new Worker(chrome.runtime.getURL(workerPath));
          reusableWorkers.set(workerKey, worker);
        }

        const jsonPart = jsonBlob.slice(0);
        const onnxPart = onnxBlob.slice(0);

        worker.postMessage(
          {
            sentence,
            lang: onnxVoiceList.region,
            jsonBlob: jsonPart,
            onnxBlob: onnxPart,
            length_scale,
          },
          [jsonPart, onnxPart]
        );

        worker.onmessage = (e) => {
          // Handle OOM error from worker
          if (e.data.type === "oom") {
            console.log(`Worker OOM for sentence ${i}`);
            worker.terminate();
            reusableWorkers.delete(workerKey);
            reject(new Error("Worker ran out of memory"));
            return;
          }
          
          // Handle other error types
          if (e.data.type === "error") {
            console.error(`Worker error for sentence ${i}:`, e.data.message);
            reject(new Error(e.data.message));
            return;
          }
          
          // Handle missing data
          if (!e.data.audioDataArray) {
            reject(new Error(`No audio data returned for sentence ${i}`));
            return;
          }

          const { audioDataArray } = e.data;
          resolve({ audioDataArray, index: i });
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

    // Add padding for timing alignment
    for (let i = 0; i < timingInfo.length - 1; i++) {
      if (timingInfo[i].isWord) continue;   // word entries are already exact; only sentence entries get padded
      const currentSentence = timingInfo[i].text;
      const currentPosition = timingInfo[i].delimiterPositions;
      const nextPosition = timingInfo[i + 1].delimiterPositions;
      let actualLength = nextPosition - currentPosition;
      let difference = actualLength - currentSentence.length;

      if (difference > 3) {
        const padding = "_".repeat(difference - 1);
        timingInfo[i].text += padding;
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

    // Terminate workers asynchronously after returning (fire and forget)
    if (terminateFlag === true) {
      terminateFlag = false;
      Promise.resolve().then(() => {
        const currentWorkerKeys = Array.from(reusableWorkers.keys());
        
        terminateWorkers(); // This terminates AND clears the map
        resetInterval();
        
        currentWorkerKeys.forEach((workerKey) => {
          const worker = new Worker(chrome.runtime.getURL(workerPath));
          reusableWorkers.set(workerKey, worker);
          
          // Clone the blobs for transfer
          const jsonPart = blobCache[lastModel]?.jsonBlob.slice(0);
          const onnxPart = blobCache[lastModel]?.onnxBlob.slice(0);
          
          worker.postMessage({ 
            type: 'init',
            jsonBlob: jsonPart,
            onnxBlob: onnxPart
          }, [jsonPart, onnxPart]);
        });
      });
    }

    return {
      audio: base64Url,
      textdata,
      checksum: base64Url.length,
      cumulativeTime,
      coresUsed,
    };
  } catch (error) {
    // Handle OOM and retry entire batch
    if (error.message.includes("out of memory") && retries < MAX_RETRIES) {
      console.log(`OOM detected. Retrying entire batch (attempt ${retries + 2}/${MAX_RETRIES + 1})`);
      // Terminate all workers
      terminateWorkers();
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 500));
      // Retry with incremented retries counter
      return generateAudioLegacy(text, onnxVoiceList, speed, retries + 1);
    }
    
    console.error("Error generating audio:", error);
    throw error;
  }
}

// Audio processing utilities
function concatenateWavs(wavBuffers) {
  const firstWav = wavBuffers[0];
  const header = firstWav.slice(0, 44);
  const pcmData = wavBuffers.map((wav) => wav.slice(44));
  const totalPcmLength = pcmData.reduce((sum, buf) => sum + buf.length, 0);

  const finalBuffer = new ArrayBuffer(44 + totalPcmLength);
  const finalView = new Uint8Array(finalBuffer);
  finalView.set(header, 0);

  const dataView = new DataView(finalBuffer);
  dataView.setUint32(40, totalPcmLength, true);
  dataView.setUint32(4, 36 + totalPcmLength, true);

  let offset = 44;
  for (const pcm of pcmData) {
    finalView.set(pcm, offset);
    offset += pcm.length;
  }

  return finalBuffer;
}

function uint8ArrayToBase64(uint8Array) {
  let binary = "";
  const len = uint8Array.length;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}

function formatTimingInfo(timingInfo) {

  // console.log( timingInfo );   // one entry per word now: far too much output for long texts


  let textdata = "";
  timingInfo.forEach((item) => {
    let underscoredText = item.text.replace(/\s+/g, "_");

    if (underscoredText.length > 1) {
      underscoredText = underscoredText.replace(/_$/, "");
    }

    textdata += `${item.startTime.toFixed(3)} ${underscoredText} ${item.delimiterPositions}\n`;
  });
  textdata += "WORD BOUNDARY DATA WITH INDEX\n";
  return textdata;
}

// Database operations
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
            resolve(null);
          } else {
            resolve(request.result);
          }
        };
        request.onerror = () => reject(request.error);
      });
    }

    const jsonBlob = await getBlob(voiceName + ".json");
    const onnxBlob = await getBlob(voiceName + ".onnx");

    await tx.complete;
    db.close();

    if (!jsonBlob || !onnxBlob) {
      throw new Error(`Could not find all required resources for voice: ${voiceName}`);
    }

    return { jsonBlob, onnxBlob };
  } catch (error) {
    console.error("Error in loadMessages:", error);
    throw error;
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

// Main message handler
async function handleCustomMessage3(message, path = "worker.js") {
  const receivedText = message.data;
  const start = performance.now();

  const response = await generateAudio(receivedText, message.onnxVoiceList, message.speed);
  const end = performance.now();
  
  response.elapsedTime = `${response.cumulativeTime.toFixed(2)} s audio | ${((end - start) / 1000).toFixed(2)} s gen time`;
  
  return response;
}