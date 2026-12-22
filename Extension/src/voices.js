import { G } from './globalvars.js';

import {
 regexEscape, erase
} from './helpers.js';

export function langDetector(msgStr) {
  G.currentVoice = selectVoice(G.voiceName, 0);
  var currentDetectedLang = detectLanguage(msgStr);
  if (currentDetectedLang == null || currentDetectedLang < 0) {
    currentDetectedLang = 0;
  }
  return currentDetectedLang;
}

export function shouldApplyVoiceChange(voiceChange, msgStr) {
  let findMe = "ApplyVoiceChange:x ";
  let findMe2 = "ApplyVoiceChange:o ";

  let f1 = msgStr.indexOf(findMe);
  let f2 = msgStr.indexOf(findMe2);
  let lpad = 0;
  if (f1 >= 0) {
    lpad = f1;
  } else {
    lpad = f2;
  }

  if (f1 >= 0 || f2 >= 0) {
    pupulateEnglishVoices();

    let nextSpace = msgStr.substring(lpad + findMe.length).indexOf(" ...");
    let HashEnd = nextSpace;
    if (nextSpace == -1) {
      nextSpace = msgStr.substring(lpad + findMe.length).indexOf(" ");
      HashEnd = nextSpace;
      if (f2 >= 0) {
        nextSpace = msgStr.substring(lpad + findMe.length).length;
      }
    }

    if (nextSpace == -1) {
      nextSpace = msgStr.length - findMe.length - lpad;
    }

    var myHash = getHash(msgStr.substring(lpad + findMe.length, findMe.length + HashEnd));
    //myHash = getPitchRange(myHash, Math.pow(10, Math.ceil(Math.log10(myHash + 1))), G.EngVoicesArr.length - 1);
    //myHash = Math.round(myHash);
    if (G.EngVoicesArr.length == 1) {
      voiceChange = G.EngVoicesArr[0];
      G.voiceName = regexEscape(voices[voiceChange].name);
    } else if (G.EngVoicesArr.length > 1) {
      voiceChange = G.EngVoicesArr[myHash % G.EngVoicesArr.length];
      G.voiceName = regexEscape(voices[voiceChange].name);
    }

    if (f1 >= 0) {
      msgStr = erase(regexEscape(msgStr.substring(lpad, findMe.length + lpad)), "g", msgStr);
    } else {
      msgStr = erase(regexEscape(msgStr.substring(lpad, nextSpace + findMe.length + lpad)), "g", msgStr);
    }
    msgStr = msgStr.replace(/\.\.\./, "   ");
    G.pitch = myHash; //getPitchRange(myHash, Math.pow(10, Math.ceil(Math.log10(myHash + 1))), 2);
  }

  return { msgStr: msgStr, voiceChange: voiceChange };
}


function pupulateEnglishVoices() {
  if (G.EngVoicesArr.length > 0) {
    return;
  }

  for (let i = 1; i < voices.length; i++) {
    const LoVreg = new RegExp(G.listOfVoices, "ig");
    const LoLreg = new RegExp(G.listOfLocales, "ig");
    if (voices[i].name.match(LoVreg) && voices[i].name.match(LoLreg)) {
      G.EngVoicesArr.push(i);
    }
  }
}

function getHash(input) {
  var hash = 0,
    len = input.length;
  for (var i = 0; i < len; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash++;
    hash |= 0; // to 32bit integer
  }
  return Math.abs(hash);
}


var autoDetected = -1;
function detectLanguage(msgStr) {
  //cyrilic alphabet only, if it contains english use G.currentVoice

  // add this back if you want to ignore mixed strings and default to a-z
  /*&& (  autoDetected >= 0 || msgStr.match(/[a-z]+/ig) == null  )*/

  if (G.voiceName.match(/russian/gi) != null) {
    autoDetected = -1;
  }

  if (msgStr.match(/[а-я]+/gi) != null && msgStr.match(/[a-z]+/gi) == null && G.voiceName.match(/russian/gi) == null) {
    var sv = selectVoice(/русский|russian/gi, G.currentVoice);
    autoDetected = sv;
    return sv;
  }

  if (autoDetected >= 0) {
    //if we auto detected a language and it's now reading stand alone numbers or symbols
    // we keep going in that language
    if (msgStr.match(/[a-z]+/gi) == null) {
      return autoDetected;
    }
  }

  autoDetected = -1;
  return G.currentVoice;
}

export function selectVoice(strMatch, current) {
  var i;
  for (i = 0; i < voices.length; i++) {
    if (voices[i].name.match(strMatch)) {
      return i;
    }
  }
  //if no match found
  return current;
}

export function updatevoices(){
  updatevoices.callCount = (updatevoices.callCount || 0) + 1;
  if (updatevoices.callCount > 20) {
    speechSynthesis.onvoiceschanged = null; // stop further calls
    return;
  }

  voices = speechSynthesis.getVoices();
}

//function names aside this checks whether to read whole paragraphs or not, default is to read paragraphs separated by newline
export function isKokoroTTS(){

  if( !G.readWholeParagraphs /*G.serverAddress.match(/8300/gi)*/ ){ 
    return true;
  }
  return false;
}

export function isItGoogle(){

  if( G.serverAddress?.trim() ==  "" && !G.hasGoogleOrMobileWordBoundaryData ){
    if( G.voiceName.match(/google/gi) != null){
      return true;
    }

    if (navigator.userAgentData && navigator.userAgentData.mobile) {
      return true;
    }
  }

  return false;
  
}


var interval = setInterval(function () {
  /*console.log("voices");*/
  voices = speechSynthesis.getVoices();

  //SpeechSynthesisMessage.voice = voices[G.currentVoice];

  if (voices.length) clearInterval(interval);
  else return;
}, 100);

setTimeout(() => clearInterval(interval), 10000);