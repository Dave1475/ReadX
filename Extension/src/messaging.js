import {
    clickHandler,
    hasSelection,
    processClickEventFromMessage,
    sendClick
} from './click.js';

import {
    hideElement,
    hideOCRElement,
    initSpeecCircle,
    showElement,
    showOCRElement
} from './circle.js';

import {
    G
} from './globalvars.js';

import {
    pause
} from './audio.js';

import {
    clickorendHighlightReset,
    contactServerHighlight,
    highlightCurrentText,
    highlightFromPlayAudio,
    myOnBoundary,
    removeMultipleNodeHilights
} from './highlight.js';

import {
    st,
    updating
} from './contentstate.js';

import {
    parsePiperData
} from './delimiterallignment.js';

import {
    inIframe,
    sendMessageToBackground,
    trimmer
} from './helpers.js';

import {
    myOnEnd
} from './reading.js';

import {
    loadDelayedPresets,
    loadPresets
} from './presets.js';

import {
    setTargetBufferVariables
} from './scan.js';

import {
    checkAllParents
} from './domutils.js';

import {
    randomNumber
} from './utils.js';

import {
    showOCRreader
} from './ocrgate.js';

import {
    clearMasks,
    mouselistener
} from './selectionmask.js';

export function handleRuntimeMessage(request, sender, sendResponse) {
  /*console.log(
    sender.tab
      ? "from a content script:" + sender.tab.url
      : "from the extension"
  );*/

  if( request?.type == "CAPTURE_VISIBLE" || request?.type == "APPEND_TEXT" || request?.type == "OCR_RESULT_INTERNAL" ){
    return;
  }

  if (request.action === "getSelection") {
    const selection = window.getSelection().toString();
    if (selection.trim() !== "") {
      sendResponse({ text: selection });
    }
    return true;
  }
  

  if (request?.action == "togglePlay" ){
    if (hasSelection()) {

      initSpeecCircle( true );
      // plays selection in iFrame from event sent from the main page
      sendClick(null, window.getSelection().anchorNode.parentNode);
    }
    return;
  }

  if (request.toSay == "readx tts failed") {
    pause();
    return;
  }
  if (request.toSay == "readx popup closed") { 
    //pause button something something? Should on fire if the current tab was playing from popup
    if( G.playingInPopup ){
      pause();
    }
    return;
  }

  if (request.toSay == "readx clickorendHighlightReset") {
    clickorendHighlightReset();
    return;
  }
  
  if (request.toSay == "readx highlight") {
    contactServerHighlight();
    return;
  }

  if ( request.toSay?.note == "highlightCurrentText" ){
    let passedID = request.toSay?.data?.greeting?.myID;
    if( G.canceled == false || ( passedID && G.readx_identification == passedID ) ){
      st.popUpHasBoundryData = true;
      let data = request.toSay?.data.greeting;
      highlightCurrentText(data.charIndex, data.charLength);
    }
    return;
  }

  if (request.toSay?.note == "parseMyData" ){
    if(  G.canceled == false && G.x !== undefined && G.x !== "" ){

      let data = request.toSay?.data;
      let result = parsePiperData( data.errorData, data.text );
      setTimeout(() => {
        sendMessageToBackground( { msg:"myparsedData", result:result, localCurrentAudio:data.localCurrentAudio });
      }, 100);
    }
    return;
  }

  if (request.toSay?.note == "readx highlightFromPlayAudio") {

    let passedID = request.toSay?.text?.myID;
    if( passedID && G.readx_identification == passedID ) {
      if( request.toSay?.text?.urgent == true ){
        G.fromPopUp = true;
        highlightFromPlayAudio(request.toSay?.text.value);
      }else{
        G.fromPopUp = true;
        G.queueTheHighlight = request.toSay?.text.value;
      }
    }
    return;
  }

  if (request.toSay == "on end") {
    myOnEnd();
    return;
  }
  if (request.onBoundary != null) {
    if (G.canceled == false) {
      let vars = request.onBoundary.split(" ");
      myOnBoundary({
        charIndex: parseInt(vars[0]),
        charLength: parseInt(vars[1]),
      });
    }
    return;
  }

  let requestmsg = request?.greeting;

  if (typeof requestmsg !== "string"){
    return;
  }

  if ( requestmsg &&  requestmsg.match(/\[url\]=>/gim)) {
    let tmp = request.greeting.split("[url]=>");
    requestmsg = tmp[0];
    G._currentURL = tmp[1];
  }

  if (requestmsg == "update") {
    if (updating == 0) {
      loadDelayedPresets();
      /*updateIndexes();*/
      /*might not be needed with double tap in play*/
    }
    sendResponse(true); // this seems like it lags the thing
  } else if (requestmsg.match(/readx extramessage/gim)) {
    handleExtraMessage( requestmsg );
  } else if (requestmsg == "update readx") {
    loadPresets();
  } else if (requestmsg === "readx save update") {
      // only proceed if we're on G.ocr-index.html
      if (/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
        loadPresets();
        // handle "save update" for G.ocr-index
      }
  } else if (requestmsg.match(/to content readx ocrtoggle/gim ) ){

    const fromMobile = /mobile/i.test(requestmsg);

    console.log( "from mob: " + fromMobile );
    if( !inIframe() ){
      showOCRreader( fromMobile );
    }
    return;

  } else if (requestmsg.match(/readx select/gim)) {
    //spacetoplay autoplay
    // apply mask
    if (!inIframe()) {

      if (/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
        return;
      }

      if (requestmsg.match(/spacetoplay/gim)) {
        G.requestType = 0;
      } else if (requestmsg.match(/autoplay/gim)) {
        G.requestType = 1;
      }

      if (requestmsg.match(/nothing/gim)) {
        window.removeEventListener("mousemove", mouselistener);
        window.removeEventListener("touchmove", mouselistener);
        clearMasks();
      } else {
        window.addEventListener("mousemove", mouselistener);
        window.addEventListener("touchmove", mouselistener);
      }
    }
  } else if (requestmsg == "play-selection") {
    if (hasSelection()) {
      // plays selection in iFrame from event sent from the main page
      sendClick(null, window.getSelection().anchorNode.parentNode);
    }
  } else if (requestmsg == "it's on") {
    /*sendResponse({ farewell: "goodbye" });*/
    /*updateIndexes(5000, true);*/
    if (st.firstCallFromLoaded == false) {
      st.firstCallFromLoaded = true;
    }
    loadPresets();
    st.extentionIsOn = true;
    /*G.alldescendants = [];
    mapIndexForHighlight();*/
    st.addonisEnabled = true;
  } else if (requestmsg == "it's off") {
    st.extentionIsOn = false;
    hideElement(st.speechCircle);
    hideOCRElement();
  } else if (requestmsg == "off was pressed") {
    st.extentionIsOn = false;
    hideElement(st.speechCircle);
    hideOCRElement();
  } else if (requestmsg == "on was pressed") {
    chrome.storage.local.get({ slideValue: false }, function (items) {
      if (items.slideValue == true) {
        showElement(st.speechCircle);
      }
      showOCRElement();
    });
    if (inIframe()) {
      document.addEventListener("click", clickHandler);
      document.addEventListener("dblclick", clickHandler);
    }
    st.extentionIsOn = true;
  } else {
    /*sendResponse({ farewell: "goodbye" });*/
    /*if (G.canceled == false) {
      clickorendHighlightReset();
      G.lastDoc = null;
      pause();
      addonisEnabled = false;
    }*/
  }
}

function handleExtraMessage(requestmsg){

    var id = /(?<=<id:>)\d+/;
    let passedValue = requestmsg.match(id);
    if (passedValue && passedValue[0] != G.myHandle) {
      return;
    }

    var resumeFrom = /(?<=<words:>).+/;
    let resumeStr = requestmsg.match(resumeFrom);
    var reg = null;

    if (resumeStr) {
      reg = new RegExp(resumeStr[0], "gmi");
    }

    if (G.canceled == true && ((passedValue && reg) || G._ultra_descendants.length == 0)) {
      removeMultipleNodeHilights();
      G.alldescendants = [];
      setTargetBufferVariables();
    }

    let wholeStr = "";
    for (let i = 0; i < G._ultra_descendants.length; i++) {
      if (checkAllParents(G._ultra_descendants[i])) {
        continue;
      }
      if (!passedValue) {
        let tmpStr = G._ultra_descendants[i].nodeValue;
        if (trimmer(tmpStr).length > 0) {
          wholeStr += tmpStr.trim() + " ";
          wholeStr = wholeStr.replace(/\s{2,}/g, " ");
          if (wholeStr.length > 300) {
            i = G._ultra_descendants.length + 1;
          }
        }
      }
      if (passedValue && passedValue[0] == G.myHandle) {
        if (resumeStr && reg) {
          if (G._ultra_descendants[i].nodeValue != null && G._ultra_descendants[i].nodeValue.match(reg)) {
            processClickEventFromMessage(i, false);
            return;
          }
        } else {
          processClickEventFromMessage(i, true);
          return;
        }
      }
    }

    if (resumeStr && reg && G.canceled == false) {
      processClickEventFromMessage(null, true);
    }

    wholeStr = wholeStr.replace(/\s{2,}/g, " ");
    if (!passedValue && wholeStr.trim().length > 40) {
      if (!/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
        if (G.myHandle == null) {
          G.myHandle = randomNumber();
        }

        let msg = "ID: " + G.myHandle + "\n" + wholeStr.trim();
        sendMessageToBackground("readx replytoextramessage" + msg + "\n");
      }
    }
}
