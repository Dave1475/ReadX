var addRobot = true;
var amVisible = false;
 
var ignorePlayCall = false;

var readx_identification = ""; 
let robotPaused = false;

let lastSaved = {};   // top level, outside the function


function legacyStorageData() {
  chrome.storage.sync.get(
    {
      voiceIndex: "10",
      voiceName: "Microsoft Aria",
      voiceSeed: 100,
      replaceStr: "",
      blacklist: "",
      divhilight: false,
      yhighlightonly: true,
      clickValue: true,
      slideValue: true,
      audoHideOnMobile: false,
      dragsizeValue: "30",
      continousValue: true,
      spacebarValue: true,
      autoscrollValue: true,
      longestWord: "",
      lastMaxSpeed: 200,
      useDoubleClick: true,
      rescan: false,
    },
    function (items) {
      if (items.voiceName != "Microsoft Aria") {
        loadItems(items);
        setTimeout(function () {
          save_options();
        }, 1000);
      }
    }
  );
}

function scan() {
  return JSON.stringify([myCodeMirror?.getScroll(), myCodeMirror?.getFolds()]);
}

function periodicSaveIfNeeded() {
  try {
    if (!myCodeMirror) {
      clearInterval(periodicSaveInterval);
      return;
    }

    //don't save scroll location because the client window is not visible and the scroll info is not valid
    if (myCodeMirror.getScroll().clientHeight <= 0) {
      return;
    }

    let str = scan();
    if (lastScan != "" && lastScan != str) {
      save_options();
    }
    lastScan = str;
  } catch (ex) {
    clearInterval(periodicSaveInterval);
  }
}

// Saves options to chrome.storage
function save_options() {
  var markLocations = myCodeMirror?.getFolds() ?? [];
  
  var selectElement = document.getElementById("voice");
  var index = selectElement.value;
  var selectedOption = selectElement.querySelector(`option[value="${index}"]`);
  var name = regexEscape( selectedOption?.realName ?? regexUnescape(g_voiceName));

  loadLanguageTranslation(name);

  if (name.includes("WebGPU") || name.startsWith("Remote") ) {
    chrome.runtime.sendMessage({ type: "setCondition", value: true });
  }else{
    chrome.runtime.sendMessage({ type: "setCondition", value: false });
  }

  var speed = document.getElementById("speed").value;
  var replace = myCodeMirror?.getValue();
  //var replace = document.getElementById("replace").value;
  var spacetoplay = document.getElementById("txtspacebartoplay").value;
  var autoplay = document.getElementById("txtautoplay").value;
  var highlightonly = document.getElementById("highlightonly").checked;
  var highlight = document.getElementById("highlight").checked;
  var click = document.getElementById("click").checked;
  var slide = document.getElementById("slide").checked;
  var audoHide = document.getElementById("audoHide").checked;
  var dragsize = document.getElementById("dragsize").value;
  var continous = document.getElementById("continous").checked;
  var spacebar = document.getElementById("spacebar").checked;
  var autoscroll = document.getElementById("autoscroll").checked;
  var useDoubleClick = document.getElementById("double").checked;
  var listenForShiftKey = document.getElementById("shiftModifier").checked
  var blacklist = document.getElementById("blacklist").value;
  var rescan = document.getElementById("rescan").checked;
  if (myCodeMirror?.getScroll().clientHeight > 0) {
    var CMtopPos = myCodeMirror.getTopPos();
  }

  const current = {
      voiceIndex: index,
      voiceName: name,
      voiceSeed: speed,
      replaceStr: replace,
      blacklist: blacklist,
      spacetoplay: spacetoplay,
      autoplay: autoplay,
      divhilight: highlight,
      yhighlightonly: highlightonly,
      clickValue: click,
      slideValue: slide,
      audoHideOnMobile: audoHide,
      dragsizeValue: dragsize,
      continousValue: continous,
      spacebarValue: spacebar,
      autoscrollValue: autoscroll,
      longestWord: longestWord,
      highlightColor: highlightColor,
      myBackgroundColor: myBackgroundColor,
      lastMaxSpeed: lastMaxSpeed,
      useDoubleClick: useDoubleClick,
      rescan: rescan,
      CMtopPos: CMtopPos,
      markLocations: markLocations,
      listenForShiftKey:listenForShiftKey,
      onnxVoiceList: onnxVoiceList,
  };
  
  const changed = {};
  for (const [key, value] of Object.entries(current)) {
    const json = JSON.stringify(value);
    if (json !== undefined && json !== lastSaved[key]) {
      changed[key] = value;
      lastSaved[key] = json;
    }
  }

  if (Object.keys(changed).length === 0) return;

  chrome.storage.local.set( changed ,function () {
      // Update status to let user know options were saved.
      var status = document.getElementById("status");
      status.textContent = "";
      sendMessageToBackground("readx save update");
      setTimeout(function () {
        status.textContent = "";
      }, 750);
    }
  );
}

function loadLangList() {
  const hasVoiceIndex  = selectVoice(g_voiceName);
  g_voiceIndex = hasVoiceIndex;

  if (hasVoiceIndex == -1) {
    const select = document.getElementById("voice");
    const displayName = regexUnescape(g_voiceName);

    const placeholder = document.createElement("option");
    placeholder.value = "-1";
    placeholder.text = displayName;
    placeholder.realName = displayName;
    placeholder.selected = true;
    placeholder.disabled = true;
    placeholder.hidden = true;
    select.appendChild(placeholder);
    setLongestWord(displayName);
  }

  var j = 0;
  for( let i = 0 ; i < onnxVoiceList.length; i++){
    option = addVoiceTolist( j, onnxVoiceList[i].voiceName );
    if (j == g_voiceIndex) {
      option.selected = "true";
      loadLanguageTranslation(g_voiceName);
    }
    j++;
  }

  for (let i = 0; i < voices.length; i++) {
    option = addVoiceTolist(j, voices[i].name);
    if (j == g_voiceIndex) {
      option.selected = "true";
      loadLanguageTranslation(g_voiceName);
    }
    j++;
  }

  document.getElementById("body").style.visibility = "visible";

  return hasVoiceIndex >= 0;
  
}

function loadLanguageTranslation(voiceListName) {
  const lang = detectLanguage(voiceListName);
  const strings = translations[lang] || translations["English"];

  if ( progressDialog && progressDialog.elements.data.action === "deleteVoice" ){
    progressDialog.cancelDownload();
  }

  if( lang == currentlyTranslatedLang ){
    return;
  }

  currentlyTranslatedLang = lang;

  // Set lang attribute for CSS targeting
  const langAttrMap = {
    "Japanese":          "ja",
    "Korean":            "ko",
    "Cantonese (HK)":    "zh-HK",
    "Mandarin (Taiwan)": "zh-TW",
    "Mandarin (China)":  "zh-CN",
  };
  document.documentElement.lang = langAttrMap[lang] || "en";

  // Translate text content
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (strings[key] !== undefined) {
      el.textContent = strings[key];
      currentTranslations[key] = strings[key]; // store current value
    }
  });

  // Translate tooltips
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const key = el.dataset.i18nTitle;
    if (strings[key] !== undefined) {
      el.title = strings[key];
      currentTranslations[key] = strings[key]; // store current value
    }
  });

  // Translate placeholders
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (strings[key] !== undefined) {
      el.placeholder = strings[key];
      currentTranslations[key] = strings[key]; // store current value
    }
  });

  currentTranslations["replace_placeholder"] =  strings["replace_placeholder"];
  currentTranslations.hints = strings.hints || {};
  myCodeMirror?.setPlaceholder(currentTranslations.replace_placeholder);

  currentTranslations["delete_voice"] =  strings["delete_voice"];
  currentTranslations["confirm_delete_voice"] =  strings["confirm_delete_voice"];


  if (progressDialog) {
    progressDialog.refreshText( false );
  }

  // modify the iframe here.
  //updateReadme(lang);

}

function sendMessageToBackground(message) {
  try {
    chrome.runtime.sendMessage({ greeting: message }, () => {
      chrome.runtime.lastError; // Just accessing it will prevent the error
    });
  } catch (err) {
    console.log('Failed to send message:', err);
  }
}

function openTabByElement(button) {
  const tabcontent = document.getElementsByClassName("tabcontent");

  if( addRobot ){
    addSVGToPage();
  }else{
    const robotContainer = document.querySelector('.robot-container');
    robotContainer.style.display = 'none';
  }
  
  // Hide all tab contents
  for (let i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
  }
  
  // Show the tab content associated with the button
  const tabName = button.name; // Get the name from the button
  document.getElementById(tabName).style.display = "block";

  const tablinks = document.getElementsByClassName("tablinks");
  
  // Remove the active class from all tabs
  for (let i = 0; i < tablinks.length; i++) {
      tablinks[i].className = tablinks[i].className.replace(" active", "");
  }
  
  // Add the active class to the clicked button
  button.className += " active";
}

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  let message = request.msg;


  if (message && message != undefined && message.match(/failed to download model/gim)) {
    progressDialog.downloadError("Failed to download model");
    setTimeout(function() {
      // Your function code here
      progressDialog.cancelDownload();
    }, 3000); // 3000 milliseconds = 3 seconds

  }
  if (message && message != undefined && message.match(/download progress/gim)) {
    
    let subject = request.data?.subject;
    let percentComplete = subject?.percentComplete;
    let skip = subject?.skip;
    let voiceIndex = subject?.voiceIndex;
    let espeakVoice = subject?.espeakVoice;
    let errorMessage = subject?.errorMessage?.error  || "";

    let delayMultiplier = 1;
    if (errorMessage) delayMultiplier = 5;

    if( percentComplete == 101 ){

      progressDialog.downloadComplete(errorMessage);

      if( onnxVoiceList[voiceIndex] ){
        !skip &&  (onnxVoiceList[voiceIndex].needsDownload = false);
        onnxVoiceList[voiceIndex].region = espeakVoice;
      }
      
      let selectedIndex = document.getElementById("voice").value;
      let selectElement = document.getElementById("voice");
      let selectedOption = selectElement.options[selectedIndex];
      g_voiceName = regexEscape( selectedOption.realName );
      chrome.storage.local.set({ 
        voiceName: g_voiceName,
        // onnxVoiceList: onnxVoiceList 
      });
      delete lastSaved.voiceName;
      
      //hide the dialog
      hideprogressDialogAfterDelay(delayMultiplier);

    }

    if( percentComplete == 404 ){
      progressDialog.downloadError("Failed to save model. \n" + errorMessage);

      //hide the dialog
      hideprogressDialogAfterDelay(delayMultiplier);
    }

   
    let fileIndex = subject?.fileIndex;
    let downloaded = subject?.downloaded;
    let total = subject?.total;
    if( percentComplete <= 100 ){

      if( progressDialog && ! progressDialog?.listenersAdded ){  
        progressDialog.init( { action: 'downloadVoice', onnxVoiceList:null, voiceIndex:null } );
          // Hide confirmation dialog
          progressDialog.elements.confirmation.style.display = 'none';
          // Show progress container
          progressDialog.elements.progress.style.display = 'block';
      }

      progressDialog.updateProgress(percentComplete, downloaded, total, fileIndex);
    }

    if( percentComplete == 100 ){
      progressDialog.downloadComplete();
    }

  }

  if (message && message != undefined && message.match(/readx fwd should pause fromContent/gim)) {
    blnPlayAudio = false;
  }

  if (message && message != undefined && message.match(/readx replytoextramessage/gim)) {
    let subject = request.data.subject;
    document.getElementById("scanresults").value += subject.substring("readx replytoextramessage".length) + "\n";
  }

  //first time after pause, need to reset variables. This is called from open popup, if the popup is already open, or never closed the logic acconts for that with amVisible
  if (message && message != undefined && message.match(/readx playaudiofromserver/gim)) {

    if( amVisible == false ){
      singlePlayer[0] = document.getElementById('singlePlayer0');
      singlePlayer[1] = document.getElementById('singlePlayer1');

      //open tab 
      document.getElementById("fifth").style.display = "inline-block"; // or "block"
      openTabByElement( document.getElementById("fifth") );
      startPopupPing();

      showPlayer( nextAudioToPlay );
      currentAudio = -1;
      repeatOffender = -1;
      resetAudio();
    }else{
      setAllAudioPlayedToTrue();
      blnPlayAudio = true;
    }

    let subject = request.data.subject;
    setTextFromContent(subject, amVisible).then(() => {
    }).catch(error => {
        console.error("Error in setTextFromContent:", error);
    });
    amVisible = true;
  }

  if( message && message != undefined && message.match("myparsedData")){
    
    let subject = request.data.subject;
    let tmpAudio = subject.localCurrentAudio;

    if( _audio[tmpAudio] == undefined ){
      return;
    }

    _audio[tmpAudio].enditall = true;
    let piperData = subject.result;

    setTimeout(() => {
      _audio[tmpAudio].piperData = piperData;

      if( _audio[tmpAudio]?.played == true ){
        _audio[tmpAudio].enditall = false;
        _audio[tmpAudio].handled = true;
        handleTimeUpdate(_audio, tmpAudio);
      }
      
    }, 150);

  }

  //continue reading
  if (message && message != undefined && message.match(/readx continue playaudiofromserver/gim)) {
    let subject = request.data.subject;
    setTextFromContent( subject )
  }

  if (message && message != undefined && message.match(/paused from pause/gim)) {
    console.log( "PAUSED FROM PAUSE")
    if( currentAudio >= 0 ){
      _audio?.[0]?.audio?.pause();
      _audio?.[1]?.audio?.pause();
    }
  }

  if (message && message != undefined && message.match(/fastforward-to-end/gmi)){
    fastForwardAnyPlaying();
  }


});

//add audio event listeners

var highLightedInx = -1;
function handleTimeUpdate(passedAudiosArray, localCurAudio) {
  function updateTime() {
    let localAudio = passedAudiosArray[localCurAudio].audio;
    if (passedAudiosArray[localCurAudio].enditall || localAudio.currentTime >= localAudio.duration) {
      return; // Stop the loop if audio is paused, not found, or reached the end
    }
    if (!localAudio.paused) {
      try {
        IHasBoundryData = true;
        const currentTime = localAudio.currentTime;
        const piperData = passedAudiosArray[localCurAudio].piperData;
        let highlightIndex = -1;
        let start = 0;

        if (highLightedInx !== -1) {
          const lastHighlightTime = piperData[highLightedInx].synthesizedTimeIndex;
          start = currentTime >= lastHighlightTime ? highLightedInx : 0;
        }

        for (let i = start; i < piperData.length; i++) {
          if (currentTime >= piperData[i].synthesizedTimeIndex) {
            highlightIndex = i;
          } else {
            break;
          }
        }

        if (highLightedInx !== highlightIndex && highlightIndex !== -1) {
          const { charIndex, charLength } = piperData[highlightIndex];
          highlightCurrentText(charIndex, charLength);
          highLightedInx = highlightIndex;
        }
      } catch (error) {
        console.error('Timeupdate Error:', error);
      }
    }

    setTimeout(updateTime, 80); // Limit updates to ~8 times per second
  }

  updateTime();
}
 


function highlightCurrentText(charIndex, charLength){
  
  setTimeout(() => {
    let indx = charIndex;
    let len = charLength;
    sendMessageToBackground( { myID:readx_identification, note:"highlightCurrentText", charIndex:indx, charLength:len, } );
  }, 50);

}

let pingInterval = null; // Store the interval ID
function startPopupPing() {

  if (pingInterval !== null) {
    return;
  }

  pingInterval = setInterval(() => {
    chrome.runtime.sendMessage({ action: 'readx.popupPing' });
  }, 500 );

}

function setAllAudioPlayedToTrue(){
  _audio.forEach(a => a && (a.played = true));
}

function resetAudio() {
  blnPlayAudio = true;
  for (var i = 0; i < _audio.length; i++) {
      _audio[i] = null;
  }
}


async function getVoiceData() {
  return new Promise(resolve => {
    chrome.storage.local.get(
      {
        voiceName: "tmpVoiceHolder",
        voiceSeed: 100,
        onnxVoiceList: [{ voiceName: "Onnx - Af heart", onnxPath: "af_heart.onnx", jsonPath: "af_heart.onnx.json", region: "en-us" }]
      },
      items => {
        const fixedVoiceName = items.voiceName.replace(/\\/g, '');
        const pattern = new RegExp('^' + regexEscape(fixedVoiceName) + '$');
        const voiceItem = items.onnxVoiceList.find(v => pattern.test(v.voiceName));
        resolve({ onnxVoiceListItem: voiceItem, speed: items.voiceSeed });
      }
    );
  });
}


const xmlEscape = (str) => {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
};

async function fetchWithRetry(data, amVisible, retries = 4, delay = 1000) {

  if( currentAudio == -1 || currentAudio == -2 ){
  }else if( currentAudio == 0){
    currentAudio = 1;
  }else{
    currentAudio = 0;
  }

  let localCurrentAudio = nextAudioToPlay;

  if( singlePlayer[localCurrentAudio] == null ){ // when running from tab and popup is visible and gets the same messages, ignore them.
    return;
  }

  nextAudioToPlay++
  if( nextAudioToPlay > 1){
    nextAudioToPlay = 0;
  }

  let localNextAudioToPlay = nextAudioToPlay;

  // supply your own server url. Example: #serverAddress:https://localhost:8443/piper/test.jsp?text=
  //const response = await fetch(`${data.serverAddress}${encodeURIComponent(data.text)}&speaker_id=${data.speakerId}`);
  let authKey = data.authKey;
  let params = data.speakerId;
  let serverAddress = data.serverAddress;
  let voiceHash = data.voiceHash;
  let text = data.text;
  let originalText = data.originalText;
  readx_identification = data.myID;


  maxAttempts = 25;
  if (serverAddress.trim().toLowerCase() === "piper") {
    maxAttempts = 25 * 2
    
  
    const { onnxVoiceListItem, speed } = await getVoiceData();
    if( onnxVoiceListItem.jsonPath.trim().startsWith("{")  ){
      handleCustomMessage2( { type: 'customMessage', target: 'offscreen', data:text, onnxVoiceList:onnxVoiceListItem, speed, voice_hash:voiceHash }, 'piper/worker.js', 'piper/kokoroWorker.js').then(response => {
        if (response) {
          let audioUrl;
          if (response.audioBytes) {
            console.log("Received audio bytes:", response.audioBytes.length, "bytes");
            
            // Convert array back to Uint8Array, then create Blob
            const uint8Array = new Uint8Array(response.audioBytes);
            const blob = new Blob([uint8Array], { 
              type: response.audioContentType || 'audio/mpeg' 
            });
            audioUrl = URL.createObjectURL(blob);
          }else{
            audioUrl = response.audio;  
          }

         
          playAudio(audioUrl, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, response.textdata);
          return;
        }
      });
      return;
    }

    const jsonPath = onnxVoiceListItem.jsonPath.trim();
    if (jsonPath.toLowerCase().startsWith("none:til") || (jsonPath.startsWith("http") && jsonPath.endsWith(".json"))) {
          handleCustomMessage3({ 
            type: 'customMessage3', 
            target: 'offscreen', 
            data: text, 
            onnxVoiceList: onnxVoiceListItem, 
            speed, 
            voice_hash: voiceHash 
          }, 'piper/worker.js').then(response => {
            if (response) {
              const audioURL = response.audio;  
              playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, response.textdata);
              return;
            }
        });
        return;
    }


    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: 'fetchAudio', text, params, serverAddress, authKey, voiceHash },
        (response) => {
          if (chrome.runtime.lastError) {
            return reject(new Error(chrome.runtime.lastError));
          }
          if (response.error) {
            return reject(new Error(response.error));
          }
          const audioURL = response.audio;
          playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, response.textdata);
          return;
        }
      );
    });
  }

  if (serverAddress.trim().toLowerCase() === "piper") {
    return true;
  }


  params = params.trim();
  params = params.replace("{voice_hash}", voiceHash);

  console.log(`${serverAddress}${encodeURIComponent(text)}${params}`);
  
  let isJson = params.trim().startsWith("{");
  let isXml = params.trim().startsWith("<");

  // Prepare the request options
  let options = {
    method: (isJson || isXml) ? "POST" : "GET", // POST if JSON or XML, GET if query string
    headers: {},
  };

  // Set content type based on format
  if (isJson) {
    options.headers["Content-Type"] = "application/json";
  } else if (isXml) {
    options.headers["Content-Type"] = "application/ssml+xml";
    options.headers["X-Microsoft-OutputFormat"] = "audio-16khz-128kbitrate-mono-mp3";
  }

  if (authKey) {
    options.headers["Authorization"] = authKey; // Adds Authorization key if authKey exists
  }

  // Handle different request types
  let url;
  
  if (isJson) {
    url = serverAddress;
    const jsonData = modifyJsonString(params, text);
    options.body = JSON.stringify(jsonData); // Attach JSON to the body
  } else if (isXml) {
    url = serverAddress;
    // Replace {TEXT} placeholder with actual text
    let xmlData = params.replace(/{TEXT}/g, xmlEscape(text));
    options.body = xmlData;
  } else {
    // Query string approach for GET requests
    url = `${serverAddress}${encodeURIComponent(text)}${params}`;
  }


  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, options);

      if (!response.ok ) {
        if (response.status === 401 || response.status === 403 ) {
          const errorMessage = await response.text();
          console.log(errorMessage);
          throw new Error(`HTTP error! Status: ${response.status} - ${errorMessage}`);
        }

        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const contentType = response.headers.get("Content-Type");
      const boundaryHeader = response.headers.get("boundaryData");

      if( contentType && contentType.includes("application/octet-stream") ){
        
        const blob = await response.blob(); // Get the Blob from the response
        const arrayBuffer = await blob.arrayBuffer();
        const wavBuffer = pcmToWav(arrayBuffer, 24000, 1, 16);
        const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
        
        const reader = new FileReader();
        reader.readAsDataURL(wavBlob);
        reader.onloadend = () => {
          const base64data = reader.result; // data:audio/wav;base64,...
          playAudio( base64data, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, null);
        };

      }else if (contentType && contentType.includes("audio/")) {
        const blob = await response.blob();

        const arrayBuffer = await blob.arrayBuffer();
        const audioData = new Uint8Array(arrayBuffer);
        const last4Bytes = audioData.slice(-4);
        const lastFourString = new TextDecoder("utf-8").decode(last4Bytes);
        if( lastFourString == "SIZE" ){
          const lengthBytes = audioData.slice(-8, -4);
          const wavDataLength = new DataView(lengthBytes.buffer).getInt32(0, false); 

          const wavData = audioData.slice(0, wavDataLength);
          var errorData8bit = null; 
          errorData8bit = audioData.slice(wavDataLength, -8);
          const errorData = new TextDecoder("utf-8").decode(errorData8bit);
          
          const wavBlob = new Blob([wavData], { type: contentType });
          const audioURL = URL.createObjectURL(wavBlob);
          playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, errorData);
        }else{

          let errorData = null;
          if( boundaryHeader != null ){     
            const base64String = boundaryHeader.replace(/=+$/, ''); // Remove extra padding
            // Decode the base64 string to binary data
            const decodedData = atob(base64String);
            const byteArray = new Uint8Array(Array.from(decodedData, char => char.charCodeAt(0)));
            errorData = new TextDecoder('utf-8').decode(byteArray);

          }

          // Create a URL for the audio blob
          const audioURL = URL.createObjectURL(blob);
          playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, errorData);
        }
      
      }else if (contentType && contentType.includes("application/json")) {

        const responseData = await response.json();
        const audioBase64 = findAudioBase64String( responseData );
        const boundaryData = responseData?.boundaryData ?? null;
        
        if (audioBase64) {
          const audioUrl = audioBase64.startsWith("data:audio/mp3;base64,") ? audioBase64 : `data:audio/mp3;base64,${audioBase64}`;
          // Send a response if needed
          playAudio( audioUrl, localCurrentAudio, localNextAudioToPlay, amVisible, originalText, boundaryData);
        }
      }else {
        throw new Error("Unexpected content type: " + contentType);
      }

      return true;
    } catch (error) {
      if (attempt < retries - 1) {
        delay = Math.min(delay + Math.floor(Math.random() * 300 + 1), 1600);
        console.warn(`Attempt ${attempt + 1} failed. Retrying in ${delay}ms...`);
        
        await new Promise(res => setTimeout(res, delay));
      } else {
        throw error;
      }
    }
  }
}

function exportSettings(){

  chrome.storage.local.get(null, (items) => {
    const data = JSON.stringify(items);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'readx-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  });

}

function importSettings() {

  chrome.tabs.create({ url: chrome.runtime.getURL("import.html") });
  window.close();
}


// Import
function importChromeStorage(file) {
  const reader = new FileReader();
  reader.onload = e => {
      const data = JSON.parse(e.target.result);
      chrome.storage.local.set(data);
  };
  reader.readAsText(file);
}


function extraSendMessage() {
  let id = "<id:>" + document.getElementById("handleid").value;
  let words = "<words:>" + document.getElementById("startingwords").value;

  if (id.trim() == "<id:>") {
    document.getElementById("scanresults").value = "";
  }

  //setTextFromContent( "test" );
  

  sendMessageToBackground("readx extramessage " + id + " " + words);
}

//////////////////////////////////////////////////////
///////////////////////////////////////////////////////
///////////////////////////////////////////////////////


// Function to modify the JSON string before parsing it
function modifyJsonString(template, userText) {
  const safeUserText = JSON.stringify(userText).slice(1, -1); // Avoid extra quotes around the text
  // Replace the placeholder `{TEXT}` with the actual user text
  let modifiedString = template.replace("{TEXT}", safeUserText);
  return JSON.parse(modifiedString);
}

function findAudioBase64String(jsonObj) {
  const base64Regex = /^data:audio\/\w+;base64,[A-Za-z0-9+/]+={0,2}$|^[A-Za-z0-9+/]+={0,2}$/;

  let foundBase64 = null;

  function search(obj) {
    if (typeof obj === 'string' && base64Regex.test(obj)) {
      // Update foundBase64 only if it's a longer valid Base64 string
      if (!foundBase64 || obj.length > foundBase64.length) {
        foundBase64 = obj;
      }
    } else if (Array.isArray(obj)) {
      obj.forEach(item => search(item));
    } else if (typeof obj === 'object' && obj !== null) {
      Object.values(obj).forEach(value => search(value));
    }
  }

  search(jsonObj);
  return foundBase64;
}


var blnPlayAudio = true;
var _audio = new Array(5);
var currentAudio = -1;
var repeatOffender = -1;
var nextAudioToPlay = 1;
var singlePlayer = new Array(2);

let audioFetchPromise = null;
let pendingData = null;

async function setTextFromContent( data, amVisible = false ){
    // Send the request 
    try{

      if (audioFetchPromise) {
        pendingData = {data, amVisible};
        return;
      }

      //const response = await fetchWithRetry(data, amVisible);
      audioFetchPromise = fetchWithRetry(data, amVisible);
      const response = await audioFetchPromise;

    } catch (error) {
      console.error('Error:', error);
    } finally {
      audioFetchPromise = null;
  
      if (pendingData) {
        const next = pendingData;
        pendingData = null;
        setTextFromContent(next.data, next.amVisible);
      }
    }
}



function addPlayPauseListener(index) {
  // Remove existing listeners by referencing stored functions if available
  if (singlePlayer[index]._onPlay) {
    singlePlayer[index].removeEventListener('play', singlePlayer[index]._onPlay);
    singlePlayer[index].removeEventListener('pause', singlePlayer[index]._onPause);
  }

  // Create new listeners that capture the index
  singlePlayer[index]._onPlay = function(e) {
    if( ignorePlayCall == true ){
      ignorePlayCall = false;
    }else{
      _audio[index].enditall = false;
      handleTimeUpdate(_audio, index);
    }
  };

  singlePlayer[index]._onPause = function() {
    _audio[index].enditall = true; 
  };

  // Add the listeners
  singlePlayer[index].addEventListener('play', singlePlayer[index]._onPlay);
  singlePlayer[index].addEventListener('pause', singlePlayer[index]._onPause);
}


let ffProcessing = false;
function fastForwardAnyPlaying() {
  if (ffProcessing) return;
  ffProcessing = true;

  // find the currently playing audio
  const currentIndex = _audio.findIndex(
    a => a?.audio && !a.audio.paused && !a.audio.ended
  );

  if (currentIndex === -1) {
    ffProcessing = false;
    return;
  }

  const nextIndex = currentIndex === 0 ? 1 : 0;
  const current = _audio[currentIndex];
  const next = _audio[nextIndex];

  // 🚫 do not fast-forward unless next audio exists and is new
  if (!next || !next.audio || next.played !== false) {
    ffProcessing = false;
    return;
  }

  const audio = current.audio;

  if (
    audio.readyState >= 2 &&
    audio.currentTime < audio.duration - 0.1 &&
    !current.fastForwarded &&
    typeof audio.onended === 'function'
  ) {
    current.fastForwarded = true;
    audio.currentTime = audio.duration;
  }

  setTimeout(() => ffProcessing = false, 300);
}





function playAudio(audioURL, localCurrentAudio, localNextAudioToPlay, amVisible, text, errorData){

  // Clean up previous audio source if it exists
  if (singlePlayer[localCurrentAudio].src) {
    singlePlayer[localCurrentAudio].pause(); 
    // Revoke previous object URL if it was a blob URL
    if (singlePlayer[localCurrentAudio]?.src.startsWith('blob:')) {
      URL.revokeObjectURL(singlePlayer[localCurrentAudio].src);
    }
    singlePlayer[localCurrentAudio].src = '';
    singlePlayer[localCurrentAudio].load(); // Reset the audio element
  }

  // Create a new audio element
  singlePlayer[localCurrentAudio].src = audioURL
  let audio = singlePlayer[localCurrentAudio];

  addPlayPauseListener( localCurrentAudio );
  
  var source;
  if (_audio[localCurrentAudio]?.source) {
    source = _audio[localCurrentAudio].source;
  }
  _audio[localCurrentAudio] = {audio:audio, played:false, source:source, text:text, piperData:null, enditall:true, handled:false };
  if( errorData ){
    sendMessageToBackground( { note:"parseMyData", errorData:errorData, text:text, localCurrentAudio:localCurrentAudio } );
  }

  // Add an 'ended' event listener to the audio
  audio.onended = () => {
 
    if( _audio[localNextAudioToPlay]?.played == false ){ //brand new audio, hansn't played yet.
      let tmpText = _audio[localNextAudioToPlay].text 
      sendDataToHighlightText( tmpText, false );
    }
    if( currentAudio == -2 || ( repeatOffender >= 0 && repeatOffender == currentAudio) ){
      //++++++clickorendHighlightReset();
      sendMessageToBackground("readx clickorendHighlightReset");
      return;
    }
    
    repeatOffender = currentAudio;
    
    sendMessageToBackground("readx highlight from server");
    //sendMessageToBackground("readx sendend playaudiofromserver"); //on end

    if( _audio[localNextAudioToPlay] && _audio[localNextAudioToPlay]?.played == false ){
      playAudioFromServer(_audio, localNextAudioToPlay, true );
    }else{
      retryPlayingAudio( localNextAudioToPlay, true );
    }


    // You can add additional actions here once the audio ends
  };

  if( amVisible ){
    highLightedInx = -1;
    ignorePlayCall = true;
    //audio.play();
    playAudioFromServer(_audio, localCurrentAudio);
    repeatOffender = -1;
    sendDataToHighlightText( text, false );
    sendMessageToBackground("readx sendend playaudiofromserver"); //on end
    
  }

  if( currentAudio == -1 ){
    highLightedInx = -1;
    ignorePlayCall = true;
    playAudioFromServer(_audio, localCurrentAudio);

    currentAudio=1;
    sendDataToHighlightText( text, false );
    sendMessageToBackground("readx sendend playaudiofromserver"); //on end
  } 

} 

//robot animation testing...

function setAudioAPI(_audio) {

  if( addRobot == false ){
    return;
  }

  if (!_audio?.audio) {
    console.error('Audio element is null or undefined');
    return;
  }

  let audio = _audio.audio;

  // Set up the Web Audio API
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioContext.createMediaElementSource(_audio.audio);
  const analyser = audioContext.createAnalyser();
  source.connect(analyser);
  analyser.connect(audioContext.destination);

  _audio.source = source;

  analyser.fftSize = 256;  // Number of frequency bins
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  let animationFrameId = null; // Store the animation frame ID for cancellation

  // Function to track and adjust the virtual mouth's "height" based on audio data
  function animateMouth() {
    if (audio.paused || audio.ended || robotPaused ) {
      cancelAnimationFrame(animationFrameId); // Stop animation if audio is stopped
      return;
    }

    analyser.getByteFrequencyData(dataArray);  // Get the frequency data

    // Get the average volume
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i];
    }
    const averageVolume = sum / bufferLength;

    // Adjust the "mouth" size based on the average volume
    const newHeight = Math.min(Math.max(averageVolume / 2, 20), 100);  // Keep the height between 20px and 100px
   
    const mouth = document.getElementById('mouth');
    if (mouth) {
      mouth.setAttribute('height', newHeight);
    }

    // Continue tracking
    animationFrameId = requestAnimationFrame(animateMouth);
  }

  // Play audio and start animation once audio is loaded
  audio.addEventListener('play', () => {
    audioContext.resume().then(() => {
      animateMouth();
    });
  });

  // Handle the audio ending
  audio.addEventListener('ended', () => {
    cancelAnimationFrame(animationFrameId); // Stop animation when audio ends
  });

  // Handle the audio being stopped
  audio.addEventListener('pause', () => {
    cancelAnimationFrame(animationFrameId); // Stop animation if audio is paused
  });
}


function addSVGToPage() {

  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" id="robot" x="0" y="0" viewBox="0 0 600 800" enable-background="new 0 0 600 800" xml:space="preserve">
  <ellipse id="shadow" opacity="0.4" fill="#2C3332" cx="300" cy="703.4" rx="89" ry="30.6"/>

  
  <g id="left_arm">
    <path fill="#BABEB7" d="M184 430.9c-44-18.9-84.8 18-94.2 44.1 -10.9-3.3-22.1-1.3-28.8 5.5 -1 1-1.8 2-2.6 3.2 -1.9 2.1-4.5 5.2-6.2 8.3 -5.8 10-2.3 23.1 7.7 32.4l3.8-3.7 5.7-7.1 -3.8 3.8c-6.8-6.4-10.6-14.6-10.5-22.3 -0.1 7.7 3.7 15.9 10.5 22.2l3.8-3.7c-4.8-5.1-6.7-11.7-4.8-17.3 5.6-3.5 13.8-3.4 21 0.8 8.7 5 13 14.3 10.5 21.7 -2.4 1.5-5.3 2.4-8.4 2.5l-5.7 7.1 0.1 6c8.5 0.8 16.5-1.6 21.7-6.8 1.2-1.2 6.3-7.3 7.2-8.8 0 0 0 0 0-0.1 0.6-0.8 1.1-1.5 1.6-2.4 5.5-9.5 2.6-22.1-6.4-31.2 13.2-12.9 33.1-25.2 48.8-9.1C156.5 477.4 189.1 433.1 184 430.9z"/>
    <path fill="#DCE0DA" d="M106.3 485c-2.4-2.4-5.2-4.6-8.4-6.5 -2.6-1.5-5.3-2.7-8.1-3.5 -10.9-3.3-22.1-1.3-28.8 5.5 -1.2 1.2-2.3 2.6-3.2 4.1 -5.8 10-2.3 23.3 7.7 32.5l3.8-3.7c-4.8-5.1-6.7-11.7-4.8-17.3 0.3-0.8 0.6-1.6 1.1-2.4 4.1-7.1 14.2-9.2 23.3-5.1 0.8 0.3 1.5 0.7 2.3 1.2 1.9 1.1 3.6 2.4 5.1 3.9 5.9 5.9 7.9 14 4.3 20.2 -1.1 2-2.7 3.5-4.6 4.7 -2.4 1.5-5.3 2.4-8.4 2.5l0.1 6c9.4 0.9 18.2-2.1 23.3-8.7 0.6-0.8 1.1-1.5 1.6-2.4C118.1 506.6 115.2 494.1 106.3 485z"/>
  </g>
  <g id="right_arm">
    <path fill="#DCE0DA" d="M547.7 492c-1.8-3-4.3-6.1-6.2-8.3 -0.8-1.2-1.6-2.2-2.6-3.2 -6.7-6.8-17.8-8.8-28.8-5.5 -9.3-26.1-50.2-63-94.1-44.1 -5.1 2.2 27.5 46.5 28.9 45 15.6-16.1 35.6-3.8 48.8 9.1 -8.9 9.1-11.9 21.6-6.4 31.2 0.5 0.8 1 1.6 1.6 2.4 0 0 0 0 0 0.1 0.9 1.6 6 7.6 7.2 8.8 5.2 5.3 13.2 7.7 21.7 6.8l0.1-6 -5.7-7.1c-3.1-0.1-6-1-8.4-2.5 -2.5-7.5 1.8-16.7 10.5-21.7 7.2-4.2 15.5-4.2 21-0.8 1.9 5.6-0.1 12.2-4.8 17.3l3.8 3.7c6.8-6.3 10.6-14.5 10.5-22.2 0.2 7.8-3.6 16-10.5 22.3l-3.8-3.7 5.7 7 3.8 3.8C550 515.1 553.5 502 547.7 492z"/>
    <path fill="#BABEB7" d="M547.7 492c-3.1-5.4-8.8-11-8.8-11s0 0 0 0c1.2 1 2.3 2.4 3.2 3.9 5.8 10 2.3 23.1-7.7 32.4l-3.8-3.7 5.7 7 3.8 3.8C550 515.1 553.5 502 547.7 492z"/>
    <path fill="#BABEB7" d="M489 518.6C489 518.6 489 518.6 489 518.6c0.9 1.6 6 7.7 7.2 8.9 5.2 5.3 13.2 7.7 21.7 6.8l0.1-6 -5.7-7.1 -0.1 6C502.9 528.2 494.1 525.1 489 518.6z"/>
    <path fill="#BABEB7" d="M534.4 493.8c-4.1-7.1-14.2-9.2-23.3-5.1 -0.8 0.3-1.5 0.7-2.3 1.2 -1.9 1.1-3.6 2.4-5.1 3.9 -5.9 5.9-7.9 14-4.3 20.2 1.1 2 2.7 3.5 4.6 4.7 -2.5-7.5 1.8-16.7 10.5-21.7 7.2-4.2 15.5-4.2 21-0.8C535.2 495.4 534.8 494.6 534.4 493.8z"/>
  </g>
  <g id="robot_main">
    <g id="robobody">
      <path id="SVGID_3_" fill="#BABEB7" d="M137.4 525.6c0-47.9 60.7-219.3 162.6-219.3 101.9 0 162.6 171.9 162.6 219.3 0 47.5-137.9 56.4-162.6 56.4C275.3 582.1 137.4 573.5 137.4 525.6z"/>
      <path fill="#DCE0DA" d="M200.8 522.8c0.1-0.4 0.3-0.8 0.4-1.2C201 522 200.9 522.4 200.8 522.8z"/>
      <path fill="#DCE0DA" d="M200.2 524.6c0.1-0.4 0.2-0.8 0.3-1.1C200.5 523.8 200.3 524.2 200.2 524.6z"/>
      <path fill="#DCE0DA" d="M201.3 521.1c0.2-0.6 0.4-1.1 0.7-1.6C201.8 520 201.6 520.6 201.3 521.1z"/>
      <path fill="#DCE0DA" d="M198.9 534.8c0-0.7 0-1.4 0-2C198.9 533.4 198.9 534.1 198.9 534.8z"/>
      <path fill="#DCE0DA" d="M199.8 526.4c0.1-0.4 0.2-0.8 0.3-1.2C200 525.6 199.9 526 199.8 526.4z"/>
      <path fill="#DCE0DA" d="M438.8 437.2c-21.1 18.1-64.2 43.3-140.1 43.3 -67.7 0-86.4 14.8-96.7 39.2 -1.9 4.5-3.1 9.7-3.1 15.1 0 13.9 7.7 29.5 29.4 40.2 0 0 0 0 0 0 -0.3 0-0.5 0-0.8 0 0.3 0.1 0.5 0.3 0.8 0.4 31.4 5.2 61.4 6.7 71.7 6.7 24.7 0 162.6-8.9 162.6-56.4C462.6 508.1 454.3 473.7 438.8 437.2z"/>
      <path fill="#DCE0DA" d="M199 532.7c0-0.6 0.1-1.3 0.1-1.9C199.1 531.4 199 532.1 199 532.7z"/>
      <path fill="#DCE0DA" d="M199.2 530.3c0.1-0.5 0.1-1 0.2-1.4C199.3 529.4 199.2 529.9 199.2 530.3z"/>
      <path fill="#DCE0DA" d="M199.4 528.3c0.1-0.4 0.1-0.8 0.2-1.3C199.6 527.5 199.5 527.9 199.4 528.3z"/>
      <g id="percent_meter">
        <path fill="#EAECE8" d="M370.5 535.3c-0.1 0-0.2 0-0.4 0.1 -18 2.8-41.2 5-70 5 -44.7 0-75.9-5.2-95.4-10.1 0 0 0 0 0 0 0 0 0 0 0 0l-5.8 3c0 0 0 0 0 0 20 5.4 53.1 11.5 101.2 11.5 87.8 0 125-20 125-20l-4.5-3C420.7 521.8 405.2 529.8 370.5 535.3z"/>
        <path fill="#EAECE8" d="M175.2 524.9C175.2 524.9 175.2 524.9 175.2 524.9 175.2 524.9 175.2 524.9 175.2 524.9z"/>
        <path fill="#EAECE8" d="M175 524.8C175 524.8 175 524.8 175 524.8 175 524.8 175 524.8 175 524.8z"/>
        <polygon fill="#BABEB7" points="420.5 503.6 416.2 505.2 418.5 513.6 420.7 521.8 425.2 524.8 "/>
        <polygon fill="#8F918D" points="179.3 504 174.8 524.7 179.3 521.7 182.4 510.3 183.7 505.6 "/>
        <path fill="#BABEB7" d="M175 524.8c-0.2-0.1-0.2-0.1-0.2-0.1S174.9 524.7 175 524.8z"/>
        <path fill="#BABEB7" d="M175.2 524.9c1 0.5 3.9 1.9 9 3.8 6.6 2.5 14.6 4.5 14.7 4.6C184.8 529.4 177.1 525.8 175.2 524.9z"/>
        <path fill="#BABEB7" d="M175.2 524.9c-0.1 0-0.1-0.1-0.2-0.1C175.1 524.8 175.2 524.9 175.2 524.9z"/>
        <path fill="#BABEB7" d="M175.2 524.9C175.2 524.9 175.2 524.9 175.2 524.9c1.9 0.9 9.5 4.5 23.7 8.4 0 0 0 0 0 0l5.8-3c0 0 0 0 0 0 -0.6-0.1-1.2-0.3-1.7-0.4 -16.2-4.2-23.7-8.1-23.7-8.1l-4.5 2.9c0 0 0.1 0 0.2 0.1 0 0 0 0 0 0C175.1 524.8 175.2 524.9 175.2 524.9z"/>
        <path fill="#2b8fca" d="M368.7 521.5l-0.4-4.2c-18.5 3.2-41.7 5.8-68.2 5.8 -39.1 0-71.1-5.6-91.6-10.4 -0.5 1.7-0.9 3.2-1.3 4.6 -1.3 5-1.9 8.6-2.6 13 19.5 4.9 50.7 10.1 95.4 10.1 28.8 0 52-2.1 70-5L368.7 521.5z"/>
        <path fill="#2479b0" d="M203 511.3c-12.4-3.2-19.3-5.8-19.3-5.8l-1.3 4.7 -3.1 11.5c0 0 7.5 3.9 23.7 8.1 0.6 0.1 1.1 0.3 1.7 0.4 0 0 0 0 0 0 0.6-4.4 1.3-8 2.6-13 0.4-1.4 0.8-2.9 1.3-4.6C206.6 512.2 204.8 511.8 203 511.3z"/>
        <path fill="#4C4C4C" d="M418.5 513.6l-2.3-8.4c0 0-17.5 6.8-47.1 12 -0.2 0-0.5 0.1-0.7 0.1l0.4 4.2 1.4 13.9c0.1 0 0.2 0 0.4-0.1 34.7-5.5 50.2-13.5 50.2-13.5L418.5 513.6z"/>
      </g>
    </g>
    
    <g id="head">
      <path fill="#EAECE8" d="M460.3 268.3c-3-50.9-81.4-57.8-160.3-57.8 -78.8 0-156.6 6.9-160 57.4 -1.6 9.5-2.1 21.5-2.1 36.4 0 53.6 3.2 89.9 25.1 109.7 2 1.8 4.1 3.6 6.3 5.3 37.4 29.4 98.6 43.4 130.7 43.4 32.5 0 93.3-13.9 130.7-43.2 2.3-1.8 4.4-3.6 6.5-5.5 21.9-19.8 25.2-56.1 25.2-109.7C462.4 289.6 461.9 277.7 460.3 268.3z"/>
      <path fill="#9BB2B0" d="M444.4 302.4c-0.1-16.4-0.8-35.6-5.7-44 -1.3-2.3-3.6-6.2-19.4-7 -9.8-0.5-20.2-1-30.7-1.4 -33.2-1.3-67.8-1.9-88.7-1.9 -20.9 0-55.4 0.7-88.7 1.9 -10.5 0.4-20.8 0.9-30.5 1.4 -15.8 0.8-17.9 4.5-19.3 7 -4.7 8.2-5.5 26.8-5.6 43 0.1 46.6 1.8 76.4 17.2 90.4 2.3 2.1 4.9 4.2 7.5 6.2 33.3 24.9 89.7 38.8 119.4 38.8 25.6 0 71.6-10.3 105.3-29 5.1-2.9 10-5.9 14.4-9.1 3-2.2 5.9-4.5 8.5-6.8 6.3-5.7 10.2-14.1 12.6-25.2 2.9-13.5 3.5-31.1 3.7-52.7 0-3.1 0-6.2 0-9.4C444.4 303.7 444.4 303 444.4 302.4z"/>
      <path fill="#A4BCB9" d="M388.7 249.9c-33.2-1.3-67.8-1.9-88.7-1.9 -20.9 0-55.4 0.7-88.7 1.9 -28.7 17.5-46.9 49.3-46.9 104 0 14.9 7.8 27.4 19.9 37.7 32.3 27.6 94.9 39 115.8 39 17 0 61.7-7.6 95.1-25.3 7.6-4 14.6-8.6 20.6-13.7 12-10.3 19.9-22.7 19.9-37.7C435.6 299.2 417.4 267.5 388.7 249.9z"/>
      <path fill="#EAECE8" d="M428.2 391.7c-2.6 2.4-5.4 4.6-8.5 6.8 -4.4 3.2-9.3 6.3-14.4 9.1 -33.7 18.7-79.7 29-105.3 29 -29.7 0-86.1-14-119.4-38.8 -2.7-2-5.2-4-7.5-6.2 -15.4-14-17.1-43.8-17.2-90.4 0 1 0 2 0 3 0 50 3.1 81.8 19.2 96.4 0.9 0.8 1.7 1.5 2.6 2.3 32.3 27.2 91.1 41.7 122.3 41.7 28.6 0 80.5-12.2 113.8-35.1 3-2.1 5.8-4.2 8.5-6.4 1-0.8 1.9-1.6 2.9-2.5 7.9-7.2 12.7-18.6 15.6-34.2C438.3 377.5 434.5 385.9 428.2 391.7z"/>
      <g id="eyes">
        <ellipse fill="#2C3332" cx="231" cy="316.7" rx="6.3" ry="17"/>
        <ellipse fill="#2C3332" cx="369" cy="316.7" rx="6.3" ry="17"/>
      </g>
      <path fill="#DCE0DA" d="M460.3 268.3c-4-25.1-14.9-33.6-40-34.9 -41-2.2-92.3-3.3-120.3-3.3 -28 0-79.1 1.2-120.2 3.3 -25 1.3-35.8 9.8-39.8 34.5 -1.6 9.5-2.1 21.5-2.1 36.4 0 53.6 3.2 89.9 25.1 109.7 2 1.8 4.1 3.6 6.3 5.3 37.4 29.4 98.6 43.4 130.7 43.4 32.5 0 93.3-13.9 130.7-43.2 2.3-1.8 4.4-3.6 6.5-5.5 21.9-19.8 25.2-56.1 25.2-109.7C462.4 289.6 461.9 277.7 460.3 268.3zM444.4 313.7c-0.1 21.7-0.8 39.2-3.7 52.7 -2.8 15.6-7.6 27-15.6 34.2 -0.9 0.8-1.9 1.7-2.9 2.5 -2.7 2.2-5.5 4.4-8.5 6.4 -33.3 23-85.2 35.1-113.8 35.1 -31.2 0-90-14.5-122.3-41.7 -0.9-0.8-1.8-1.5-2.6-2.3 -16-14.6-19.2-46.4-19.2-96.4 0-1 0-2 0-3 0.1-16.2 0.9-34.8 5.6-43 1.4-2.5 3.5-6.2 19.3-7 9.7-0.5 20.1-1 30.5-1.4 33.2-1.3 67.8-1.9 88.7-1.9 20.9 0 55.5 0.7 88.7 1.9 10.5 0.4 20.9 0.9 30.7 1.4 15.8 0.8 18.1 4.7 19.4 7 4.8 8.4 5.6 27.6 5.7 44 0 0.7 0 1.3 0 1.9C444.4 307.5 444.4 310.6 444.4 313.7z"/>
      <g id="Robot_hat">
        <path fill="#DCE0DA" d="M354.3 220.3c0-29.9-24.3-54.2-54.2-54.2 -29.9 0-54.2 24.3-54.2 54.2 0 4.7 24.3 4.7 54.2 4.7C330.1 225 354.3 225 354.3 220.3z"/>
        <circle fill="#F0C419" cx="300.4" cy="207" r="8.1"/>
        <circle fill="#E64C3C" cx="324.7" cy="206" r="8.1"/>
        <circle fill="#4EBA64" cx="275.3" cy="206" r="8.1"/>
      </g>
    </g>

    <!-- Robotic Mouth -->
    <g id="robomouth">
      <rect id="mouth" x="230" y="360" width="140" height="30" rx="10" ry="10" fill="gray" />
    </g>

  </g>
</svg>
`

  const svgContainer = document.createElement('div');
  svgContainer.innerHTML = svgContent;

  const robotContainer = document.querySelector('.robot-container');
  robotContainer.appendChild(svgContainer);

  let hover_top = "80px";
  let hover_bottom = "30px";

  addCSS( `
  
  #robot {
    position: absolute;
    top: 66px;
    left: 365px;
    transform: translate3d(-50%, -50%, 0);
    max-width: 87px;
    max-height: 148px;
    margin: 0 auto;
  }
  
      #robobody{
      animation:hover 1.1s ease-in-out 0s infinite alternate}
  
      #head{
      animation:hover 1.1s ease-in-out 0.05s infinite alternate}

      #robomouth{
      animation:hover 1.1s ease-in-out 0.05s infinite alternate}
  
      #arms{
      animation:hover 1.1s ease-in-out 0.1s infinite alternate}
  
      #left_arm{
      transform-origin:center right; 
      animation:arms_bounce_left 1.1s ease-in-out 0s infinite alternate}
  
      #right_arm{
      transform-origin:center left; 
      animation:arms_bounce_right 1.1s ease-in-out 0s infinite alternate}
  
      #eyes ellipse{
      transform-origin:center center; 
      animation:eyes_blink 2s ease-out 0s infinite alternate}
  
      #shadow{
      transform-origin:center center; 
      animation:shadow 1.1s ease-in-out 0s infinite alternate}
  
  
      @keyframes arms_bounce_left { 
        0% { transform: translate3d(0,${hover_top},0)rotate(0deg) }
        100% { transform: translate3d(0,${hover_bottom},0)rotate(-10deg) }
    }
    @keyframes arms_bounce_right { 
        0% { transform: translate3d(0,${hover_top},0)rotate(0deg) }
        100% { transform: translate3d(0,${hover_bottom},0)rotate(10deg) }
    }
    @keyframes eyes_blink { 
        0% { transform: scale(1,1) }
        90% { transform: scale(1,1) }
        95% { transform: scale(0.8,0) }
        100% { transform: scale(1,1) }
    }
  
    @keyframes hover { 
      0% { transform: translate3d(0,${hover_top},0) }
      100% { transform: translate3d(0,${hover_bottom},0) }
    }
   
    @keyframes shadow { 
      0% {
          transform: translate3d(0,0,0) scale(1.5,1.2);  
          opacity: 0.4;
      }
      100% {
          transform: translate3d(0,0,0) scale(1,1);
          opacity: 0.2;
      }
    }
  
  ` );

  randomizeBlinkInterval();

  setTimeout(() => {
    chrome.storage.local.get(['shouldToggleRobot'], (result) => {
      const shouldToggle = result.shouldToggleRobot ?? false;
  
      if (shouldToggle) {
        toggleRobotAnimation();
      }
    });
  }, 1000);
  


  // document.getElementById("robot_main").addEventListener("click", toggleRobotAnimation);
  // document.getElementById("robot_main").addEventListener("touchstart", toggleRobotAnimation);
  document.getElementById("robot_main").addEventListener("pointerup", toggleRobotAnimation);
  

}

function toggleRobotAnimation() {
  
  robotPaused = !robotPaused;

  // persist state
  chrome.storage.local.set({ shouldToggleRobot: robotPaused });

  const elements = [
    "#robobody",
    "#head",
    "#robomouth",
    "#arms",
    "#left_arm",
    "#right_arm",
    "#eyes ellipse",
    "#shadow"
  ];
  
  elements.forEach(selector => {
    const el = document.querySelector(selector);
    if (el) {
      el.style.animationPlayState = robotPaused ? "paused" : "running";
    }
  });
}

function randomizeBlinkInterval() {
  const eyes = document.querySelectorAll('#eyes ellipse');
  
  function updateAnimation() {
      var randomDelay = Math.random() * 10 + 2;  // Random delay between xs and xs
      
      // Get any existing animations related to the eyes
      eyes.forEach(eye => {
          // Use the Web Animations API to get the current animation
          const currentAnimation = eye.getAnimations()[0];
          
          // Cancel and restart the animation
          if (currentAnimation) {
              currentAnimation.cancel();
              currentAnimation.play();
          }
          
          // Apply the new animation with random delay
          eye.style.animation = 'none'; 
          eye.offsetHeight;  // Trigger reflow
          eye.style.animation = `eyes_blink 2s ease-out ${randomDelay}s alternate`;  // Apply new animation
      });

      // Schedule next update
      setTimeout(updateAnimation, randomDelay * 1000 + 2000 );
  }
  
  // Start the cycle
  updateAnimation();
}

function addCSS(css) {
  var existingStyle = document.getElementById("dynamic-style");
  if (!existingStyle) {
      var style = document.createElement("style");
      style.id = "dynamic-style";
      style.type = "text/css";
      document.head.appendChild(style);
  } else {
      var style = existingStyle;
  }
  // Trim the CSS string to remove unnecessary whitespace
  style.innerHTML += css.trim();
}

function showPlayer(indexToShow) {
  for (let i = 0; i < singlePlayer.length; i++) {
      if (i === indexToShow) {
          // Show the current player with a fade effect
          singlePlayer[i].classList.add('visible');
          singlePlayer[i].style.opacity = 1; // Ensure it's fully visible
          singlePlayer[i].style.visibility = 'visible'; // Ensure it's visible
      } else {
          // Hide the other player with a fade effect
          singlePlayer[i].classList.remove('visible');
          singlePlayer[i].style.opacity = 0; // Start fading out

          // Use a timeout to change visibility after the fade-out
          setTimeout(() => {
              singlePlayer[i].style.visibility = 'hidden'; // Hide element after fade out
          }, 500); // Match the duration of your CSS transition (0.5s = 500ms)
      }
  }
}

let retryPlayingAttempts = 0;
var maxAttempts = 25;

function retryPlayingAudio( localNextAudioToPlay, sendend = false ){

  const interval = setInterval(() => {
    if (currentAudio != -2 && _audio[localNextAudioToPlay] && _audio[localNextAudioToPlay]?.played == false) {
      playAudioFromServer(_audio, localNextAudioToPlay, sendend, interval);

      let tmpText = _audio[localNextAudioToPlay].text 
      sendDataToHighlightText( tmpText, true );

      //clearInterval(interval); // Stop the loop when successful
      retryPlayingAttempts = 0;
      return;
    }

    retryPlayingAttempts++;
    if (retryPlayingAttempts >= maxAttempts || currentAudio == -2 ) {
      clearInterval(interval); // Stop after max attempts
      //++++++clickorendHighlightReset();
      sendMessageToBackground("readx clickorendHighlightReset");
      retryPlayingAttempts = 0;
      console.log('Max attempts reached.');
    }
  }, 500); 
}

async function playAudioFromServer(_audio, localNextAudioToPlay, sendend = false, interval = null){
  if( currentAudio != -2 && blnPlayAudio ){

    try{

      if (! _audio[localNextAudioToPlay]?.source) {
        setAudioAPI(_audio[localNextAudioToPlay]);
      }
      
      ignorePlayCall = true;
      await _audio[localNextAudioToPlay].audio.play();
      clearInterval(interval);

      sendend && sendMessageToBackground("readx sendend playaudiofromserver"); //on end

      highLightedInx = -1;
      showPlayer( localNextAudioToPlay );
      _audio[localNextAudioToPlay].played = true;

      if (_audio[localNextAudioToPlay].piperData != null &&  _audio[localNextAudioToPlay].handled == false ){
        _audio[localNextAudioToPlay].enditall = false;
        _audio[localNextAudioToPlay].handled = true;
        handleTimeUpdate(_audio, localNextAudioToPlay);
      }
        
    }catch(err){ console.log("Audio failed to play:", err, _audio[localNextAudioToPlay]?.audio?.src); }
    //++++++richCaretIndexArray.shift();
  }
    
}

function sendDataToHighlightText( value, urgent ){
    sendMessageToBackground({ note:"readx highlightFromPlayAudio from server", text:{value:value,urgent:urgent, myID:readx_identification } });
}

function getTabUrl() {
  var query = { active: true, currentWindow: true };
  chrome.tabs.query(query, callback);
}

function callback(tabs) {
  var currentTab = tabs[0];
  let myUrl = currentTab.url;
  var regEx = new RegExp("\n?" + regexEscape(myUrl), "ig");

  let listVal = document.getElementById("blacklist").value.trim();
  listVal = listVal.replace(regEx, "");
  listVal += "\n" + myUrl;
  listVal = listVal.trim();
  document.getElementById("blacklist").value = listVal;

  save_options();
}

function isMobile() {
  if (navigator.userAgentData) {
    return navigator.userAgentData.mobile;
  }
  return false;
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  document.getElementById("save").style.display = "none";

  var toggleBtn = document.getElementById("toggle");
  toggleBtn.style.width = "32px";
  toggleBtn.style.height = "32px";
  toggleBtn.addEventListener("click", function () {
    sendMessageToBackground("readx toggle");
    if (toggleBtn.checked == true) {
      startIt();
    } else {
      stopIt();
    }
  });

  //tab switching
  document.getElementById("first").addEventListener("click", openTab);
  document.getElementById("second").addEventListener("click", openTab);
  document.getElementById("third").addEventListener("click", openTab);
  document.getElementById("fourth").addEventListener("click", openTab);
  document.getElementById("fifth").addEventListener("click", openTab);
  //tab select functions
  document.getElementById("btnspacebartoplay").addEventListener("click", select);
  document.getElementById("btnautoplay").addEventListener("click", select);

  //document.getElementById("ocrButton").addEventListener("click", toggleOCR);
  addOcrButtonEventListeners();

  document.getElementById("reformatButton").addEventListener("click", openReformat);

  document.getElementById('kokoro8MButton').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('piper/kokoro8M.html') });
    window.close();
  });

  // if( isMobile() ){
  // 	document.getElementById('kokoro8MButton').style.display = 'none';
  // } 

  document.getElementById("btnblacklist").addEventListener("click", getTabUrl);

  document.getElementById("btnSendMessage").addEventListener("click", extraSendMessage);

  document.getElementById("btnExport").addEventListener("click", exportSettings);
  document.getElementById("btnImport").addEventListener("click", importSettings);

  //speed slider
  document.getElementById("speed").addEventListener("input", function () {
    document.getElementById("mySpeedValue").textContent = this.value / 100;
  });
  //drag to read slider value
  document.getElementById("dragsize").addEventListener("input", function () {
    document.getElementById("dragsizeValue").textContent = this.value;
    rescaleSpeechCircle(this.value);
  });

  //drag to read slider change refresh ui
  document.getElementById("slide").addEventListener("change", function () {
    redoUI();
  });

  function addOcrButtonEventListeners(){

    // ─── OCR Button: click + long-press ───
    let ocrPressTimer = null;
    let ocrDidLongPress = false;
    let ocrShouldSuppressContext = true;

    const ocrSuppressNextContextMenu = () => {
      window.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, { capture: true, once: true });
    };

    const ocrStartPress = () => {
      ocrDidLongPress = false;
      ocrPressTimer = setTimeout(() => {
        ocrShouldSuppressContext && ocrSuppressNextContextMenu();
        ocrShouldSuppressContext = true;

        ocrDidLongPress = true;
        toggleOCRMobile();
      }, 500);
    };

    const ocrCancelPress = () => {
      clearTimeout(ocrPressTimer);
      ocrShouldSuppressContext = true;
    };

    const ocrButton = document.getElementById("ocrButton");

    // Prevent native context menu on the button
    ocrButton.addEventListener("contextmenu", (e) => e.preventDefault());

    // Prevent iOS callouts / text selection
    ocrButton.style.WebkitTouchCallout = "none";
    ocrButton.style.WebkitUserSelect   = "none";
    ocrButton.style.userSelect         = "none";
    ocrButton.style.WebkitUserDrag     = "none";

    // ─── Touch ───
    ocrButton.addEventListener("touchstart", ocrStartPress, { passive: true });
    ocrButton.addEventListener("touchend", (e) => {
      if (!ocrDidLongPress) toggleOCR();
      ocrCancelPress();
    });
    ocrButton.addEventListener("touchmove", ocrCancelPress, { passive: true });

    // ─── Mouse ───
    ocrButton.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;

      ocrShouldSuppressContext = false;
      ocrStartPress();

      const cancel = () => ocrCancelPress();
      window.addEventListener("mouseup", cancel, { once: true });
      ocrButton.addEventListener("mouseleave", cancel, { once: true });
    });

    ocrButton.addEventListener("click", (e) => {
      if (!ocrDidLongPress) toggleOCR();
    });

  }


  function select(e) {
    sendMessageToBackground("readx select " + e.target.name);
    window.close();
  }

  function toggleOCR(e){
    sendMessageToBackground("readx ocrtoggle");
    window.close();
  }

  function toggleOCRMobile(e){
    sendMessageToBackground("readx ocrtoggle mobile");
    window.close();
  }

  function openReformat(e){
    sendMessageToBackground("readx reformat");
    window.close();
  }

  function openTab(e) {
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
    }
    document.getElementById(e.target.name).style.display = "block";

    let tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
      tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    e.currentTarget.className += " active";
  }



  chrome.storage.local.get({ onOff: "off" }, function (data) {
    if (data.onOff === "on") {
      toggleBtn.checked = true;
      startIt();
    } else {
      toggleBtn.checked = false;
      stopIt();
    }
  });

  var tmpVoiceHolder = "Microsoft Aria Online";
  if (/Edg/.test(navigator.userAgent) == false) {
    tmpVoiceHolder = "English";
  }

  // Use default value color = 'red' and likesColor = true.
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
      clickValue: true,
      slideValue: true,
      audoHideOnMobile: false,
      dragsizeValue: "30",
      continousValue: true,
      spacebarValue: true,
      autoscrollValue: true,
      longestWord: "",
      highlightColor: "yellow",
      myBackgroundColor: "#AECBFA",
      lastMaxSpeed: 200,
      useDoubleClick: true,
      rescan: false,
      CMtopPos: 0,
      markLocations: null,
      listenForShiftKey: false,
      playPauseShortcutKey: "",
      onnxVoiceList: [
                      { voiceName:"Onnx - Af heart WASM (beta)",
                      onnxPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx", 
                      jsonPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx.json", 
                      region:"en-us", 
                      readtype:"readsentences", 
                      needsDownload:true, dontRemoveFromList:true },  
                      {
                      voiceName:"Onnx - GlaDOS WASM (beta)",
                      onnxPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx", 
                      jsonPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx.json", 
                      region:"en-us", 
                      readtype:"readsentences", 
                      needsDownload:true, dontRemoveFromList:true },  
                      {
                      voiceName:"Onnx - Kokoro WebGPU (beta)",
                      onnxPath:"https://huggingface.co/onnx-community/Kokoro-82M-ONNX/resolve/main/onnx/model.onnx", 
                      jsonPath:`{"voice":"af_heart", "chunkSize":140}`, 
                      region:"en-us", 
                      readtype:"readsentences", 
                      needsDownload:true, dontRemoveFromList:true, oneOfAKind:true },
                      {
                      voiceName: "Onnx - Reader Kokoro 8M US English (CPU)",
                      onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx",
                      // not read by tts-worker, but popup.js needs an http...json value to route it correctly
                      jsonPath: "None:TIL",
                      region: "en-us",
                      readtype: "readsentences",
                      needsDownload: true,   // tts-worker downloads and caches it on first use
                      dontRemoveFromList: true
                      }
                    ]
    },
    function (items) {
      loadItems(items);
      /*if ( items.voiceName == "Microsoft Aria") {
        legacyStorageData();
      }*/
    }
  );
}

function loadItems(items) {


  let toAdd = {
    voiceName: "Onnx - Kokoro WebGPU (beta)",
    onnxPath: "https://huggingface.co/onnx-community/Kokoro-82M-ONNX/resolve/main/onnx/model.onnx",
    jsonPath: `{"voice":"af_heart", "chunkSize":140}`,
    region: "en-us",
    readtype: "readsentences",
    needsDownload: true,
    dontRemoveFromList: true,
    oneOfAKind: true
  };

  // Check inside items.onnxVoiceList
  const alreadyExists = items.onnxVoiceList?.some(item => item.oneOfAKind === true);
  if (!alreadyExists) {
    items.onnxVoiceList.push(toAdd);
  }
  
  const cpuVoiceName = "Onnx - Reader Kokoro 8M US English (CPU)";
  if (!items.onnxVoiceList.some(v => v.voiceName === cpuVoiceName)) {
    items.onnxVoiceList.splice(3, 0, {   // 4th position
      voiceName: cpuVoiceName,
      onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx",
      jsonPath: "None:TIL",
      region: "en-us",
      readtype: "readsentences",
      needsDownload: true,
      dontRemoveFromList: true
    });
    chrome.storage.local.set({ onnxVoiceList: items.onnxVoiceList });
  }

  onnxVoiceList = items.onnxVoiceList;

  document.getElementById("speed").max = items.lastMaxSpeed;

  myBackgroundColor = items.myBackgroundColor;
  highlightColor = items.highlightColor;
  longestWord = items.longestWord;
  g_voiceIndex = items.voiceIndex;
  g_voiceName = items.voiceName;
  g_rate = items.voiceSeed;
  document.getElementById("mySpeedValue").textContent = g_rate / 100;
  document.getElementById("speed").value = g_rate;

  document.getElementById("dragsizeValue").textContent = items.dragsizeValue;
  document.getElementById("dragsize").value = items.dragsizeValue;

  document.getElementById("replace").placeholder =
    "Replace spoken words.\n\nExample:\nthat're=>that are\nJan.=>January\n\nOr with RegEx\nRegEx=>that[\\u2018\\u2019']re=>that are\nRegEx=>Jan\\.=>January";

  /*CodeMirror.defineInitHook(function (cm) {
    cm.on("cursorActivity", function () {
      processChange();
    });
  });*/

  const hintHelp = {
    "#domain:all": "Limits the rules below to a site.\nExample: #domain:spacebattles.com\nUse #domain:all for every site.",
    "#voice:": "Override the voice for this domain.\nPartial name match is fine.",
    "#listOfVoices:": "Voices to rotate through, e.g. for comment pages.\nExample: #listOfVoices:united states, australia",
    "#listOfLocales:": "Languages/locales for the voice rotation.\nExample: #listOfLocales:english",
    "#attributeName:": "HTML attribute that identifies comment blocks.\nUse with #attributeValue:\nExample: #attributeName:class",
    "#attributeValue:": "Value that attribute must contain.\nUse lowercase.\nExample: #attributeValue:username",
    "#removeNicknames:yes": "yes/no\nStrip usernames before reading each comment.",
    "#dynamicContent:yes": "yes/no\nDetect dynamically added content.",
    "#detectPageChanges:": "yes/limited/no\nWatch for live updates while reading, e.g. chatbots.",
    "#lastParagraphShortcutKey:": "Shortcut to jump to the previous paragraph.",
    "#nextParagraphShortcutKey:": "Shortcut to jump to the next paragraph.",
    "#playPauseShortcutKey:": "Play/pause shortcut for this domain.\nExample: ctrl + space",
    "#readAriaHidden:yes": "yes/no\nInclude elements marked aria-hidden.",
    "#readWholeParagraphs:yes": "yes/no\nRead full paragraphs instead of sentences.",
    "#filter:": "Skip elements matching attribute=value.\nExample: #filter:class=bbcodeblock--quote",
    "#querySelectOnly:": "Read only inside these CSS selectors.\nExample: #querySelectOnly:.bbWrapper",
    "#outputWhatIsBeingRead:yes": "yes\nLog the spoken text, for debugging.",
    "#outputOriginalText:yes": "yes\nAlso log the unprocessed text.",
    "#serverAddress:": "Address of your TTS server.",
    "#authKey:": "Key for your TTS server.",
    "#params:": "Speaker ID sent to the TTS server.",
    "#playInPopup:": "yes/no\nPlay server audio in the popup.",
  };

  var comp = [
    ["erase=>", "erase=>http(?:s)?://[^s]*[^ .]=>igm"],
    ["RegEx=>"],
    [
      "#attributeName:",
      "#attributeValue:",
      "#domain:all",
      "#dynamicContent:yes",
      "#listOfVoices:",
      "#listOfLocales:",
      "#voice:",
      "#removeNicknames:yes",
      "#outputWhatIsBeingRead:yes",
      "#outputOriginalText:yes",
      "#lastParagraphShortcutKey:",
      "#nextParagraphShortcutKey:",
      "#playPauseShortcutKey:",
      "#readAriaHidden:yes",
      "#readWholeParagraphs:yes",
      "#authKey:",
      "#serverAddress:",
      "#params:",
      "#playInPopup:",
      "#detectPageChanges:",
      "#filter:",
      "#querySelectOnly:"
      
    ],
    [
      "#attributeName:",
      "#attributeValue:",
      "#domain:all",
      "#dynamicContent:yes",
      "#listOfVoices:",
      "#listOfLocales:",
      "#voice:",
      "#removeNicknames:yes",
      "#outputWhatIsBeingRead:yes",
      "#outputOriginalText:yes",
      "#lastParagraphShortcutKey:",
      "#nextParagraphShortcutKey:",
      "#playPauseShortcutKey:",
      "#readAriaHidden:yes",
      "#readWholeParagraphs:yes",
      "#authKey:",
      "#serverAddress:",
      "#params:",
      "#playInPopup:",
      "#detectPageChanges:",
      "#filter:",
      "#querySelectOnly:"
    ],
  ];

  var comp2 = []; // default: nothing offered after the colon

  let listOptions = [
    { word:"#filter:", option:[":attributeName=value1 value2"] },
    { word:"#detectPageChanges:", option:[":yes",":limited",":no"] },
    { word:"#domain:", option:[":all"] },
    { word:"#playPauseShortcutKey:", option:[":space", ":ctrl + a"] },
    { word:"#querySelectOnly:", option:[":article.hasThreadmark .message-body .bbWrapper"] },
    { word:"#playInPopup:", option:[":yes", ":no"] },

    // on-only settings: offered again if "yes" gets deleted
    { word:"#removeNicknames:", option:[":yes"] },
    { word:"#dynamicContent:", option:[":yes"] },
    { word:"#readAriaHidden:", option:[":yes"] },
    { word:"#readWholeParagraphs:", option:[":yes"] },
    { word:"#outputWhatIsBeingRead:", option:[":yes"] },
    { word:"#outputOriginalText:", option:[":yes"] },
  ];
  
  function MergeArrays(useBoth, currentLine) {
    // Check if currentLine starts with any word in listOptions
    let optionsToUse = comp2; // Default to comp2
    
    for (let i = 0; i < listOptions.length; i++) {
      if (currentLine.startsWith(listOptions[i].word)) {
        // If currentLine starts with a word from listOptions, use its options array instead
        optionsToUse = listOptions[i].option;
        break;
      }
    }
    
    // Merge arrays based on useBoth parameter and the determined options
    const mergedArray = useBoth ? comp.concat(optionsToUse) : comp;
    
    // Flatten the array and make it unique
    return {list:[...new Set(mergedArray.flat())], val:optionsToUse!=comp2};
  }

  function synonyms(editor, option) {
    var cursor = editor.getCursor();
    var currentLine = editor.getLine(cursor.line);
    var start = cursor.ch;
    var end = start;
    while (end < currentLine.length && /[\w$]+/.test(currentLine.charAt(end))) ++end;
    while (start && /[\w$#=>:]+/.test(currentLine.charAt(start - 1)) && currentLine.charAt(start) != ":" ) --start;

    var curWord = start != end && currentLine.slice(start, end);
    var hasColon = containsString(curWord, ":");

    if( hasColon ){
      start++;
    }

    var addedOptions = MergeArrays(containsString(curWord, ":"), currentLine);
    var list = addedOptions.list;
    var regex = new RegExp('^' + curWord, 'i');
    var result = {
        list: (!curWord ? list : list.filter(function (item) {
            return item.match(regex);
        }))/*.sort()*/,
        from: ReadXEditor.Pos(cursor.line, start),
        to: ReadXEditor.Pos(cursor.line, end)
    };

    if (hasColon) {
      result.list = result.list.map(item => item.replace(':', ''));
    }

    !addedOptions.val && result.list.sort();

    // last, after everything that expects plain strings
    //result.list = result.list.map(item => ({ label: item, info: hintHelp[item] }));
    const directive = currentLine.slice(0, currentLine.indexOf(":") + 1);
    const hintFor = key => currentTranslations.hints?.[key] || hintHelp[key];

    result.list = result.list.map(item => ({
      label: item,
      info: hintFor(item) || (hasColon ? hintFor(directive) : undefined),
    }));

    const colon = currentLine.indexOf(":");
    const afterColon = currentLine.startsWith("#") && colon > -1 && cursor.ch > colon;

    if (!result.list.length && afterColon && hintFor(directive)) {
      result.list = [{ label: "…", info: hintFor(directive), hintOnly: true }];
    }

    return result;

  };

  function containsString(str, contains) {
    if (str && str.indexOf(contains) !== -1) {
      return true;
    }
    return false;
  }
  
  var myTextArea = document.getElementById("replace");
  myTextArea.value = items.replaceStr;
  myCodeMirror = ReadXEditor.create(myTextArea, { hint: synonyms });

  myCodeMirror.on("blur", function () {
    saveOnChange();
  });

  let saveTimeout;
  myCodeMirror.on("change", () => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      chrome.storage.local.set({ replaceStr: myCodeMirror?.getValue() || "" }, () => {
        sendMessageToBackground("readx save update"); // new
      });
      delete lastSaved.replaceStr;
    }, 1000); // save after 1s of no typing
  });

  //CodeMirror.commands.foldAll(myCodeMirror);
  let mLoc = items.markLocations;
  for (i = 0; mLoc && i < mLoc.length; i++) {
    myCodeMirror.fold(mLoc[i].from);
  }
  myCodeMirror.scrollToPos(items.CMtopPos);

  document.getElementById("blacklist").value = items.blacklist;

  if (items.spacetoplay !== undefined) {
    document.getElementById("txtspacebartoplay").value = items.spacetoplay;
  }
  if (items.autoplay !== undefined) {
    document.getElementById("txtautoplay").value = items.autoplay;
  }

  document.getElementById("highlight").checked = items.divhilight;
  document.getElementById("highlightonly").checked = items.yhighlightonly;

  if (items.divhilight == false) {
    document.getElementById("hidden").style.display = "none";
  }

  document.getElementById("continous").checked = items.continousValue;
  document.getElementById("spacebar").checked = items.spacebarValue;

  document.getElementById("autoscroll").checked = items.autoscrollValue;

  document.getElementById("double").checked = items.useDoubleClick;

  document.getElementById("rescan").checked = items.rescan;

  document.getElementById("shiftModifier").checked = items.listenForShiftKey;

  document.getElementById("keyBinding").textContent = items.playPauseShortcutKey || "Space";
  playPauseShortcutKey = items.playPauseShortcutKey;


  document.getElementById("click").checked = items.clickValue;
  updateClicktype(items.clickValue);

  document.getElementById("slide").checked = items.slideValue;

  document.getElementById("audoHide").checked = items.audoHideOnMobile;
  updateAudoHide();

  variablesAreloaded();

  //lastScan = scan();
  periodicSaveInterval = setInterval(() => {
    periodicSaveIfNeeded();
  }, 1000);

  redoUI();
  addListeners();
  initColorPicker();
  sendMessageToBackground("readx select nothing");
}

function addListeners() {
  //auto save code for elements

  //on key and mouse up
  document.getElementById("dragsize").addEventListener("mouseup", function () {
    saveOnChange();
  });

  document.getElementById("dragsize").addEventListener("touchend", function () {
    saveOnChange();
  });

  document.getElementById("speed").addEventListener("mouseup", function () {
    saveOnChange();
  });

  //on key and key up
  document.getElementById("dragsize").addEventListener("keyup", function () {
    saveOnChange();
  });
  document.getElementById("speed").addEventListener("keyup", function () {
    saveOnChange();
  });

  //on change listeners
  document.getElementById("voice").addEventListener("change", function () {
    adjustMaximumSpeed();
    updateAudoHide();
    saveOnChange();
    checkifneedsdonload();
  });
  document.getElementById("continous").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("slide").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("spacebar").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("click").addEventListener("change", function (e) {
    updateClicktype(e.target.checked);
    saveOnChange();
  });

  document.getElementById("highlightonly").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("autoscroll").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("single").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("double").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("rescan").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("shiftModifier").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("replace").addEventListener("change", function () {
    save_options();
  });

  document.getElementById("blacklist").addEventListener("change", function () {
    save_options();
  });

  document.getElementById("txtspacebartoplay").addEventListener("change", function () {
    save_options();
  });

  document.getElementById("txtautoplay").addEventListener("change", function () {
    save_options();
  });
}

document.addEventListener("DOMContentLoaded", restore_options);
document.getElementById("save").addEventListener("click", save_options);

const progressDialog = {
  elements: {
    data: {},
    confirmation: document.getElementById('progressDialog-confirmation'),
    progress: document.getElementById('progressDialog-progress'),
    header: document.getElementById('progressDialog-header'),
    bar: document.getElementById('progressDialog-bar'),
    text: document.getElementById('progressDialog-text'),
    size: document.getElementById('progressDialog-size'),
    complete: document.getElementById('progressDialog-complete'),
    btnYes: document.getElementById('progressDialog-btnYes'),
    btnNo: document.getElementById('progressDialog-btnNo'),
    container: document.getElementsByClassName('progressDialog-container'), // Add the container element
    dialogMessage: document.getElementsByClassName('progressDialog-message')[0],
    dialogHeader: document.getElementById('progressDialog-header-title')
  },
  
  init: function( data ) {
    // Set up event listeners
    if (!this.listenersAdded) {
      this.elements.btnYes.addEventListener('click', this.startDownload.bind(this));
      this.elements.btnNo.addEventListener('click', this.cancelDownload.bind(this));
      this.listenersAdded = true;
    }

    let contain = this.elements.container;
    for( let i = 0; i < contain.length; i++ ){
      contain[i].style.display = 'block';
    }
    
    this.elements.data = data;
    this.refreshText( true );

    //this.elements.container.style.animation = 'none';
    //this.elements.container.style.animation = 'shimmerTwice 2s ease-in-out';
  },
  refreshText: function (replayAnimation = false) {

    
    const ptrToData = this.elements;
    if( this.elements.data.action === "deleteVoice" ){
      ptrToData.dialogMessage.innerText = currentTranslations.confirm_delete_voice + "\n" + this.elements.data.realName;
      ptrToData.dialogHeader.textContent = currentTranslations.delete_voice;
      if (replayAnimation) {
        ptrToData.container[0].style.animation = "shimmerTwice 3s ease-in-out";
      }
     }else{
      const realName = this?.elements?.data?.onnxVoiceList?.voiceName || "";
      let appendedJsonPath = "";
      if( this?.elements?.data?.onnxVoiceList?.jsonPath == "skip" ){
        appendedJsonPath = "<br><strong>Kokoro 8M by MithrilMan · WebGPU</strong>";
      } 
      
      
      ptrToData.dialogMessage.innerHTML = currentTranslations.download_selected_voice + "<br>" + realName + appendedJsonPath;
      ptrToData.dialogHeader.textContent = currentTranslations.download_voice;
      if (replayAnimation) {
        ptrToData.container[0].style.animation = "blinkBlue 3s ease-in-out"; 
      }
    }

    const container = ptrToData.container[0]
    container.addEventListener("animationend", () => {
      if (this.elements.data.action === "deleteVoice") {
          container.style.backgroundColor = "#f3716d"; // final color after shimmerTwice
      } else {
          container.style.backgroundColor = "#58a0ec"; // final color after blinkBlue
      }

    });



  },
  
  /**
   * Start the download process
   */
  startDownload: function() {

    if (this.elements.data.action === 'deleteVoice') {

      const { pairs, modelUrl, selectedIndex } = this.elements.data;

      if (pairs?.length) {
        deleteFiles(pairs).then(() => {
          console.log('Files deleted successfully');
        }).catch(error => {
          console.error('Error deleting files:', error);
        });
      }

      if (selectedIndex >= 0 && selectedIndex < onnxVoiceList.length) {
        if (onnxVoiceList[selectedIndex]?.dontRemoveFromList != true) {
          onnxVoiceList.splice(selectedIndex, 1);
        } else {
          onnxVoiceList[selectedIndex].needsDownload = true;
        }
      }

      const stillInUse = modelUrl && onnxVoiceList.some(v => v.onnxPath === modelUrl);
      if (modelUrl && !stillInUse) {
        deleteCachedModel(modelUrl).then(() => {
          console.log('Cached TIL model deleted successfully');
        }).catch(error => {
          console.error('Error deleting cached TIL model:', error);
        });
      }
  
      g_voiceName = "Microsoft Aria Online";
      if (/Edg/.test(navigator.userAgent) == false) {
        g_voiceName = "English";
      }
  
      variablesAreloaded();
      document.querySelector("select").selectedIndex = g_voiceIndex;
  
      setTimeout(function () {
        saveOnChange();
      }, 250);
  
      this.cancelDownload();
      return;
    }

    // Hide confirmation dialog
    this.elements.confirmation.style.display = 'none';
    
    // Show progress container
    this.elements.progress.style.display = 'block';
    
    // Initialize the download
    //this.initializeDownload();
    chrome.runtime.sendMessage(this.elements.data );


  },
  
  /**
   * Cancel the download process
   */
  cancelDownload: function() {
    // Hide the entire dialog or close the popup
    const container = document.querySelector('.progressDialog-container');
    if (container) {
      container.style.display = 'none';
    
      this.updateProgress(0,0, 0);
      this.elements.confirmation.style.display = 'block';
      this.elements.progress.style.display = 'none';
      this.elements.text.textContent = '0%';
      this.elements.complete.style.display = 'none';

      this.elements.progress.style.backgroundColor = ''; // reset error background
      this.elements.text.style.color = '';               // reset text color
      this.elements.complete.textContent = '';           // clear error message
      this.elements.complete.style.color = '';           // reset error color
    }
  },
  
  /**
   * Initialize the download process
   */
  initializeDownload: function() {
    // This is where you would connect to your actual download mechanism
    // For demonstration, we'll use a simulated download
    this.simulateDownload();
  },
  
  /**
   * Simulate a download with progress updates
   */
  simulateDownload: function() {
    let progress = 0;
    const totalSize = 1024; // KB (simulated)
    
    // Simulate download progress
    const interval = setInterval(() => {
      progress += 5;
      
      if (progress <= 100) {
        // Update progress bar
        this.updateProgress(progress, (progress * totalSize / 100).toFixed(0), totalSize);
      } else {
        // Download complete
        clearInterval(interval);
        this.downloadComplete();
      }
    }, 300);
  },
  
  /**
   * Update the progress bar and text
   * @param {number} percent - The progress percentage
   * @param {number} downloaded - The downloaded size in KB
   * @param {number} total - The total size in KB
   */
  updateProgress: function(percent, downloaded, total, fileIndex) {
    let totalFilesToDownload = 2;
    if( progressDialog.elements?.data?.onnxVoiceList?.jsonPath == "skip" ){
      totalFilesToDownload = 1;
      fileIndex = 1;
    }

    this.elements.header.textContent = fileIndex > 0 ? `Downloading (${fileIndex} of ${totalFilesToDownload})...` : `Downloading...`;

    this.elements.bar.style.width = `${percent}%`;
    this.elements.text.textContent = `${percent}%`;
    this.elements.size.textContent = `${downloaded} MB / ${total} MB`;
  },
  
  /**
   * Handle download completion
   */
  downloadComplete: function(errorMessage) {
    this.elements.text.textContent = '100%';
    this.elements.complete.style.display = 'block';

    if (errorMessage) {
      this.elements.complete.textContent = `Download Complete! ${errorMessage}`;
      this.elements.complete.style.color = 'orange'; // yellow/orange for warning
    } else {
      this.elements.complete.textContent = 'Download Complete!';
      this.elements.complete.style.color = ''; // default color (green via CSS)
    }
    
    // You can add additional actions here, such as:
    // - Enabling installation button
    // - Auto-installing the downloaded content
    // - Redirecting to another page
  },
  
  /**
   * Handle download error
   * @param {string} errorMessage - The error message
   */
  downloadError: function(errorMessage) {
    // Handle download errors
    this.elements.progress.style.backgroundColor = '#ffebee';
    this.elements.text.textContent = 'Error';
    this.elements.text.style.color = '#d32f2f';
    
    // Display error message
    this.elements.complete.textContent = `Error: ${errorMessage}`;
    this.elements.complete.style.color = '#d32f2f';
    this.elements.complete.style.display = 'block';
  }
};

function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * numChannels * bitsPerSample / 8;
  const blockAlign = numChannels * bitsPerSample / 8;
  const wavBuffer = new ArrayBuffer(44 + pcmBuffer.byteLength);
  const view = new DataView(wavBuffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + pcmBuffer.byteLength, true);
  writeString(view, 8, 'WAVE');

  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Audio format PCM = 1
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data chunk
  writeString(view, 36, 'data');
  view.setUint32(40, pcmBuffer.byteLength, true);

  // PCM samples
  new Uint8Array(wavBuffer, 44).set(new Uint8Array(pcmBuffer));

  return wavBuffer;

  function writeString(dataview, offset, string) {
    for (let i = 0; i < string.length; i++) {
      dataview.setUint8(offset + i, string.charCodeAt(i));
    }
  }
}

document.getElementById("audoHide").addEventListener("change", function () {
  saveOnChange();
});

function updateAudoHide() {
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobi/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const show = mobile && document.getElementById("slide").checked;
  document.getElementById("audoHideWrap").style.display = show ? "inline" : "none";
}

document.getElementById("slide").addEventListener("change", updateAudoHide);