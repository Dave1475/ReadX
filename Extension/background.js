// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

"use strict";

// Promise-returning calls use `api`: Firefox MV2's chrome.* only takes callbacks.
const api = globalThis.browser ?? globalThis.chrome;
// MV3 calls it action, MV2 calls it browserAction.
const actionApi = api.action ?? api.browserAction;

var enabled = true;
var currentReadingTab = -1;
var lastKnownReadingTab = -1;
let pingTimeout = null;
let isConditionTrue = true;

let focusedPopupTabId = null;
let focusedPopupTabIdExisted = false;

// In your service worker
let creating; // A global promise to avoid concurrency issues

let webGPUAvailableCache = null;

async function getWebGPUAvailable() {
  if (webGPUAvailableCache !== null) return webGPUAvailableCache;

  let available = false;
  try {
    if (navigator.gpu) {
      const adapter = await navigator.gpu.requestAdapter();
      available = adapter !== null;
    }
  } catch {
    available = false;
  }

  webGPUAvailableCache = available;
  return available;
}


const OFFSCREEN_GRACE_MS = 10 * 1000;
let lastOffscreenTouch = 0;
let offscreenClosing = null;

// ---- offscreen audio player (replaces popup.html as the fallback player) ----
let offscreenPlayerActive = false;   // the current session plays offscreen
let offscreenPlayerBusy = false;     // playing, fetching or waiting for a clip
let offscreenPlayerTabId = -1;
let offscreenPlayerChain = Promise.resolve();

const OFFSCREEN_PLAYER_COMMANDS = [
  "readx playaudiofromserver", "readx continue playaudiofromserver", "myparsedData",
  "paused from pause", "fastforward-to-end", "readx fwd should pause fromContent", "stop",
];

function canPlayOffscreen() {
  return typeof chrome.offscreen !== "undefined" || typeof Audio !== "undefined";
}

// Chained so that commands arrive in the order they were sent.
function toOffscreenPlayer(command, subject) {
  offscreenPlayerChain = offscreenPlayerChain.then(async () => {
    if (command.includes("playaudiofromserver")) await createOffscreenDocumentIfNeeded();
    const message = { type: "OFFSCREEN_PLAYER", command, subject };
    if (typeof chrome.offscreen !== "undefined") await chrome.runtime.sendMessage(message);
    else globalThis.offscreenPlayer?.handle(command, subject);
  }).catch((err) => console.warn("Offscreen player:", command, err.message));
}

function stopOffscreenPlayer() {
  if (!offscreenPlayerActive) return;
  offscreenPlayerActive = false;
  offscreenPlayerBusy = false;
  setIsPlaying("off");
  toOffscreenPlayer("stop");
}

// Stands in for the popup's tab "audible" tracking.
function handleOffscreenPlayerState({ busy, audible }) {
  if (!offscreenPlayerActive && !busy) return;   // late report from a stopped session
  offscreenPlayerActive = true;                  // restores it after a worker restart
  offscreenPlayerBusy = busy;
  lastOffscreenTouch = Date.now();
  if (audible === false) {
    setIsPlaying("off");
    if (currentReadingTab >= 0) lastKnownReadingTab = currentReadingTab;
    currentReadingTab = -1;
  } else if (audible === true && currentReadingTab === -1 && lastKnownReadingTab >= 0) {
    setIsPlaying("on");
    currentReadingTab = lastKnownReadingTab;
  }
}

function handleOffscreenIdle() {
  if (offscreenPlayerBusy) return { close: false };
  if (Date.now() < speechBusyUntil) return { close: false };
  if (offscreenClosing) return { close: true };
  if (Date.now() - lastOffscreenTouch < OFFSCREEN_GRACE_MS) return { close: false };

  // decision and flag in the same tick: nothing can slip in between
  offscreenClosing = chrome.offscreen.closeDocument()
    .catch(() => {})
    .finally(() => { offscreenClosing = null; });
  return { close: true };
}


async function createOffscreenDocumentIfNeeded(_){
  
   if (typeof chrome.offscreen === 'undefined') {
    await import(chrome.runtime.getURL("piper/ocr-offscreen.js"));
    await import(chrome.runtime.getURL("piper/offscript.js"));
    await import(chrome.runtime.getURL("piper/chunky.js"));
    await import(chrome.runtime.getURL("piper/offscreen-player.js"));
    await import(chrome.runtime.getURL("piper/offscreen-speech.js"));
   }else{
    await chromeCreateOffscreenDocumentIfNeeded();
   }
}

async function chromeCreateOffscreenDocumentIfNeeded() {

   while (offscreenClosing) await offscreenClosing;   // a close is in progress: wait, then recreate
  lastOffscreenTouch = Date.now();    

  if (creating) await creating;   // a creation is in progress; its listener is up once it resolves

  const existing = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [chrome.runtime.getURL("piper/offscreen.html")],
  });

  if (existing.length > 0) {
    try {
      const res = await chrome.runtime.sendMessage({ type: "OFFSCREEN_TOUCH" });
      if (res?.ok) return;                       // alive, idle timer reset
    } catch { /* no listener: dying or dead */ }

    try { await chrome.offscreen.closeDocument(); } catch { /* already gone */ }
  }

  creating ??= chrome.offscreen
    .createDocument({
      url: "piper/offscreen.html",
      reasons: ["WORKERS", "AUDIO_PLAYBACK"],
      justification: "Running ONNX models, unloads if idle after 60 seconds",
    })
    .finally(() => { creating = null; });        // also resets if creation fails
  await creating;
}

// Firefox has no offscreen document: the code runs in this page, and
// runtime.sendMessage never reaches listeners in the sender's own page.
async function runInOffscreen(message) {
  if (typeof chrome.offscreen !== 'undefined') {
    return chrome.runtime.sendMessage(message);
  }
  if (message.type === "RUN_OCR") return globalThis.processImage(message.payload);
  if (message.type === "customMessage") return globalThis.handleCustomMessage(message);
  throw new Error("Unknown message type: " + message.type);
}

function activateExtention() {
  chrome.storage.local.get({ onOff: "off" }, function (data) {
    if (data.onOff === "on") {
      chrome.storage.local.set({ onOff: "off", isPlaying: "off" }, function () {
        actionApi.setIcon?.({
          path: {
            16: "images/gray16.png",
            48: "images/gray48.png",
            128: "images/gray128.png",
          },
        });

        currentReadingTab = -1;
        enabled = false;
        stopOffscreenPlayer();
        stopSpeaking();
        //sendMessageToChild("it's off");
        sendMessageToOthers("off was pressed");

        /*console.log("Data saved to off");*/
      });
    } else {
      chrome.storage.local.set({ onOff: "on", isPlaying: "off" }, function () {
        actionApi.setIcon?.({
          path: {
            16: "images/get_started16.png",
            48: "images/get_started48.png",
            128: "images/get_started128.png",
          },
        });

        currentReadingTab = -1;
        enabled = true;
        //sendMessageToChild("it's on");
        sendMessageToOthers("it's on");
        sendMessageToOthers("on was pressed");

        /*console.log("Data saved to on");*/
      });
    }
  });
}

chrome.commands?.onCommand.addListener((command) => {
  //TODO handle event
  if (command === "activateextension") {
    activateExtention();
  }
});

chrome.webNavigation.onHistoryStateUpdated.addListener(function (details) {
  if (enabled) {
    notifyStopedReadingIfReadingTabMoved(details);
    sendMessageToChild("update");
  }
});

chrome.webNavigation.onCompleted.addListener(function (details) {
  if (enabled) {
    notifyStopedReadingIfReadingTabMoved(details);
    sendMessageToChild("update");
  }
});


function notifyStopedReadingIfReadingTabMoved(details) {
  if (details.frameId === 0 && !details.transitionType && details.tabId === ttsTab) stopSpeaking();
  // full page loads only; SPA history updates have a transitionType
  if (details.frameId === 0 && !details.transitionType && details.tabId === offscreenPlayerTabId) {
    stopOffscreenPlayer();
  }
  if (details.frameId === 0 && details.tabId === currentReadingTab) {
    chrome.storage.local.set({ isPlaying: "off" });
    currentReadingTab = -1;
  }
}

async function sendMessageToChild(message) {
  let queryOptions = { active: true, lastFocusedWindow: true };
  let [tab] = await api.tabs.query(queryOptions);
  if (tab) {
    if (!/\/\/extensions/.test(tab.url) && !/\/\/newtab/.test(tab.url)) {
      setTimeout(function () {
        chrome.tabs.sendMessage(tab.id, { greeting: message + "[url]=>" + tab.url }, (result) => {
          if (!chrome.runtime.lastError) {
          } else {
          }
        });
      }, 250);
    }
  }
}

async function sendMessageToSender(message, msg, sendToEveryone = false) {
  if (offscreenPlayerActive && OFFSCREEN_PLAYER_COMMANDS.includes(msg)) {
    toOffscreenPlayer(msg, message);
    return;
  }
  if (!isMobileBrowser() || navigator.userAgent.includes("Firefox") || sendToEveryone) {
    setTimeout(function () {
      api.runtime
        .sendMessage({
          msg: msg,
          data: {
            subject: message,
          },
        })
        .catch((error) => {
          // Silently handle the connection error
        });
    }, 250);
  } else {
    setTimeout(() => {
      const popupUrl = chrome.runtime.getURL("popup.html");
      chrome.tabs.query({}, function (tabs) {
        const popupTab = tabs.find((tab) => tab.url === popupUrl);

        if (popupTab) {
          chrome.tabs.sendMessage(
            popupTab.id,
            {
              msg: msg,
              data: { subject: message },
            },
            function (response) {
              if (chrome.runtime.lastError) {
                console.log("Error sending message:", chrome.runtime.lastError);
              }
            }
          );
        } else {
          console.log("Popup tab not found.");
        }
      });
    }, 500); // Increased delay for better reliability
  }
}

// only happens when addon is switched on or off
async function sendMessageToOthers(message) {
  let queryOptions = {};
  let tabs = await api.tabs.query(queryOptions);

  if (tabs[0]) {
    for (var i = 0; i < tabs.length; i++) {
      if (!/\/\/extensions/.test(tabs[i].url) && !/\/\/newtab/.test(tabs[i].url) && !/data:text\/html/.test(tabs[i].url) && !/chrome-extension:\/\//.test(tabs[i].url)) {
        //chrome.tabs.sendMessage(tabs[i].id, { greeting: message });
        chrome.tabs.sendMessage(tabs[i].id, { greeting: message }, (result) => {
          if (!chrome.runtime.lastError) {
          } else {
          }
        });
      }
    }
  }
}

let popUpAudibleStatus = false; 
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (tabId !== currentReadingTab && tabId !== focusedPopupTabId) return;
  if (offscreenPlayerActive && tabId !== focusedPopupTabId) return;
  if (!('audible' in changeInfo)) return;
  if (tabId === focusedPopupTabId) {
    if (changeInfo.audible === false) {
      popUpAudibleStatus = false;
      setIsPlaying("off");

      if (currentReadingTab >= 0) {
        lastKnownReadingTab = currentReadingTab;
      }

      currentReadingTab = -1;
    } else {
      popUpAudibleStatus = true;
      if (currentReadingTab === -1 && lastKnownReadingTab >= 0) {
        setIsPlaying("on");
        currentReadingTab = lastKnownReadingTab;
      }
    }
  } else {
      if( popUpAudibleStatus == false || focusedPopupTabId == null ){
        currentReadingTab = -1;
        setIsPlaying("off");
    }
  }
});

function setIsPlaying(playing) {
  chrome.storage.local.set({ isPlaying: playing });
}

let lastSelectedText = "";
chrome.contextMenus?.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "conditionalAction") {
    chrome.tabs.sendMessage(tab.id, { action: "getSelection" }, (response) => {

      if (chrome.runtime.lastError) {
        console.log("Message failed:", chrome.runtime.lastError.message);
        return;
      }

      const selectedText = response?.text || "";
      // do something with selectedText, e.g., open your page
      if( selectedText.trim() != "" ){
        lastSelectedText = selectedText;
        //chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
        openTabInNextCurrentWindow();
      }
    });
  }
});


function openTabInNextCurrentWindow(){
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    const currentTab = tabs[0];
    chrome.tabs.create({
      url: chrome.runtime.getURL("index.html"),
      index: currentTab.index + 1
    });
  });
}

var pipertime = 1;
var pingTimeoutWasCleared = false;

function restoreTimeout() {
  if (pingTimeout) {
    clearTimeout(pingTimeout);
    pingTimeout = null;
  }
  if (pingTimeoutWasCleared) {
    pingTimeoutWasCleared = false;
    pingTimeout = setTimeout(() => {
      sendToSayFromPopUp("readx popup closed");
      pingTimeoutWasCleared = false;
      clearTimeout(pingTimeout);
      pingTimeout = null;
    }, 1500 * pipertime);
  }
}

function regexEscape(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

setTimeout(() => {
  chrome.storage.local.get("isConditionTrue", (data) => {
    refreshMenu(data.isConditionTrue || false);
  });
}, 1000);

// Sends OCR text to the extension’s index.html tab
function sendToOCRTab(text, append) {
  const url = chrome.runtime.getURL("ocr-index.html");

  chrome.tabs.query({}, (tabs) => {
    // Try to find an open tab with your ocr-index.html
    const existing = tabs.find(t => t.url === url);

    if (existing) {
      chrome.tabs.sendMessage(existing.id, { type: "APPEND_TEXT", text, append });
    } else {
      // Not open yet → create it
      chrome.tabs.create({ url }, (tab) => {
        // Give content script time to load
        setTimeout(() => {
          chrome.tabs.sendMessage(tab.id, { type: "APPEND_TEXT", text, append });
        }, 400);
      });
    }
  });
}


async function runOCRWithRetry(payload, maxRetries = 3, delayMs = 350) {
  let result;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // 1. Await offscreen document creation
      await createOffscreenDocumentIfNeeded();

      // 2. Send OCR request
      result = await runInOffscreen({ type: "RUN_OCR", payload });

      // 3. Check for valid response
      if (result && result.checksum === result.text?.length) {
        return result; 
      }

      console.log(`OCR mismatch on attempt ${attempt}. Expected ${result?.text?.length}, got ${result?.checksum}.`);
      
    } catch (err) {
      // Catch connection errors, dead ports, offscreen crashes, etc.
      console.warn(`OCR Attempt ${attempt} failed with error:`, err.message);
      result = { error: err.message }; 
    }

    // Delay before next attempt (if not the last attempt)
    if (attempt < maxRetries) {
      await new Promise(res => setTimeout(res, delayMs));
    }
  }

  // Return whatever we have after maxRetries (data, or error object)
  return result;
}

let ocrQueue = [];
let processing = false;

async function processOCRQueue() {
  if (processing) return; // already running
  processing = true;

  while (ocrQueue.length > 0) {
    const job = ocrQueue.shift();

    try {
      const ocrResult = await runOCRWithRetry({
        dataUrl:      job.src,
        rect:         job.rect,
        hasSeparator: false,
        selectedLang: job.lang,
        dpr:          1
      });

      // send result back (optional index preserves order)
      sendToOCRTab(ocrResult.text, true, job.index);
    } catch (err) {
      console.warn("OCR_FROM_URL failed:", err, "index:", job.index);
    }
  }

  processing = false;
}


// ---- speech fallback (runs offscreen) ----
let speechChain = Promise.resolve();
let speechBusyUntil = 0;   // refreshed by the speaker while it talks
let ttsTab = -1;

function toSpeaker(message) {
  speechChain = speechChain.then(async () => {
    if (message.command === "speak") await createOffscreenDocumentIfNeeded();
    if (typeof chrome.offscreen !== "undefined") await chrome.runtime.sendMessage(message);
    else globalThis.offscreenSpeech?.handle(message);
  }).catch((err) => console.warn("Offscreen speech:", err.message));
}

function speakInBackground(req, tabId, frameId) {
  ttsTab = tabId;
  speechBusyUntil = Date.now() + 15000;
  toSpeaker({ type: "OFFSCREEN_SPEECH", command: "speak", tabId, frameId,
    text: req.text, voiceName: req.voiceName, lang: req.lang, rate: req.rate });
}

function stopSpeaking() {
  if (ttsTab < 0) return;
  ttsTab = -1;
  speechBusyUntil = 0;
  toSpeaker({ type: "OFFSCREEN_SPEECH", command: "stop" });
}

function handleSpeechEvent({ event, tabId, frameId, charIndex, charLength }) {
  const running = event === "alive" || event === "boundary";
  speechBusyUntil = running ? Date.now() + 15000 : 0;
  if (running) ttsTab = tabId;  // restores it after a worker restart
  if (event === "alive") {
    if (typeof chrome.offscreen === "undefined") api.runtime.getPlatformInfo(); // Firefox keep-awake
    return;
  }
  const message = event === "boundary" ? { onBoundary: charIndex + " " + charLength }
    : { toSay: event === "end" ? "on end" : "readx tts failed" };
  chrome.tabs.sendMessage(tabId, message, { frameId });
}
globalThis.offscreenSpeechHost = handleSpeechEvent;

chrome.tabs.onRemoved.addListener((id) => { if (id === ttsTab) stopSpeaking(); });

chrome.runtime.onMessage.addListener(handleExtensionMessage);

// Firefox: offscreen-player.js runs in this page and cannot message it.
globalThis.offscreenPlayerHost = (message) => new Promise((resolve) => {
  if (message.type === "fetchAudio") {
    handleExtensionMessage(message, {}, resolve);
  } else {
    if (message.type === "OFFSCREEN_PLAYER_STATE") api.runtime.getPlatformInfo(); // keep event page awake
    handleExtensionMessage(message, {}, () => {});
    resolve();
  }
});

function handleExtensionMessage(request, sender, sendResponse) {

    if (request.type === "OFFSCREEN_PLAYER_STATE") {
      handleOffscreenPlayerState(request);
      return false;
    }

    if (request.type === "OFFSCREEN_PLAYER_FAILED") {
      offscreenPlayerActive = false;
      offscreenPlayerBusy = false;
      sendToSayFromPopUp("readx popup closed", offscreenPlayerTabId); // content pauses
      return false;
    }

    if (request.type === "BG_SPEAK") {
      speakInBackground(request, sender.tab.id, sender.frameId);
      return false;
    }
    if (request.type === "BG_SPEAK_STOP") {
      stopSpeaking();
      return false;
    }

    if (request.type === "SPEECH_EVENT") {
      handleSpeechEvent(request);
      return false;
    }

    if (request.type === "GET_PLATFORM") {
      chrome.runtime.getPlatformInfo(info => sendResponse({ os: info.os }));
      return true;
    }

    if (request?.type === "OFFSCREEN_IDLE") {
      sendResponse(handleOffscreenIdle());
      return false;
    }

    if (request.type === "OCR_FROM_URL") {
    // add job to queue
      ocrQueue.push({
        src:   request.src,
        rect:  request.rect,
        lang:  request.lang,
        index: request.index // optional, helps maintain order
      });

      // start queue processor if not running
      processOCRQueue();
      
      // respond immediately so content script doesn't hang
      sendResponse({ ok: true });
      return true; // not strictly needed here
    
    }

   if (request.type === "CAPTURE_AND_OCR") {
    
    (async () => {
      try {

        // 1. Fetch the absolute latest state of the calling tab
        const currentTabState = await api.tabs.get(sender.tab.id);

        // 2. Make sure the tab is still the active one in its window 
        // (in case the user switched tabs in the last millisecond)
        if (!currentTabState.active) {
          throw new Error("The calling tab is no longer visible.");
        }

        // If this throws (e.g., on a chrome:// page), it gets caught immediately
                let { rect, dpr } = request;
        const captureOptions = {};

        // Firefox only: capture the selection itself by its page position, so
        // pinch-zoom offsets don't matter. No `scale`: Firefox's default
        // already includes Ctrl +/- zoom.
        if (api.runtime.getBrowserInfo && request.pageRect) {
          captureOptions.rect = request.pageRect;
          // Keep Chrome's zoomed output size; crop from the image's corner.
          dpr = request.dpr * request.pageRect.width / rect.width;
          rect = { left: 0, top: 0, width: rect.width, height: rect.height };
        }

        // If this throws (e.g., on a chrome:// page), it gets caught immediately
        const dataUrl = await api.tabs.captureVisibleTab(sender.tab.windowId, captureOptions);

        const ocrResult = await runOCRWithRetry({
          dataUrl,
          rect,
          hasSeparator: request.hasSeparator,
          selectedLang: request.selectedLang,
          dpr
        });
        // Always fires
        sendResponse(ocrResult);
      } catch (err) {
        // Guarantee sendResponse is called even if captureVisibleTab fails
        console.warn("Failed to capture tab:", err);
        sendResponse({ error: "Failed to capture tab: " + err.message });
      }
    })();
    // Properly keeps channel open for async sendResponse
    return true; 
  }

  if (request.type === "isHeartCached") {
    isModelCached("https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx")
      .then(sendResponse);
    return true;
  }

  if (request.type === "CAPTURE_VISIBLE") {
    chrome.tabs.captureVisibleTab(
      sender.tab.windowId,
      { format: "png" },
      (dataUrl) => sendResponse({ dataUrl })
    );
    return true; // async response
  }
  
  if (request.type === "OCR_RESULT_INTERNAL") {
    sendToOCRTab(request.text, request.append);
  }


  if (request.type === "setSelectedText") {
      const selectedText = request?.text || "";

      if( selectedText.trim() != "" ){
        lastSelectedText = selectedText;
      }
    return false;
  }

  if (request.type === "getSelectedText") {
    sendResponse({lastSelectedText})
    lastSelectedText = "";
    return true;
  }
  
  if (request.type === "setCondition") {
    isConditionTrue = request.value;
    chrome.storage.local.set({ isConditionTrue: request.value });
    refreshMenu(request.value);
  }

  if (request.type === "fetchAudio") {
    const { text, speakerId, serverAddress, authKey, pitch } = request;

    // Clear the timeout when starting to process
    if (pingTimeout) {
      clearTimeout(pingTimeout);
      pingTimeout = null;
      pingTimeoutWasCleared = true;
    }

    if (serverAddress.trim().toLowerCase() === "piper") {
      let speed;
      let onnxVoiceList;
      let onnxVoiceListItem;
      let webGPUAvailable;
      pipertime = 24;
      (async () => {
        await createOffscreenDocumentIfNeeded();

        let retried = false;
        async function sendMessage() {
          const response = await runInOffscreen({   type: "customMessage", target: "offscreen", data: text, 
                                                    onnxVoiceList: onnxVoiceListItem, speed, 
                                                    voice_hash: pitch, webGPUAvailable })
          .catch((err) => ({ error: err.message }));
          const audioData = response?.audio || response?.audioBytes;
          const invalid = !response || !audioData || audioData.length !== response.checksum;
            
          if (invalid) {
            if (!retried) {
              retried = true;
              await createOffscreenDocumentIfNeeded();
              sendMessage();
            } else {
              sendResponse(response); // send what we got, even if bad
              pipertime = 1;
              restoreTimeout();
            }
          } else {
            response.attempts = retried == false ? "1" : "2";
            sendResponse(response);
            pipertime = 1;
            restoreTimeout();
          }
        }

        chrome.storage.local.get(
          {
            voiceName: "tmpVoiceHolder",
            voiceSeed: 100,
            onnxVoiceList: [{ voiceName: "Onnx - Af heart", onnxPath: "af_heart.onnx", jsonPath: "af_heart.onnx.json", region: "en-us" }],
          },
          async function (items) {
            onnxVoiceList = items.onnxVoiceList;
            speed = items.voiceSeed;
            let i = 0;
            let fixedVoiceName = items.voiceName.replace(/\\/g, "");
            let pattern = new RegExp("^" + regexEscape(fixedVoiceName) + "$");

            for (; i < onnxVoiceList.length; i++) {
              if (pattern.test(onnxVoiceList[i].voiceName)) {
                onnxVoiceListItem = onnxVoiceList[i];
                break;
              }
            }

            webGPUAvailable = onnxVoiceListItem?.voiceName === "Onnx - Af heart WASM (beta)" ? await getWebGPUAvailable() : undefined;

            sendMessage();
          }
        );
      })();
      return true; // keep the message channel open
    } else {
      fetchAudio(text, speakerId, serverAddress, authKey, pitch, sendResponse).catch((error) => {
        console.error("Error in fetchAudio:", error);
        sendResponse({ error: error.message });
        restoreTimeout();
      });
      return true;
    }
  }

  /*console.log(
    sender.tab
      ? "from a content script:" + sender.tab.url + " " + sender.tab.id
      : "from the extension"
  );*/

  if (request.action === "downloadVoice") {
    console.log(request);
    askToDownload(request); // DO NO FORGET TO ENABLE THIS
  }

  if (request.action === "readx.popupPing") {

    if (pingTimeout) {
      clearTimeout(pingTimeout);
    }
  
    pingTimeout = setTimeout(() => {
      clearTimeout(pingTimeout);
      pingTimeout = null;
  
       // If we don't receive a ping within 1 second, consider popup closed
      if (focusedPopupTabId) {
        chrome.tabs.get(focusedPopupTabId, tab => {
          if (chrome.runtime.lastError || !tab) {
            sendToSayFromPopUp("readx popup closed");
          }
        });
      } else {
        if( focusedPopupTabIdExisted == true ){
          focusedPopupTabIdExisted = false;
        }else{
          sendToSayFromPopUp("readx popup closed");
        }
      }
  
      pingTimeoutWasCleared = false;
    }, 1500 * pipertime);
  }

  if (request.toSay != null) {
    /*chrome.tts.getVoices(
      function(voices) {
        for (var i = 0; i < voices.length; i++) {
          console.log('Voice ' + i + ':');
          console.log('  name: ' + voices[i].voiceName);
          console.log('  lang: ' + voices[i].lang);
          console.log('  extension id: ' + voices[i].extensionId);
          console.log('  event types: ' + voices[i].eventTypes);
        }
      }
    );*/

    var DELIM = "\n\n|\n\n";
    var parts = request.toSay.split(DELIM);

    //var speechData = { voiceName: parts[0], lang: parts[1], rate: parts[2] };
    console.log(parts);

    if (parts.length >= 4) {
      var speechData = { voiceName: parts[0], lang: parts[1], rate: parseInt(parts[0]) };
      chrome.tts.speak(
        parts[3],
        {
          voiceName: speechData.voiceName,
          lang: speechData.lang,
          rate: speechData.rate,
          onEvent: function (event) {
            console.log("Event " + event.type + " at position " + event.charIndex);
            if (event.type == "end") {
              sendEnd();
            }
            if (event.type == "word") {
              sendOnBoundary(event.charIndex + " " + event.length);
            }
            if (event.type == "error") {
            }
          },
        },
        catchLastError
      );
    }
  }
  if (request.greeting) {
    if (currentReadingTab == -1 && request.greeting == "reading") {
      if (currentReadingTab == -1) {
        currentReadingTab = sender.tab.id;
        setIsPlaying("on");
      }
    }
    if (request.greeting == "paused" || request.greeting == "paused from pause") {
      if (currentReadingTab != -1) {
        lastKnownReadingTab = currentReadingTab;
      }
      currentReadingTab = -1;
      setIsPlaying("off");

      //tell popup to pause.
      if (request.greeting == "paused from pause") {
        sendMessageToSender(request.greeting, "paused from pause");
      }
    }

    if (request.greeting == "readx offscreen stop") {
      stopOffscreenPlayer();
    }

    if (request.greeting == "readx save update") {
      sendMessageToOthers("update readx");
    }

    if (request.greeting == "play-selection") {
      sendMessageToChild("play-selection");
    }

    if (request.greeting == "fastforward-to-end") {
      sendMessageToSender( request.greeting, "fastforward-to-end");
    }
    


    if (request.greeting == "readx-page-is-disabled") {
      sendMessageToChild("readx-page-is-disabled");
    }

    if (request.greeting == "readx toggle") {
      activateExtention();
    }

    if (request.greeting?.note !== undefined) {
      if (request.greeting?.note.match("highlightCurrentText")) {
        let tmpTabId = currentReadingTab === -1 ? lastKnownReadingTab : currentReadingTab;
        sendToSayFromPopUp({ note: "highlightCurrentText", data: request }, tmpTabId);
      }

      if (request.greeting?.note.match("parseMyData")) {
        sendToSayFromPopUp({ note: "parseMyData", data: request.greeting });
      }

      if (request.greeting?.note.match(/readx highlightFromPlayAudio from server/gim)) {
        sendToSayFromPopUp({ note: "readx highlightFromPlayAudio", text: request.greeting?.text });
      }
      return false;
    }

    if (!request.greeting?.msg) {
      if (request.greeting.match(/readx select/gim)) {
        sendMessageToChild(request.greeting);
      }

      if (request.greeting.match(/readx reformat/gim)) {
        chrome.tabs.query({}, function(tabs) {
          const reformatTab = tabs.find(tab => 
            tab.url &&
            tab.url.includes("reformat.html") &&
            !tab.url.startsWith("http") // avoids regular web pages
          );
          if (reformatTab) {
            chrome.tabs.update(reformatTab.id, { active: true });
            chrome.windows?.update(reformatTab.windowId, { focused: true });
          } else {
            chrome.tabs.create({ url: chrome.runtime.getURL("reformat.html") });
          }
        });
      }

      if (request.greeting.match(/readx tts/gim)) {
        chrome.tabs.query({}, function(tabs) {
          const ttsTab = tabs.find(tab => 
            tab.url &&
            tab.url.includes("index.html") &&
            !tab.url.startsWith("http") // avoids regular web pages
          );
          if (ttsTab) {
            chrome.tabs.update(ttsTab.id, { active: true });
            chrome.windows?.update(ttsTab.windowId, { focused: true });
          } else {
            chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
          }
        });
      }

      if (request.greeting.match(/readx ocrtoggle/gim)) {
        const fromMobile = /mobile/i.test(request.greeting) ? 'mobile' :'';
        sendMessageToChild("to content readx ocrtoggle " + fromMobile);
      }

      if (request.greeting.match(/readx extramessage/gim)) {
        sendMessageToChild(request.greeting);
      }

      if (request.greeting.match(/readx replytoextramessage/gim)) {
        sendMessageToSender(request.greeting, "readx replytoextramessage");
      }

      if (request.greeting.match(/readx should pause fromContent/gim)) {
        sendMessageToSender(request.greeting, "readx fwd should pause fromContent");
      }

      if (request.greeting.match(/readx sendend playaudiofromserver/gim)) {
        sendEnd();
      }

      if (request.greeting.match(/readx highlight from server/gim)) {
        sendToSayFromPopUp("readx highlight");
      }

      if (request.greeting.match(/readx clickorendHighlightReset/gim)) {
        console.log("unhilight me" + " " + currentReadingTab);
        sendToSayFromPopUp("readx clickorendHighlightReset", lastKnownReadingTab);
      }
    }

    if (request.greeting?.msg && request.greeting?.msg.match("myparsedData")) {
      sendMessageToSender(request.greeting, request.greeting?.msg);
    }

    if (request.greeting?.msg && request.greeting?.msg.match(/readx playaudiofromserver/gim)) {
      //let subject = request.greeting;
      //fetchAudio( subject.text, subject.speakerId, subject.serverAddress );
      if (request.greeting.playTarget === "offscreen" && canPlayOffscreen()) {
        offscreenPlayerActive = true;
        offscreenPlayerBusy = true;
        offscreenPlayerTabId = sender.tab.id;
        toOffscreenPlayer("readx playaudiofromserver", request.greeting);
        return false;
      }
      stopOffscreenPlayer();

      let useTabInstead = request.greeting?.useTabInsteadofPopup;

      if (!isMobileBrowser() && useTabInstead == false) {
        openPopupOrFocusTab();
        // actionApi.openPopup?.()?.catch((error) => {
        //   console.warn("Popup is already open:", error);
        // });
      } else {
        openPopupOnKiwi();
      }

      setTimeout(() => {
        sendMessageToSender(request.greeting, "readx playaudiofromserver");
      }, 600);
    } 

    if (request.greeting?.msg && request.greeting?.msg.match(/readx continue playaudiofromserver/gim)) {
      // restore state in case the service worker restarted
      if (request.greeting.playTarget === "offscreen" && canPlayOffscreen()) {
        offscreenPlayerActive = true;
        offscreenPlayerTabId = sender.tab.id;
      }
      sendMessageToSender(request.greeting, "readx continue playaudiofromserver");
    }
  }

  return false;
}

function openPopupOrFocusTab() {
  const popupUrl = chrome.runtime.getURL("popup.html");

  chrome.tabs.query({}, (tabs) => {
    const existingTab = tabs.find(tab => tab.url === popupUrl);

    if (existingTab) {
      // Only focus if we haven't focused this tab before
      if (focusedPopupTabId !== existingTab.id) {
        chrome.tabs.update(existingTab.id, { active: true });
        focusedPopupTabId = existingTab.id; // mark as focused
      }
    } else {
      // No tab → open the actual extension popup
      actionApi.openPopup?.()?.catch((error) => {
        console.warn("Popup is already open:", error);
      });
      focusedPopupTabId = null; // reset, new popup will be created later
    }
  });
}


function openPopupOnKiwi() {
  const popupUrl = chrome.runtime.getURL("popup.html");

  chrome.tabs.query({}, function (tabs) {
    const popupTab = tabs.find((tab) => tab.url === popupUrl);

    if (!popupTab) {
      // If not found, open a new one
      chrome.tabs.create({ url: popupUrl }, (tab) => {
        focusedPopupTabId = tab.id; // track it
      });
    } else {
      // Only focus if we haven't focused this tab before
      if (focusedPopupTabId !== popupTab.id) {
        chrome.tabs.update(popupTab.id, { active: true });
        focusedPopupTabId = popupTab.id; // track it
      }
    }
  });
}


function isMobileBrowser() {
  try {
    return navigator.userAgent.includes("Android");
  } catch {
    return false;
  }
}

async function isModelCached(url) {
  try {
    const dbs = await indexedDB.databases();
    if (!dbs.some((d) => d.name === "model-cache")) return false;

    const db = await new Promise((res, rej) => {
      const req = indexedDB.open("model-cache");
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });

    try {
      if (!db.objectStoreNames.contains("models")) return false;

      const count = await new Promise((res, rej) => {
        const req = db.transaction("models").objectStore("models").count(url);
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      });

      return count > 0;
    } finally {
      db.close();
    }
  } catch {
    return false;
  }
}

///////////////////
///////////////////
///////////////////
///////////////////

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

async function fetchWithRetry(url, options, sendResponse, retries = 4, delay = 1000) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, options);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          const errorMessage = await response.text();
          console.log(errorMessage);
          throw new Error(`HTTP error! Status: ${response.status} - ${errorMessage}`);
        }

        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const contentType = response.headers.get("Content-Type");
      const boundaryHeader = response.headers.get("boundaryData");

      if (contentType && contentType.includes("application/octet-stream")) {
        const blob = await response.blob(); // Get the Blob from the response
        const arrayBuffer = await blob.arrayBuffer();
        const wavBuffer = pcmToWav(arrayBuffer, 24000, 1, 16);
        const wavBlob = new Blob([wavBuffer], { type: "audio/wav" });

        const reader = new FileReader();
        reader.readAsDataURL(wavBlob);
        reader.onloadend = () => {
          const base64data = reader.result; // data:audio/wav;base64,...
          sendResponse({ audio: base64data, textdata: null });
        };
      } else if (contentType && contentType.includes("application/json")) {
        // Handle JSON response (e.g., contains audio URL)
        const responseData = await response.json();
        const audioBase64 = findAudioBase64String(responseData);
        const boundaryData = responseData?.boundaryData ?? null;

        if (audioBase64) {
          const audioUrl = audioBase64.startsWith("data:audio/mp3;base64,") ? audioBase64 : `data:audio/mp3;base64,${audioBase64}`;
          // Send a response if needed
          sendResponse({ audio: audioUrl, textdata: boundaryData });
        }
      } else if (contentType && contentType.includes("audio/")) {
        // Handle raw audio response (e.g., MP3, WAV)

        const blob = await response.blob(); // Get the Blob from the response
        const arrayBuffer = await blob.arrayBuffer();
        const audioData = new Uint8Array(arrayBuffer);
        const parts = splitAudioStream(audioData, contentType);
        const decoder = new TextDecoder("utf-8"); // Specify encoding (default is "utf-8")
        let textdata = parts[1] ? decoder.decode(parts[1]) : null;

        if (textdata == null && boundaryHeader != null) {
          const base64String = boundaryHeader.replace(/=+$/, ""); // Remove extra padding
          // Decode the base64 string to binary data
          const decodedData = atob(base64String);
          const byteArray = new Uint8Array(Array.from(decodedData, (char) => char.charCodeAt(0)));
          textdata = new TextDecoder("utf-8").decode(byteArray);
        }

        // Convert blob to Base64
        const reader = new FileReader();

        reader.onloadend = function () {
          const base64data = reader.result; // Base64 encoded string
          // Send the Base64 data through chrome.runtime.sendMessage
          //console.log(base64data);  // Example logging
          sendResponse({ audio: base64data, textdata: textdata });
        };

        reader.readAsDataURL(parts[0]); // This will convert the blob to a Base64 string
      } else {
        throw new Error("Unexpected content type: " + contentType);
      }

      return true;
    } catch (error) {
      if (attempt < retries - 1) {
        delay = Math.min(delay + Math.floor(Math.random() * 300 + 1), 1600);
        console.warn(`Attempt ${attempt + 1} failed. Retrying in ${delay}ms...`);
        await new Promise((res) => setTimeout(res, delay));
      } else {
        throw error;
      }
    }
  }
}


const xmlEscape = (str) => {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
};

async function fetchAudio(text, params, serverAddress, authKey, pitch, sendResponse) {
  try {
    params = params.trim();
    params = params.replace("{voice_hash}", pitch);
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

    // Send the request
    const response = await fetchWithRetry(url, options, sendResponse);
  } catch (error) {
    console.error("Error:", error);
    sendResponse({ error: error.message });
  }
}


// Define the delimiter as a byte array
const delimiter = new Uint8Array([0xff, 0xfe, "D".charCodeAt(0), "E".charCodeAt(0), "L".charCodeAt(0), "I".charCodeAt(0), "M".charCodeAt(0)]);

function splitAudioStream(audioBuffer, contentType) {
  const audioData = new Uint8Array(audioBuffer);
  const parts = [];

  const lastFourBytes = audioData.slice(-4);
  // Convert the last 4 bytes to a string
  const lastFourString = String.fromCharCode(...lastFourBytes);
  if (lastFourString === "SIZE") {
    // Read the length of the WAV data (last 4 bytes before "SIZE")
    const lengthBytes = audioData.slice(-8, -4);
    const wavDataLength = new DataView(lengthBytes.buffer).getInt32(0, false); // big-endian
    // Extract WAV data (everything before the length and "SIZE")
    const wavData = audioData.slice(0, wavDataLength);
    // Extract error data (between WAV data and length)
    var errorData = null;
    errorData = audioData.slice(wavDataLength, -8);

    // Create Blobs from Uint8Arrays
    parts.push(new Blob([wavData], { type: contentType }), errorData);
  } else {
    parts.push(new Blob([audioData], { type: contentType }), null);
  }

  return parts;
}

async function sendEnd() {
  let queryOptions = {};
  let tabs = await api.tabs.query(queryOptions);
  //chrome.storage.local.set({ isPlaying: "off" }); // remove this because sendEnd should not turn off isPlaying, that's the job of "pause" event
  if (currentReadingTab >= 0 || lastKnownReadingTab >= 0) {
    for (let i = 0; i < tabs.length; i++) {
      if (tabs[i].id == currentReadingTab || tabs[i].id == lastKnownReadingTab) {
        chrome.tabs.sendMessage(tabs[i].id, { toSay: "on end" });
      }
    }
  }
}

async function sendToSayFromPopUp(str, readingTab = currentReadingTab) {
  // a popup closing must not pause offscreen playback
  if (str == "readx popup closed" && offscreenPlayerActive) return;
  let queryOptions = {};
  let tabs = await api.tabs.query(queryOptions);
  if( str == "readx popup closed" ){
    chrome.storage.local.set({ isPlaying: "off" });
  }
  
  if (readingTab >= 0) {
    for (let i = 0; i < tabs.length; i++) {
      if (tabs[i].id == readingTab) {
        chrome.tabs.sendMessage(tabs[i].id, { toSay: str });
      }
    }
  }
}

async function sendOnBoundary(str) {
  let queryOptions = {};
  let tabs = await api.tabs.query(queryOptions);
  if (currentReadingTab >= 0) {
    for (let i = 0; i < tabs.length; i++) {
      if (tabs[i].id == currentReadingTab) {
        chrome.tabs.sendMessage(tabs[i].id, { onBoundary: str });
      }
    }
  }
}

function catchLastError() {
  if (chrome.runtime.lastError) {
    console.log("error: ", chrome.runtime.lastError);
    chrome.storage.local.set({ isPlaying: "off" });
    currentReadingTab = -1;
  } else {
    // some code goes here.
  }
}

chrome.tabs.onRemoved.addListener(function (tabId, removeInfo) {
  if (tabId === offscreenPlayerTabId) stopOffscreenPlayer();
  if (tabId == currentReadingTab) {
    /*console.log( "removed" );*/
    chrome.storage.local.set({ isPlaying: "off" });
    currentReadingTab = -1;
  }

  if (tabId === focusedPopupTabId) {
    focusedPopupTabIdExisted = true;
    focusedPopupTabId = null;
    sendToSayFromPopUp("readx popup closed");
  }
  
});

function refreshMenu(isEnabled) {
  api.contextMenus?.update("conditionalAction", {
    visible: isEnabled
  })?.catch((error) => {
    console.warn("Could not update context menu:", error.message);
  });
}

chrome.runtime.onInstalled.addListener(function (detals) {

  chrome.contextMenus?.create({
    id: "conditionalAction",
    title: "Read selected text",
    contexts: ["selection"],
    visible: false, // Hidden by default
  });

  updateData();

  if (detals.reason == "install" /*|| detals.reason == chrome.runtime.OnInstalledReason.UPDATE*/) {
    chrome.tabs.create(
      {
        active: true,
        url: "options.html",
      },
      null
    );
  }
  /*console.log("onInstalled");*/
});

chrome.runtime.onStartup.addListener(function () {
  updateData();
  /*console.log("onStartup");*/
});

function updateData() {
  chrome.storage.local.get({ onOff: "on" }, function (data) {
    if (data.onOff === "off") {
      actionApi.setIcon?.({
        path: {
          16: "images/gray16.png",
          48: "images/gray48.png",
          128: "images/gray128.png",
        },
      });

      enabled = false;
      /*console.log("open and enabled 2= " + enabled);*/
    } else {
      chrome.storage.local.set({ onOff: "on", isPlaying: "off" }, function () {});
      actionApi.setIcon?.({
        path: {
          16: "images/get_started16.png",
          48: "images/get_started48.png",
          128: "images/get_started128.png",
        },
      });

      enabled = true;
      /*console.log("open and enabled 2= " + enabled);*/
    }
  });
}

//////////////////////////
async function askToDownload(request) {
  let downloadcompleted = false;
  try {
    let isOneofAkind = request.onnxVoiceList?.oneOfAKind || request.onnxVoiceList?.jsonPath.trim().startsWith("{");

    if (isOneofAkind === true) {
      const cache = await caches.open("transformers-cache");
      const key = new Request("https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model.onnx");
      const exists = await cache.match(key);
      if (exists) {
        sendMessageToSender({ percentComplete: 101, voiceIndex: request.voiceIndex }, "download progress", true);
        setNeedsUpdateToFalse(request);
        return;
      }
    } 

    const normalizedPath = request?.onnxVoiceList?.jsonPath?.trim().toLowerCase();
    const hasValidJsonPath = normalizedPath && normalizedPath !== "skip" && normalizedPath !== "none:til";
    const isTilCpu = normalizedPath == "none:til";
    const URL_PATH = request.onnxVoiceList.onnxPath;

    let jsonblob = (isOneofAkind !== true && hasValidJsonPath) && (await downloadModel(request.onnxVoiceList.jsonPath, "JSON", request.voiceIndex, 1));
    const onnxblob = await downloadModel(request.onnxVoiceList.onnxPath, "ONNX", request.voiceIndex, 2);

    if (isOneofAkind === true) {
      const cache = await caches.open("transformers-cache");

      // Mimic Hugging Face URL as cache key
      const key = new Request("https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model.onnx");

      const cacheResponse = new Response(onnxblob, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": onnxblob.byteLength.toString(),
        },
      });

      await cache.put(key, cacheResponse);

      sendMessageToSender({ percentComplete: 101, voiceIndex: request.voiceIndex }, "download progress", true);
      setNeedsUpdateToFalse(request);
      return;
    }


    if (!hasValidJsonPath) { //skip or TIL
      // Use the same URL and IndexedDB key as fetchModelCached()
      let url = 
        "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx";

      if( isTilCpu ){
        url = URL_PATH;
      }

      // onnxblob was already downloaded above.
      // Save the ArrayBuffer in the same cache used by the worker.
      const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("model-cache", 1);

        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains("models")) {
            req.result.createObjectStore("models");
          }
        };

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      await new Promise((resolve, reject) => {
        const tx = db.transaction("models", "readwrite");
        tx.objectStore("models").put(onnxblob, url);

        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });

      db.close();

      downloadcompleted = true;
      //setNeedsUpdateToFalse(request);

      const espeakVoice = "en-us"
      setRegionWithoutUpdate(request, espeakVoice);

       if( isTilCpu ){
        setNeedsUpdateToFalse(request);
      }

      sendMessageToSender(
        { percentComplete: 101, voiceIndex: request.voiceIndex, skip:(request.onnxVoiceList.jsonPath == "skip"), espeakVoice },
        "download progress",
        true
      );

      return;
    }
    const text = new TextDecoder().decode(jsonblob);
    const parsed = safeParseJSON(text);

    let errorMessage = {error:"" };

    let config;
    if (!parsed.valid || !parsed.data?.audio?.sample_rate) { // also validate bitrate
      console.log("Invalid JSON config. Using default.");
      config = getDefaultConfig();
      errorMessage.error = "Invalid JSON detected, fallback loaded ";
    
      // replace jsonblob with ArrayBuffer of default config
      const jsonString = JSON.stringify(config, null, 2);
      jsonblob = new TextEncoder().encode(jsonString).buffer;
    } else {
      config = parsed.data;
    }

    downloadcompleted = true;
    const pairs = [];
    pairs.push([jsonblob, request.onnxVoiceList.voiceName + ".json"]);
    pairs.push([onnxblob, request.onnxVoiceList.voiceName + ".onnx"]);

    const espeakVoice = config.espeak?.voice;
    const MIN_ONNX_SIZE = 1024 * 1024 * 5; // 5 MB
    if ((onnxblob instanceof ArrayBuffer) && onnxblob.byteLength > MIN_ONNX_SIZE) {
      await saveModel(pairs);
      setNeedsUpdateToFalse(request, espeakVoice);
    }else{
      errorMessage.error = "Invalid ONNX file!"
      sendMessageToSender({ percentComplete: 404, voiceIndex: request.voiceIndex, errorMessage }, "download progress", true);
      return;
    }

    sendMessageToSender({ percentComplete: 101, voiceIndex: request.voiceIndex, espeakVoice, errorMessage }, "download progress", true);
    
    
  } catch (err) {
    if (downloadcompleted) {
      sendMessageToSender({ percentComplete: 404, voiceIndex: request.voiceIndex }, "download progress", true);
    } else {
      sendMessageToSender({ failed: "failed" }, "failed to download model", true);
    }
    console.log("Error downloading model:", err);
  }
}

function setRegionWithoutUpdate(request, espeakVoice="en-us"){

  // save the list
  chrome.storage.local.get({ onnxVoiceList: [] }, (data) => {
    const list = data.onnxVoiceList;
    const index = request.voiceIndex;

    if (list[index]) {
      list[index].region = espeakVoice;
      chrome.storage.local.set({ onnxVoiceList: list });
    }
  });

}

function setNeedsUpdateToFalse(request, espeakVoice="en-us") {
  
  // save the list
  chrome.storage.local.get({ onnxVoiceList: [] }, (data) => {
    const list = data.onnxVoiceList;
    const index = request.voiceIndex;

    if (list[index]) {
      list[index].needsDownload = false;
      list[index].region = espeakVoice;
      chrome.storage.local.set({ onnxVoiceList: list });
    }
  });
}

function safeParseJSON(text) {
  try {
    return { valid: true, data: JSON.parse(text) };
  } catch {
    return { valid: false, data: null };
  }
}

function getDefaultConfig() {
  return {
    audio: {
      sample_rate: 22050,
      quality: "medium"
    },
    espeak: {
      voice: "en-us"
    }
  };
}

async function loadMessage() {
  const db = await openDatabase();
  const tx = db.transaction("messages", "readonly");
  const store = tx.objectStore("messages");
  const msg = await store.get("greeting"); // Corrected here
  console.log(msg);
  await tx.complete; // Ensure the transaction completes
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

async function deleteFiles(filenames) {
  const db = await openDatabase();
  const tx = db.transaction("messages", "readwrite");
  const store = tx.objectStore("messages");

  for (const filename of filenames) {
    store.delete(filename);
  }

  await tx.complete?.();
  db.close();
}

async function saveModel(pairs) {
  const db = await openDatabase();
  const tx = db.transaction("messages", "readwrite");
  const store = tx.objectStore("messages");

  for (const [blob, filename] of pairs) {
    store.put(blob, filename);
  }

  await tx.complete;
  db.close();
}

function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavBuffer = new ArrayBuffer(44 + pcmBuffer.byteLength);
  const view = new DataView(wavBuffer);

  // RIFF header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + pcmBuffer.byteLength, true);
  writeString(view, 8, "WAVE");

  // fmt chunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Audio format PCM = 1
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data chunk
  writeString(view, 36, "data");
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

async function downloadModel(onnxFileUrl, fileType, voiceIndex, fileIndex) {
  //voiceIndex is the index of the voice array, fileIndex is either 1 or 2
  const response = await fetch(onnxFileUrl);
  if (!response.ok) {
    sendMessageToSender({ failed: "failed" }, "failed to download model", true);
    throw new Error(`Failed to download model: ${response.statusText}`);
  }

  const contentLength = response.headers.get("Content-Length");
  if (!contentLength) {
    console.warn("Content-Length header is missing, cannot track progress.");
    return await response.arrayBuffer();
  }

  const total = parseInt(contentLength, 10);
  let loaded = 0;
  const reader = response.body.getReader();
  const chunks = [];

  let downloadedMB = 0;
  let totalMB = (total / 1024 / 1024).toFixed(2);

  let percentComplete = 0;
  let lastReported = 0;
  let lastTime = Date.now();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    downloadedMB = (loaded / 1024 / 1024).toFixed(2);

    const now = Date.now();
    const percentComplete = Math.floor((loaded / total) * 100);
    const percentTrigger = percentComplete >= lastReported + 10 && percentComplete < 100;
    const timeTrigger = now - lastTime >= 1000;

    if ((percentTrigger || timeTrigger) && fileIndex >= 1) {
      lastReported = percentComplete - (percentComplete % 10);
      lastTime = now;
      if (percentComplete < 100) {
        sendMessageToSender({ fileType, voiceIndex, percentComplete, total: totalMB, downloaded: downloadedMB, fileIndex }, "download progress", true);
      }
    }
  }

  if (fileIndex >= 1) {
    percentComplete = 100;
    sendMessageToSender({ fileType, voiceIndex, percentComplete, total: totalMB, downloaded: downloadedMB, fileIndex }, "download progress", true);
  }

  // Combine chunks into a single ArrayBuffer
  const blob = new Blob(chunks);
  return await blob.arrayBuffer();
}
