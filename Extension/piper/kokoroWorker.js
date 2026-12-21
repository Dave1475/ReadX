let koko_initialized = false;
let runner = null;


let isPaused = false;
let resolveResume = null;

// Listen for pause/resume commands from main thread
self.addEventListener("message", (e) => {
  if (e.data?.command === "pause") {
    isPaused = true;
  } else if (e.data?.command === "resume") {
    isPaused = false;
    if (resolveResume) {
      resolveResume();
      resolveResume = null;
    }
  }
});

function waitIfPaused() {
  if (!isPaused) return Promise.resolve();
  return new Promise(r => resolveResume = r);
}



async function initRunner(passedInWasmPath) {
  if (!koko_initialized) {
    koko_initialized = true;
    const { KokoroRunner } = await import("./bundle.js");
    runner = new KokoroRunner();
    
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      let availableCores = navigator.hardwareConcurrency;
      runner.callsetNumThreads(availableCores);
    }
    await runner.init();
  }
  return runner;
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

function normalizeKeys(obj) {
  const normalized = {};
  for (const key in obj) {
    normalized[key.toLowerCase()] = obj[key];
  }
  return normalized;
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

  new Uint8Array(buffer, 44).set(new Uint8Array(pcm16.buffer));

  return buffer;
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

function mergeFloat32Arrays(arrays) {
  if (arrays.length === 0) return new Float32Array(0);
  if (arrays.length === 1) return arrays[0];

  // Calculate total length
  let totalLength = 0;
  for (let i = 0; i < arrays.length; i++) {
    totalLength += arrays[i].length;
  }

  // Allocate new Float32Array
  const result = new Float32Array(totalLength);

  // Set values
  let offset = 0;
  for (let i = 0; i < arrays.length; i++) {
    result.set(arrays[i], offset);
    offset += arrays[i].length;
  }

  return result;
}

function setEngineVoice(voice_hash, kokoroJsonData){
      if (typeof voice_hash === "number" && voice_hash > 1) {
        const names = ["af_heart", "af_alloy", "af_aoede", "af_bella", "af_jessica", "af_kore", "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky", "am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck", "am_santa", "bf_alice", "bf_emma", "bf_isabella", "bf_lily", "bm_daniel", "bm_fable", "bm_george", "bm_lewis"];
        const index = voice_hash % names.length;
        runner.setVoice(names[index]);
      } else {
        runner.setVoice(kokoroJsonData.voice);
      }


}

onmessage = async (e) => {
  const { message, kokoroJsonData, allSentences, allDelimiterPositions, passedInWasmPath } = e.data;
  try {
    const start = performance.now();
    const runner = await initRunner(passedInWasmPath);
    if (!runner) {
      postMessage({ error: "Failed to init runner" });
      return;
    }

    const wavBuffers = [];

    let audioDataArray = [];
    let cumulativeTime = 0;

    let speed = message.speed / 100;
    let dots = speed > 1.5 ? Math.min(Math.round(Math.pow(speed - 1.3, 2.5) * 4), 4) : 0;
    let pad = '';
    if( speed >= 1.5 && dots == 0){
      dots = 1;
    }
    pad = dots > 0 ? ',,'.repeat(dots) + ' ' : '';
    if( speed == 1.4 ){
      pad = ', ';
    }

    if (message?.cut_it_short == true) {
      let lastvoice = -1;
      let performance_total = 0;
      for (let i = 0; i < allSentences.length; i++) {
         await waitIfPaused(); // pauses here if flagged

        if( lastvoice == -1){
          lastvoice = 1;
        }  
        if(message.voice_hash[i] == -1 ){
          message.voice_hash[i] = lastvoice;
        }else{
          lastvoice = message.voice_hash[i];
        }

        setEngineVoice( message.voice_hash[i], kokoroJsonData );
        runner.setText( pad + allSentences[i]);
        runner.setSpeed(message.speed / 100);

        const audio = await runner.generateAudio();
        let performance_end = performance.now() - start; 
        performance_total += performance_end;
        const textdata = ""; // formatTimingInfo(audioDataArray);
        const duration = cumulativeTime; // adjust if you have real duration
        const end = performance.now();
        const elapsedTime = `${duration.toFixed(2)} s audio | ${((end - start) / 1000).toFixed(2)} s gen time`;
        postMessage({
          audio: audio,
          textdata,
          cumulativeTime,
          coresUsed: 0,
          elapsedTime,
          sampling_rate: audio.sampling_rate, 
          index:i,
        });
      }
      console.log( performance_total );

    } else {
      setEngineVoice(message.voice_hash, kokoroJsonData);
    
      const pcmChunks = []; // Store raw Float32Arrays here
      let samplingRate = 22050; // Default, will be updated by the runner
    
      for (let i = 0; i < allSentences.length; i++) {
        await waitIfPaused(); // pauses here if flagged
        runner.setText( pad + allSentences[i]);
        runner.setSpeed(message.speed / 100);
    
        const audio = await runner.generateAudio();
        
        // valid audio.audio is a Float32Array of PCM data
        pcmChunks.push(audio.audio);
        
        // Capture sampling rate (should be consistent across chunks)
        samplingRate = audio.sampling_rate;
    
        const durationSeconds = audio.audio.length / audio.sampling_rate;
        
        audioDataArray.push({
          durationSeconds,
          startTime: cumulativeTime,
          delimiterPositions: allDelimiterPositions[i],
          text: allSentences[i],
        });
        
        cumulativeTime += durationSeconds;
      }
    
      // 1. Merge raw PCM (Float32) data first
      const mergedPcm = mergeFloat32Arrays(pcmChunks);
    
      // 2. Convert to WAV once
      const wavBuffer = floatPcmToWav(mergedPcm, samplingRate);
    
      const textdata = formatTimingInfo(audioDataArray);
    
      const base64String = uint8ArrayToBase64(new Uint8Array(wavBuffer));
      const base64Url = `data:audio/wav;base64,${base64String}`;
      const duration = cumulativeTime;
      const end = performance.now();
    
      const elapsedTime = `${duration.toFixed(2)} s audio | ${((end - start) / 1000).toFixed(2)} s gen time`;
    
      postMessage({
        audio: base64Url,
        textdata,
        checksum: base64Url.length,
        cumulativeTime,
        coresUsed: 0,
        elapsedTime,
      });
    }

    postMessage({ done: true });
    
  } catch (error) {
    postMessage({ error: error.message || error.toString() });
  }
};

function formatTimingInfo(timingInfo) {
  let textdata = "";
  let combinedLength = 0;

  timingInfo.forEach((item, index) => {
    let underscoredText = item.text.trim().replace(/\s+/g, "_");
    textdata += `${item.startTime.toFixed(3)} ${underscoredText} ${item.delimiterPositions}\n`;
    combinedLength += item.text.length + 1;
  });

  textdata += "WORD BOUNDARY DATA WITH INDEX\n";
  return textdata;
}
