import {
    SynthesisSpeakMessage,
    pause,
    resetAudio,
    resetCanQuitFlags,
    syncPlayingNodeList,
    togglePlayButton
} from './audio.js';

import {
    G
} from './globalvars.js';

import {
    st,
    SpeechSynthesisMessage,
    voices
} from './contentstate.js';

import {
    ResetZerothDescendantLastPos,
    clickorendHighlightReset,
    computeCharIndexAndLength,
    getLocationByIndex,
    highlight,
    highlightFromPlayAudio,
    needsHighlighting,
    removeMultipleNodeHilights,
    startSlightFlicker,
    whatIsTheCurrentNode,
    removeOverflowElments
} from './highlight.js';

import {
    getNextIndexThatIsNotEmpty
} from './sentencesplit.js';

import {
    confirmExit,
    sendMessageToBackground,
    stopOrPauseSynthesis
} from './helpers.js';

import {
    highlightOCRSubstring
} from './ocr.js';

import {
    backupEmergencyRescan,
    contentObserver,
    resetObjValues,
    restoreEmergencyRescan,
    scanOnChange,
    setEmergency_rescan_count,
    setObserverCallback,
    updateEmergency_rescan_obj,
    updateObjData
} from './emergencyscan.js';

import {
    getEstimatedProgress,
    outputEsimatedProgress
} from './estimatedprogress.js';

import {
    areThereMoreElements,
    mapIndexForHighlight,
    setTargetBufferVariables,
    updateIndexes
} from './scan.js';

import {
    filterByAttributeNameAndValue,
    isDescendant
} from './domutils.js';

import {
    changeSpeechCircleColor
} from './circle.js';

import {
    isItGoogle,
    isKokoroTTS,
    langDetector,
    shouldApplyVoiceChange
} from './voices.js';

import {
    sleep
} from './utils.js';

import {
    saveBookmarkToStorage, getBookmarkFromStorage
} from './storage.js';












export function finishPlayback() {
  G.finalClipPlaying = false;
  G.lastItemOnPage = G.currentAudio;
  G.currentAudio = -2;
  G.canceled = true;
  outputEsimatedProgress("0.0 Sec 100% ");
  G.serverAddress?.trim() == "" && clickorendHighlightReset();
  sendMessageToBackground("paused");
  saveBookmarkToStorage(window.location.href, "");
}


export function readText(resume) {

  resetAudio();
  if (G.x == null) {
    return;
  }

  G.hasGoogleOrMobileWordBoundaryData = false;

  //quit variabless for handleTimeUpdate, resetting them here because I want it to pause highliter globally.
  resetCanQuitFlags();

  G.blnFromPlay = true;
  G.canceled = false;

  //estimated progress timer
  G.startedReadingIndex = -1;
  G.startTimer = Date.now();

  if (speechSynthesis.paused && resume) {
    speechSynthesis.resume();
    return;
  }

  // added in case G.richCaretIndex is undefined
  if (G.richCaretIndex == undefined) {
    G.richCaretIndex = 0;
  }
  G.playToggleCharIndex = 0;
  G.playToggleCharIndexNoToggle = 0;

  // if for some reason we're off by 1
  if( G.richCaretIndex > 0  ){
    if(  ! G.x.charAt( G.richCaretIndex ).match(/\s+/)  &&  ! G.x.charAt( G.richCaretIndex - 1 ).match(/\s+/)  ){
      G.richCaretIndex--;
    }
  }

  //var tarea = document.body;
  G.lastoffset = G.richCaretIndex;

  if (G.x.charAt(G.lastoffset) == "\n" || G.x.charAt(G.lastoffset) == " " ) {
    G.lastoffset++;
  }
  if (G.lastoffset == G.x.length) {
    G.lastoffset = 0;
    G.richCaretIndex = 0;
  }
  G.beforelastoffset = G.lastoffset;
  if (G.x.charAt(G.beforelastoffset) == "\n") {
    G.beforelastoffset++;
  }

  removeMultipleNodeHilights();
  if (getNextIndexThatIsNotEmpty() == false) {
    G.outputWhatIsBeingRead && console.log("No words there..");
    G.serverAddress?.trim() !=  "" && stopOrPauseSynthesis();
    
    if( G.readingFromOCR ){
      if ( !G.serverAddress || G.serverAddress.trim().length == 0 ){
        highlightOCRSubstring();
      }
    }

    G.lastParagraphs = [];
    G.canceled = true;
    console.log( "404");
    return 404;
  }

  if (G.offset < 0) {
    G.offset = G.x.length;
  }

  G.somethingHasChanged = false;
  G.sendClickCalled = 2;
  G.FirstSentenceSendClickCalled = 2;
  resetObjValues();

  let spoke = speakMessage();
  sendMessageToBackground("reading");
  window.onbeforeunload = confirmExit;
  outputEsimatedProgress("");

  st.lastPos = -1;
  st.SIH_offset = null;

  if (spoke) { // be mindfull of where you place this, it sets lastPos variable ^^ 
    highlight();
    startSlightFlicker();
  }
  
  G.audioArray = [];
  G.offsetsArray = [];
  G.LastLinkListArray = [];
  st.highLightedInx = -1;
  G.delayedClickPressed = false;
  G.lastoffset = G.offset; // has to be after highlight()
  // reset currentAudio to -1 from -2 on restart
  G.currentAudio = -1;
  st.repeatOffender = -1;
  G.pitch = 1;
  

  !G.delayedClickPressed && spoke && SynthesisSpeakMessage(SpeechSynthesisMessage, true );
  setEmergency_rescan_count( 0 );

  //start obesreving for changes.
  if( G.trackChanges && G.emergencyRescanEnabled ){
    G.ignorechanges = 0;
    // Start observing with appropriate options
    contentObserver.observe(document.body, { 
      childList: true, 
      subtree: true,
      characterData: true
    });

    setObserverCallback( setTargetBufferVariables, filterByAttributeNameAndValue, removeMultipleNodeHilights, mapIndexForHighlight, getLocationByIndex, highlight, ResetZerothDescendantLastPos );

  }
}




export function speakMessage() {


  if( G.emergencyRescanEnabled ){
    backupEmergencyRescan(); // back up the values in case we're using apply voice change and need to revert
    updateObjData();
  }

  if( G.LastLinkListArray.length > 0 && G.LinkListArray.length > 0 && G.LastLinkListArray[0] == G.LinkListArray[0] ){
  }else if( G.serverAddress && G.serverAddress.trim().length > 0 ){
    G.LastLinkListArray = G.LinkListArray.slice();
  }
  syncPlayingNodeList();

  G.LinkListArray = [];
  // make sure the bookmark only gets triggered on page refresh.
  G.pressedOnBookmarkOrPlay = true;
  changeSpeechCircleColor();

  //ignoring the \n at the start of a new msg so it doesn't G.offset highlighting by one.
  var addOne = 0;
  if (G.x.charAt(G.lastoffset + addOne) == "\n" && G.beforelastoffset != 0) {
    addOne++;
  }

  var msgStr = G.x.substring(G.lastoffset + addOne, G.offset);

  if( G.readingFromOCR ){
    if( !G.serverAddress || G.serverAddress.trim().length == 0 ){
      G.ocr.OCRdataBundle = [];
      G.ocr.OCRdataBundle.push({
        lastoffset:G.lastoffset, offset:G.offset, beforelastoffset:G.beforelastoffset
      });
      !G.ocrHasBoundaryData && highlightOCRSubstring(G.ocr.OCRx, G.ocr.OCRdata, G.lastoffset + addOne, G.offset, G.ocr.OCRrect);
    }else{
      G.ocr.OCRdataBundle.push({
        OCRdata:G.ocr.OCRdata,
        lastoffset: G.lastoffset + addOne,
        offset:G.offset,
        OCRrect:G.ocr.OCRrect
      });
    }
  }

  //G.LinkListArray - unimplemented - work in progress

  //construct linkedListArray here to do replaces on for the remainder of function calls to preserve the indexes.

  var myRes;
  myRes = getLocationByIndex(0);


  var current = G._globalLinkedListChildren[myRes.i];
  var iter = 0;

  var StartedReadingAt = G.spanxLocations[myRes.i];

  if( G.serverAddress && G.serverAddress.trim().length > 0 ){
    G.lastHilight = myRes.i;
  }else{
    let ot = whatIsTheCurrentNode(null, false, {
      i: myRes.i,
      set: true,
    });
  }
  
  //FIX IT!!!

  var tmpCharIndex = computeCharIndexAndLength(0, 0, false);  
  updateEmergency_rescan_obj(tmpCharIndex)
  for (let i = 0; i < tmpCharIndex; i++) {
    current = current.next;
  }

  while (current != null && iter < G.offset - G.lastoffset) {
    G.LinkListArray.push(current);
    current = current.next;
    iter++;
  }
  //G.onlyOnce = true;
  //G.whereWeStartedFrom = G.lastoffset + addOne;
  try {
    /*msgStr = msgStr.replace(/[<]/g,'less than');*/
    msgStr = msgStr.replace(/[\u2018\u2019]/g, "'");
    msgStr = msgStr.replace(/\u00A0/g, " ");
    //msgStr = msgStr.replace(/…/g, ".");

    if (G.readMultipleNodes) {
      let regex = new RegExp(G.spaceAlternative, "g");
      msgStr = msgStr.replace(regex, " ");

      regex = new RegExp(/\n/, "gm");
      msgStr = msgStr.replace(regex, " ");
    }
  } catch (Ex) {
    console.log(Ex);
  }

  /*var message = new SpeechSynthesisUtterance();*/

  SpeechSynthesisMessage.volume = 1;
  SpeechSynthesisMessage.rate = G.speechRate;

  let currentDetectedLang = langDetector(msgStr);
  let values = shouldApplyVoiceChange(currentDetectedLang, msgStr);
  currentDetectedLang = values.voiceChange;
  msgStr = values.msgStr;

  if (msgStr.replace("...", " ").trim().length == 0) {
    G.LinkListArray = G.LastLinkListArray;
    G.lastoffset = G.offset;
    if( G.emergencyRescanEnabled ){
      restoreEmergencyRescan();
    }
    //G.sendClickCalled++;

    if( G.serverAddress?.trim() == "" ){
      st.zerothDescendant = -1;
      st.lastPos = -1; 
    }
    
    myOnEnd(null, true);

    return false;
  }

  SpeechSynthesisMessage.pitch = 1; //G.pitch;

  SpeechSynthesisMessage.text = msgStr;

  var selectedVoice = voices[currentDetectedLang];
  if( selectedVoice ){
    SpeechSynthesisMessage.voice = voices[currentDetectedLang];
    SpeechSynthesisMessage.voiceURI = selectedVoice.voiceURI;
    SpeechSynthesisMessage.lang = selectedVoice.lang;
  }

  /*console.log(
    G.currentVoice + "\n" + selectedVoice.voiceURI + "\n" + selectedVoice.lang
  );*/
  if (G.outputWhatIsBeingRead) {
    console.log("READING:");
    console.log(msgStr);
  }

  if( G.trackChanges ){
    scanOnChange();
    setEmergency_rescan_count( 0 );
  }

  return true; 
}

export async function myOnEnd(event, empty = false) {
  G.lastBeforeLastoffset = G.beforelastoffset;
  
  await sleep(1);
  if (G.canceled == true) {
    return;
  }

  if (G.x == null) return;
  
  var moreElements = true;
  if (G._ultrafast && G.lastoffset >= G.x.length) {
    G.lastoffset = 0;
    G.beforelastoffset = 0;
    G.richCaretIndex = 0;
    let values = areThereMoreElements();
    moreElements = values.hasMore;

    if (empty == false && G.constantlyChangingContent && values.hasMore && values.values) {
      G.alldescendants = [];
      G.nodesToWords = [];
      G.wordsToNodes = [];
      G.fromEnd = true;
      let curentTarget = values.values[0];
      G._curentTarget = curentTarget;
      Array.isArray(curentTarget) && (G._curentTarget = curentTarget[0].parent);
    }
    mapIndexForHighlight();

  }


  
  if ((G.lastoffset < G.x.length && !G._ultrafast) || (G._ultrafast && moreElements)) {
    G.beforelastoffset = G.lastoffset;
    if (G.x.charAt(G.beforelastoffset) == "\n") {
      G.beforelastoffset++;
    }

    if (getNextIndexThatIsNotEmpty() == false) {
      if (G._ultrafast) {
        G.lastoffset = 0;
        G.beforelastoffset = 0;
        G.richCaretIndex = 0;
        mapIndexForHighlight();
        if (getNextIndexThatIsNotEmpty() == false) {
          G.outputWhatIsBeingRead && console.log("No G._ultrafast words there.");

          if (G.serverAddress?.trim() && !G.usePopupServer) {
            G.finalClipPlaying = true;   // finish when the clip ends
            G.tailRemapped = true;       // G.x no longer holds this clip's text
          } else {
            G.lastItemOnPage = G.currentAudio;
            G.currentAudio = -2;
            G.canceled = true;
            sendMessageToBackground("paused");
            G.lastParagraphs = [];
            if (!G.serverAddress || G.serverAddress.trim().length == 0) {
              clickorendHighlightReset();
              togglePlayButton();
            }
            saveBookmarkToStorage(window.location.href, "");
          }
          if (G.queueTheHighlight != "") {
            highlightFromPlayAudio(G.queueTheHighlight, true);
            G.queueTheHighlight = "";
          }
        
          return;
        }
      } else {
        G.lastItemOnPage = G.currentAudio;
        G.currentAudio = -2;

        G.canceled = true;
        sendMessageToBackground("paused");
        
        G.outputWhatIsBeingRead && console.log("No words there.");
        if (G.serverAddress?.trim() && !G.usePopupServer) {
          G.finalClipPlaying = true;
        } else {
          G.lastItemOnPage = G.currentAudio;
          G.currentAudio = -2;
          G.canceled = true;
          sendMessageToBackground("paused");
          G.lastParagraphs = [];
        }
        if (G.queueTheHighlight != "") {
          highlightFromPlayAudio(G.queueTheHighlight);
          G.queueTheHighlight = "";
        }
        return;
      }
    }

    if (G.offset < 0) {
      G.offset = G.x.length;
    }

    let spoke = speakMessage();
    sendMessageToBackground("reading");
    //check if elements are already highlighted

    
    if( empty == true ){
      G.offsetsArray.shift();
    }

    if( G.serverAddress?.trim() != "" && G.spanidOfAlldescendants ){
        G.offsetsArray.push({
        offset: G.offset,
        lastoffset: G.lastoffset,
        beforelastoffset: G.beforelastoffset
      });    

      let localTmpDoc = G.alldescendants[G.spanidOfAlldescendants[getLocationByIndex(0).i]] 
      if (G.oncePerPage && G.autoReadContainer != null && G.nextTrigger.trim().length > 0) {
        let outOfBounds = !isDescendant(G.autoReadContainer[0], localTmpDoc);
        if( G.blnFromPlay && outOfBounds ){
          G.oncePerPage = false;
        }else if (outOfBounds) {
          if( G.usePopupServer){
            // tells the popup to avoid playing the last audio
            sendMessageToBackground("readx should pause fromContent");
          }
        }
        G.blnFromPlay = false;
      }
    }


    if (needsHighlighting() || isItGoogle()) {

      if( G.serverAddress && G.serverAddress.trim().length > 0 ){

      }else{
        spoke && highlight();
      }
    } else {
      G.oldBoundIndex = -5;
    }
    getEstimatedProgress();

    if( !isKokoroTTS()  ){ 
      G.richCaretIndex = G.lastoffset;  // used when the TTS has on boundary event
    }
    
    G.lastoffset = G.offset;
    !G.delayedClickPressed && spoke && SynthesisSpeakMessage(SpeechSynthesisMessage);
    G.delayedClickPressed = false;

    
  }else if (G.serverAddress?.trim() && !G.usePopupServer) {
    // The last clip has only just started. Finish when it ends (handleAudioEnd).
    G.finalClipPlaying = true;
  }else {
    finishPlayback();  
  }


  if( G.queueTheHighlight != "" ){
    highlightFromPlayAudio( G.queueTheHighlight );
    G.queueTheHighlight = "";
  }
}



//is called  after replace text is changed, or when server audio is streaming because it's easier to do the logic here, meh.
export function playAfterOptionsUpdate() {

  //last highlight for first selected element
  G.whereDidweResume = G.lastParagraphcharIndex; //G.spanxLocations[G.lastHilight];
  let myRCI = G.richCaretIndex - G.whereDidweResume;
  pause();
  removeMultipleNodeHilights();

  if (G.lastParagraphs?.length > 0) {
    G._curentTarget = G.lastParagraphs[G.lastParagraphs.length - 1];
    updateIndexes(10, true);
    
    if( !G.serverAddress || G.serverAddress.trim().length == 0 ){
      G.richCaretIndex = myRCI;
    }
    if (readText() == 404) {
      G.richCaretIndex = 0;
      readText();
    }
  }
}

export function reloadBookmark() {
  // 1. Stop playback. Don't use pause(): it saves a bookmark and adds a "..." button.
  G.canceled = true;
  if (G.readingFromOCR) resetOCR();
  stopOrPauseSynthesis();
  resetAudio();
  contentObserver.disconnect();
  sendMessageToBackground("paused"); // also clears onbeforeunload and the wake lock
  st.pendingText = null;

  // 2. Restore the DOM first, because the bookmark is matched against exact text node values
  clickorendHighlightReset();
  removeOverflowElments();

  // 3. Restore the tab title if progress text was added to it
  if (G.originalTitle && document.title.endsWith(G.originalTitle)) {
    document.title = G.originalTitle;
  }

  // 4. Reset to fresh-load values
  Object.assign(G, {
    bookmarkString: "",
    pressedOnBookmarkOrPlay: false,
    oncePerPage: false,
    autoReadContainer: null,
    x: undefined,
    alldescendants: [],
    _ultra_descendants: [],
    _ultra_index: 0,
    _ultra_xLength: 0,
    _ultra_xLengthRead: 0,
    _ultra_xLengthBuffer: 0,
    _ultra_lastRect: null,
    _ultra_lastRectNode: null,
    _curentTarget: undefined,
    resumeFromTarget: 0,
    richCaretIndex: 0,
    offset: 2,
    lastoffset: 0,
    beforelastoffset: 0,
    lastBeforeLastoffset: 0,
    playToggleCharIndex: 0,
    playToggleCharIndexNoToggle: 0,
    lastParagraphs: [],
    lastParagraphcharIndex: 0,
    lastDoc: undefined,
    docsFirstChild: undefined,
    childsNodeValue: undefined,
    myHilightSpan: undefined,
    spanxLocations: [],
    LinkListArray: [],
    LastLinkListArray: [],
    offsetsArray: [],
    originalTitle: "",
    currentAudio: -1,
    lastItemOnPage: -2
  });
  st.allEventNodes = [];
  st.lastPos = -1;
  st.drag?.updateDragged(false);

  // 5. Reset the circle color, since changeSpeechCircleColor() toggles based on it
  if (st.speechCircle) {
    st.speechCircle.style.transition = "none";
    st.speechCircle.style.backgroundColor = "#2196F3";
  }

  getBookmarkFromStorage(window.location.href);
}