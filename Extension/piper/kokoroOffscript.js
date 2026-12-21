let kokoroWorkerPath2 = "piper/kokoroWorker.js";

function normalizeKeys2(obj) {
  const normalized = {};
  for (const key in obj) {
    normalized[key.toLowerCase()] = obj[key];
  }
  return normalized;
}

function terminateWorker2() {
  kokoroWorker.terminate();
  kokoroWorker = null;
}

async function handleCustomMessage2(message, path = "worker.js", kokoroPath = "kokoroWorker.js") {
  path = "piper/worker.js";
  kokoroPath = "piper/kokoroWorker.js";

  if (kokoroWorker && kokoroWorkerPath2 != kokoroPath) {
    kokoroWorker.terminate();
    kokoroWorker = null;
  }

  kokoroWorkerPath2 = kokoroPath;
  const receivedText = message.data;
  const start = performance.now();

  let isKokoroSpeaking = false;

  let kokoroJsonData = null;
  if (message?.onnxVoiceList?.jsonPath && message.onnxVoiceList.jsonPath.trim().startsWith("{")) {
    isKokoroSpeaking = true;
    kokoroJsonData = JSON.parse(message.onnxVoiceList.jsonPath);
  }


  if (isKokoroSpeaking) {
    const normalizedData = normalizeKeys2(kokoroJsonData);
    const chunkSize = message?.cut_it_short? 500 : Math.min(normalizedData.chunksize || 120, 500);
    

    const chunks = chunkTextWithIndices(receivedText, chunkSize);
    //const allSentences = chunks.map((c) => c.text);
    const allDelimiterPositions = chunks.map((chunk) => chunk.startIndex);
    let allSentences = [];
    for (let i = 0; i < allDelimiterPositions.length; i++) {
      let start = allDelimiterPositions[i];
      let end = i + 1 < allDelimiterPositions.length ? allDelimiterPositions[i + 1] : receivedText.length;

      let sentence = receivedText.substring(start, end);
      allSentences.push(sentence);
    }

    return await runKokoroWorker2(message, kokoroJsonData, allSentences, allDelimiterPositions, chrome.runtime.getURL("piper/"));
  }
}

let kokoroWorker;

function runKokoroWorker2(message, kokoroJsonData, allSentences, allDelimiterPositions, passedInWasmPath) {
  if (!kokoroWorker) {
    //kokoroWorker = new Worker(kokoroWorkerPath2);
    kokoroWorker = new Worker(chrome.runtime.getURL(kokoroWorkerPath2));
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
