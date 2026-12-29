import {
    G
} from './globalvars.js';

import {
    autoPlayThisSite,
    inIframe,
    regexEscape,
    trimmer
} from './helpers.js';

import {
    st
} from './contentstate.js';

import {
    pause
} from './audio.js';

import {
    clickorendHighlightReset,
    removeMultipleNodeHilights,
    removeMyHighlight
} from './highlight.js';

import {
    checkIfShouldLoadOCR
} from './ocrgate.js';

import {
    AutoHideIndicator,
    initSpeecCircle
} from './circle.js';

import {
    resetOCR
} from './ocr.js';

import {
    processLines, getDomainVoiceSettings, findVoice
} from './presetparsers.js';

import {
    objToString
} from './utils.js';

import {
    playAfterOptionsUpdate
} from './reading.js';

import {
    logKey,
    resetShiftKeyState
} from './keyboard.js';

import {
    clearSelection,
    spaceBarWasPressed
} from './click.js';

import { MobileScrollHider, isPhoneOrTablet } from "./circle.js";

export function savePresets() {
  chrome.storage.local.set({
    voiceIndex: G.currentVoice,
    voiceName: G.voiceName,
    voiceSeed: G.speechRate * 100,
  });
}




export function loadDelayedPresets() {
  var delay = 1000;
  if (inIframe()) {
    delay = 3000;
  }

  var interval = setInterval(function () {
    if (G.ranAtLeastOnce == false) {
      st.firstCallFromLoaded = true;
      loadPresets();
    }
    clearInterval(interval);
  }, delay);
}

export function loadPresets() {
  // first loadPresets call should be from local functions to make sure the page is G.loaded
  // isntead of from a message event from background.js
  if (st.firstCallFromLoaded == false) {
    return;
  }

  G.ranAtLeastOnce = true;
  var tmpVoiceHolder = "Microsoft Aria Online";
  if (!G.isEdge) {
    tmpVoiceHolder = "Google US";
  }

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
      clickValue: true,
      slideValue: true,
      audoHideOnMobile: false,
      dragsizeValue: "30",
      continousValue: true,
      spacebarValue: true,
      autoscrollValue: true,
      useDoubleClick: true,
      rescan: false,
      listenForShiftKey:false,
      playPauseShortcutKey:"",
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
      processPresetList(items);
    }
  );
}



export function processPresetList(items) {
  G.hasGoogleOrMobileWordBoundaryData = false;
  var replace = "";
  var spacetoplay = "";
  var autoplay = "";

  //G.playPauseShortcutKey = items.playPauseShortcutKey;

  let blacklist = items.blacklist;

  let blackListedVar = false;
  if (isBlacklisted(blacklist.split(/\r?\n/))) {
    if (G.canceled != true) {
      pause();
      removeMultipleNodeHilights();
    }

    items.replaceStr = "";
    items.spacetoplay = "";
    items.autoplay = "";
    items.clickValue = false;
    items.slideValue = false;
    items.spacebarValue = false;
    blackListedVar = true;
  }

  G.canClick = items.clickValue;
  G.useDoubleClick = items.useDoubleClick;
  G.hasspeechCircle = items.slideValue;
  G.rescan = items.rescan;
  G.listenForShiftKey = items.listenForShiftKey;
  //G.playPauseShortcutKey = items.playPauseShortcutKey;
  items.continousValue = true; // continous reading is always true.

  if (G.readMultipleNodes != items.continousValue) {
    if (G.nodesToWords) {
      removeMultipleNodeHilights();
    }

    G.nodesToWords = [];
    G.wordsToNodes = [];
    G.alldescendants = [];
    if (G.x && G.x.length > 0 && G.canceled == false) {
      G.x = "";
      pause();
    }
    removeMyHighlight();
    clickorendHighlightReset();
  }
  G.readMultipleNodes = items.continousValue;
  G.autoscroll = items.autoscrollValue;

  if( !inIframe() && !blackListedVar ){
    checkIfShouldLoadOCR();
  }

  initSpeecCircle( G.hasspeechCircle, items );

    G.audoHideOnMobile = items.audoHideOnMobile === true;
    if (G.audoHideOnMobile && isPhoneOrTablet()) {
      if (!G.mobileScrollHider) {
        G.mobileScrollHider = new MobileScrollHider(3e3);
      }
      G.mobileScrollHider.start();
    } else {
      G.mobileScrollHider?.stop();
    }
 
    if( G.touch_capable == false ){
      if( G.hasspeechCircle ){
        if( !G.autoHideIndicator ){
          G.autoHideIndicator = new AutoHideIndicator('.speech-circle', 3000);
        }

        if( G.hasspeechCircle ){
          G.autoHideIndicator.start();
        }else{
          G.autoHideIndicator.stop();
        }
      }
    }
  G.currentVoice = items.voiceIndex;
  G.voiceName = items.voiceName;
  replace = items.replaceStr;                                              // moved
  const domainSettings = getDomainVoiceSettings(replace.split(/\r?\n/));

  G.speechRate = items.voiceSeed / 100;
  G.highlightColor = items.highlightColor;
  G.myBackgroundColor = items.myBackgroundColor;

  spacetoplay = items.spacetoplay;
  autoplay = items.autoplay;

  G.NotOnboundary = items.divhilight;
  G.yellowHighlightOnly = items.yhighlightonly;

 let onnxVoiceList = items.onnxVoiceList;
let serverAddressWasSet = false;

let lastServerAddress = G.serverAddress;

if (domainSettings.voice) {
  const found = findVoice(domainSettings.voice, onnxVoiceList);
  if (found) {
    G.voiceName = regexEscape(found.name);
    if (found.index !== void 0) G.currentVoice = found.index;
  }
}

let fixedVoiceName = G.voiceName.replace(/\\/g, '').trim();
let lowerVoiceName = fixedVoiceName.toLowerCase();
let voiceEntry = onnxVoiceList.find(v => v.voiceName === fixedVoiceName);

let shouldUpdateDictonary = false;

if (lowerVoiceName.startsWith("remote -") && voiceEntry) {
  G.serverAddress = voiceEntry.aiserver;
  G.speakerId = voiceEntry.aiparams;
  G.authKey = voiceEntry.aikey;
  G.readWholeParagraphs = voiceEntry.readtype === "paragraphs";
  serverAddressWasSet = true;
}


if (!replace.includes(G.numberWordRegex.source)) {
  //console.log("deleting!!!"); //deleting then creating if needed
  delete G.replaceDictionary[G.numberWordRegex.source];
}


if (lowerVoiceName.startsWith("onnx")) {

  G.serverAddress = "piper";
  updateReplaceDictionary( G.serverAddress, voiceEntry, replace );
  shouldUpdateDictonary = true;


  st.maxAttempts = 50;
  if (voiceEntry) {
    G.readWholeParagraphs = voiceEntry.readtype === "paragraphs";
  }
  serverAddressWasSet = true;
} 
if( serverAddressWasSet == false ){
    st.maxAttempts = 25;
    G.serverAddress = "";
    G.readWholeParagraphs = true;
}

if (domainSettings.serveraddress !== void 0) {
  G.serverAddress = domainSettings.serveraddress;
  G.speakerId = "";
  G.authKey = "";
  G.readWholeParagraphs = true;
  serverAddressWasSet = true;
}
if (domainSettings.params !== void 0) G.speakerId = domainSettings.params;
if (domainSettings.authkey !== void 0) G.authKey = domainSettings.authkey;
if (domainSettings.readwholeparagraphs !== void 0) {
  G.readWholeParagraphs = domainSettings.readwholeparagraphs.toLowerCase() === "yes";
}

if( ((G.serverAddress.trim() == "") != (lastServerAddress .trim() == "") )  && G.canceled == false ){
  let temporary = G.serverAddress;
  G.serverAddress = lastServerAddress;
  pause();
  G.serverAddress = temporary;

  if( G.readingFromOCR ){
    resetOCR();
  }

}

  /* update indexes if replace values have changed */
  if (st.replaceLen == null || st.replaceLen != replace) {
    G.replaceDictionary = {
      "[\u0300-\u036f]": "",
      "[\u201C\u201D]": '"',
    };
    G.eraseDictionary = {};
    G.autoPlayList = {};
    G.domain = "All";
    G.attributeName = null;
    G.attributeValue = null;
    G.removeNickNames = null;
    G.listOfVoices = "united states|new zealand|canda|united kingdom|australia|south africa";
    G.listOfLocales = "english";
    G.EngVoicesArr = [];
    
    //updateReplaceDictionary( G.serverAddress, voiceEntry );
    shouldUpdateDictonary = true;


    if( serverAddressWasSet == false ){
      G.serverAddress = "";
      G.speakerId = domainSettings.params ?? "";   
      G.authKey = domainSettings.authkey ?? "";   
    }
    
    G.filterValues = [];
    G.onlySelector = "";

    G.outputOriginalText = false;
    G.outputWhatIsBeingRead = false;

    G.defaultKey = true;

    /*replace = replace.replace(/=>/g, "\n");*/
    G.playPauseShortcutKey = "";
    if (G.playTarget === "offscreen") {
      chrome.runtime.sendMessage({ greeting: "readx offscreen stop" });
    }
    G.popupDirectiveSet = false;
    G.usePopupServer = false;
    G.useTabInsteadofPopup = false;
    G.playTarget = "popup";
    processLines(replace.split(/\r?\n/));
    st.directiveShortcutKey = G.playPauseShortcutKey;

    G.urlDataArray = [];
    processLines(spacetoplay.split(/\r?\n/), 0);
    if (G.urlDataArray.length > 0) {
      addToAutoPlay(G.urlDataArray[0].website, G.urlDataArray[0].nt);
    }

    if (st.replaceLen == null) {
      G.urlDataArray = [];
      processLines(autoplay.split(/\r?\n/), 1);
      if (G.urlDataArray.length > 0) {
        autoClickToStart(G.urlDataArray[0].website, G.urlDataArray[0].nt, G.urlDataArray[0].text);
      }
    }

    if( shouldUpdateDictonary ){
      updateReplaceDictionary( G.serverAddress, voiceEntry, replace );
    }

    G.replaceDictionary["\\s{2,}"] = " ";

    //reset everything if data changed
    //reset G.alldescendants so next time speech has to be rescanned. If I'm going to leave an option for
    //non continuous reading I'll have to add to the G.rescan logic on sendclick.

    //check if the G.replaceDictionary changed for this page and G.rescan the page if it has.
    if (G.lastReplaceDictionaryStr != objToString(G.replaceDictionary) || G.lastEraseDictionary != objToString(G.eraseDictionary)) {
      G.alldescendants = [];
      G._ultra_Xstr = "";
      G.x = null;
      if (!G.canceled && G._ultra_index != 0 && G.docsFirstChild) {
        playAfterOptionsUpdate();
      }
    }
    //updateIndexes(10, true);
    /*console.log( "dictonary updated");*/
  }

  G.playPauseShortcutKey = st.directiveShortcutKey || items.playPauseShortcutKey;
  
  G.lastReplaceDictionaryStr = objToString(G.replaceDictionary);
  G.lastEraseDictionary = objToString(G.eraseDictionary);
  st.replaceLen = replace;

  if (items.spacebarValue || items.listenForShiftKey) {
    document.addEventListener("keydown", logKey);
    if( items.listenForShiftKey ){
      document.addEventListener("keyup", logKey);
      // Reset isShiftKeyDown when the tab is focused (in case the user navigates back)
      window.addEventListener('focus', resetShiftKeyState);
    }
  } else {
    document.removeEventListener("keydown", logKey);
    document.removeEventListener("keyup", logKey);
    window.removeEventListener('focus', resetShiftKeyState);
  }

  G.spacebarValue = items.spacebarValue;
}

export function updateReplaceDictionary(serverAddress, voiceEntry, replace) {
  if (serverAddress === "piper" && voiceEntry && voiceEntry?.jsonPath?.startsWith("{")) {
    //G.replaceDictionary[G.numberWordRegex.source] = { value: "{replaceNumbers}", params: "igmu" };
    G.replaceDictionary[G.numberWordRegex.source] ??= {
  		value: "{replaceNumbers}",
  		params: "igmu"
	  };
  } else {
    if (!replace.includes(G.numberWordRegex.source)) {
      delete G.replaceDictionary[G.numberWordRegex.source];
    }
  }
}

export function isBlacklisted(lines) {
  if (G._currentURL == null) {
    G._currentURL = window.location.href;
  }
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].trim().length > 4) {
      const pattern = new RegExp(regexEscape(lines[i]));
      if (G._currentURL.match(pattern)) {
        return true;
      }
    }
  }

  return false;
}

export function addToAutoPlay(website, classname) {
  G.autoPlayList[website] = classname;
}




export function autoClickToStart(website, nt, text) {
  let currentURL = window.location.href;

  const pattern = new RegExp(website);
  if (!inIframe() && currentURL.match(pattern) && G.oncePerPage == false && G.pressedOnBookmarkOrPlay == false) {
    G.oncePerPage = true;
    G.nextTrigger = nt;
    G.nextTriggerText = text;

    let interval = 3000;
    setTimeout(function () {
      //send click command here
      if (G.oncePerPage && !inIframe() && !trimmer(G.bookmarkString).length > 0 && G.canceled == true && autoPlayThisSite(false)) {
        G.autoReadContainer = autoPlayThisSite();
        G.pressedOnBookmarkOrPlay = false;
        clearSelection();
        spaceBarWasPressed();
      } else {
        //G.oncePerPage = false;
      }
    }, interval);
  }
}

export function justLoaded() {
  chrome.storage.local.get(
    {
      onOff: "on",
    },
    function (data) {
      if (data.onOff === "off" && G.canceled == true) {
        st.extentionIsOn = false;
      } else {
        st.extentionIsOn = true;
        loadDelayedPresets();
      }
    }
  );
}