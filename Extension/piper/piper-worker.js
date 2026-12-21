//two part with phonemizer-worker used with commented out code, saw no differene
importScripts('ort.min.js');

let session = null;
let config = null;

onmessage = async (e) => {
  const { type, phonemeData, jsonBlob, onnxBlob, length_scale } = e.data;

  // --- Initialization ---
  if (type === 'init') {
    try {
      if (!session) {
        console.log( "first init");
        await generateSession({ jsonBlob, onnxBlob });
      }
      postMessage({ type: 'init-complete' });
    } catch (error) {
      console.error("Piper Worker init error:", error);
      postMessage({ type: 'init-error', error: error.message });
    }
    return;
  }

  // --- Processing ---
  try {
    if (!session) {
      await generateSession({ jsonBlob, onnxBlob });
    }

    let audioDataArray = [];

    // Process each phoneme result
    for (let i = 0; i < phonemeData.length; i++) {
      const { phoneme_ids, original_text } = phonemeData[i];

      // Prepare tensors
      const phonemeIdsArray = new BigInt64Array(phoneme_ids.map(BigInt));
      const phonemeIdsLengths = new BigInt64Array([BigInt(phonemeIdsArray.length)]);
      const scales = new Float32Array([0.667, length_scale || 1.0, 0.8]);

      const inputTensor = new ort.Tensor('int64', phonemeIdsArray, [1, phonemeIdsArray.length]);
      const lengthTensor = new ort.Tensor('int64', phonemeIdsLengths, [1]);
      const scaleTensor = new ort.Tensor('float32', scales, [3]);

      const inputs = {
        "input": inputTensor,
        "input_lengths": lengthTensor,
        "scales": scaleTensor,
      };

      // Run inference
      const output = await session.run(inputs);
      const audioData = output[session.outputNames[0]].data;

      // Dispose tensors
      inputTensor.dispose();
      lengthTensor.dispose();
      scaleTensor.dispose();
      for (const key in output) {
        output[key]?.dispose?.();
      }

      // Convert to WAV
      const wavBuffer = floatPcmToWav(audioData);
      const durationSeconds = audioData.length / 22050;

      audioDataArray.push({
        audioBuffer: wavBuffer,
        durationSeconds,
        processedText: original_text,
      });
    }

    postMessage({ audioDataArray: audioDataArray });

  } catch (error) {
    console.error("Piper Worker error:", error);
    throw error;
  }
};

async function generateSession({ jsonBlob, onnxBlob }) {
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
    jsonData = typeof jsonBlob === 'string' ? JSON.parse(jsonBlob) : jsonBlob;
  }

  config = jsonData;

  // Create the inference session with the ONNX model
  let availableCores = navigator.hardwareConcurrency;
  let maxProcesses = (typeof availableCores === 'number' && availableCores > 0) ? availableCores : 4;
  maxProcesses = Math.max(maxProcesses, 4);

  ort.env.wasm.numThreads = maxProcesses;
  ort.env.wasm.simd = true;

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