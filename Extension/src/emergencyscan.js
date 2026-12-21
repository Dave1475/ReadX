import { G } from './globalvars.js';

import {
  debugOutput
} from './presetparsers.js';

import {
    isKokoroTTS
} from './voices.js';

var setTargetBufferVariables;
var filterByAttributeNameAndValue;
var removeMultipleNodeHilights;
var mapIndexForHighlight;
var getLocationByIndex;
var highlight;
var ResetZerothDescendantLastPos;


export function setObserverCallback( _setTargetBufferVariables, _filterByAttributeNameAndValue, _removeMultipleNodeHilights, _mapIndexForHighlight, _getLocationByIndex, _highlight, _ResetZerothDescendantLastPos ){
    setTargetBufferVariables = _setTargetBufferVariables;
    filterByAttributeNameAndValue = _filterByAttributeNameAndValue;
    removeMultipleNodeHilights = _removeMultipleNodeHilights;
    mapIndexForHighlight = _mapIndexForHighlight;
    getLocationByIndex = _getLocationByIndex;
    highlight = _highlight;
    ResetZerothDescendantLastPos = _ResetZerothDescendantLastPos;
}


var totalReadStrLen = 0;
var emergency_rescan_count = 0;

export function getEmergency_rescan_count() {
    return emergency_rescan_count;
}

export function setEmergency_rescan_count(value) {
    emergency_rescan_count = value;
}


var emergency_rescan;
var emergency_rescan_contents;

export function setEmergency_rescan_contents( str ){
    emergency_rescan_contents = str;
    emergency_rescan = emergency_rescan_contents.replace(/[\s.]/g, "");
}

let emergencyRescanBackup = null;


let scannedOriginalText = false;
export function setScannedOriginalText( bln ){
    scannedOriginalText = bln;
}

let emergency_rescan_obj = { richCaretIndex:0, lastValue:0, index:0 };
let holdOffOnScanning = false;

export function resetEmergencyRescanState(){
    emergency_rescan_obj.richCaretIndex = 0;
    emergency_rescan_obj.lastValue = 0;
}

export function updateEmergency_rescan_obj( tmpCharIndex ){
    emergency_rescan_obj.lastTmpCharIndex = emergency_rescan_obj.tmpCharIndex;
    emergency_rescan_obj.tmpCharIndex = tmpCharIndex;
}

export const contentObserver = new MutationObserver((mutations) => {

  var subtractor;
  var canRunThisTrun;
  // Filter mutations that only affect content areas
  const contentChanges = mutations.filter(mutation => {
    // Check if target is an element node
    if (mutation.target.nodeType !== Node.ELEMENT_NODE) {
      // For text nodes, check the parent element
      if (mutation.target.parentElement) {
        return !mutation.target.parentElement.closest('.overlay, .tooltip, .modal');
      }
      // If we can't determine, assume it's content
      return true;
    }
    
    // For element nodes, use closest directly
    return !mutation.target.closest('.overlay, .tooltip, .modal');
  });
  
  if (contentChanges.length > 0) {

    // contentChanges.forEach(element => {
    // });

    subtractor = 1;
    canRunThisTrun = true;
    for (const mutation of contentChanges) {
      
      let lookingFor = mutation?.target?.parentNode;
      let readxid = mutation?.target?.id;
      if (readxid && readxid.trim().length > 0 && (readxid.includes("ttsh") || readxid.includes("readx"))) {
        continue;
      }else if (mutation.target.nodeType === Node.TEXT_NODE) {
        let id = mutation?.target?.parentNode?.id;
        if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
          continue;
        } else {
          canRunThisTrun && somethingChanged(mutation);
          subtractor = 0;
          canRunThisTrun = false;
          //break;
        }
      }else if(lookingFor?.nodeName === "LI") { 
        let txt = lookingFor?.innerText ?? "";
        
        let id = lookingFor?.parentNode?.id;
        if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
          continue;
        }

        if( txt.trim() != "" ){
          canRunThisTrun && somethingChanged(mutation);
          subtractor = 0;
          canRunThisTrun = false;
      }
      //break;
      }else if(mutation?.target?.nodeName === "P") { 
          let lookingFor = mutation?.target;
          let txt = lookingFor?.innerText ?? "";
          
          let id = lookingFor?.id;
          if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
            continue;
          }

          if( txt.trim() != "" ){
            canRunThisTrun && somethingChanged(mutation);
            subtractor = 0;
            canRunThisTrun = false;
        }
        //break;
      }else{
      }
    }
  }

  function somethingChanged(mutation){
    if( G.ignorechanges > 0 ){
      G.ignorechanges-=subtractor;
    }else{
      debugOutput( "somethingChanged", "**** CHANGES *****");
      G.somethingHasChanged = true;
    }
  }

});

export function scanOnChange(){

  debugOutput( "scanOnChange()", "SCANNING" );


  if( G.somethingHasChanged == true && holdOffOnScanning == false ){
    G.somethingHasChanged = false;
    emergency_rescan_count = 0;
    debugOutput("scanOnChange()", "SOMETHING HAS CHANGED");
    emergencyRescan();
  }
}


function runDelayedEmergencyRescan(){


  let backup = backupGlobalVariables(); // back up the variables.

  G.alldescendants = [];

  removeMultipleNodeHilights();
  setTargetBufferVariables();

  
  G._ultra_index = 0;

  let val = findTargetForEmergencyRescan();
  if( val.istrue ){


    ResetZerothDescendantLastPos();

    let tmp_lastValue = emergency_rescan_obj.lastValue;
    let tmp = emergency_rescan_obj.richCaretIndex;
    mapIndexForHighlight();
    emergency_rescan_obj.lastValue = tmp_lastValue;
    emergency_rescan_obj.richCaretIndex = tmp;


    let local_beforelastoffset = G.offsetsArray?.[0]?.beforelastoffset ?? G.beforelastoffset;
    let myObj = emergency_rescan_obj; 

    let adjust = 0;
    let start = myObj.start;
    let end = myObj.end;
    val.index = emergency_rescan_obj.index;
    if( isKokoroTTS()){
      start = myObj.interVal;
      end = myObj.end + start;
    }
    if( myObj.richCaretIndex > 0 || val.index > 0 ){
      adjust = myObj.richCaretIndex + val.index;
    }

    let midString = 0;
    let searchLocation = local_beforelastoffset + adjust + 1;
    if( isKokoroTTS()){
      searchLocation = 0;
    }else{
      midString = myObj.tmpCharIndex;
    }

    G.LinkListArray = [];
    let myRes = getLocationByIndex(0, searchLocation);
    if( myRes.i == 0 ){
      recreateArray( start+adjust+midString, end+adjust+midString , G.LinkListArray, myRes );
    }else{
      recreateArray( start+midString, end+midString , G.LinkListArray, myRes );
    }

    debugOutput("LinkListArray", G.LinkListArray);
    debugOutput( "LinkListArray Highlight", end+local_beforelastoffset+val.index + " " + start+local_beforelastoffset+val.index + " " + local_beforelastoffset+val.index );

    if( !G.serverAddress || G.serverAddress.trim().length == 0 ){
      highlight( G.autoscroll, end+local_beforelastoffset+val.index+midString, start+local_beforelastoffset+val.index+midString, local_beforelastoffset+val.index ); 
    }
    
    if( G.serverAddress && G.serverAddress.trim().length > 0 ){
      
      let adjust = 0;
      let start = myObj.start;
      let end = myObj.interVal;
      val.index = emergency_rescan_obj.index;

      if( isKokoroTTS()){
        start = myObj.lastValue;
      }
      if( myObj.richCaretIndex > 0 || val.index > 0 ){
        adjust = myObj.richCaretIndex + val.index;
      }

      let midString = 0
      let searchLocation = myObj.lastValue + adjust + 1;
      if( isKokoroTTS()){
        searchLocation = 0;
      }else{
        midString = myObj.lastTmpCharIndex
      }

      G.LastLinkListArray = [];
      let local_start;
      let local_end;
      let myRes = getLocationByIndex(0, searchLocation);
      if( myRes.i == 0 ){
        recreateArray( start+adjust+midString, end+adjust+midString, G.LastLinkListArray, myRes );
        local_start = start+adjust+midString;
        local_end = end+adjust+midString;
      }else{
        recreateArray( start+midString, myObj.interVal - myObj.lastValue + midString, G.LastLinkListArray, myRes );
        local_start = myObj.lastValue + adjust + 1 + midString;
        local_end = myObj.interVal + midString;
      }

      debugOutput("LastLinkListArray", G.LastLinkListArray);
      debugOutput( "LastLinkList Highlight", local_end + " " + local_start + " " + myObj.lastValue+val.index );

      if( G.debugOutputVar ){
        let clone = { ...myObj };
        debugOutput( "myObj", clone );
      }


      let end2 = myObj.interVal - myObj.lastValue; 
      highlight( G.autoscroll, local_end, local_start, myObj.lastValue+val.index ); 
      //highlight( G.autoscroll, myObj.interVal, 0, 0 ); //push it. values don't matter, the index gets reset to zero
    }  
    return true;
  }

  G.somethingHasChanged = true; //failed to update, retry again
  restoreGlobalVariables(backup);
  return false;
}

export function emergencyRescan( delay = 400 ){

  if( emergency_rescan_count > 0){
    return;
  }

  emergency_rescan_count++;
  setTimeout(() => {
    let result = runDelayedEmergencyRescan();
    if( result == false ){
      //setTimeout(runDelayedEmergencyRescan, 1500);  
    }
  }, delay);
}

function recreateArray( start, end , myArray, myRes ){

  //let myRes = getLocationByIndex(0, val.index+offsetVar); //adjusting for if reading from middle of the paragraph
  let startLoc = start;
  var current = G._globalLinkedListChildren[myRes.i];

  if( current == null || current == undefined ){
    console.log( G._globalLinkedListChildren );
    console.log( myRes.i );
    return;
  }
  
  for (let i = 0; i < startLoc; i++) {
    if (!current || !current.next) {
        break;
    }
    current = current.next;
  }

  if( current != null && current.data == '\n'){
    current = current.next;
  }

  while (current != null && start < end) {
    myArray.push(current);
    current = current.next;
    start++;
  }

}

function findTargetForEmergencyRescan() {

  // Ensure regex is defined
  const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };
  
  // Create regex with escaped search string

  if (emergency_rescan.length > 0) {
    emergency_rescan = emergency_rescan.substring(0, emergency_rescan.length - (emergency_rescan.length / 3) );
  }

  let escapedSearchText = escapeRegExp(emergency_rescan);
  let reg = new RegExp(escapedSearchText, "ig");
  

  // Step 1: Build an array of text nodes with their values and positions
  //let textNodes = [];
  let concatenatedText = "";
  let nodePositions = [];

  for (let i = 0; i < G._ultra_descendants.length; i++) {
    if (G._ultra_descendants[i].nodeValue != null && !filterByAttributeNameAndValue( G._ultra_descendants[i] ) ) {
      let textNodes = {
        index: i,
        text: G._ultra_descendants[i].nodeValue.replace(/[\s.]/g, ""),
        originalText: G._ultra_descendants[i].nodeValue

      };

      nodePositions.push({
        originalIndex: textNodes.index,
        startPos: concatenatedText.length,
        originalText:textNodes.originalText
      });
      concatenatedText += textNodes.text;
    }
  }
  // Step 2: Concatenate all node values and track positions


  // Step 3: Search for the text in the concatenated string
  //let match = concatenatedText.match(reg);
  let matches = [];
  let match;
  while ((match = reg.exec(concatenatedText)) !== null) {
      matches.push(match); // Store the match
      if (matches.length >= 2){
        debugOutput("Duplicate matches found.");
        return {istrue:false};
      }
  }
 
  if (matches.length === 1) {
    match = matches[0];
    let matchIndex = match.index; // Starting index of the match
    
    // Step 4: Find the node where the match starts
    for (let i = 0; i < nodePositions.length; i++) {
      let currentStart = nodePositions[i].startPos;
      let nextStart = (i < nodePositions.length - 1) ? 
                     nodePositions[i + 1].startPos : 
                     concatenatedText.length;
      
      if (matchIndex >= currentStart && matchIndex < nextStart) {
        // Match starts in this node
        let originalNodeIndex = nodePositions[i].originalIndex;
        
        // Set the current target node
        G._curentTarget = G._ultra_descendants[originalNodeIndex];
        let substring = emergency_rescan_contents.substring(0, 10)
        debugOutput( "SUBSTR:" + emergency_rescan_contents.substring(0, 10), nodePositions[i].originalText );

        let original = nodePositions[i].originalText.replace(/\s{2,}/, " ");
        let index = original.indexOf(substring);
        if( index >= 0 ){
          G.lastoffset = G.lastoffset + index;

          if( G.offsetsArray && G.offsetsArray.length > 0 ){
            G.offsetsArray[0].lastoffset += index;
            G.offsetsArray[0].beforelastoffset += index;
            G.offsetsArray[0].offset += index;
          }

          if( index > 0 || G.sendClickCalled == 0 ){
            emergency_rescan_obj.index = index;
          }

        }else{
          index = 0;
        }
        debugOutput(`Match starts in node ${originalNodeIndex} at G.offset ${matchIndex - currentStart} with an adjusted alignment of ${index} index`);
        return {istrue:true, index};
      }
    }
  } else {
    debugOutput("No match found for the given text.");
    return {istrue:false};
  }
  
  return {istrue:false};
}

function backupGlobalVariables() {
  // Create a local backup of all global variables
  const backup = {
    alldescendants: [...G.alldescendants],
    _ultra_descendants: [...G._ultra_descendants],
    _ultra_index: G._ultra_index,
    _ultra_xLength: G._ultra_xLength,
    _ultra_xLengthRead: G._ultra_xLengthRead,
    _mapping_xLength: G._mapping_xLength,
    _ultra_xLengthBuffer: G._ultra_xLengthBuffer,
    _ultra_lastRect: G._ultra_lastRect,
    _ultra_lastRectNode: G._ultra_lastRectNode,
    totalReadStrLen: G.totalReadStrLen,
    lastReadstr: G.lastReadstr,
    fromEnd: G.fromEnd,
    nodesToWords: [...G.nodesToWords],
    wordsToNodes: [...G.wordsToNodes],
    _ultra_Xstr: G._ultra_Xstr,
    _globalLinkedListChildren: [...G._globalLinkedListChildren],
    _allDescendantsCounter: G._allDescendantsCounter,
    // Store a reference to the current linked list's first node
    _savedLinkedListFirstNode: G._globalLinkedList.next,
    _savedLinkedListSize: G._globalLinkedList.size,
    _savedLinkedListTail: G._globalLinkedList.tail,
    _savedLinkedListResumeFrom: G._globalLinkedList.resumeFrom,
    _savedLinkedListResumeNode: G._globalLinkedList.resumeNode
  };
  
  return backup;
}

function restoreGlobalVariables(backup) {
  // Restore all global variables from the backup
  G.alldescendants = [...backup.G.alldescendants];
  G._ultra_descendants = [...backup._ultra_descendants];
  G._ultra_index = backup._ultra_index;
  G._ultra_xLength = backup._ultra_xLength;
  G._ultra_xLengthRead = backup._ultra_xLengthRead;
  G._mapping_xLength = backup._mapping_xLength;
  G._ultra_xLengthBuffer = backup._ultra_xLengthBuffer;
  G._ultra_lastRect = backup._ultra_lastRect;
  G._ultra_lastRectNode = backup._ultra_lastRectNode;
  G.totalReadStrLen = backup.totalReadStrLen;
  G.lastReadstr = backup.lastReadstr;
  G.fromEnd = backup.fromEnd;
  G.nodesToWords = [...backup.nodesToWords];
  G.wordsToNodes = [...backup.wordsToNodes];
  G._ultra_Xstr = backup._ultra_Xstr;
  G._globalLinkedListChildren = [...backup._globalLinkedListChildren];
  G._allDescendantsCounter = backup._allDescendantsCounter;
  
  // Create a new LinkedList but restore its internal references
  G._globalLinkedList = new LinkedList();
  G._globalLinkedList.next = backup._savedLinkedListFirstNode;
  G._globalLinkedList.size = backup._savedLinkedListSize;
  G._globalLinkedList.tail = backup._savedLinkedListTail;
  G._globalLinkedList.resumeFrom = backup._savedLinkedListResumeFrom;
  G._globalLinkedList.resumeNode = backup._savedLinkedListResumeNode;
}


export function backupEmergencyRescan() {
  // Create a deep copy of all properties
  emergencyRescanBackup = {
    start: emergency_rescan_obj.start,
    lastValue: emergency_rescan_obj.lastValue,
    interVal: emergency_rescan_obj.interVal,
    end: emergency_rescan_obj.end,
    sendClickCalled:G.sendClickCalled,
    lastTmpCharIndex: emergency_rescan_obj.lastTmpCharIndex,
    tmpCharIndex:emergency_rescan_obj.tmpCharIndex

  };

  return emergencyRescanBackup;
}

export function restoreEmergencyRescan() {
  emergency_rescan_obj.start = emergencyRescanBackup.start;
  emergency_rescan_obj.lastValue = emergencyRescanBackup.lastValue;
  emergency_rescan_obj.interVal = emergencyRescanBackup.interVal;
  emergency_rescan_obj.end = emergencyRescanBackup.end;
  emergency_rescan_obj.tmpCharIndex = emergencyRescanBackup.tmpCharIndex;
  emergency_rescan_obj.lastTmpCharIndex = emergencyRescanBackup.lastTmpCharIndex;
  G.sendClickCalled = emergencyRescanBackup.sendClickCalled; //makes sure that we don't try to read where preveous node is out of bounds
}

export function resetObjValues(){
  emergency_rescan_obj.richCaretIndex = 0;
  emergency_rescan_obj.lastValue = 0;
  emergency_rescan_obj.end = 0;
  emergency_rescan_obj.interVal = 0;
  emergency_rescan_obj.index = 0;
  emergency_rescan_obj.tmpCharIndex = 0;
  emergency_rescan_obj.lastTmpCharIndex = 0;
}


export function updateObjData(){


  G.debugSelectionVar === 1 && (G.somethingHasChanged = true); //don't forget to remove this
  holdOffOnScanning = false;
  if( scannedOriginalText ){
    emergency_rescan_obj.richCaretIndex = 0;
    emergency_rescan_obj.lastValue = 0;
    emergency_rescan_obj.end = 0;
    emergency_rescan_obj.interVal = 0;

    holdOffOnScanning = true;
    scannedOriginalText = false;    
    
    //emergency_rescan_obj.index = 0;
    
    if( !G.serverAddress || G.serverAddress.trim().length == 0 ){
      G.sendClickCalled = 1;
      emergencyRescanBackup.sendClickCalled = 1;
    }else{
      G.sendClickCalled = 2;
      emergencyRescanBackup.sendClickCalled = 2;
    }
  }

  //only for the first sentence, irrelevant now. Might remove it eventually.
  if( G.FirstSentenceSendClickCalled > 0 ){
    if( G.FirstSentenceSendClickCalled == 2 ){
      emergency_rescan_obj.richCaretIndex = 0 /*G.richCaretIndex*/;
    }
    G.FirstSentenceSendClickCalled--;
  }else{
    emergency_rescan_obj.richCaretIndex = 0;
  }


  if( G.sendClickCalled > 0 ){
    holdOffOnScanning = true;
    G.sendClickCalled--;
  }


  emergency_rescan_obj.start = 0;
  emergency_rescan_obj.lastValue = emergency_rescan_obj.interVal;
  emergency_rescan_obj.interVal = G.lastoffset
  emergency_rescan_obj.end = G.offset - G.lastoffset;

}
