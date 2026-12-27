import { G } from './globalvars.js';


export function regexEscape(str) {
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

export function stopOrPauseSynthesis(){

  G.finalClipPlaying = false;
  if( G.serverAddress && G.serverAddress.trim().length > 0 ){

    const curAudioEl = G.currentlyPlayingAudio?.audio;
    const playingSlot = curAudioEl ? G._audio.findIndex(o => o && o.audio === curAudioEl) : -1;
    G.currentlyPlayingAudio?.audio?.pause();
    G.currentAudio = -2;

    G.audioTracker++;
    for( var i = 0; i < 2; i++){
      if (i === playingSlot) continue;
      if (G._audio[i]?.played === false) continue;
      cleanupAudio(i)
    }
    
    //this only works if we're not highlighting
    // if( G.richCaretIndexArray.length > 1 && G.richCaretIndexArray[1] !== 0 ){
    //   G.richCaretIndex = G.richCaretIndexArray[0] + G.lastRealIndex;
    // }
    G.richCaretIndexArray = [];
  }else{
    if (G.backgroundTts) chrome.runtime.sendMessage({ type: "BG_SPEAK_STOP" });
    window.speechSynthesis.cancel();
  }
}


export function cleanupAudio(audioIndex) {
  if (G._audio[audioIndex]?.audioUrl) {
    URL.revokeObjectURL(G._audio[audioIndex].audioUrl);
  }
  
  if (G._audio[audioIndex]?.audio) {
    G._audio[audioIndex].audio.onended = null;
    G._audio[audioIndex].audio?.pause();
    G._audio[audioIndex].audio.src = '';
    G._audio[audioIndex].audio.load();
  }
}

export function eraseWords(str) {
  for (const [key, value] of Object.entries(G.eraseDictionary)) {
    str = erase(key, value, str);
  }
  return str;
}


const filler = (size, chr = " ") => Array(size).fill(chr).join("");
export function erase(key, value, OriginalStr) {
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

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      // Only request a new wake lock if one isn't already active
      if (!G.wakeLock) {
        G.wakeLock = await navigator.wakeLock.request('screen');
        console.log('Screen wake lock acquired');
      } else {
        console.log('Wake lock is already active');
      }
    } else {
      console.log('Wake Lock API is not supported in this browser.');
    }
  } catch (err) {
    console.error('Failed to acquire wake lock:', err);
  }
}


export function sendMessageToBackground(bgmessage) {
  if( bgmessage == "reading" && isMobileBrowser() && !G.wakeLock ){
    requestWakeLock();
  }

  if (bgmessage == "paused" || bgmessage == "paused from pause" ) {
    window.onbeforeunload = null;
    releaseWakeLock();
  }

  chrome.runtime.sendMessage({ greeting: bgmessage }, (result) => {
    if (!chrome.runtime.lastError) {
    } else {
    }
  });
}

function releaseWakeLock() {
  if (G.wakeLock) {
    G.wakeLock.release().then(() => {
      console.log('Screen wake lock released');
      G.wakeLock = null; // Reset G.wakeLock when it's released
    }).catch((err) => {
      console.error('Failed to release wake lock:', err);
    });
  } else {
  }
}

function isMobileBrowser() {
  try{ 
    return navigator.userAgent.includes("Android");
  }catch{
    return false;
  }
}

export function inIframe() {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

export function confirmExit() {
  return "ReadX is still reading this page, are you sure you want to leave?";
}

const STRIP_CHARS = /[\s.'?"!\u201C\u201D\u2018\u2019\u200B]+/g;
// Characters that count as a "gap" (punctuation, space, curly/straight quotes)
const GAP_CHARS = /[.?!'" \u2018\u2019\u201A\u201B\u2032\u2035\u201C\u201D\u201E\u201F\u2033\u2036]/;
export function trimmer(myTrim, override = false, extraAllowed) {
  if (myTrim == null) return "";

  // Input is nothing but whitespace
  if (/^\s+$/.test(myTrim)) return " ";

  const stripped = myTrim.replace(STRIP_CHARS, "");

  // Input was entirely strippable characters: keep a single space for
  // "no gap" highlighting of continuous text across nodes
  if (
    stripped.length === 0 &&
    override == false &&
    G.readMultipleNodes == true &&
    G.mappingMultipleNodes == true &&
    (GAP_CHARS.test(myTrim) || (extraAllowed && myTrim.match(extraAllowed)))
  ) {
    return " ";
  }

  return stripped;
}

// press space bar to read from className location.
export function autoPlayThisSite(t = true) {
  if (G.pressedOnBookmarkOrPlay == false) {
    let currentURL = window.location.href;
    for (const [key, value] of Object.entries(G.autoPlayList)) {
      //key, value
      const pattern = new RegExp(key);
      if (currentURL.match(pattern)) {
        return autoPlay(value, t);
      }
    }
  }

  return false;
}

function autoPlay(value, t = true) {
  if (t) {
    G.pressedOnBookmarkOrPlay = true;
  } else {
    return document.getElementsByClassName(value)[0] != null;
  }
  return [document.getElementsByClassName(value)[0]];
}

let fxMobilePromise;
export function isChromeorFirefoxMobile() {
  return fxMobilePromise ??= new Promise(resolve => {
    
    if (navigator.userAgentData?.mobile) {
      return resolve(true);
    }

    const isFirefox = chrome.runtime.getURL("").startsWith("moz-extension://");

    if (!isFirefox) {
      return resolve(false);
    }

    if (/Android/i.test(navigator.userAgent)) {
      return resolve(true);
    }

    chrome.runtime.sendMessage({ type: "GET_PLATFORM" }, res => {
      resolve(!chrome.runtime.lastError && res?.os === "android");
    });
  });
}