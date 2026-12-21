let allOriginalSentences;
let global_data;
var _globalLinkedList = null;

var replaceDictionary = {
    "[\u0300-\u036f]": "",
    "[\u201C\u201D]": '"',
  };
  
  var eraseDictionary = {};
  var domain;

let indexHasbeenReset = false;
let totalduration = 0;
var currentIndex = 0;
let audioContext = null;
let lastRound = 0;
let global_mp3Data = [];
let global_mp3Blob = null;
let mp3encoder = null;
let totalSamples = 0;
let durationInSecondsArray = [];
let selected_paragraph = -1;

let audioBlobs = [];
let audioDurationOffset = [];
var paragraphs = "";

var totalIndexcount;
var indexCounter;
var timer;

let isPaused = false;
let resolveResume = null;

const numberWordRegex = /\b[\p{L}\p{N}.,_-]*\p{N}[\p{L}\p{N}.,_-]*\b/gu;


chrome.runtime.sendMessage({ type: "getSelectedText" }, (response) => {
    document.getElementById("inputText").value = response.lastSelectedText;
});

function populateDropdown(namesArray) {
  const dropdown = document.getElementById("speaker_id");
  // Clear existing options
  dropdown.innerHTML = "";

  // Add names from the array to the dropdown
  namesArray.forEach((name, index) => {
    const option = document.createElement("option");
    option.value = name;
    option.text = `${index}. ${name}`;
    dropdown.add(option);
  });
}

// Example usage:
const namesArray = ["af_alloy", "af_aoede", "af_bella", "af_heart", "af_jessica", "af_kore", "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky", "am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck", "am_santa", "bf_alice", "bf_emma", "bf_isabella", "bf_lily", "bm_daniel", "bm_fable", "bm_george", "bm_lewis"];
populateDropdown(namesArray);


function togglePause() {
  isPaused = !isPaused;
  const btn = document.getElementById("btnGenerate");
  if( kokoroWorker ){
    kokoroWorker.postMessage({ command: isPaused ? "pause" : "resume" });
  }else{
    if (!isPaused && resolveResume) {
      resolveResume();
      resolveResume = null;
    }
  }
  
  btn.textContent = isPaused ? "Resume Generating" : "Pause Generating";
}

const serverAddress = window.location.origin; // Get the current server's address


function startGeneratingAnimation(buttonElement, originalHTML) {
  //buttonElement.disabled = true;
  //buttonElement.innerText = "Generating...";


  // buttonElement.innerHTML = `
  //     <svg class="icon" style="margin-right: 8px; animation: spin 1s linear infinite;" viewBox="0 0 24 24">
  //         <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  //     </svg>
  //     Generating...
  // `;

    //this keeps the animation going when others are disabled, didn't work out well for the gpu load.
    //   <svg class="icon no-disable" style="margin-right: 8px; animation: spin 1s linear infinite;" viewBox="0 0 24 24">
    //   <path class="no-disable" d="M21 12a9 9 0 1 1-6.219-8.56"/>
    // </svg>
    // Generating...
    // `;


}

function stopGeneratingAnimation(buttonElement, originalHTML) {
  buttonElement.disabled = false;
  buttonElement.innerHTML = originalHTML;
}


let originalBtnHTML; 
async function synthesize() {

  

  let inputText = document.getElementById("inputText").value;
  if( inputText.trim() == "" ){
    return;
  }

  let audio = document.getElementById('singlePlayer');
  if( audio ){
    audio.remove();
  }

  indexHasbeenReset = true;
  totalduration = 0;
  let btnGenerate =  document.getElementById("btnGenerate");


  originalBtnHTML = btnGenerate.innerHTML; 
  startGeneratingAnimation(btnGenerate, originalBtnHTML);
  //btnGenerate.disabled = true;

  loadPresets();

  audioDurationOffset = [];
  audioBlobs = []; // Clear previous audio blobs
  global_mp3Data = []; // Clear all global mp3 data
  mp3encoder = null; // reset the encoder to null
  totalSamples = 0;
  durationInSecondsArray = [];
  selected_paragraph = -1;
  const { onnxVoiceListItem, speed } = await getVoiceData();


  // Replace variations of single quotes with a standard single quote
  inputText = inputText.replace(/[\u2018\u2019\u201A]/g, "'");
  // Replace variations of double quotes with a standard double quote
  inputText = inputText.replace(/[\u201C\u201D\u201E]/g, '"');
  let originalText = inputText;

  _globalLinkedList = new LinkedList();
  insertListToTail( inputText );

  replaceValuesInList( _globalLinkedList )
  inputText = eraseWords(_globalLinkedList.giveMeTheString() );

  //inputText = replaceNumbers(inputText);
  //paragraphs = inputText.split(/\n\s*\n/).map((paragraph) => paragraph.trim());

  let isKokoroSpeaking = false;

  let kokoroJsonData = null;
  if (onnxVoiceListItem?.jsonPath && onnxVoiceListItem?.jsonPath?.trim().startsWith("{")) {
    isKokoroSpeaking = true;
    kokoroJsonData = JSON.parse(onnxVoiceListItem.jsonPath);
  }else{
    // document.getElementById("demoTitle").innerHTML = "Requires - Kokoro WebGPU Voice";
    // return;
  }

  const normalizedData = normalizeKeys2(kokoroJsonData);
  let chunkSize = Math.min(normalizedData.chunksize || 120, 500);

  if( !isKokoroSpeaking  ){
    chunkSize = 500;
  }
  const chunks = chunkTextWithIndices(inputText, chunkSize);

  //const allSentences = chunks.map((c) => c.text);

const allDelimiterPositions = chunks.map((chunk) => chunk.startIndex);
  let allSentences = [];
  allOriginalSentences = [];


var current = _globalLinkedList?.next;
let currentLinkedListIndex = 0;
currentIndex = 0;

for (let i = 0; i < allDelimiterPositions.length; i++) {
  let newStart = allDelimiterPositions[i];
  let newEnd = i + 1 < allDelimiterPositions.length ? allDelimiterPositions[i + 1] : inputText.length;

  let sentence = inputText.substring(newStart, newEnd);
  allSentences.push(sentence);

  // Advance to linkedListStart
  while (current && currentLinkedListIndex < newStart) {
    if (current.next != null) {
        current = current.next;
        currentLinkedListIndex++;
    } else {
        break;
    }
  }
  let linkedListStartIndex = current.realIndex;

  let addone = 0;
  while (current && currentLinkedListIndex < newEnd) {
    if (current.next != null) {
        current = current.next;
        currentLinkedListIndex++;
    } else {
        addone = 1;
        break;
    }
  }
  let endLocation = current.realIndex + addone;
  if( current.lastIndex != null && current.lastIndex > 0 ){
    if( current.lastIndex != endLocation){
      endLocation = current.lastIndex + 1;
    }
  }
  let linkedListEndIndex = endLocation


  let originalSentence = originalText.substring(linkedListStartIndex, linkedListEndIndex);
  allOriginalSentences.push(originalSentence);
}

  paragraphs = allSentences;

  // Set the modified value back to the input field
  const input = document.getElementById("inputText");
  input.value = allOriginalSentences.join("");
  input.scrollTop = 0;


  // pause for debugging
  // btnGenerate.disabled = false;
  // return; 

  

  const _speakerId = document.getElementById("speaker_id").selectedIndex;
  const _languageId = "en";

  document.getElementById("demoTitle").innerHTML = "There are " + paragraphs.length + " segments";
  document.title = "ReadX TTS, Len:" + paragraphs.length;

  // Clear previous output
  document.getElementById("outputContainer").innerHTML = "";
  document.getElementById("mp3outputContainer").innerHTML = "";

  let chkOutput = document.getElementById("chkOutput").checked;

  !chkOutput && createSingleAudioPlayer();
  chkOutput && durationInSecondsArray.push(0);
  timer = createTimer();
  timer(); // Starts the timer and logs the start time

  // Synthesize each paragraph sequentially

  let result = splitParagraphsTgetVoiceHash( paragraphs, allOriginalSentences );
  paragraphs = result.paragraphs;
  allOriginalSentences = result.allOriginalSentences;
  hashvoiceIndex = result.voiceIndex;

  const filteredSentences = [];
  const filteredVoices = [];
  
  for (let i = 0; i < allOriginalSentences.length; i++) {
    if (allOriginalSentences[i].trim() !== "") {
      filteredSentences.push(allOriginalSentences[i]);
      filteredVoices.push(hashvoiceIndex[i]);
    }
  }
  
  allOriginalSentences = filteredSentences;
  hashvoiceIndex = filteredVoices;
  paragraphs = paragraphs.filter(s => s.trim() !== "");

  indexCounter = 0;
  totalIndexcount = paragraphs.length;

  let headerTitle = document.getElementById("header-title" );

  if( isKokoroSpeaking ){
    headerTitle.innerText = "ReadX - Kokoro TTS"
  }else{
    if( onnxVoiceListItem ){
      headerTitle.innerText = "ReadX - " + onnxVoiceListItem.voiceName.substring(9).trim() + " TTS"
    }else{
      headerTitle.innerText = "Invalid Voice selection";
      return;
    }
  }

    if( paragraphs.length > 0 ) { 
    let index = 0;

    const paragraph =  paragraphs[index];
    const originalSentence =allOriginalSentences[index];
    let text = paragraph;
    let speakerId = _speakerId;
    let languageId = _languageId;
    

    let data = { text, originalSentence:allOriginalSentences, speakerId: _speakerId, languageId: _languageId, blobIndex: audioBlobs.length, index };

    // let result = customVoice(text, speakerId, languageId);

    // speakerId = result.speakerId;
    // languageId = result.languageId;
    // text = result.text;

    //text = encodeURIComponent(text);
    let str_speakerId = speakerId;
    speakerId = encodeURIComponent(speakerId);
    languageId = encodeURIComponent(languageId);
    const btn = document.getElementById("btnGenerate");
    // Switch button to Pause mode
    btn.textContent = "Pause Generating";
    btn.removeEventListener("click", synthesize);
    btn.addEventListener("click", togglePause);

    try {
        // Sending request to server
      data.isKokoroSpeaking = isKokoroSpeaking;
      if( !isKokoroSpeaking ){
      
        fetchAndProcess(index, paragraphs, allOriginalSentences, _speakerId, chkOutput, audioBlobs, onnxVoiceListItem, _languageId, isKokoroSpeaking);

      }else{

        document.querySelector('.progress').classList.add('paused');
        
        getAudio( paragraphs , onnxVoiceListItem, speed, hashvoiceIndex, data, kokoroJsonData );
        global_data = data;
        // data.durationInSeconds = response.durationSeconds;
        // processAudioWorker(response, index, chkOutput, str_speakerId, data);
      }

    } catch (error) {
      document.title = "ReadX TTS, Len:" + (index + 1) + "/" + paragraphs.length;
      displayAudio(index, str_speakerId, audioBlobs.length - 1, true, data);
      console.error("Error:", error);
    }
  }

}

function modifyJsonString(template, userText) {
  const safeUserText = JSON.stringify(userText).slice(1, -1); // Avoid extra quotes around the text
  // Replace the placeholder `{TEXT}` with the actual user text
  let modifiedString = template.replace("{TEXT}", safeUserText);
  return JSON.parse(modifiedString);
}


async function fetchAndProcess(index, paragraphs, allOriginalSentences, _speakerId, chkOutput, audioBlobs, onnxVoiceListItem, _languageId, isKokoroSpeaking) {


  if (isPaused) await new Promise(r => resolveResume = r);

  const paragraph = paragraphs[index];
  let response;
  const cleaned = paragraph.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  const aiparams = onnxVoiceListItem.aiparams?.trim();

  //const url = `${onnxVoiceListItem.aiserver}${encodeURIComponent(cleaned)}${onnxVoiceListItem.aiparams}`;

  if (aiparams?.startsWith('{')) {
    // aiparams is JSON — send as POST with JSON body
    const params = modifyJsonString( aiparams, cleaned );
    response = await fetch(onnxVoiceListItem.aiserver, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } else {
    // aiparams is a query string — use original GET approach
    const url = `${onnxVoiceListItem.aiserver}${encodeURIComponent(cleaned)}${aiparams}`;
    response = await fetch(url);
  }


  if (!response.ok) {
    console.error(`HTTP error! Status: ${response.status}`);
    return;
  }

  const reader = response.body.getReader();
  const chunks = [];

  // Wait only for first chunk
  const { value, done } = await reader.read();

  if (value && value.length) {
    chunks.push(value);
    
    // Start next fetch without awaiting it
    if (index + 1 < paragraphs.length) {
      fetchAndProcess(index + 1, paragraphs, allOriginalSentences, _speakerId, chkOutput, audioBlobs, onnxVoiceListItem, _languageId, isKokoroSpeaking);
    }else{

      // Restore button when done
      isPaused = false;
      resolveResume = null;
      const btn = document.getElementById("btnGenerate");
      btn.textContent = "GENERATE AUDIO";
      btn.removeEventListener("click", togglePause);
      btn.addEventListener("click", synthesize);
    }
  }

  // Continue reading the rest without blocking next fetch
  while (!done) {
    const { value: nextVal, done: nextDone } = await reader.read();
    if (nextVal) chunks.push(nextVal);
    if (nextDone) break;
  }

  // Now process full data
  const contentType = response.headers.get("Content-Type");

 
  //const blob = chunks;
  let mp3blob;
  let duration;

  if (contentType && contentType.includes("application/json")) {
    // Parse JSON from collected chunks
    const text = await new Blob(chunks).text();
    const responseData = JSON.parse(text);
    const audioBase64 = findAudioBase64String(responseData);
  
    if (!audioBase64) {
      console.error("No audio base64 found in JSON response:", responseData);
      return;
    }
  
    const base64Data = audioBase64.startsWith("data:audio/mp3;base64,")
      ? audioBase64.split(",")[1]
      : audioBase64;
  
    const arrayBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0)).buffer;
    mp3blob = [arrayBuffer];

    if (!audioContext || audioContext.state === "closed") {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));
    // Here is your duration! (in seconds)
    duration = audioBuffer.duration;
  
  }else{ 

    const blob = new Blob(chunks, { type: contentType });
    if (contentType && contentType.includes("audio/mpeg")) {
      const arrayBuffer = await blob.arrayBuffer();
      mp3blob = [arrayBuffer];

      if (!audioContext || audioContext.state === "closed") {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      
    } else {
      mp3blob = await convertBlobToMp3(blob, chkOutput);
    }

    const combinedBlob = new Blob(mp3blob, { type: 'audio/mp3' });
    duration = await getMp3DurationFromBlob(combinedBlob);

  }




  const data = {
    text: paragraph,
    originalSentence: allOriginalSentences, 
    speakerId: _speakerId,
    languageId: _languageId,
    blobIndex: audioBlobs.length,
    index,
    isKokoroSpeaking,
    durationInSeconds: duration,
  };

  processAudio(index, chkOutput, _speakerId, data, mp3blob);
}


async function getMp3DurationFromBlob(combinedBlob) {

  const arrayBuffer = await combinedBlob.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  const duration = audioBuffer.duration;
  return duration;

}

function findAudioBase64String(jsonObj) {
  const base64Regex = /^data:audio\/\w+;base64,[A-Za-z0-9+/]+={0,2}$|^[A-Za-z0-9+/]+={0,2}$/;
  let foundBase64 = null;
  function search(obj) {
    if (typeof obj === "string" && base64Regex.test(obj)) {
      // Update foundBase64 only if it's a longer valid Base64 string
      if (!foundBase64 || obj.length > foundBase64.length) {
        foundBase64 = obj;
      }
    } else if (Array.isArray(obj)) {
      obj.forEach((item) => search(item));
    } else if (typeof obj === "object" && obj !== null) {
      Object.values(obj).forEach((value) => search(value));
    }
  }
  search(jsonObj);
  return foundBase64;
}

async function getMp3DurationFromBlob2(blob) {

  const arrayBuffer = await blob.arrayBuffer();
  const dataView = new DataView(arrayBuffer);
  let offset = 0;
  let frameCount = 0;
  let sampleRate = 0;
  let isMono = false; // Track if audio is mono

  // Skip ID3v2 tag
  if (dataView.getUint8(0) === 0x49 && dataView.getUint8(1) === 0x44 && dataView.getUint8(2) === 0x33) {
    const id3Size = ((dataView.getUint8(6) & 0x7f) << 21) |
                    ((dataView.getUint8(7) & 0x7f) << 14) |
                    ((dataView.getUint8(8) & 0x7f) << 7) |
                    (dataView.getUint8(9) & 0x7f);
    offset = 10 + id3Size;
  }

  // Count all frames
  while (offset < dataView.byteLength - 4) {
    if (dataView.getUint8(offset) === 0xFF && (dataView.getUint8(offset + 1) & 0xE0) === 0xE0) {
      const header = dataView.getUint32(offset, false);

      const bitrateIndex = (header >> 12) & 0x0F;
      const sampleRateIndex = (header >> 10) & 0x03;
      const padding = (header >> 9) & 0x01;

      // ✅ Add this line: Get channel mode
      const channelMode = (header >> 19) & 0x03;

      if (bitrateIndex === 0 || bitrateIndex === 15 || sampleRateIndex === 3) {
        offset++;
        continue;
      }

      const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
      const sampleRates = [44100, 48000, 32000];

      const bitrate = bitrates[bitrateIndex] * 1000;
      const currentSampleRate = sampleRates[sampleRateIndex];

      if (bitrate && currentSampleRate) {
        if (sampleRate === 0) {
          sampleRate = currentSampleRate;
          // ✅ Set isMono based on first valid frame
          isMono = (channelMode === 3);
        }

        const frameLength = Math.floor(144 * bitrate / currentSampleRate + padding);
        frameCount++;
        offset += frameLength;
      } else {
        offset++;
      }
    } else {
      offset++;
    }
  }

  if (frameCount === 0 || sampleRate === 0) {
    throw new Error("No valid MP3 frames found");
  }

  const totalSamples = frameCount * 1152;
  let duration = totalSamples / sampleRate;

  // ✅ Multiply duration by 2 if mono
  //if (isMono) {
    duration *= 2;
  //}

  return duration;
}

function splitParagraphsTgetVoiceHash(paragraphs, allOriginalSentences) {
  const names = ["af_heart", "af_alloy", "af_aoede", "af_bella", "af_jessica", "af_kore", "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky", "am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck", "am_santa", "bf_alice", "bf_emma", "bf_isabella", "bf_lily", "bm_daniel", "bm_fable", "bm_george", "bm_lewis"];
  
  const nameSet = new Set(names);
  const resultParagraphs = [];
  const resultSentences = [];
  const voiceIndex = [];
  
  // Helper function to find voice tags in text
  function findVoiceTags(text) {
    const regex = /<name>([^<>\s]+)<\/name>/g;
    const tags = [];
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      const voiceName = match[1];
      if (nameSet.has(voiceName)) {
        tags.push({
          name: voiceName,
          index: names.indexOf(voiceName) + 1, // 1-based index
          position: match.index,
          fullMatch: match[0]
        });
      }
    }
    
    return tags;
  }
  
  // Helper function to split text by voice tags
  function splitByVoiceTags(text) {
    const tags = findVoiceTags(text);
    
    if (tags.length === 0) {
      return [{
        text: text,
        voiceIndex: -1 // default voice index
      }];
    }
    
    const segments = [];
    let currentPos = 0;
    
    // Add initial segment if text doesn't start with a tag
    if (tags[0].position > 0) {
      segments.push({
        text: text.substring(0, tags[0].position),
        voiceIndex: -1 // default voice index
      });
    }
    
    // Process each tag
    for (let i = 0; i < tags.length; i++) {
      const currentTag = tags[i];
      const nextTag = tags[i + 1];
      
      // Start position is after the current tag
      const startPos = currentTag.position + currentTag.fullMatch.length;
      // End position is at the next tag or end of text
      const endPos = nextTag ? nextTag.position : text.length;
      
      const segmentText = text.substring(startPos, endPos);
      
      if (segmentText.length > 0) {
        segments.push({
          text: segmentText,
          voiceIndex: currentTag.index
        });
      }
    }
    
    return segments;
  }
  
  // Process paragraphs
  for (let i = 0; i < paragraphs.length; i++) {
    const segments = splitByVoiceTags(paragraphs[i]);
    
    for (const segment of segments) {
      resultParagraphs.push(segment.text);
      voiceIndex.push(segment.voiceIndex);
    }
  }
  
  // Process sentences
  for (let i = 0; i < allOriginalSentences.length; i++) {
    const segments = splitByVoiceTags(allOriginalSentences[i]);
    
    for (const segment of segments) {
      resultSentences.push(segment.text);
    }
  }
  
  return {
    paragraphs: resultParagraphs,
    allOriginalSentences: resultSentences,
    voiceIndex: voiceIndex
  };
}


let audioWorker;
let isBusy = false;
async function processAudioWorker(response, index, chkOutput, str_speakerId, data) {


  while (isBusy) await new Promise(r => setTimeout(r, 10));
  isBusy = true;
  

  let mp3blob;
  try {
    const lameminurl = chrome.runtime.getURL('lamemin.js');

    if (!audioWorker) {
      audioWorker = new Worker(chrome.runtime.getURL('piper/audioWorker.js'));
    }
    
      mp3blob = await new Promise((resolve, reject) => {
      const handleMessage = (e) => {
        resolve(e.data);
        audioWorker.removeEventListener('message', handleMessage);
      };

      audioWorker.addEventListener('message', handleMessage);
      audioWorker.onerror = reject;

      audioWorker.postMessage({
        resAudio: response.audio.audio,
        lameminurl,
        resSampleRate: response.sampling_rate,
        chkOutput
      });
    });

  } finally {
    isBusy = false;
  }
  
  processAudio(index, chkOutput, str_speakerId, data, mp3blob);
  
}

// function processQueue() {
//   for (const item of audioQueue) {
//     displayAudio( item.index, item.str_speakerId, item.index, false, item.data);
//   }
// }


let audioQueue = [];
async function processAudio(index, chkOutput, str_speakerId, data, mp3blob) {

  document.title = "ReadX TTS, Len:" + (index + 1) + "/" + paragraphs.length;
  let playPauseBtn = document.getElementById("playPause");
  let mergeAudio = document.getElementById("mergeAudio");

  if (chkOutput == false) {
    playPauseBtn.disabled = false;
    //mergeAudio.disabled = false;
    audioBlobs[index] = mp3blob; // assign by index

    displayAudio(index, str_speakerId, index, false, data);
    // audioQueue.push({index, str_speakerId, index, chkOutput , data });
    // if( ( index % 25 == 0 && index > 0 ) || data.originalSentence.length - 1 == index ){
    //   processQueue();
    //   audioQueue = [];
    // }

    if( index == 0 ){
      setMp3Blob(audioBlobs[index]);
      initPlayerVariables();

      const audioElement = document.querySelector('.audio-player');
      const playBtn = audioElement.querySelector(".controls .toggle-play");
      playBtn.classList.remove("disabled");
    }

  } else {
    playPauseBtn.disabled = true;
    mergeAudio.disabled = true;
  }

  indexCounter++;
  if (totalIndexcount == indexCounter) {
    cleanupAudioContext();
    if( data.isKokoroSpeaking  ){
      terminateAudioWorker();
      // const iframe = document.getElementById("framejob");
      // iframe.contentWindow.postMessage({ task: "stopProcessing" }, location.origin);
    }
    mergeAudio.disabled = false;
    let btnGenerate =  document.getElementById("btnGenerate");
    btnGenerate.disabled = false;
    stopGeneratingAnimation(btnGenerate, originalBtnHTML);

    timer();
  }
}

function normalizeKeys2(obj) {
  const normalized = {};
  for (const key in obj) {
    normalized[key.toLowerCase()] = obj[key];
  }
  return normalized;
}


function terminateAudioWorker() {
  audioWorker.terminate();
  audioWorker = null;

  kokoroWorker.terminate();
  kokoroWorker = null;

  // requestAnimationFrame(() => {
  //   document.body.classList.remove('no-gpu-effects');
  // });

  //uncomment this to bring back animations, might not want because it uses GPU
  //document.querySelector('.progress').classList.remove('paused');

}

function createTimer() {
  let startTime = null;

  return function () {
    if (startTime === null) {
      // First call: record the start time
      startTime = Date.now();
      console.log("Timer started at:", new Date(startTime).toLocaleTimeString());
    } else {
      // Second call: calculate elapsed time, log it, and reset the timer
      const endTime = Date.now();
      const elapsed = endTime - startTime;
      console.log(`Elapsed time: ${(elapsed / 1000).toFixed(2)} seconds`);
      startTime = null; // Reset for the next measurement
    }
  };
}

function cleanupAudioContext() {
  if (audioContext) {
    // Close the AudioContext to release resources
    audioContext
      .close()
      .then(() => {
        audioContext = null; // Reset the variable to null after closing
      })
      .catch((err) => {
        console.error("Failed to close AudioContext:", err);
      });
  }
}

function customVoice(text, speakerId, languageId) {
  const pattern = /<((?:v=\d+|lan=\w+)(?:\s+(?:v=\d+|lan=\w+))?)>/;
  const match = text.match(pattern);

  if (match) {
    const innerText = match[1];
    const speakerPattern = /v=(\d+)/;
    const languagePattern = /lan=(\w+)/;

    const speakerMatch = innerText.match(speakerPattern);
    const languageMatch = innerText.match(languagePattern);

    if (speakerMatch) {
      speakerId = parseInt(speakerMatch[1]);
    }

    if (languageMatch) {
      languageId = languageMatch[1];
    }

    const modifiedText = text.replace(pattern, "").trim();

    return {
      text: modifiedText,
      speakerId,
      languageId,
    };
  }

  return {
    text,
    speakerId,
    languageId,
  };
}

function setMp3Blob(mp3Data) {
  global_mp3Blob = new Blob(mp3Data, { type: "audio/mp3" });
}

function craeteAudioPlayerGUI(){

    // Create a container
  const container = document.createElement('div');
  container.style.width = '50px';
  container.style.height = '50px';
  document.body.appendChild(container);

  // Create audio player
  const audioPlayer = document.createElement('div');
  audioPlayer.className = 'audio-player';

  //TimelineHolder
  const timelineholder = document.createElement('div');
  timelineholder.className = 'timelineholder'

  // Timeline
  const timeline = document.createElement('div');
  timeline.className = 'timeline';
  const progress = document.createElement('div');
  progress.className = 'progress';
  timeline.appendChild(progress);
  timelineholder.appendChild(timeline);
  audioPlayer.appendChild(timelineholder);

  // Controls
  const controls = document.createElement('div');
  controls.className = 'controls';

  // Play button
  const playContainer = document.createElement('div');
  playContainer.className = 'play-container';
  const togglePlay = document.createElement('div');
  togglePlay.className = 'toggle-play play';
  playContainer.appendChild(togglePlay);
  controls.appendChild(playContainer);

  // Time display
  const time = document.createElement('div');
  time.className = 'time';
  const current = document.createElement('div');
  current.className = 'current';
  current.textContent = '0:00';
  const divider = document.createElement('div');
  divider.className = 'divider';
  divider.textContent = '/';
  const length = document.createElement('div');
  length.className = 'length';
  time.appendChild(current);
  time.appendChild(divider);
  time.appendChild(length);
  controls.appendChild(time);

  // Song name
  const name = document.createElement('div');
  name.className = 'name';
  name.textContent = 'ReadX - Kokoro';
  controls.appendChild(name);

  // Volume controls
  const volumeContainer = document.createElement('div');
  volumeContainer.className = 'volume-container';

  const volumeButton = document.createElement('div');
  volumeButton.className = 'volume-button';
  
  
  // const volumeIcon = document.createElement('div');
  // volumeIcon.className = 'volume icono-volumeMedium';
  const volumeIcon = document.createElement('div');
  volumeIcon.className = 'volume';
  volumeIcon.textContent = '🔊'; // Unicode volume icon
  volumeIcon.style.fontSize = '16px';


  volumeButton.appendChild(volumeIcon);
  volumeContainer.appendChild(volumeButton);

  const volumeSlider = document.createElement('div');
  volumeSlider.className = 'volume-slider';
  const volumePercentage = document.createElement('div');
  volumePercentage.className = 'volume-percentage';
  volumeSlider.appendChild(volumePercentage);
  volumeContainer.appendChild(volumeSlider);

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const speedControl = document.createElement("div");
  speedControl.className = "speed-control";

  const speedBtn = document.createElement("button");
  speedBtn.className = "speed-btn";
  speedBtn.id = "speedBtn";
  speedBtn.textContent = "1x";
  speedControl.appendChild(speedBtn);

  const speedDropdown = document.createElement("div");
  speedDropdown.className = "speed-dropdown";
  speedDropdown.id = "speedDropdown";

  speeds.forEach(speed => {
    const btn = document.createElement("button");
    btn.className = "speed-option";
    btn.dataset.speed = speed;
    btn.textContent = `${speed}x`;
    if (speed === 1) btn.classList.add("active");
    speedDropdown.appendChild(btn);
  });

  speedControl.appendChild(speedDropdown);
  
  controls.appendChild(volumeContainer);
  controls.appendChild( speedControl );
  audioPlayer.appendChild(controls);

  return audioPlayer;

}

let savedAudioVolume = 0.75;
let currentSpeed = 1;
function initPlayerVariables(){

  const audioPlayer = document.querySelector(".audio-player");
  let audio = document.getElementById('singlePlayer');


  if( audio ){
    audio.volume = 0.75;
    savedAudioVolume = 0.75;
    currentSpeed = 1;
    audio.playbackRate = 1;
  } else  {
    audio = new Audio();
    audio.style.display = "none";
    audio.id = 'singlePlayer';
    document.body.appendChild(audio);
  }

  audio.src = URL.createObjectURL(global_mp3Blob);

  audio.addEventListener(
    "loadeddata",
    () => {
      audioPlayer.querySelector(".time .length").textContent = getTimeCodeFromNum(
        totalduration /*audio.duration*/
      );
      audio.volume = savedAudioVolume;
    },
    false
  );

  //click on timeline to skip around
  const timeline = audioPlayer.querySelector(".timeline");
  timeline.addEventListener("click", e => {
    const timelineWidth = window.getComputedStyle(timeline).width;
    const timeToSeek = e.offsetX / parseInt(timelineWidth) * audio.duration;
    audio.currentTime = timeToSeek;
  }, false);

  //click volume slider to change volume
  const volumeSlider = audioPlayer.querySelector(".controls .volume-slider");
  volumeSlider.addEventListener('click', e => {
    const sliderWidth = window.getComputedStyle(volumeSlider).width;
    const newVolume = e.offsetX / parseInt(sliderWidth);
    audio.volume = newVolume;
    savedAudioVolume = newVolume;
    audioPlayer.querySelector(".controls .volume-percentage").style.width = newVolume * 100 + '%';
  }, false)

  audio.addEventListener('timeupdate', () => {
    const progressBar = audioPlayer.querySelector(".progress");
    const currentTimeEl = audioPlayer.querySelector(".time .current");
    
    if (audio.duration) {
      const progress = (audio.currentTime / audio.duration) * 100;
      progressBar.style.width = progress + "%";
      currentTimeEl.textContent = getTimeCodeFromNum(audio.currentTime + audioDurationOffset[currentIndex]);
    }
  });

  //toggle between playing and pausing on button click
  const playBtn = audioPlayer.querySelector(".controls .toggle-play");
  playBtn.addEventListener(
    "click",
    () => {
      if (audio.paused) {
        playBtn.classList.remove("play");
        playBtn.classList.add("pause");
        audio.play();
        selectCurrentAudioListItem( currentIndex );
      } else {
        playBtn.classList.remove("pause");
        playBtn.classList.add("play");
        audio.pause();
      }
    },
    false
  );

  audioPlayer.querySelector(".volume-button").addEventListener("click", () => {
    const volumeEl = audioPlayer.querySelector(".volume-container .volume");
    audio.muted = !audio.muted;
    volumeEl.textContent = audio.muted ? '🔇' : '🔊';
  });

  const speedBtn = document.getElementById('speedBtn');
  const speedDropdown = document.getElementById('speedDropdown');
  const speedOptions = document.querySelectorAll('.speed-option');
  

  // Speed control functionality
  speedBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    speedDropdown.classList.toggle('show');
  });

  // Close speed dropdown when clicking outside
  document.addEventListener('click', (e) => {
      if (!speedBtn.contains(e.target) && !speedDropdown.contains(e.target)) {
          speedDropdown.classList.remove('show');
      }
    });

  // Speed option selection
  speedOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        const speed = parseFloat(e.target.dataset.speed);
        currentSpeed = speed;
        audio.playbackRate = speed;
        speedBtn.textContent = `${speed}x`;
        
        // Update active state
        speedOptions.forEach(opt => opt.classList.remove('active'));
        e.target.classList.add('active');
        
        speedDropdown.classList.remove('show');
    });
  });


}

  //turn 128 seconds into 2:08
  function getTimeCodeFromNum(num) {
    let seconds = parseInt(num);
    let minutes = parseInt(seconds / 60);
    seconds -= minutes * 60;
    const hours = parseInt(minutes / 60);
    minutes -= hours * 60;

    if (hours === 0) return `${minutes}:${String(seconds % 60).padStart(2, 0)}`;
    return `${String(hours).padStart(2, 0)}:${minutes}:${String(
      seconds % 60
    ).padStart(2, 0)}`;
  }

function createSingleAudioPlayer() {
  const audioElement = craeteAudioPlayerGUI();

  const playBtn = audioElement.querySelector(".controls .toggle-play");
  playBtn.classList.add('disabled');


  let audio = document.getElementById('singlePlayer');
  if (!audio) {
    audio = new Audio();
    audio.style.display = "none";
    audio.id = 'singlePlayer';
    document.body.appendChild(audio);
  }



  // audioElement.id = `singlePlayer`;
  // audioElement.number = 0;
  // audioElement.controls = true;

  outputContainer.appendChild(document.createElement("br"));
  outputContainer.appendChild(audioElement);
  outputContainer.appendChild(document.createElement("br"));

  audio.addEventListener("ended", function () {
    if (audioBlobs[currentIndex + 1] != null) {
      currentIndex = currentIndex + 1;
      setMp3Blob(audioBlobs[currentIndex]);
      singlePlayer.src = URL.createObjectURL(global_mp3Blob);
      togglePlayPause(singlePlayer);
    } else {
      // No next element, stop playback or do nothing
      // Optionally clear highlight or keep last item selected
    }

    
    // Update highlight regardless
    const audioListContainer = document.getElementById("audioListContainer");
    if (!audioListContainer) return;
    Array.from(audioListContainer.children).forEach((child) => (child.style.backgroundColor = ""));
    selectCurrentAudioListItem(currentIndex);
  });

  audio.addEventListener("play", function () {
    playBtn.classList.remove("play");
    playBtn.classList.add("pause");
    document.getElementById("demoTitle").innerHTML = allOriginalSentences[currentIndex].replace(/</g, "<");
  });

  audio.addEventListener("pause", function () {
    playBtn.classList.remove("pause");
    playBtn.classList.add("play");

   });

  // Set source when file is loaded (autoplay disabled)
  //if( onerror == false ){
  //	audioElement.src = URL.createObjectURL(audioBlobs[blobIndex]); //culprit
  //}
}

function selectCurrentAudioListItem(currentIndex){
const currentItem = audioListContainer.children[currentIndex];
    if (currentItem) {
      currentItem.style.backgroundColor = "#def";
      //currentItem.scrollIntoView({ block: "nearest" });
      //currentItem.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });

      // Scroll within container only
        const containerRect = audioListContainer.getBoundingClientRect();
        const itemRect = currentItem.getBoundingClientRect();
        const containerScrollTop = audioListContainer.scrollTop;

        // Check if item is above the visible area
        if (itemRect.top < containerRect.top) {
        audioListContainer.scrollTop = containerScrollTop - (containerRect.top - itemRect.top);
        }
        // Check if item is below the visible area
        else if (itemRect.bottom > containerRect.bottom) {
        audioListContainer.scrollTop = containerScrollTop + (itemRect.bottom - containerRect.bottom);
        }
    }
}

// Create list container once if not already added


function formatTimeFromSeconds(duration) {
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const seconds = Math.floor(duration % 60).toString().padStart(2, '0');
  
  if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds}`;
  } else {
      return `${minutes}:${seconds}`;
  }
}


let selectedItem = null;

function displayAudio(index, speakerId, blobIndex, onerror = false, data) {

  let audioListContainer = document.getElementById("audioListContainer");
  if (!audioListContainer) {
    audioListContainer = document.createElement("div");
    audioListContainer.id = "audioListContainer";
    audioListContainer.style.overflowY = "auto";
    audioListContainer.style.border = "1px solid #ccc";
    audioListContainer.style.marginTop = "10px";
    document.getElementById("outputContainer").appendChild(audioListContainer);
  }

  const listItem = document.createElement("div");

  let preview = data.originalSentence[index].substring(0, 97);
  if (data.originalSentence[index].length > 97) {
    const lastSpace = preview.lastIndexOf(" ");
    const cutoff = lastSpace > 0 ? lastSpace : 97;
    preview = preview.substring(0, cutoff) + "...";
  }
  listItem.textContent = "[" + formatTimeFromSeconds(totalduration) + "] " + preview;

  audioDurationOffset[index] = totalduration;
  totalduration +=data.durationInSeconds;

  const audioPlayer = document.querySelector(".audio-player");
  audioPlayer.querySelector(".time .length").textContent = getTimeCodeFromNum( totalduration );

  listItem.style.padding = "8px";
  listItem.style.borderBottom = "1px solid #ccc";
  listItem.style.cursor = "pointer";
  listItem.title = "Click to select";

    listItem.addEventListener("click", () => {
    const audioListContainer = document.getElementById("audioListContainer");
    if (!audioListContainer) return;

    // Clear all highlights
    Array.from(audioListContainer.children).forEach(child => {
        child.style.backgroundColor = "";
    });

    // Highlight the clicked item
    listItem.style.backgroundColor = "#def";

    // Update current index and audio
    if( index != currentIndex || indexHasbeenReset ){
      indexHasbeenReset = false;
      currentIndex = index;
      setMp3Blob(audioBlobs[currentIndex]);
      singlePlayer.src = URL.createObjectURL(global_mp3Blob);
    }
    playPause();
    });

  audioListContainer.appendChild(listItem);
  //audioListContainer.style.overflowY = "scroll";
  audioListContainer.style.maxHeight = "200px";
  audioListContainer.style.overflowY = "auto";
}

function playPause() {
  let singlePlayer = document.getElementById("singlePlayer");

  if (singlePlayer.src == "") {
    setMp3Blob(audioBlobs[currentIndex]);
    singlePlayer.src = URL.createObjectURL(global_mp3Blob); //culprit
  }
  togglePlayPause(singlePlayer);
}

function togglePlayPause(audioElement) {
  if (audioElement.paused) {

    audioElement.volume = savedAudioVolume;
    audioElement.playbackRate = currentSpeed;
    audioElement.play();
  } else {
    audioElement.pause();
  }
}

async function mergeAudio() {
  finilizeMergedAudio();
  addMergedMp3ToPage();
}

async function finilizeMergedAudio() {
  const sampleRate = 22050;
  const mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128);
  const finalMp3 = mp3encoder.flush();

  let mergedMp3Data = [];

  for (let i = 0; i < audioBlobs.length; i++) {
    mergedMp3Data.push(...audioBlobs[i]);
  }

  global_mp3Data = mergedMp3Data;
  //global_mp3Data.push(finalMp3);
}

function addMergedMp3ToPage() {
  // Create a Blob from MP3 data
  const mp3Blob = new Blob(global_mp3Data, { type: "audio/mp3" });

  // Append audio element for merged MP3 file
  const mergedAudioElement = document.createElement("audio");
  mergedAudioElement.controls = true;
  mergedAudioElement.src = URL.createObjectURL(mp3Blob);

  if (durationInSecondsArray.length > 0) {
    mergedAudioElement.addEventListener("timeupdate", function () {
      const currentTime = mergedAudioElement.currentTime;

      //preposition I since we're moving by 1 forward, constantly. unless we're not.
      let i = selected_paragraph > 0 ? selected_paragraph : 0;

      //roll back to the beginning if selected_paragraph ahead of time.
      if (durationInSecondsArray[i] > currentTime) {
        i = 0;
      }

      // Determine which chunk is currently playing
      let accumulatedDuration = 0;
      for (; i < durationInSecondsArray.length; i++) {
        accumulatedDuration = durationInSecondsArray[i];
        if (currentTime < accumulatedDuration) {
          if (selected_paragraph != i) {
            document.getElementById("demoTitle").innerHTML = paragraphs[i - 1].replace(/</g, "<");
            selected_paragraph = i;
          }
          break;
        }
      }
    });
  }

  // Display merged audio
  const mp3outputContainer = document.getElementById("mp3outputContainer");
  const mergedAudioLabel = document.createElement("p");
  mergedAudioLabel.textContent = "Merged Audio:";
  mp3outputContainer.appendChild(mergedAudioLabel);
  mp3outputContainer.appendChild(mergedAudioElement);

  addControlButtons();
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


// Create the worker once, outside the function
const mp3Worker = new Worker(chrome.runtime.getURL('mp3worker.js'));


// Pending promise resolver — one encode at a time
let mp3WorkerResolve = null;
mp3Worker.onmessage = function (e) {
  if (mp3WorkerResolve) {
    mp3WorkerResolve(e.data);
    mp3WorkerResolve = null;
  }
};

let mp3Queue = Promise.resolve();

function encodeInWorker(message, transfer) {
  const job = mp3Queue.then(() => new Promise((resolve) => {
    mp3WorkerResolve = resolve;
    mp3Worker.postMessage(message, transfer);
  }));
  mp3Queue = job.catch(() => {});
  return job;
}


async function convertBlobToMp3(blob, mp3Only) {
  const sampleRate = 22050;

  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate });
  }

  // Decoding must stay on main thread — AudioContext is not transferable
  const arrayBuffer = await blob.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

  // Transfer Float32Array to worker (zero-copy via Transferable)
  const channelData = audioBuffer.getChannelData(0);
  const channelDataCopy = channelData.buffer.slice(0); // slice so we can transfer

  const result = await encodeInWorker(
    {
      type: 'encode',
      channelData: new Float32Array(channelDataCopy),
      numberOfChannels: audioBuffer.numberOfChannels,
      sampleRate,
      mp3Only,
    },
    [channelDataCopy]
  );

  if (result.type === 'mp3Only') {
    global_mp3Data.push(result.mp3Buffer);
    totalSamples += result.samplesLength;
    const durationInSeconds = totalSamples / sampleRate;
    durationInSecondsArray.push(durationInSeconds);
    return null;
  }

  return result.mp3Data;
}

function createWavFile(audioBuffer) {
  // Use only the first channel directly
  const monoChannelData = audioBuffer.getChannelData(0);

  const wavBuffer = new ArrayBuffer(44 + monoChannelData.length * 2);
  const view = new DataView(wavBuffer);

  // RIFF header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + monoChannelData.length * 2, true); // Adjust for single channel
  writeString(view, 8, "WAVE");

  // FMT subchunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // Audio format (PCM)
  view.setUint16(22, 1, true); // Number of channels (1 for mono)
  view.setUint32(24, 22050, true); // Sample rate
  view.setUint32(28, 22050 * 2, true); // Byte rate (sample rate * bytes per sample)
  view.setUint16(32, 2, true); // Block align (bytes per sample)
  view.setUint16(34, 16, true); // Bits per sample

  // Data subchunk
  writeString(view, 36, "data");
  view.setUint32(40, monoChannelData.length * 2, true); // Adjust for single channel

  // Write PCM samples as 16-bit integers
  for (let i = 0; i < monoChannelData.length; i++) {
    view.setInt16(44 + i * 2, monoChannelData[i] * 0x7fff, true);
  }

  return wavBuffer;
}

function interleave(leftChannel, rightChannel) {
  const length = leftChannel.length + rightChannel.length;
  const result = new Float32Array(length);

  let inputIndex = 0;

  for (let index = 0; index < length; ) {
    result[index++] = leftChannel[inputIndex];
    result[index++] = rightChannel[inputIndex];
    inputIndex++;
  }

  return result;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

//---------------------------------

function formatLargeNumber(number) {
  if (number === 0) {
    return "0"; // Return "0" for the literal zero case, might not need it, regex should be ignoring anything that starts with zero
  }

  const trillion = 1000000000000;
  const billion = 1000000000;
  const million = 1000000;
  const thousand = 1000;

  let result = [];

  if (number >= trillion) {
    const trillions = Math.floor(number / trillion);
    result.push(`${trillions} trillion`);
    number %= trillion;
  }

  if (number >= billion) {
    const billions = Math.floor(number / billion);
    result.push(`${billions} billion`);
    number %= billion;
  }

  if (number >= million) {
    const millions = Math.floor(number / million);
    result.push(`${millions} million`);
    number %= million;
  }

  if (number >= thousand) {
    const thousands = Math.floor(number / thousand);
    result.push(`${thousands} thousand`);
    number %= thousand;
  }

  if (number > 0) {
    result.push(`${Math.floor(number)}`);
  }

  return result.join(". ");
}


function wholeNumberToWords(input) {
  let numStr = input.replace(/,/g, '');
  if (!/^[+-]?\d+(\.\d+)?$/.test(numStr)) return input;

  let [intPart, decimalPart] = numStr.split('.');

  // Return small numbers immediately
  if (intPart.length <= 3) {
      return decimalPart ? intPart + '.' + decimalPart : intPart;
  }

  // Define scale names
  const scales = [
      '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion',
      'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion',
      'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion',
      'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion',
      'vigintillion', 'unvigintillion', 'duovigintillion', 'trevigintillion', 'quattuorvigintillion',
      'quinvigintillion', 'sexvigintillion', 'septenvigintillion', 'octovigintillion', 'novemvigintillion',
      'trigintillion', 'untrigintillion', 'duotrigintillion', 'tretrigintillion', 'quattuortrigintillion',
      'quintrigintillion', 'sextrigintillion', 'septentrigintillion', 'octotrigintillion', 'novemtrigintillion',
      'quadragintillion', 'quinquagintillion', 'sexagintillion', 'septuagintillion', 'octogintillion', 
      'nonagintillion', 'centillion'
  ];

  let groups = [];
  let str = intPart;
  while (str.length > 0) {
      groups.unshift(str.slice(-3));
      str = str.slice(0, -3);
  }

  let words = [];
  for (let i = 0; i < groups.length; i++) {
      let g = parseInt(groups[i], 10); // Convert to number to remove leading zeros
      let scale = scales[groups.length - 1 - i] || '';

      if (g === 0) continue;

      words.push(g + (scale ? ' ' + scale : ''));
  }

  // Join the scale parts together
  let result = words.join(' ').trim();

  // Attach the decimal to the end of the entire string
  return decimalPart ? result + '.' + decimalPart : result;
}

function replaceNumbers(input) {

  input = wholeNumberToWords( input ) ||  input;

  // Helper function to handle numbers from 1-999
  function convertLessThanOneThousand(num) {
    const onesWithoutComma = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 
                'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 
                'seventeen', 'eighteen', 'nineteen'];
    const tensWithoutComma = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const ones = onesWithoutComma.map(word => word === '' ? '' : word + '');
    const tens = tensWithoutComma.map(word => word === '' ? '' : word + '');
    
    if (num === 0) {
      return '';
    } else if (num < 20) {
      return ones[num];
    } else if (num < 100) {
      return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? '-' + ones[num % 10] : '');
    } else {
      return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + convertLessThanOneThousand(num % 100) : '');
    }
  }

  // Helper function to convert ordinal suffixes
  function getOrdinalWord(num) {
    const specialOrdinals = {
      1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
      6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
      11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
      16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth',
      30: 'thirtieth', 40: 'fortieth', 50: 'fiftieth', 60: 'sixtieth',
      70: 'seventieth', 80: 'eightieth', 90: 'ninetieth'
    };

    if (specialOrdinals[num]) {
      return specialOrdinals[num];
    }

    // For compound numbers (e.g., 21st, 33rd), modify only the last word
    let cardinalWords = convertToWords(num);
    
    // Handle numbers ending in -ty (e.g., twenty-one -> twenty-first)
    if (num % 10 !== 0) {
      const lastNum = num % 10;
      const ordinalEnding = specialOrdinals[lastNum];
      cardinalWords = cardinalWords.replace(/one$/, 'first')
                                   .replace(/two$/, 'second')
                                   .replace(/three$/, 'third')
                                   .replace(/five$/, 'fifth')
                                   .replace(/eight$/, 'eighth')
                                   .replace(/nine$/, 'ninth')
                                   .replace(/(four|six|seven)$/, '$1th');
    } else {
      // Numbers ending in 0 (100th, 1000th)
      cardinalWords = cardinalWords.replace(/twenty$/, 'twentieth')
                                   .replace(/thirty$/, 'thirtieth')
                                   .replace(/forty$/, 'fortieth')
                                   .replace(/fifty$/, 'fiftieth')
                                   .replace(/sixty$/, 'sixtieth')
                                   .replace(/seventy$/, 'seventieth')
                                   .replace(/eighty$/, 'eightieth')
                                   .replace(/ninety$/, 'ninetieth')
                                   .replace(/hundred$/, 'hundredth')
                                   .replace(/thousand$/, 'thousandth')
                                   .replace(/million$/, 'millionth')
                                   .replace(/billion$/, 'billionth')
                                   .replace(/trillion$/, 'trillionth')
                                   .replace(/quadrillion$/, 'quadrillionth')
                                   .replace(/quintillion$/, 'quintillionth');
    }

    return cardinalWords;
  }

  // Helper function to convert number strings with any formatting
  function convertNumberString(numStr) {
    const originalStr = numStr;
    
    // Remove all commas
    numStr = numStr.replace(/,/g, '');
    
    // Check if the entire string is just zeros (0, 00, 000, 0000, etc.)
    if (/^0+$/.test(numStr)) {
      const zeroCount = numStr.length;
      const zeros = [];
      for (let i = 0; i < zeroCount; i++) {
        zeros.push('zero');
      }
      return zeros.join(' ');
    }
    
    // Split by decimal points - keep the separators
    const parts = numStr.split('.');
    
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      
      // If it's the first part and not empty, convert as a number
      if (i === 0 && part !== '') {
        const mainNum = parseFloat(part);
        if (!isNaN(mainNum)) {
          result += convertToWords(mainNum);
        } else if (part !== '') {
          // If can't parse but not empty, just return original
          return originalStr;
        }
      } 
      // For subsequent parts or if first part is empty, read digits individually
      else if (part !== '' || (i > 0 && i < parts.length - 1)) {
        // Add "point" before this section
        if (result !== '' || i > 0) {
          result += ' point';
        } else {
          result += 'point';
        }
        
        // Read each digit in the part
        if (part !== '') {
          for (let j = 0; j < part.length; j++) {
            const char = part[j];
            if (/\d/.test(char)) {
              const digit = parseInt(char);
              result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
            }
          }
        }
      }
    }
    
    return result.trim();
  }

  // Main conversion function with support up to 10^20
  function convertToWords(num) {
    let originalNum = num;
    if (typeof num === 'string') {
      num = num.replace(/,/g, '');
      num = parseFloat(num);
    }

    if (isNaN(num)) {
      return String(originalNum);
    }

    if (num === 0) {
      if (typeof originalNum === 'string' && (originalNum.match(/0/g) || []).length > 1) {
        return originalNum;
      }
      return 'zero,';
    }

    const isNegative = num < 0;
    num = Math.abs(num);

    let integerPart = Math.floor(num);
    const decimalPart = num - integerPart;

    let result = '';
    let hasPrevious = false;

    // Extended scale: quintillion (10^18), quadrillion (10^15), trillion (10^12), etc.
    const scales = [
      { value: 1000000000000000000, name: 'quintillion' },  // 10^18
      { value: 1000000000000000, name: 'quadrillion' },     // 10^15
      { value: 1000000000000, name: 'trillion' },           // 10^12
      { value: 1000000000, name: 'billion' },               // 10^9
      { value: 1000000, name: 'million' },                  // 10^6
      { value: 1000, name: 'thousand' }                     // 10^3
    ];

    for (const scale of scales) {
      const scaleAmount = Math.floor(integerPart / scale.value);
      if (scaleAmount > 0) {
        result += convertLessThanOneThousand(scaleAmount) + ' ' + scale.name + ', ';
        hasPrevious = true;
      }
      integerPart = integerPart % scale.value;
    }

    // Handle remaining part (less than 1000)
    const remainder = integerPart;
    if (remainder > 0 || (num < 1 && num > 0)) {

      result += convertLessThanOneThousand(remainder); // US style

      // British style
      // if (hasPrevious && remainder < 100) {
      //   result = result.trim() + ' and ' + convertLessThanOneThousand(remainder);
      // } else {
      //   result += convertLessThanOneThousand(remainder);
      // }
    } else if (hasPrevious) {
      result = result.slice(0, -2);
    }

    // Handle decimal part
    if (decimalPart > 0) {
      let decimalStr;
      if (typeof originalNum === 'string' && originalNum.includes('.')) {
        decimalStr = originalNum.split('.')[1];
      } else {
        const decimalDigits = decimalPart.toString().split('.')[1]?.length || 0;
        decimalStr = decimalPart.toFixed(decimalDigits).split('.')[1];
      }
      
      result += ' point';
      
      for (let i = 0; i < decimalStr.length; i++) {
        const digit = parseInt(decimalStr[i]);
        result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
      }
    }

    if (isNegative) {
      result = 'negative ' + result;
    }

    return result.replace(/,$/, '').trim();
  }

  // Check if input is a pure number string (only digits, commas, decimal point, negative sign)
  if (typeof input === 'string') {
    const trimmedInput = input.trim();
    
    // Check for ordinal suffixes (st, nd, rd, th)
    // Only process as ordinal if there are NO decimal points in the number part
    const ordinalMatch = trimmedInput.match(/^(-?[\d,]+)(st|nd|rd|th)$/i);
    if (ordinalMatch) {
      const numPart = ordinalMatch[1];
      const num = parseFloat(numPart.replace(/,/g, ''));
      if (!isNaN(num)) {
        return getOrdinalWord(num);
      }
    }

    // Check if it's a pure number (only contains digits, commas, dots, minus)
    // Accept any combination of digits, commas, and periods
    if (/^-?[\d,\.]+$/.test(trimmedInput) && /\d/.test(trimmedInput)) {
      return convertNumberString(trimmedInput);
    }

    
    // Check for mixed alphanumeric strings
    if (/\d/.test(trimmedInput)) {
      // Split into segments of consecutive digits and letters
      const segments = trimmedInput.split(/([\d,\.]+[a-zA-Z]*)/);

      return segments.map((segment) => {
        if (!segment) return '';

        const match = segment.match(/^([\d,\.]+)([a-zA-Z]*)$/);
        if (match) {
          const numberPart = match[1];
          const suffix = match[2] || '';

          const word = convertNumberString(numberPart);

          // Attach 's' directly if it's a single trailing 's'
          if (suffix === 's') return word + 's';

          // Otherwise, separate with a space
          return suffix ? word + ' ' + suffix : word;
        }
        
        return segment;
      })
      .filter(segment => segment !== '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    }
  }

  // If input is a number type, convert it
  if (typeof input === 'number') {
    return convertToWords(input);
  }

  // Return as-is if no processing needed
  return input;
}
//mp3 sound controls.

// Function to find the audio element
function findAudioElement() {
  const container = document.getElementById("mp3outputContainer");
  return container ? container.querySelector("audio") : null;
}

// Function to create and add control buttons
function addControlButtons() {
  const container = document.getElementById("mp3outputContainer");
  if (!container) return;

  const controlsDiv = document.createElement("div");
  controlsDiv.className = "audio-controls";

  const backButton = createButton("⏪ -10s", () => adjustTime(-10));
  const forwardButton = createButton("⏩ +10s", () => adjustTime(10));
  const jumpInput = document.createElement("input");
  jumpInput.type = "text";
  jumpInput.placeholder = "HH:MM:SS";
  const jumpButton = createButton("Jump", () => jumpToTime(jumpInput.value));

  controlsDiv.append(backButton, jumpInput, jumpButton, forwardButton);
  container.appendChild(controlsDiv);
}

// Helper function to create a button
function createButton(text, onClick) {
  const button = document.createElement("button");
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

// Function to adjust time (move forward or backward)
function adjustTime(seconds) {
  const audio = findAudioElement();
  if (audio) {
    audio.currentTime = Math.max(0, audio.currentTime + seconds);
  }
}

// Function to jump to a specific time
function jumpToTime(timeString) {
  const audio = findAudioElement();
  if (!audio) return;

  const seconds = parseTimeString(timeString);
  if (seconds !== null) {
    audio.currentTime = Math.min(Math.max(0, seconds), audio.duration);
  }
}

// Helper function to parse time string
function parseTimeString(timeString) {
  const parts = timeString.split(":").map((part) => parseInt(part, 10));
  if (parts.some(isNaN)) return null;

  let seconds = 0;
  if (parts.length === 3) {
    seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    seconds = parts[0] * 60 + parts[1];
  } else if (parts.length === 1) {
    seconds = parts[0];
  } else {
    return null;
  }

  return seconds;
}

//playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, response.textdata);


// Listen for messages from iframe
window.addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  if (e.data.task === "processingDone") {
    let response = e;

    global_data.durationInSeconds = response.data.audio.length / response.data.sampling_rate;
    processAudioWorker(response.data, response.data.index, false, "", global_data);

  }
});

let kokoroWorker;
async function getAudio(paragraphs, onnxVoiceListItem, speed, voice_hash, data, kokoroJsonData) {
  if (!kokoroWorker) {
    //kokoroWorker = new Worker(kokoroWorkerPath2);
    let kokoroWorkerPath = "piper/kokoroWorker.js";
    kokoroWorker = new Worker(chrome.runtime.getURL(kokoroWorkerPath));
  }

  let passedInWasmPath = chrome.runtime.getURL("piper/");
  const message = {
    message: { cut_it_short: true, speed, voice_hash },
    kokoroJsonData,
    allSentences:paragraphs,
    allDelimiterPositions:"",
    passedInWasmPath
  };
  kokoroWorker.postMessage(message);
  
  kokoroWorker.onmessage = (e) => {
    const response = e.data;

    // Handle done signal
    if (response.done) {
      isPaused = false;
      const btn = document.getElementById("btnGenerate");
      btn.textContent = "GENERATE AUDIO";
      btn.removeEventListener("click", togglePause);
      btn.addEventListener("click", synthesize);
      return; // nothing else to process
    }
    if (!response.error) {
    	data.durationInSeconds = response.audio.audio.length / response.sampling_rate;
    	processAudioWorker(response, response.index, false, "", data);
    }
    
  };

  return null; // or throw an error if appropriate
}

async function getVoiceData() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      {
        voiceName: "tmpVoiceHolder",
        voiceSeed: 100,
        onnxVoiceList: [{ voiceName: "Onnx - Af heart", onnxPath: "af_heart.onnx", jsonPath: "af_heart.onnx.json", region: "en-us" }],
      },
      (items) => {
        const fixedVoiceName = items.voiceName.replace(/\\/g, "");
        const pattern = new RegExp("^" + regexEscape(fixedVoiceName) + "$");
        const voiceItem = items.onnxVoiceList.find((v) => pattern.test(v.voiceName));
        resolve({ onnxVoiceListItem: voiceItem, speed: items.voiceSeed });
      }
    );
  });
}

function regexEscape(str) {
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

document.getElementById("btnGenerate").addEventListener("click", synthesize);
document.getElementById("mergeAudio").addEventListener("click", mergeAudio);
document.getElementById("playPause").addEventListener("click", playPause);


function loadPresets() {
  
    ranAtLeastOnce = true;
    var tmpVoiceHolder = "Microsoft Aria Online";  
    chrome.storage.local.get(
      {
        voiceIndex: "10",
        voiceName: tmpVoiceHolder,
        voiceSeed: 100,
        replaceStr: "",
        blacklist: "",
        spacetoplay: "",
        autoplay: "",
        divhilight: false,
        yhighlightonly: true,
        highlightColor: "yellow",
        myBackgroundColor: "#AECBFA",
      },
      function (items) {
        processPresetList(items);
      }
    );
  }
  
  function processPresetList( items ){
  
    replace = items.replaceStr;
    replaceDictionary = {
      "[\u0300-\u036f]": "",
      "[\u201C\u201D]": '"',
    };
    
    domain = "All";
    eraseDictionary =  {};
  
    processLines(replace.split(/\r?\n/));
    //replaceDictionary["\\b(?:\\d{1,3}(?:,\\d{3}){0,3}|[1-9]\\d{0,14}|0)(?:\\.\\d+)?\\b"] = { value: "{replaceNumbers}", params: "igm" };
    //replaceDictionary[numberWordRegex.source] = { value: "{replaceNumbers}", params: "igmu" };
    
    replaceDictionary[numberWordRegex.source] ??= {
  		value: "{replaceNumbers}",
  		params: "igmu"
	  };
  
  }
  
  function processLines(lines, type = -1) {
    for (var i = 0; i < lines.length; i++) {
      var eachLine = lines[i].split("=>");
  
      if ((lines[i] || "").startsWith("//")) {
        continue;
      } else  if (type < 0 && checkDomain(lines[i], eachLine.length == 1)) {
        continue;
      }
  
      if (eachLine && eachLine[0] && eachLine.length > 1) {
        if (eachLine.length > 2 || type >= 0) {
          if (eachLine[0].match(/erase/i)) {
            addToEraseDictionary(eachLine[1], eachLine[2]);
          } else if (/*eachLine[0].match(/readx/i) || */ type == 0) {
            bestMatch(eachLine[0], eachLine[1]);
          } else if (/*eachLine[0].match(/autoclicktostart/i || */ type == 1) {
            bestMatch(eachLine[0], eachLine[1], eachLine[2]);
          } else {
            let key = eachLine[1];
            let value = eachLine[2];
            let params = "ig";
            if (eachLine.length > 3 && eachLine[3]?.trim().length > 0) {
              params = eachLine[3];
            }
            replaceDictionary[key] = { value: fx(value), params: params };
            //AddSpaceAlternativeDict( key, value );
          }
        } else {
          let key = regexEscape(eachLine[0]);
          let value = eachLine[1];
          replaceDictionary[key] = fx(value);
          //AddSpaceAlternativeDict( key, value );
        }
      }
    }
  }
  
  function addToEraseDictionary(wordToErase, parameters) {
    eraseDictionary[wordToErase] = parameters;
  }
  
  function bestMatch(website, nt, text = "") {
    let currentURL = window.location.href;
    const pattern = new RegExp(website);
  
    if (!inIframe() && currentURL.match(pattern)) {
      if (urlDataArray.length > 0 && currentURL.match(pattern)[0].length > urlDataArray[0].urlLength) {
        urlDataArray = [];
      }
      urlDataArray.push({
        urlLength: currentURL.match(pattern)[0].length,
        website: website,
        nt: nt,
        text: text,
      });
    }
  }

  function checkDomain(eachLine, checkIt) {
    let _currentURL = window.location.href;
    let website = _currentURL;
  
    if (checkIt) {
      let options = eachLine.split("#domain:");
      if (options.length == 2) {
        domain = options[1].trim();
      }
    }
  
    if (domain.match(/All/i) && domain.trim().toLowerCase() == "all") {
      //getDomainVariables(eachLine);
      return false;
    }
  
    const pattern = new RegExp(domain);
    if (website.match(pattern, "i")) {
      //getDomainVariables(eachLine);
      return false;
    }
  
    return true;
  }

  function fx(str) {
    return str;
  }

  function replaceValuesInList(linkedList) {
    var OriginalStr = linkedList.giveMeTheString();
    for (const [key, value] of Object.entries(replaceDictionary)) {
      try {
        OriginalStr = processKeyValuesForReplace(key, value, linkedList, OriginalStr);
      } catch (ex) {
        console.log(ex);
      }
    }
  }


   //had AI rewrite this for me, hopefully it works as intended
function processKeyValuesForReplace(key, data, linkedList, OriginalStr) {
  
  let value, params = "ig", my_tmpStr, groupFix, excludeList;
  if (data instanceof Object) {
      my_tmpStr = data.value;
      value = data.value;
      params = data.params.replace(/[^gmisuyd]/gi, "");
      if (!params) params = "ig";
  } else {
      my_tmpStr = data;
      value = data;
  }

  groupFix = my_tmpStr;
  if (groupFix.startsWith("{replaceRomanNumerals}")) {
    excludeList = key.trim() !== "" ? key : null;
    key = "(?<!\\S -)\\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\\b|\\s|-|$|[.,!?])";
  }

  const mykey = key;
  const reg = new RegExp(mykey, params);
  let result, possibleChange = false, replaceOffset = 0;
  const hasG = params.includes("g");

  while ((result = reg.exec(OriginalStr)) !== null) {
      possibleChange = true;
      if (result.index === reg.lastIndex && hasG) {
          reg.lastIndex++;
      }

      if (groupFix.startsWith("{Lcase}")) {
          my_tmpStr = result[0].toLowerCase();
      }

      if (groupFix.startsWith("{replaceRomanNumerals}")) {
        my_tmpStr = replaceRomanNumerals( result[0], excludeList );
      }

      if (groupFix.startsWith("{replaceNumbers}")) {
        my_tmpStr = replaceNumbers( result[0], excludeList );
      }
      

      if (value.match(/\$\d/gi)) {
          for (let i = 1; i < result.length; i++) {
              const tmpResult = result[i];
              if (typeof tmpResult !== "undefined") {
                  const myExp = new RegExp("\\$" + i, "ig");
                  my_tmpStr = my_tmpStr.replace(myExp, tmpResult);
              }
          }
      }

      let newstr = "";
      let success;
      if (mykey === "\\s+" || mykey === "\\s{2,}") {
          const word_regexp = /\n/;
          newstr = result[0].match(word_regexp) ? "\n" : my_tmpStr;
          success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, newstr);
      } else {
          success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, my_tmpStr);
      }

      if (success) {
          replaceOffset += Array.from(my_tmpStr).length - result[0].length;
      }

      my_tmpStr = groupFix;
      if (reg.lastIndex === 0) break;
  }
  return possibleChange ? linkedList.giveMeTheString() : OriginalStr;
}

function eraseWords(str) {
    for (const [key, value] of Object.entries(eraseDictionary)) {
      str = erase(key, value, str);
    }
    return str;
  }

  function erase(key, value, OriginalStr) {
    /*tmpStr = replaceWord(tmpStr, key, value, false);*/
    try {
      var mykey = key;
  
      value = value.replace(/[^gmisuyd]/gi, "");
      if (value.length == 0) {
        value = "ig";
      }
  
      const reg = new RegExp(mykey, value);
      var result;
  
      let hasG = true;
      if (value.indexOf("g") < 0) {
        hasG = false;
      }
  
      while ((result = reg.exec(OriginalStr)) !== null) {
        if (result.index === reg.lastIndex && hasG) {
          reg.lastIndex++;
        }
  
        var my_start = result.index;
        var my_end = my_start + result[0].length;
  
        var firstHalf = OriginalStr.substring(0, my_start);
  
        //var erased = filler(my_end - my_start, " ");
        let str = OriginalStr.substring(my_start, my_end);
        let regex = new RegExp(/[^\n]/, "gi");
        let erased = str.replace(regex, " ");
  
        var lastHalf = OriginalStr.substring(my_end);
        OriginalStr = firstHalf + erased + lastHalf;
  
        if (reg.lastIndex === 0) {
          break;
        }
      }
    } catch (ex) {
      console.log(ex);
    }
  
    return OriginalStr;
  }

  function replaceRomanNumerals(input, excludeList = null) {
    const defaultExcludedPatterns = [
      "I", "IV", "V", "XL", "MC", "CD", "DC", "X", "C", "L", "D", "M",
      "VI", "XI", "IX", "CI", "DI", "LI", "MI", "CLI", "MCI", "CIV", 
      "DIV", "LIV", "MIX", "VIC", "MDI", "CV", "DM", "LC", "LI", "MC", 
      "MD", "VI", "IM", "MM", "MX", "IC", "XI", "IX", "CX", "DX", "LX", 
      "MV", "CM", "DM", "LM", "MM", "VM", "CC", "ML"
    ];
  
    // Parse the excludeList string into an array or use the default
    const excludedPatterns = excludeList
      ? excludeList.split(',').map(pattern => pattern.trim())
      : defaultExcludedPatterns;
    
    return input.replace(
      /(?<!\S \-)\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\b|\s|\-|$|[.,!?])/g, 
      match => {
        // Check if the match is in the exclusion list
        if (excludedPatterns.includes(match)) {
          return match; // Return the original text, don't convert it
        }
        return romanToInt(match); // Convert valid Roman numerals
      }
    );
  }

  function romanToInt(roman) {
    const romanMap = {
        'I': 1,
        'V': 5,
        'X': 10,
        'L': 50,
        'C': 100,
        'D': 500,
        'M': 1000
    };
  
    let total = 0;
    let prevValue = 0;
  
    // Loop through each character of the Roman numeral from right to left
    for (let i = roman.length - 1; i >= 0; i--) {
        const currentValue = romanMap[roman[i]];
  
        // If the current value is less than the previous one, subtract it; otherwise, add it
        if (currentValue < prevValue) {
            total -= currentValue;
        } else {
            total += currentValue;
        }
  
        prevValue = currentValue;
    }
  
    if( total == 0 ){
      return "";
    }
  
    return total;
  }
  
  class LinkNode {
    constructor(data, realIndex, extra = null, next = null, lastIndex = null) {
      this.data = data;
      this.extra = extra;
      this.realIndex = realIndex;
      this.lastIndex = lastIndex;
      this.next = next;
    }
  }
  
  class LinkedList {
    constructor() {
      this.next = null;
      this.size = 0;
      this.tail = null;
      this.resumeFrom = null;
      this.resumeNode = null;
    }
  
    /*Insert into the tail if nothing was deleted, would have to update tail otherwise*/
    insertToTail(data, realIndex, extra = null, next = null, lastIndex = null) {
      const node = new LinkNode(data, realIndex, extra, next, lastIndex);
      if (this.tail == null) {
        this.next = node;
        this.tail = node;
      } else {
        this.tail.next = node;
        this.tail = node;
      }
  
      this.size++;
    }
  
    giveMeTheString() {
      var current = this;
      var str = "";
      while (current.next != null) {
        str += current.next.data;
        current = current.next;
      }
      return str;
    }
  
    giveMeTheStringAndIndex() {
      var current = this;
      var str = "";
      while (current.next != null) {
        str += "|" + current.next.realIndex + "|";
        str += current.next.data;
        current = current.next;
      }
  
      return str;
    }
  
    removeAndReplaceFromIndex(myStart, myLength, newString) {
      var current = this;
      /*traverse to the node before myStart*/
  
      if (this.size < myStart + myLength) {
        /*console.log("element doesn't exist");*/
        return false;
      }
  
      var i = 0;
      if (this.resumeFrom && myStart > this.resumeFrom) {
        i = this.resumeFrom;
        current = this.resumeNode;
      }
  
      for (; current.next != null && i < myStart; i++) {
        current = current.next;
      }
      this.resumeFrom = i;
      this.resumeNode = current;
      if (current.next != null) {
        var firstIndex = current.next.realIndex;
        var extra = current.next.extra;
        var lastExtra = current.next.extra;
      } else {
        firstIndex = myLength * -1;
        extra = { nodeIndex: -1 };
        lastExtra = { nodeIndex: -1 };
      }
      var lastIndex = 0;
  
      //if a zero length string is inserted we need to set the indexes for the link list
      if (myLength == 0) {
        lastIndex = current.next.realIndex;
        lastExtra = current.next.extra;
      }
  
      for (var i = 0; i < myLength; i++) {
        if (i + 1 == myLength) {
          lastIndex = current.next.realIndex;
          lastExtra = current.next.extra;
        }
        current.next = current.next.next;
        this.size--;
      }
  
      var myStringArray = Array.from(newString);
      for (var i = 0; i < myStringArray.length; i++) {
        const node = new LinkNode(myStringArray[i], firstIndex);
        if (myStringArray.length == 1) {
          node.realIndex = firstIndex;
        } else {
          if (i + 1 == myStringArray.length) {
            node.realIndex = lastIndex;
          }
        }
  
        if (i > 0) {
          if (lastExtra != extra) {
            node.realIndex = 0;
          }
          node.extra = lastExtra;
        } else {
          node.extra = extra;
        }
  
        node.lastIndex = lastIndex;
        node.next = current.next;
        current.next = node;
        current = current.next;
        this.size++;
      }
  
      return true;
    }
  }
  
  function insertListToTail(str, start = 0) {
    extra = { nodeIndex: 0 };
    for (var i = 0; i < str.length; i++) {
      let index = start;
      if (start < 0) {
        index = 0;
      }
      _globalLinkedList.insertToTail(str.substring(i, i + 1), index, extra);
      start++;
    }
  }
