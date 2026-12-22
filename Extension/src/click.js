import {
    G
} from './globalvars.js';

import {
    clickorendHighlightReset,
    removeMultipleNodeHilights,
    removeMyHighlight,
    unHilight
} from './highlight.js';

import {
    st
} from './contentstate.js';

import {
    autoClickToStart
} from './presets.js';

import {
    callReplace,
    findShadowChild,
    mapIndexForHighlight,
    recurseAndAdd,
    updateIndexes
} from './scan.js';

import {
    resetOCR
} from './ocr.js';

import {
    isItHidden,
    traverseIsEditable
} from './domutils.js';

import {
    togglePlayButton
} from './audio.js';

import {
    autoPlayThisSite,
    sendMessageToBackground,
    stopOrPauseSynthesis
} from './helpers.js';

import {
    readText
} from './reading.js';

export function delayedClick(btn) {
  setTimeout(function () {
    if (G.nodesToWords) {
      removeMultipleNodeHilights();
    }
  }, 500);

  setTimeout(function () {
    st.siteBeforeClick = window.location.href;
    btn.click();
    readFromUnchangingPage();
  }, 1000);
}


//added this code to read if the page doens't change, might want to check if the url changed.
export function readFromUnchangingPage(){
  console.log("auto read");
  setTimeout(function () {
    if( st.siteBeforeClick != window.location.href ){
      G.pressedOnBookmarkOrPlay = false;
      autoClickToStart(G.urlDataArray[0].website, G.urlDataArray[0].nt, G.urlDataArray[0].text);
    }
  }, 3000);

}



export function IsLink(curNode, isDoubleClick = false) {
  if (G.canceled == false) {
    return false;
  }

  var loopCount = 0;
  while (curNode) {
    var tag = curNode.tagName;
    var lcTag = "";
    tag && (lcTag = tag.toLowerCase());
    loopCount++;
    if (loopCount >= 10 || lcTag === "body" || lcTag === "html") {
      break;
    }
    if (
      "textarea" === lcTag ||
      "button" === lcTag ||
      "input" === lcTag ||
      lcTag == "a" ||
      (isDoubleClick == false && curNode.nodeType < 3 && curNode.hasAttribute("onclick"))
    ) {
      return true;
    } else {
      if (curNode) curNode = curNode.parentNode;
    }
  }
  return false;
}

export function clickHandler(evnt) {
  //loadDelayedPresets();
  if (G.canClick == false || evnt.target == st.speechCircle) {
    return;
  }

  if (Math.abs(evnt.pageX - st.xloc) > 10 || Math.abs(evnt.pageY - st.yloc) > 10) {
    return;
  }
    try {
      if (G.canceled == false) {
        if( G.listenForShiftKey && !st.isShiftKeyDown ){
          return;
        }

        if( !G.readingFromOCR ){
          sendClick(evnt);
        }
        
      } else {
        chrome.storage.local.get(
          {
            onOff: "on",
            isPlaying: "off",
          },
          function (data) {
            if (data.onOff !== "off" && data.isPlaying == "off") {
              st.drag?.updateDragged(false);
            
              if( G.listenForShiftKey && !st.isShiftKeyDown ){
                return;
              }
              
              if (evnt.type == "dblclick") {
                G.allowEditableScan = false;
                if (IsLink(evnt.target, true) == false) {
                  if (hasSelection() && getWordClicked() != null) {
                    sendClick(null, window.getSelection().anchorNode.parentNode);
                  } else {
                    sendClick(evnt);
                  }
                }
                G.allowEditableScan = false;
              } else {
                if (G.useDoubleClick == false) {
                  sendClick(evnt);
                }
              }
            }
          }
        );
      }
    } catch (Ex) {
      console.log(Ex);
    }
}

export function fillEventNodes(evnt) {
  st.allEventNodes = [];

  var elms = document.elementFromPoint(evnt.x, evnt.y);
  if (elms) {
    recurseAndAdd(elms, st.allEventNodes);
  }

  elms = document.elementsFromPoint(evnt.x, evnt.y);
  if (elms && elms.length > 1) {
    recurseAndAdd(elms[1], st.allEventNodes);
  }
  /*if (evnt.path) {
    for (var i = 0; i < evnt.path[0].childNodes.length; i++) {
      allEventNodes.push(evnt.path[0].childNodes[i]);
    }
  }*/

  for (var i = 0; i < evnt.target.childNodes.length; i++) {
    recurseAndAdd(evnt.target.childNodes[i], st.allEventNodes);
  }
}

export function findTrigger(searchThrough = G.alldescendants) {
  var trigger = -1;

  if (searchThrough == null || !G.alldescendantsToSpanid) {
    return trigger;
  }

  loop1: for (var i = 0, max = searchThrough.length; i < max; i++) {
    for (var j = 0, maxyy = st.allEventNodes.length; j < maxyy; j++) {
      if (st.allEventNodes[j] === searchThrough[i] && G.alldescendantsToSpanid[i] != -1) {
        G.alldescendantsToSpanid[i] && (trigger = G.alldescendantsToSpanid[i]);
        !G.alldescendantsToSpanid[i] && (trigger = i);
        break loop1;
      }
    }
  }

  return trigger;
}

export function shouldDeepScan() {
  if (G._ultrafast == true && findTrigger(G._ultra_descendants) != -1) {
    G._ultra_index = 0;
    G._ultra_xLengthRead = 0;
    // resetting the buffer on deepScan because
    //we start from 0 and G.rescan all
    //without map Nodes From Root Val
    G._ultra_xLengthBuffer = 0;
    G._ultra_lastRect = null;
    return false;
  }
  return true;
}

export function hasSelection() {

  if( G.readingFromOCR == true ){
    resetOCR();
    return false;
  }

  /* if the selector was dragged return false */
  if (st.drag?.wasDragged == true) {
    return false;
  }

  let selection = window.getSelection();
  if (
    (selection && selection.rangeCount > 0) ||
    (selection.focusNode != null && selection.anchorNode != null && selection.getRangeAt(0).startOffset == 0 && selection.getRangeAt(0).endOffset == 0)
  ) {
    if (
      selection.anchorNode != null &&
      Math.abs(selection.getRangeAt(0).startOffset - selection.getRangeAt(0).endOffset) == 0 &&
      selection.anchorNode.nodeValue == null
    ) {
      //look for shadowroot since the nodevalue is null
      if (selection.anchorNode.nodeValue == null) {
        selection = findShadowChild(selection.anchorNode, selection);
      }

      /* prevents it from starting from 0th location if it's paused */
      if (!G.myHilightSpan) {
        return true;
      }
    }

    var range = selection.getRangeAt(0);
    if (Math.abs(range.endOffset - range.startOffset) > 0) {
      return true;
    }
  }
  return false;
}

export function compareSelectionPosition(selection) {
  let position = selection.anchorNode.compareDocumentPosition(selection.focusNode);
  if (position == 2) {
    return 1;
  }
  return 0;
}


/*gets the index of the selected word*/
export function getWordClicked() {
  let selection = window.getSelection();

  if (
    (selection && selection.rangeCount > 0) ||
    (selection.anchorNode != null && selection.getRangeAt(0).startOffset == 0 && selection.getRangeAt(0).endOffset == 0)
  ) {
    //look for shadowroot since the nodevalue is null
    if (selection.anchorNode.nodeValue == null) {
      selection = findShadowChild(selection.anchorNode, selection);
    }
    var range = selection.getRangeAt(0);

    var tmpNodex = [selection.anchorNode, selection.focusNode];
    var node = tmpNodex[compareSelectionPosition(selection)];
    var startOffset = range.startOffset;

    st.allEventNodes = [];
    st.allEventNodes.push(node);
    /*allEventNodes.push(selection.anchorNode);
    allEventNodes.push(selection.focusNode);*/

    if ((G.doc != null && isHilightSpan(node)) || isHilightSpan(selection.focusNode)) {
      st.allEventNodes = [];
      st.allEventNodes.push(G.doc.firstChild);
      startOffset = 0;
    }

    /*adjust for the original string if it has multiple repeating spaces*/
    if (node && node.textContent && node.textContent.length > 0) {
      var totalStr = node.textContent.substring(0, startOffset);
      var L1 = totalStr.length;
      totalStr = callReplace(totalStr);
      var L2 = totalStr.length;
      startOffset = startOffset - (L1 - L2);
    }

    var word_regexp = /\s+/;
    let trigger = findTrigger();

    if (node.textContent == "" && trigger < 0) {
      return null;
    }

    if (trigger >= 0 && startOffset > 0) {
      while (trigger >= 0 && startOffset > 0 && !totalStr.charAt(startOffset).match(word_regexp)) {
        startOffset--;
      }
      if (totalStr.charAt(startOffset).match(word_regexp)) {
        startOffset++;
      }

    }

    G.richCaretIndex = G.spanxLocations[trigger] + startOffset;
    if (G.readMultipleNodes && G.nodesToWords) {
      G.richCaretIndex = G.nodesToWords[G.richCaretIndex];
    }

    return node;
  }

  return null;
}

export function findElementByYCoordinateInsideEventNode(my_py) {
  try {
    for (var i = 0; i < st.allEventNodes.length; i++) {
      var textNode = st.allEventNodes[i];
      var range = document.createRange();
      range.selectNodeContents(textNode);
      var domRect = range.getClientRects();

      if (domRect.length > 0) {
        if (domRect[0].bottom > my_py) {
          var tmp = st.allEventNodes[i];

          let evntRect = st.allEventNodes[0].parentNode.getBoundingClientRect();
          if (evntRect.height != 0 && evntRect.bottom < domRect[0].bottom && st.allEventNodes[0].nodeValue.replace(/\s{2,}/, " ") != " ") {
            tmp = st.allEventNodes[0];
          }

          if (!isItHidden(tmp)) {
            st.allEventNodes = [];
            st.allEventNodes.push(tmp);
            return tmp;
          }
        }
      }
    }
  } catch (e) {
    return undefined;
  }
}



export function sendClick(evnt, curentTarget = null, attempts = 0) {
  if (attempts == 0) {
    if (evnt != null) {
      /*if it's a link, don't read it*/

      if( G.allowEditableScan && traverseIsEditable( evnt.target ) ){
        return;
      }

      if (evnt.type != "dblclick" && IsLink(evnt.target) ) {
        return;
      }
      fillEventNodes(evnt);
      curentTarget = findElementByYCoordinateInsideEventNode(evnt.y);

      if (curentTarget != undefined) {
        evnt = null;
        clearSelection();
      }
    } else if (curentTarget != null && curentTarget[0] != "bookmark") {

      if( G.allowEditableScan && traverseIsEditable( curentTarget ) ){
        return;
      }

      st.allEventNodes = [];
      for (var i = 0; i < curentTarget.length; i++) {
        recurseAndAdd(curentTarget[i], st.allEventNodes);
      }
      let tmpTarget = findElementByYCoordinateInsideEventNode(G.py);
      if (tmpTarget == undefined) {
        curentTarget = st.allEventNodes[0];
      } else {
        curentTarget = tmpTarget;
      }
    }

    if (Array.isArray(curentTarget) && curentTarget[0] == "bookmark") {
      curentTarget = curentTarget[0];
    }
  }

  if (hasSelection()) {
    let tar = getWordClicked();
    tar && (curentTarget = tar);
  }

  let trigger = findTrigger();
  if (curentTarget == "bookmark" && G._ultra_descendants && G._ultra_descendants[0] != null) {
    trigger = 0;
  }
  if (curentTarget != "bookmark") {
    G.bookmarkString = "";
  }

  if (!curentTarget && evnt != null) {
    curentTarget = evnt.target;
  }

  var match = isHilightSpan(curentTarget);

  if (G.rescan && attempts == 0 && st.dialogIsOpen == false && G.canceled == true && match == false) {
    trigger = -1;
  }


  if (st.dialogIsOpen == false && trigger == -1 && G.canceled == true && match == false) {
    if (attempts == 0 && (curentTarget != null || G.x == null)) {
      G._curentTarget = curentTarget;
      Array.isArray(curentTarget) && (G._curentTarget = curentTarget[0]);
      if (G.rescan || shouldDeepScan()) {
        updateIndexes(10, true); /* double tap to G.rescan*/
      } else {
        removeMyHighlight(); // Possible fix for it eating sentences
        mapIndexForHighlight();
      }
      sendClick(evnt, curentTarget, 1);
      return;
    }
  }

  if ((evnt && curentTarget.id.indexOf("ttsh") >= 0) || match) {
    togglePlayButton();
  } else {
    if (G.canceled == true && !evnt && hasSelection() && getWordClicked()) {
      togglePlayButton();
      return;
    }
    if (G.canceled == true && trigger >= 0) {
      stopOrPauseSynthesis();
      clickorendHighlightReset();
      G.richCaretIndex = G.spanxLocations[trigger];
      if (G.readMultipleNodes && G.nodesToWords) {
        G.richCaretIndex = G.nodesToWords[G.richCaretIndex];
      }
      readText();
      clearSelection();
    } else if (G.canceled == false) {
      G.canceled = true;
      unHilight();
      stopOrPauseSynthesis();
      sendMessageToBackground("paused");
      clickorendHighlightReset();
      clearSelection(); /* here to clear the selection on pause*/
      
      if(G.playingInPopup){
        sendMessageToBackground("paused from pause");
      }
    }
  }
}

export function clearSelection() {
  window.getSelection().removeAllRanges(); /* here to clear the selection on pause*/
}

export function isHilightSpan(curentTarget) {
  if (G.myHilightSpan && curentTarget && curentTarget.parentNode) {
    if (
      curentTarget === G.myHilightSpan ||
      curentTarget.parentNode === G.myHilightSpan ||
      (curentTarget.parentNode && curentTarget.parentNode.parentNode === G.myHilightSpan)
    ) {
      return true;
    }
  }

  return false;
}





export function spaceBarWasPressed() {
  chrome.storage.local.get({ onOff: "on", isPlaying: "off" }, function (data) {
    st.drag?.updateDragged(false); /* set dragged to false because it shouldn't be true at this point*/
    if (data.onOff !== "off" && data.isPlaying == "off") {
      /* start playback from object */
      if (hasSelection()) {
        if( G.playPauseShortcutKey.trim().toLowerCase()  !== "space" ){
          G.allowEditableScan = false;
        }
        sendClick(null, window.getSelection().anchorNode.parentNode);
        G.allowEditableScan = true;
      } else if (autoPlayThisSite(false)) {
        G.allowEditableScan = false;
        sendClick(null, autoPlayThisSite());
        G.allowEditableScan = true;
      } else {
        togglePlayButton();
      }
    }
  });
}

export function processClickEventFromMessage(i, toggle) {
  if (G.canceled == false || (toggle && G.lastDoc != null)) {
    togglePlayButton();
  } else {
    let target = [];
    target.push(G._ultra_descendants[i].parentNode);
    sendClick(null, target);
  }
}