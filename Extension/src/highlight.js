import {
    st,
    SpeechSynthesisMessage,
    voices
} from './contentstate.js';

import {
    G
} from './globalvars.js';

import {
    getEstimatedProgress
} from './estimatedprogress.js';

import {
    highlightOCRSubstring
} from './ocr.js';

import {
    isItGoogle,
    isKokoroTTS
} from './voices.js';

import {
    createSpan,
    hasWhiteSpaceStyle,
    isDescendant,
    partialNode,
    setInheritColor,
    traverseTagName,
    wrap
} from './domutils.js';

import {
    debugOutput
} from './presetparsers.js';

import {
    inIframe,
    trimmer
} from './helpers.js';

import {
    calculateTotalHeight,
    getOtteranceColor
} from './colors.js';

import {
    getPlayingSession,
    pause,
    syncPlayingNodeList
} from './audio.js';

import {
    delayedClick
} from './click.js';

import {
    findSentence
} from './sentencesplit.js';

export function ResetZerothDescendantLastPos(){
    st.zerothDescendant = -1;
    st.lastPos = -1;
}



function chosenNodeList() {
  const playingSess = getPlayingSession();
  if (playingSess && playingSess.nodeList && playingSess.nodeList.length > 0) return playingSess.nodeList;
  if (G.serverAddress && G.serverAddress.trim().length > 0 && G.LastLinkListArray.length > 0) return G.LastLinkListArray;
  return G.LinkListArray;
}

export function highlightCurrentText(charIndex, charLength) {
  const localListArray = chosenNodeList();
  let adjustedIndex = charIndex;
  let adjustedLength = charLength;

  const currentChar = localListArray[adjustedIndex]?.data;
  if ((currentChar === "\n" || currentChar === " ") &&
      adjustedIndex + 1 < localListArray.length &&
      localListArray[adjustedIndex].extra?.nodeIndex !== localListArray[adjustedIndex + 1]?.extra?.nodeIndex) {
    adjustedIndex++;
    adjustedLength--;
  }

  removeOverflowElments();
  const firstNodeIndex = localListArray[adjustedIndex]?.extra?.nodeIndex;
  findNode(firstNodeIndex, 0, false);
  yellowHighlight("yellow", adjustedIndex, adjustedLength, G.lastDoc);
  getEstimatedProgress();
}



//////////////////////////////////////
////////////////////////////////////////

export function lookForDoc(){

  if (!G.lastDoc) return false;
  return st.allSelectedNodes.some(node => node.dom.firstChild === G.lastDoc.firstChild);

}

export function updateDocBasedOnIndex( myIndx, itterator = 0 ){

  let docNodeIndex = 0;
  if( myIndx != null){
    docNodeIndex = chosenNodeList()[myIndx].extra?.nodeIndex;
  }

  for( var i = 0; i < G.docInecies.length; i++){
    lookingfor = docNodeIndex + itterator 
    if(G.docInecies[i].id == lookingfor){
      //G.lastHilight=lookingfor;
      G.lastDoc = st.allSelectedNodes[i].dom;
      return lookingfor;
    }
  }
  return -1;
}

export function contactServerHighlight(){
  var firstOffsets = G.offsetsArray.shift(); 
  st.SIH_offset = firstOffsets;

  if( st.SIH_offset == undefined ){
    return;
  }
  
  try{
    st.highLightedInx = -1;
    if ( st.lastPos == -1 || shouldIHighlight(st.SIH_offset) ) {
      highlight( G.autoscroll, firstOffsets.offset, firstOffsets.lastoffset, firstOffsets.beforelastoffset ); //push it.
    }else{
      console.log("NO need to highlight");
    }


  }catch( error ){ console.log('Error:', error);}
}

export function shouldIHighlight( arry){
  if( !arry ){
    return true;
  }
  return ( needsHighlightTest(arry.offset, arry.lastoffset, arry.beforelastoffset ) != st.lastPos || st.zerothDescendant !== G.alldescendants[0] );
}

export function highlightFromPlayAudio( text, override = false ){

if (G.readingFromOCR) {
  if (G.ocr.OCRdataBundle.length >= 1) {
    const item = G.ocr.OCRdataBundle.shift();
    highlightOCRSubstring(G.ocr.OCRx, item.OCRdata, item.lastoffset, item.offset, item.OCRrect);
  }
  return false;
}
  if( st.popUpHasBoundryData ){
    if( override || G.canceled == true  ){
      let localListArray = G.LinkListArray;
      localListArray = G.LinkListArray;
      G.LastLinkListArray = localListArray;
      syncPlayingNodeList();
    }
  }

  st.IHasBoundryData = false;
  if (G._audio?.[G.currentAudio]?.piperData?.length > 0) {
    st.IHasBoundryData = true;
    return false;
  }

  if( st.popUpHasBoundryData ){
    return false;
  }


  if( isKokoroTTS() ){ // used to check if running or override but won't need that if we pass id to popup
    let myIndx = 0; 
    let myLength = text.trimEnd().length;
    let localListArray = G.LinkListArray;

    if( G.LastLinkListArray.length === 0 ){
      G.LastLinkListArray = localListArray;
      syncPlayingNodeList();
    }else{
      localListArray = G.LastLinkListArray;
    }

    if( override || G.canceled == true ){
      localListArray = G.LinkListArray;
      G.LastLinkListArray = localListArray;
      syncPlayingNodeList();
    }

    if( localListArray[0]?.data == '\n' || localListArray[0]?.data == ' ' ){
      myIndx++;  
      myLength--;
    }
    //called faterwards
    //G.LastLinkListArray = G.LinkListArray.slice();

    removeOverflowElments();
    let firstNodeIndex = localListArray[myIndx].extra?.nodeIndex;
    findNode(firstNodeIndex, 0, false);
    try{
      yellowHighlight("yellow", myIndx, myLength, G.lastDoc);
      getEstimatedProgress();
    }catch (error) {
      console.error('Error:', error);
    }
  }

}



export function startSlightFlicker() {
  try {
    if (G.yellowHighlightOnly && st.allSelectedNodes && st.allSelectedNodes.length > 0) {
      var oldStyle = [];
      for (let i = 0; i < st.allSelectedNodes.length && i < 100; i++) {
        if (st.allSelectedNodes[i].dom instanceof HTMLElement) {
          oldStyle.push(st.allSelectedNodes[i].dom.style.boxShadow);
          st.allSelectedNodes[i].dom.style.boxShadow = "0px 3px 8px rgba(174,203,250, 0.54)";
          st.allSelectedNodes[i].dom.style.transition = "0.3s ease-in-out";
        }
      }

      setTimeout(function () {
        for (let i = 0; i < st.allSelectedNodes.length && i < 100; i++) {
          if (st.allSelectedNodes[i].dom instanceof HTMLElement) {
            st.allSelectedNodes[i].dom.style.boxShadow = oldStyle[i];
            st.allSelectedNodes[i].dom.style.transition = "0.3s ease-in-out";
          }
        }
      }, 600);
    }
  } catch (ex) {
    console.log(ex);
  }
}







export function delayedScroll(y) {
  G.scrollLocation = y;
  const scrollY = window.scrollY || window.pageYOffset;
  if (Math.abs(scrollY - y) > 1) {
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}







export function unHilight() {
  try {
    if (G.lastDoc != null) {
      G.lastDoc.removeAttribute("style");
      setInheritColor(G.lastDoc);
    }
  } catch (E) {
    console.log(E);
  }

  G.whereDidweResume = -1;
}

export function clickorendHighlightReset() {

  try {
    if (G.doc != null) {
      removeMyHighlight();
    }

    if (G.nodesToWords) {
      removeMultipleNodeHilights();
    }

    if (G.lastDoc != null) {
      G.lastDoc.removeAttribute("style");
      setInheritColor(G.lastDoc);
    }

    G.lastHilight = -1;

    G.originalHtml = "";
    G.originalOffset = 0;
    G.doc = null;
  } catch (E) {
    console.log(E);
  }
}

export function removeMultipleFillerNodeHilights(){

  try{
    for (var j = 0; j < st.allSelectedFillerNodes.length; j++) {
      var tmpDoc = st.allSelectedFillerNodes[j];
      if (tmpDoc && tmpDoc instanceof HTMLElement) {
        tmpDoc.removeAttribute("style");
        setInheritColor(tmpDoc);
        if (tmpDoc?.firstChild != null) {
          try {
            if (tmpDoc?.parentNode != null) {
              tmpDoc.parentNode.insertBefore(tmpDoc.firstChild, tmpDoc);
            }
          } catch (ex) {
            console.log(ex);
          }
        }
        if (tmpDoc) {
          tmpDoc.remove();
          tmpDoc = null;
        }
      }
    }
  }catch(e){
    console.log(e);
  }
  st.allSelectedFillerNodes = [];
}



export function removeMultipleNodeHilights() {

  if( st.allSelectedNodes.length > 0 ){
    G.ignorechanges=1;
  }

  removeMultipleFillerNodeHilights();
  
  try {
    for (var j = 0; j < st.allSelectedNodes.length; j++) {
      var tmpDoc = st.allSelectedNodes[j].dom;
      if (tmpDoc && tmpDoc instanceof HTMLElement) {
        tmpDoc.removeAttribute("style");
        setInheritColor(tmpDoc);
        if (tmpDoc?.firstChild != null) {
          try {
            if (G.myHilightSpan != null) {
              st.highlightRemoved = true;
              G.myHilightSpan.remove();
              G.myHilightSpan = null;
              G.docsFirstChild.nodeValue = G.childsNodeValue;
              removeOverflowElments();
            }
            if (tmpDoc?.parentNode != null) {
              tmpDoc.parentNode.insertBefore(tmpDoc.firstChild, tmpDoc);
            }
          } catch (ex) {
            console.log(ex);
          }
        }
        if (tmpDoc) {
          tmpDoc.remove();
          tmpDoc = null;
        }
      }
    }
  } catch (e) {
    console.log(e);
  }

  G.lastHilight = -1;
  st.allSelectedNodes = [];
  G.docInecies = [];

}



export function findNewLine(offset, lastoffset, beforelastoffset) {

  if( G.x == null ){
    return -1;
  }

  try{
    let position = 0;
    var ff = 0;
    if (!G.NotOnboundary) {
      if (G.x.charAt(lastoffset) == "\n") {
        lastoffset++;
      }
      for (let i = 0; i < G.spanxLocations.length; i++) {
        position = G.nodesToWords[G.spanxLocations[i]];
        if (position - 1 >= lastoffset || lastoffset == 0) {
          break;
        }
        if (position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n")) {
          ff = G.x.charAt(position - 1) == "\n" ? position : position + 1;
        }
      }
    } else {
      return lastoffset;
    }
    return ff;
  }catch( error ){
    console.error('Error:', error);
    return -1;
  }
}

export function setLastHighlightPosition(p) {
  st.lastPos = p;
  st.zerothDescendant = G.alldescendants[0];
}

export function needsHighlighting() {
  return needsHighlightTest() != st.lastPos || st.zerothDescendant !== G.alldescendants[0];
}

export function highlight(scroll = G.autoscroll, offset, lastoffset, beforelastoffset) {

  var offset = offset ?? G.offset;
  var lastoffset = lastoffset ?? G.lastoffset;
  var beforelastoffset = beforelastoffset ?? G.beforelastoffset;
  debugOutput( "highlight() ", offset + " : " + lastoffset + " : " + beforelastoffset );


  var set = false;
  var i = 0;
  G.scrollLocation = null;
  resetNodeSelectionIDs();

  if (G.readMultipleNodes && G.nodesToWords) {
    st.bussyHilighting = true;
    removeMultipleNodeHilights();

    let ff = findNewLine( offset, lastoffset, beforelastoffset);
    if( ff == -1 || G.x == null ){
      return;
    }

    for (i = 0; i < G.spanxLocations.length - 1; i++) {
      if (G.spanxLocations[i + 1] <= G.wordsToNodes[ff]) {
      } else {
        G.mappingMultipleNodes = true;
        var id = G.spanidOfAlldescendants[i];
        if (
          id >= 0 &&
          G.alldescendants[id] &&
          ((trimmer(G.alldescendants[id].nodeValue).length > 0 && G.alldescendants[id].nodeValue.trim().length > 0) ||
            (G.alldescendants[id].nodeValue.length == 1 && G.alldescendants[id].nodeValue == " "))
        ) {
          pushNodeSelection(i, id);
          pushDocInecies({id:G.spanidOfAlldescendants[i],i:i});
          //add elements to last paragraphs array

          if (st.allSelectedNodes.length == 1) {
            if (G.lastParagraphs.length == 0 || (G.lastParagraphs.length > 0 && G.lastParagraphs[G.lastParagraphs.length - 1] != G.alldescendants[id])) {
              G.lastParagraphs.push(G.alldescendants[id]);
              G.lastParagraphcharIndex = G.spanxLocations[i];
              if (G.lastParagraphs.length > 200) {
                G.lastParagraphs.shift();
              }
            }
          }
        }

        G.mappingMultipleNodes = false;

        //fix for out of bounds by 1 G.offset at end of file.
        var tmpOffset = G.offset;
        if (G.wordsToNodes[G.offset] == null) {
          tmpOffset--;
        }

        setLastHighlightPosition(G.nodesToWords[G.spanxLocations[i + 1]]);

        // in case the next line is a just a space with no text, and this is the last element scanned.
        if (G.nodesToWords[G.spanxLocations[i + 1]] == G.x.length - 1) {
          setLastHighlightPosition(G.nodesToWords[G.spanxLocations[i + 1]] + 2);
          break;
        }
        if (G.nodesToWords[G.spanxLocations[i + 1]] >= tmpOffset) {
          if (G.NotOnboundary) {
            break;
          }
          let position = G.nodesToWords[G.spanxLocations[i + 1]];
          if (i + 1 == G.spanxLocations.length || (position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n"))) {
            break;
          }
        }
      }
    }

    var otterrance = G.x.substring(G.beforelastoffset, G.offset);
    var tmpOffset = 0;
    if (otterrance.charAt(0) == "\n" || otterrance.charAt(0) == " ") {
      tmpOffset++;
    }
    var j = whatIsTheCurrentNode(tmpOffset) + 1;
    if (st.allSelectedNodes && st.allSelectedNodes[0]?.dom && st.allSelectedNodes[0].dom instanceof HTMLElement) {
      const myRect = st.allSelectedNodes[0].dom.getBoundingClientRect();
      const totalHeight = calculateTotalHeight(st.allSelectedNodes);

      const scrollY = window.scrollY || window.pageYOffset;
      const y = myRect.top + scrollY - window.innerHeight / 2 + totalHeight / 2;
      G.tooBig = totalHeight > window.innerHeight;

      if ( !(G.serverAddress && G.serverAddress.trim().length > 0 ) && (G.NotOnboundary || isItGoogle() )) {
        for (; j > 0 && j < st.allSelectedNodes.length; j++) {
          styleNodes(st.allSelectedNodes[j].dom);
        }
        if (G.lastDoc != null) {
          //otterrance = replaceGlobally( otterrance, "\n", "" );
          yellowHighlight(G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
        }
      }

      if (totalHeight != 0 && !inIframe()) {
        if (G.lastDoc != null && hasWhiteSpaceStyle(G.lastDoc.firstChild) && G.lastDoc.firstChild.nodeValue.match(/\n/g)) {
          //debugIt( otterrance, "otterrance" );
          //yellowHighlight("#AECBFA", 0, otterrance.trimEnd().length);
          yellowHighlight( G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
        } else {
          highlightSelectedNodes();
          //scroll && !G.tooBig && window.scrollTo({ top: y, behavior: "smooth" });
          scroll && !G.tooBig && delayedScroll(y);
        }
      } else {
        highlightSelectedNodes();
      }
    }

    st.bussyHilighting = false;
  } else {
    for (i = 0; i < G.spanxLocations.length; i++) {
      if (G.spanxLocations[i] >= G.lastoffset) {
        if (i > 0 && G.spanxLocations[i] + 1 > G.offset) {
          i--;
        }
        if (i + 1 < G.spanxLocations.length && G.offset > G.spanxLocations[i + 1] + 1) {
          i++;
        }
        set = true;
        break;
      }
    }
  }
  if (set) {
    if (G.lastDoc != null) {
      G.lastDoc.removeAttribute("style");
      setInheritColor(G.lastDoc);
      G.doc = G.lastDoc;
      removeMyHighlight();
    }

    /*++++ */
    var id = G.spanidOfAlldescendants[i];
    if (id >= 0 && G.alldescendants[id] && trimmer(G.alldescendants[id].nodeValue).length > 0) {
      G.lastDoc = createSpan(i);
      wrap(G.alldescendants[id], G.lastDoc);
    }

    /*---- */

    if (G.lastDoc != null) {
      if (!G.NotOnboundary && G.lastDoc && G.lastDoc.style) {
        styleNodes(G.lastDoc);
      }

      if (scroll) G.lastDoc.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    console.log( "last highlight set to " + i );
    G.lastHilight = i;

    if ((G.NotOnboundary || isItGoogle()) && G.lastDoc != null) {
      /*G.lastDoc.removeAttribute("style");
        G.lastDoc.style.color = "inherit";*/

      var otterrance = G.x.substring(G.beforelastoffset, G.offset);
      //otterrance = replaceGlobally( otterrance, "\n", "" );
      yellowHighlight(G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
    }
  }
  //check if the element is out of bounds of auto play boundary
  if (G.oncePerPage && G.autoReadContainer != null && G.nextTrigger.trim().length > 0) {
    let outOfBounds = !isDescendant(G.autoReadContainer[0], G.lastDoc);

    if( G.blnFromPlay && outOfBounds){
      G.oncePerPage = false;  
    }else if (outOfBounds) {
        pause();
        G.delayedClickPressed = true;
        let btnArr = [];
        try {
          btnArr = document.querySelectorAll(G.nextTrigger);
        } catch (e) {
          const targetClasses = G.nextTrigger.replace(/^\./, "").split(".");
          btnArr = Array.from(document.querySelectorAll("a, button"))
          .filter(el =>
            targetClasses.every(cls => el.classList.contains(cls))
          );
        }
        G.oncePerPage = false;
        for (let i = 0; i < btnArr.length; i++) {
          let btnText = btnArr[i].innerText.trim().replace(/\s+/g, " ");
          if ((G.nextTriggerText.trim().length == 0 && btnText.length == 0) || (G.nextTriggerText.trim().length > 0 && btnText.indexOf(G.nextTriggerText.trim()) >= 0)) {
            delayedClick(btnArr[i]);
            break;
          }
        }
      }
    G.blnFromPlay = false;
  }
}

export function needsHighlightTest( offset, lastoffset, beforelastoffset) {

  var offset = offset ?? G.offset;
  var lastoffset = lastoffset ?? G.lastoffset;
  var beforelastoffset = beforelastoffset ?? G.beforelastoffset;

  if( G.x == null ){
    return;
  }
  
  let NHP = -1;
  try{
    let ff = findNewLine(offset, lastoffset, beforelastoffset);
    
    let spanLen = G.spanxLocations?.length ?? 0;
    for (i = 0; i < spanLen - 1; i++) {
      if (G.spanxLocations[i + 1] <= G.wordsToNodes[ff]) {
      } else {
        //fix for out of bounds by 1 G.offset at end of file.
        var tmpOffset = offset;
        if (G.wordsToNodes[offset] == null) {
          tmpOffset--;
        }

        NHP = G.nodesToWords[G.spanxLocations[i + 1]];

        // in case the next line is a just a space with no text, and this is the last element scanned.
        if (G.nodesToWords[G.spanxLocations[i + 1]] == G.x.length - 1) {
          NHP = G.nodesToWords[G.spanxLocations[i + 1]] + 2;
          break;
        }
        if (G.nodesToWords[G.spanxLocations[i + 1]] >= tmpOffset) {
          if (G.NotOnboundary) {
            break;
          }
          let position = G.nodesToWords[G.spanxLocations[i + 1]];
          if (i + 1 == G.spanxLocations.length || (position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n"))) {
            break;
          }
        }
      }
    }

  }catch( error ){
    console.error('Error:', error);
    NHP = -1;
  }
  return NHP;
}

export function pushDocInecies( indicies ){
  G.docInecies.push( indicies );
}

export function resetNodeSelectionIDs(){
  st.lastID = null;
}

export function trackSkipped(id) {
  if (st.lastID !== null && id > st.lastID + 1) {
    // Loop to catch all skipped IDs
    for (let j = st.lastID + 1; j < id; j++) {
      if ( G.alldescendants[j].nodeValue.trim().length > 0 ||  /^[ ]+$/.test(G.alldescendants[j].nodeValue)){
        G.lastDoc = createSpan(j + "filler"); //needs to be global for addDialogToNode to work without highlight.
        wrap(G.alldescendants[j], G.lastDoc);
        styleNodes(G.lastDoc);
        st.allSelectedFillerNodes.push(G.lastDoc);
      }
    }
  }
  st.lastID = id; // Update last seen ID
}



export function pushNodeSelection(i, id) {
  trackSkipped(id);

  let node;
  const isSVG = traverseTagName(G.alldescendants[id].parentNode, /\bsvg\b/gi);

  if (isSVG) {
    node = G.alldescendants[id];
  } else {
    G.lastDoc = createSpan(i);
    wrap(G.alldescendants[id], G.lastDoc);
    node = G.lastDoc;
  }

  if (node) {
    st.allSelectedNodes.push({
      dom: node,
      id: id, // store node index directly for O(1) lookup
    });
  }
}





export function highlightSelectedNodes() {
  for (let i = 0; i < st.allSelectedNodes.length; i++) {
    if (!G.NotOnboundary && st.allSelectedNodes[i].dom && st.allSelectedNodes[i].dom.style) {
      styleNodes(st.allSelectedNodes[i].dom);
    }
  }
}

export function styleNodes(selectedNode) {
  if (!G.yellowHighlightOnly) {
    selectedNode.style.backgroundColor = G.myBackgroundColor;
    selectedNode.style.color = "black";
  }
}

export function styleNodesString() {
  if (!G.yellowHighlightOnly) {
    return "<customreadxspanbefore style='background-color:" + G.myBackgroundColor + " !important; color:black !important;'>";
  }
  return "<customreadxspanbefore>";
}

export function styleNodesString2() {
  if (!G.yellowHighlightOnly || G.highlightSingleLine) {
    return "background-color:" + G.myBackgroundColor + " !important; color:black !important;";
  }
  return "";
}

export function styleNodesStringAfter(otterranceColor, local_lastDoc) {
  if (!G.yellowHighlightOnly) {
    return "' style='background-color:" + otterranceColor + " !important" + "; color:black !important;'";
  }

  otterranceColor = getOtteranceColor(otterranceColor, local_lastDoc);
  return "' style='background-color:" + otterranceColor + " !important'";
}

export function styleNodesStringAfter2(otterranceColor, local_lastDoc) {
  if (!G.yellowHighlightOnly) {
    return "background-color:" + otterranceColor + " !important" + "; color:black !important;";
  }

  otterranceColor = getOtteranceColor(otterranceColor, local_lastDoc);
  return "background-color:" + otterranceColor + " !important";
}

export function removeMyHighlight() {
  st.highlightRemoved = true;

  try {
    /*console.log("last highlight");*/
    if (G.myHilightSpan != null) {
      G.myHilightSpan.remove();
      G.myHilightSpan = null;
      G.docsFirstChild.nodeValue = G.childsNodeValue;
      removeOverflowElments();
      if (G.doc != null && G.doc.parentNode != null) {
        G.doc.parentNode.insertBefore(G.docsFirstChild, G.doc);
        G.doc.remove();
      }
    } else {
      if (G.doc != null && G.doc instanceof HTMLElement && G.doc.parentNode != null) {
        if (G.doc.firstChild != null) {
          G.doc.parentNode.insertBefore(G.doc.firstChild, G.doc);
        }
        G.doc.remove();
        G.doc = null;
      }
    }
  } catch (ex) {
    console.log(ex);
  }
}




// global tracker
const readingFromOCRlastBoundary = { start: null, end: null };


// helper
export function isSameHighlight(start, end) {
  return readingFromOCRlastBoundary.start === start && readingFromOCRlastBoundary.end === end;
}

export function myOnBoundary(event) {

  if (
    SpeechSynthesisMessage?.voice?.name != null && 
    voices?.[G.currentVoice]?.name != null &&
    SpeechSynthesisMessage.voice?.name === voices[G.currentVoice].name
  ) {
    G.hasGoogleOrMobileWordBoundaryData = true;
  }

  if( G.readingFromOCR ){
    G.ocrHasBoundaryData = true;
    let startPos = G.beforelastoffset + event.charIndex;
    try{
      const positions = findSentence(G.beforelastoffset + event.charIndex);

      if (isSameHighlight(positions.start, positions.end)) return;
    
      highlightOCRSubstring(G.ocr.OCRx, G.ocr.OCRdata, positions.start, positions.end, G.ocr.OCRrect);
    
      // update tracker
      readingFromOCRlastBoundary.start = positions.start;
      readingFromOCRlastBoundary.end = positions.end;
    } catch (E) {
      console.log( E );
    }
  
    return;
  }

  var ev_CharIndex = event.charIndex;
  var ev_CharLength = event.charLength;

  if (G.readMultipleNodes) {

    if (st.bussyHilighting == false) {
      removeOverflowElments();
      whatIsTheCurrentNode(ev_CharIndex);

      yellowHighlight("yellow", ev_CharIndex, ev_CharLength, G.lastDoc);
    }
  } else {
    yellowHighlight("yellow", ev_CharIndex, ev_CharLength, G.lastDoc);
  }

  getEstimatedProgress();
}

export function removeOverflowElments() {
  for (let i = 0; st.overflowElements && i < st.overflowElements.length; i++) {
    var values = st.overflowElements[i];
    values.myHilightSpan.remove();
    values.myHilightSpan = null;
    values.docsFirstChild.nodeValue = values.childsNodeValue;
  }
  st.overflowElements = [];
}

export function getLocationByIndex(ev_CharIndex, customOffset=null) {
  var i = 0;
  var set = false;

  if( customOffset == null ){
    customOffset = G.beforelastoffset;
  }

  //G.debugging && console.log("getting loc by char index ");
  for (; i < G.spanxLocations.length - 1; i++) {
    //G.debugging && console.log("I:" + i + " " + G.nodesToWords[G.spanxLocations[i + 1]] + " ^^^^ " + (G.beforelastoffset + ev_CharIndex));
    if (
      (G.nodesToWords[G.spanxLocations[i + 1]] == null && i + 2 == G.spanxLocations.length) ||
      G.nodesToWords[G.spanxLocations[i + 1]] > customOffset + ev_CharIndex
    ) {
      set = true;
      break;
    }
  }
  return { i: i, set: set };
}

export function whatIsTheCurrentNode(ev_CharIndexOrNode, outOfBounds = false, result = null) {

  if( G.readingFromOCR ){
    return -1;
  }

  let i, set;

  // Node object passed (allSelectedNodes entry)
  //never use this for finding local voice positions because it reads ahead and uses update G.Doc Based On Index
  if (ev_CharIndexOrNode?.id != null) {
    const nodeExtraIndex = ev_CharIndexOrNode.id;
    i = G.alldescendantsToSpanid[nodeExtraIndex] ?? -1;
    if (i === -1) return -1; // node not in span map
    // respect caller's set if provided (like findNode), otherwise true
    set = result?.set ?? true;
  } else {
    // numeric index or passed result
    let myRes = result ?? getLocationByIndex(ev_CharIndexOrNode);
    i = myRes.i;
    set = myRes.set;
  }

  // skip invalid spans
  while (G.nodesToWords[G.spanxLocations[i]] == -1 && i > 0) i--;

  if (G.lastHilight !== -1 && G.lastHilight !== i) {
    if (G.lastDoc?.firstChild != null && G.myHilightSpan != null) {
      st.highlightRemoved = true;
      if (outOfBounds) {
        st.overflowElements.push({
          myHilightSpan:G.myHilightSpan,
          docsFirstChild:G.docsFirstChild,
          childsNodeValue:G.childsNodeValue,
        });
      } else {
        removeOverflowElments();
        G.myHilightSpan.remove();
        G.myHilightSpan = null;
        G.docsFirstChild.nodeValue = G.childsNodeValue;
      }
    }
  }

  if (set) {
    const id = G.spanidOfAlldescendants[i];
    if (G.lastHilight !== i) G.lastDoc = null;

    for (let j = 0; j < st.allSelectedNodes.length && G.lastHilight !== i; j++) {
      const lookingFor = st.allSelectedNodes[j]?.dom?.firstChild;
      if (lookingFor === G.alldescendants[id]) {
        G.lastDoc = st.allSelectedNodes[j]?.dom ?? st.allSelectedNodes[j];
        G.lastHilight = i;
        return j;
      }
    }

    G.lastHilight = i;
    return -1;
  }

  return -1;
}

export function initHighlightSpan(local_lastDoc, ev_CharIndex, fromOverflow) {
  if (G.lastHilight >= 0 && local_lastDoc != null) {
    if (st.highlightRemoved == true) {
      st.highlightRemoved = false;
      /*removeMyHighlight();*/
      G.doc = local_lastDoc.dom ?? local_lastDoc; /*document.getElementById("ttsh" + G.lastHilight );*/

      if (G.doc == null || (G.doc.firstChild == null && G.allowSVG == false)) {
        return;
      }
      /*good stuf */

      G.childsNodeValue = G.doc?.firstChild?.nodeValue;
      G.docsFirstChild = G.doc?.firstChild;

      G.rerender = true;
      G.renderStart = 0;
      G.renderEnd = -1;

      if (G.doc.firstChild != null) {
        G.myHilightSpan = partialNode(G.doc.firstChild, "", "myHighlight" + G.lastHilight, G.doc.firstChild);
        //add 5 elments to G.myHilightSpan
        G.innerElements = [];
        for (let i = 0; i < 5; i++) {
          let el = document.createElement("customreadxhspan");
          G.innerElements.push(el);
          G.myHilightSpan.appendChild(el);
        }

        if (G.myHilightSpan != null) {
          if (inIframe() && st.speechCircle && st.speechCircle.style) {
            st.speechCircle.style.transition = "all .5s ease-in-out";
            const rect = G.myHilightSpan.getBoundingClientRect();
            G.circletop = rect.top + "px";
            st.speechCircle.style.top = G.circletop;
            G.autoHideIndicator && (G.autoHideIndicator.speechCircleMoved = true);
          }
        }
      } else {
        let fakeDiv = document.createElement("div");
        G.myHilightSpan = fakeDiv;
        G.childsNodeValue = G.doc?.nodeValue;
      }

      /* end of good stuf*/
      G.originalHtml = G.childsNodeValue;
      if (G.MylinkedList != null) {
        G.MylinkedList = null;
      }

      var otterrance = G.x.substring(G.beforelastoffset, G.offset);
      var tmpOffset = 0;
      if (otterrance.charAt(0) == "\n" || otterrance.charAt(0) == " ") {
        tmpOffset++;
      }


      G.lastCurrent = null;
      G.lastCurrentIndex = 0;

      G.whereDidweResume = -1;
      G.substringLocation = 0;
      G.oldBoundIndex = -5;
    }
  }
}

export function computeCharIndexAndLength(ev_CharIndex, ev_CharLength, updateIndex) {
  // G.oldBoundIndex = ev_CharIndex;

  if (G.whereDidweResume < 0) {
    G.whereDidweResume = G.beforelastoffset - G.spanxLocations[G.lastHilight];
    if (G.whereDidweResume < 0) {
      G.whereDidweResume = 0;
    }
    G.substringLocation = G.whereDidweResume;
  }

  var tmpCharIndex;
  if (G.readMultipleNodes && G.nodesToWords) {
    tmpCharIndex = ev_CharIndex + G.beforelastoffset - G.nodesToWords[G.spanxLocations[G.lastHilight]];
  } else {
    tmpCharIndex = ev_CharIndex + G.substringLocation;
  }

  if (updateIndex) {
    G.richCaretIndex = G.spanxLocations[G.lastHilight] + tmpCharIndex;

    if (G.readMultipleNodes && G.nodesToWords) {
      if (G.nodesToWords[G.spanxLocations[G.lastHilight]] == -1) {
        G.lastHilight = G.lastHilight - 1;
      }

      G.richCaretIndex = G.nodesToWords[G.spanxLocations[G.lastHilight]] + tmpCharIndex + G.spaceBuffer;
    }
  }
  return tmpCharIndex;
}

export function validate_location(localListArray, ev_CharIndex, ev_CharLength ){

  if( localListArray[ev_CharIndex + ev_CharLength - 1] == undefined ){
    return false;
  }
  return true;
}

export function yellowHighlight(otterranceColor, ev_CharIndex, ev_CharLength, local_lastDoc, fromOverflow = 0) {

  if( G.highlightColor != "yellow" ){
    otterranceColor = G.highlightColor; 
  }
  //let tmpCharIndex = computeCharIndexAndLength(0, 0, false);
  let localListArray = chosenNodeList();
  const usingFrozenList = localListArray !== G.LinkListArray;

    if( usingFrozenList ){
    if( ! validate_location(localListArray, ev_CharIndex, ev_CharLength ) ){
      return;
    }

    G.lastRealIndex = localListArray[ev_CharIndex].realIndex;
    if( lookForDoc() == false ){
      G.richCaretIndex = 0;
    }
    G.richCaretIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex; 
    
    if (!st.IHasBoundryData && !st.popUpHasBoundryData && isKokoroTTS()) {
      G.richCaretIndex = ev_CharIndex + G.beforelastoffset - G.lastParagraphcharIndex;
    }
    if( !st.IHasBoundryData && !st.popUpHasBoundryData && isKokoroTTS() && G.fromPopUp ){
      G.richCaretIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex;
      G.fromPopUp = false;
    }
  }else{
    computeCharIndexAndLength(ev_CharIndex, ev_CharLength, true);
  }
 
  debugOutput( "0th ev_CharIndex: " + ev_CharIndex + " G.beforelastoffset: " + G.beforelastoffset + " PTC" + G.playToggleCharIndex + " G.lastBeforeLastoffset: " + G.lastBeforeLastoffset + " G.lastParagraphcharIndex: " + G.lastParagraphcharIndex );

  if( G.beforelastoffset < G.lastBeforeLastoffset ){
    G.lastBeforeLastoffset = 0;
    G.lastParagraphcharIndex = 0;
  }

  G.playToggleCharIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex;
  G.playToggleCharIndexNoToggle = ev_CharIndex /*+ G.lastBeforeLastoffset - G.lastParagraphcharIndex*/;

  if( ! validate_location(localListArray, ev_CharIndex, ev_CharLength ) ){
    return;
  }

  var pass_ev_CharIndex = localListArray[ev_CharIndex]?.realIndex;
  if (!localListArray[ev_CharIndex]){
    return;
  } 

  var pass_ev_lastIndex = localListArray[ev_CharIndex + ev_CharLength - 1].lastIndex;
  var pass_ev_CharLength = localListArray[ev_CharIndex + ev_CharLength - 1].realIndex + 1;

  let firstNodeIndex = localListArray[ev_CharIndex].extra?.nodeIndex;
  let LastNodeIndex = localListArray[ev_CharIndex + ev_CharLength - 1].extra?.nodeIndex;


  if( lookForDoc() == false || G.highlightSingleLine ){
    updateDocBasedOnIndex( null, firstNodeIndex);
    if( G.myHilightSpan != null ){
      st.highlightRemoved = true;
      removeOverflowElments();
      G.myHilightSpan.remove(); 
      G.myHilightSpan = null;
      G.docsFirstChild.nodeValue = G.childsNodeValue;
    }
  }

  let itterator = 0;
  initHighlightSpan(G.lastDoc);
  if (G.myHilightSpan == null) {
    st.highlightRemoved = true; /*in case of emergency, reset. ¯\_(ツ)_/¯  */
    return;
  }
  if (firstNodeIndex < LastNodeIndex) {
    let len = G.originalHtml.length;
    if (pass_ev_CharIndex > len) {
      pass_ev_CharIndex = 0;
    }


    highLigtIndividualElements(otterranceColor, pass_ev_CharIndex, len - pass_ev_CharIndex, G.lastDoc, 0, len);


    var tmp_adder = (LastNodeIndex - firstNodeIndex);
    itterator++;
    while ( tmp_adder > 0 && itterator < tmp_adder /*&& itterator < allSelectedNodes.length*/) {
      if (findNode(firstNodeIndex, itterator) > 0) {
        initHighlightSpan(G.lastDoc);
        len = G.originalHtml.length;
        highLigtIndividualElements(otterranceColor, 0, len, G.lastDoc, itterator, len);
      }
      itterator++;
    }

    if (findNode(firstNodeIndex, itterator) > 0) {
      initHighlightSpan(G.lastDoc);
      len = G.originalHtml.length;
      if (pass_ev_lastIndex != null) {
        pass_ev_CharLength = pass_ev_lastIndex + 1;
      }
      highLigtIndividualElements(otterranceColor, 0, pass_ev_CharLength, G.lastDoc, itterator, pass_ev_CharLength);
    }
  } else {
    if (pass_ev_lastIndex != null) {
      pass_ev_CharLength = pass_ev_lastIndex + 1;
    }
    highLigtIndividualElements(otterranceColor, pass_ev_CharIndex, pass_ev_CharLength - pass_ev_CharIndex, G.lastDoc, 0, pass_ev_CharLength);
  }
  
  // not quite right, do not uncomment unless you want to waste a day G.debugging it.
  if (G.highlightSingleLine) {
    let lineTop = st.globlTopRect.top;
    let lineBottom = st.globlTopRect.bottom;
    G.rerender = true;
    let localDoc = G.lastDoc;
  
    let itterator = 0;  
    let myfirstNodeIndex = localListArray[0].extra?.nodeIndex;
  
    while (itterator < st.allSelectedNodes.length) {
      const nodeExtraIndex = st.allSelectedNodes[itterator]?.id;

      if (nodeExtraIndex == null) {
        itterator++;
        continue;
      }
  
      if (findNode(nodeExtraIndex, 0) >= 0) {
        // include nodes that precede or exceed the current first/last highlight
        if (nodeExtraIndex < firstNodeIndex || nodeExtraIndex > LastNodeIndex) {
          initHighlightSpan(G.lastDoc);
          let nodeRect = G.lastDoc.getBoundingClientRect();
          if (nodeRect.bottom <= lineTop || nodeRect.top >= lineBottom) {
            itterator++;
            continue;
          }
  
          if (nodeExtraIndex > LastNodeIndex) {
            highLigtIndividualElements(otterranceColor, 0, 0, G.lastDoc, 0, 0);
          } else {
            highLigtIndividualElements( otterranceColor, G.originalHtml.length - 1, 0, G.lastDoc, 0, G.originalHtml.length - 1 );
          }
        }
      }
      itterator++;
    }

    G.lastDoc = localDoc;
    G.lastHilight = -10;

  }
  
}



export function findNode(firstNodeIndex, itterator, outOfBounds = true) {
  if (G.serverAddress?.trim().length) {
    let ret = updateDocBasedOnIndex(null, firstNodeIndex + itterator);
    if (ret === -1) return ret;

    if (!lookForDoc()) {
      ret = itterator + ret;
    }

    if (G.lastHilight === ret) {
      G.lastHilight = -1;
      if (findNode?.lastRet !== ret) G.lastHilight = ret - 1;
    }
    findNode.lastRet = ret;

    // call with set=false for internal logic
    whatIsTheCurrentNode(null, outOfBounds, { i: ret, set: false });
    G.lastHilight = ret;
    return ret;
  }

  // offline / normal mode
  return whatIsTheCurrentNode( null,  outOfBounds,  { i: G.alldescendantsToSpanid[firstNodeIndex + itterator], set: true }
  );
}



export function highLigtIndividualElements(otterranceColor, ev_CharIndex, ev_CharLength, local_lastDoc, fromOverflow = 0, pass_ev_CharLength) {
  if (ev_CharLength > 0 || G.highlightSingleLine) {
    if (ev_CharIndex != G.oldBoundIndex || G.oldBoundIndex == 0) {
      /*console.log( ev_CharLength );*/

      let tmpOverflow = 0;
      let tmpCharIndex = ev_CharIndex;
      let realCharLength = ev_CharLength;

      var spanBefore = "";

      try {
        //added recent to test new stuff

        let start = 0;
        let end = G.originalHtml.length;
        let hasWhiteSpace = false;
        //check if there are multiple new lines and add code accordingly. might need to deal with how we scroll to center
        if (hasWhiteSpaceStyle(G.docsFirstChild) && G.childsNodeValue.match(/\n/g)) {
          //debugIt(G.originalHtml, "originalHtml");
          hasWhiteSpace = true;
          local_lastDoc.removeAttribute("style");
          setInheritColor(local_lastDoc);
          spanBefore = styleNodesString2();

          start = G.originalHtml.substring(0, tmpCharIndex).lastIndexOf("\n") + 1;
          let tmPend = G.originalHtml.substring(tmpCharIndex + ev_CharLength).indexOf("\n");
          end = tmPend < 0 ? end : tmPend + tmpCharIndex + ev_CharLength;
        } else if (inIframe() || G.tooBig || G.highlightSingleLine) {
          if (G.rerender == false && G.renderStart < tmpCharIndex && G.renderEnd > tmpCharIndex + ev_CharLength && G.renderEnd != G.originalHtml.length) {
            start = G.renderStart;
            end = G.renderEnd;
          } else {
            hasWhiteSpace = true;
            if (!G.NotOnboundary && (fromOverflow == 0 || G.highlightSingleLine)) {
              spanBefore = styleNodesString2();
              let firstPart = G.originalHtml.substring(0, tmpCharIndex);
              //firstPart = firstPart.replace(/-/g, " ");
              let HilighlitedWordIsAt = firstPart.split(" ").length;
              let values = measureChild(G.docsFirstChild, G.myHilightSpan, HilighlitedWordIsAt - 1);
              start = values[0];

              //in case we're overshooting the end index.
              if (start > tmpCharIndex) {
                start = tmpCharIndex;
              }
              let tmPend = values[1];
              end = tmPend < 0 ? end : tmPend;
              if (end < tmpCharIndex + ev_CharLength) {
                end = G.originalHtml.length;
              }
            } else if (fromOverflow > 0) {
              //measure new elements before they are overwritten with highlit.
              measureChild(G.docsFirstChild, G.myHilightSpan, 0);
            }
          }
        }

        let id = "mycustomreadxhspan101";
        if (fromOverflow != 0) {
          id = "mycustomreadxhspanof " + fromOverflow;
        }

        if (G.docsFirstChild != null) {
          G.docsFirstChild.nodeValue = "";
          G.innerElements[1].textContent = G.originalHtml.substring(start, tmpCharIndex);
          G.innerElements[2].textContent = G.originalHtml.substring(tmpCharIndex, pass_ev_CharLength);
          G.innerElements[3].textContent = G.originalHtml.substring(pass_ev_CharLength, end);
          rerenderStartAndEnd(start, end);

          G.innerElements[2].setAttribute("id", id);
          G.innerElements[2].setAttribute("style", styleNodesStringAfter2(otterranceColor, local_lastDoc));

          if (spanBefore != "") {
            G.innerElements[1].setAttribute("style", spanBefore);
            G.innerElements[3].setAttribute("style", spanBefore);
          }
        } else {
          G.autoscroll &&
            local_lastDoc?.parentNode.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          // local_lastDoc.parentNode.setAttribute( "class", "readX");
          // local_lastDoc.parentNode.setAttribute( "fill", "red");
        }

        if (hasWhiteSpace && fromOverflow == 0) {

          let firstPart = ((start <= tmpCharIndex && start + 5 >= tmpCharIndex) || (isItGoogle() || G.serverAddress.trim().length > 0 ));
          if ((firstPart || ( fromServer() && !st.IHasBoundryData) ) && (inIframe() || G.tooBig)) {
            try {
              var sd;

              var myChildNodes = G.myHilightSpan.parentNode.childNodes;
              loop1: for (let i = 0; myChildNodes && i < myChildNodes.length; i++) {
                var subChild = myChildNodes[i].childNodes;
                for (let j = 0; subChild && j < subChild.length; j++) {
                  if (subChild[j].id == id) {
                    sd = subChild[j];
                    break loop1;
                  }
                }
              }
              //var myChildNodes = G.myHilightSpan.parentNode.childNodes[1].childNodes;
              sd && G.autoscroll && sd.scrollIntoView({ behavior: "smooth", block: "center" });
            } catch (Ex) {
              console.log(Ex);
            }
          }
        }


      } catch (Ex) {
        console.log(Ex);
      }
    }
  }
}

export function fromServer(){
  return G.serverAddress && G.serverAddress.trim().length > 0
}

export function rerenderStartAndEnd(start, end) {
  if (G.rerender == true || G.renderStart != start || G.renderEnd != end) {
    if (G.renderStart != start) {
      G.innerElements[0].textContent = G.originalHtml.substring(0, start);
    }
    if (G.renderEnd != end) {
      G.innerElements[4].textContent = G.originalHtml.substring(end);
    }
    G.rerender = false;
  }
  G.renderStart = start;
  G.renderEnd = end;
}

export function measureChild(c1, n1, wordAt) {
  try {
    if (c1.nodeValue != "") {
      st.allRects = [];
      st.words = c1.nodeValue; //.replace(/-/g, " ");
      st.words = st.words.split(" ");

      let startLoc = 0;
      let endLoc = 0;

      let range = document.createRange();
      for (let i = 0; i < st.words.length; i++) {
        endLoc += st.words[i].length;
        range.setStart(c1, startLoc);
        range.setEnd(c1, endLoc);

        endLoc++;

        let domRect = range.getClientRects();
        if (domRect.length > 0) {
          st.allRects.push(domRect[0]);
        }else{
          st.allRects.push( null );
        }
        startLoc = endLoc;
      }
    }

    let rect = st.allRects[wordAt];
    if( !rect ){
      return [0, -1];
    }

    st.globlTopRect = rect;
    let startIndex = wordAt - 1;
    for (; startIndex >= 0; startIndex--) {
      let rect2 = st.allRects[startIndex];
      if (!rect2) continue;
      if (rect.top != rect2.top) {
        break;
      }
    }

    let endIndex = wordAt + 1;
    for (; endIndex < st.allRects.length; endIndex++) {
      let rect2 = st.allRects[endIndex];
      if (!rect2) continue;
      if (rect.top != rect2.top) {
        break;
      }
    }

    let start = 0;
    let end = -1;

    txt = "";
    for (let i = 0; i < st.words.length; i++) {
      txt += st.words[i] + " ";
      if (startIndex == i) {
        start = txt.length;
      }
      if (endIndex - 1 == i) {
        end = txt.length;
      }
    }
    return [start, end];
  } catch (Ex) {
    console.log(Ex);
  }

  return [0, -1];
}