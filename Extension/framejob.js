
window.addEventListener("message", async (e) => {
    if (e.origin !== location.origin) return;

    if (e.data.task === "startProcessing") {
      const inputData = e.data;
      // Simulate WebGPU-heavy work or audio generation
      getAudio(inputData);
      // Send back ArrayBuffer (simulate MP3 data)
      
    }
    if (e.data.task === "stopProcessing") {
        terminateAudioWorker();   
    }

  });

function terminateAudioWorker() {
    kokoroWorker.terminate();
    kokoroWorker = null;
}

let kokoroWorker;
async function getAudio( data ) {
  //paragraphs, onnxVoiceListItem, speed, voice_hash, data, kokoroJsonData

  if (!kokoroWorker) {
    //kokoroWorker = new Worker(kokoroWorkerPath2);
    let kokoroWorkerPath = "piper/kokoroWorker.js";
    kokoroWorker = new Worker(chrome.runtime.getURL(kokoroWorkerPath));
  }

  let passedInWasmPath = chrome.runtime.getURL("piper/");
  const message = {
    message: { cut_it_short: true, speed:data.speed, voice_hash:data.hashvoiceIndex },
    kokoroJsonData:data.kokoroJsonData,
    allSentences:data.paragraphs,
    allDelimiterPositions:"",
    passedInWasmPath
  };

  kokoroWorker.postMessage(message);
    kokoroWorker.onmessage = (e) => {
       parent.postMessage({
                            task: "processingDone",
                            audio: e.data.audio.audio,               // Float32Array
                            sampling_rate: e.data.sampling_rate,
                            index: e.data.index,
                            }, location.origin, [e.data.audio.audio.buffer]);

        // const response = e.data;
        // //console.log( response );
        // data.durationInSeconds = response.audio.audio.length / response.sampling_rate;
        // processAudioWorker(response, response.index, false, "", data);
        
    };

  return null; // or throw an error if appropriate
}