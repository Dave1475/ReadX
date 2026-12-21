import {
    LinkedList,
    insertListToTail,
    processKeyValuesForReplace,
    replaceValuesInList
} from './linkedlist.js';

import {
    G
} from './globalvars.js';

import {
    st,
    voices
} from './contentstate.js';

import {
    eraseWords,
    trimmer
} from './helpers.js';

import {
    checkAllParents,
    checker,
    filterByAttributeNameAndValue,
    findNearestBlockContainer,
    hasWhiteSpaceStyle,
    insideCur,
    isItHidden,
    pointInRect,
    theSame
} from './domutils.js';

import {
    highlight,
    removeMyHighlight,
    shouldIHighlight
} from './highlight.js';

import {
    resetEmergencyRescanState,
    setEmergency_rescan_contents,
    setScannedOriginalText
} from './emergencyscan.js';

import {
    isItAWord
} from './delimiterallignment.js';

import {
    hasSelection
} from './click.js';






export function MapForReplace(OriginalStr) {
  const linkedList = new LinkedList();

  /*var OriginalStrArray = Array.from(OriginalStr);
  for (var i = 0; i < OriginalStrArray.length; i++) {
    linkedList.insertToTail(OriginalStrArray[i], i);
  }*/

  // populate the linkdList with char array, the same as what RegEx would understand (╯°□°)╯︵ ┻━┻
  for (var i = 0; i < OriginalStr.length; i++) {
    linkedList.insertToTail(OriginalStr.substring(i, i + 1), i);
  }

  replaceValuesInList(linkedList);
  return linkedList;
}

export function replaceGlobally(original, searchTxt, replaceTxt) {
  const regex = new RegExp(searchTxt, "gi");
  return original.replace(regex, replaceTxt);
}

export function addXLength(tmpLength) {
  if (G._mapping_xLength) {
    G._ultra_xLength += tmpLength;
  }
}



//const BR_P_REGEX = /\bbr\b|\bp\b/gi; 
export function recurseAndAdd(el, descendants, fromshadow = false, findshadow = false) {

  var children = el.childNodes;
  var tmpLength = 0;

  if (children == null || children.length == 0) {
    if (!findshadow && ((st.allowBR &&  (el.nodeName === 'BR' || el.nodeName === 'P')) || (el.nodeValue != null && (tmpLength = trimmer(el.nodeValue).length) > 0))) {
      addXLength(tmpLength);
      !findshadow && descendants.push(el);
    }
  } else {
    if (isItHidden(el) == false) {
      for (let i = 0; i < children.length; i++) {
        if (children[i].shadowRoot) {
          recurseAndAdd(children[i].shadowRoot, descendants, true, findshadow);
          findshadow && descendants.push(children[i]);
        }
        //if (G.allowSVG || children[i].childNodes.length == 0 || children[i].innerText != null) {
        recurseAndAdd(children[i], descendants, fromshadow, findshadow);
        //}
      }
    }
  }
}

export function findShadowChild(el, selection) {
  let recursed = false;
  if (G.shadow_descendants.length == 0) {
    recurseAndAdd(el, G.shadow_descendants, false, true);
    recursed = true;
  }

  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < G.shadow_descendants.length; i++) {
      if (G.shadow_descendants[i].shadowRoot) {
        let sel = G.shadow_descendants[i].shadowRoot.getSelection();
        if (sel?.anchorNode?.nodeValue != null) {
          return sel;
        }
      }
    }
    if (recursed) {
      break;
    }
    G.shadow_descendants = [];
    recurseAndAdd(el, G.shadow_descendants, false, true);
    recursed = true;
  }

  return selection;
}

export function mapNodesFromRootVal(t, descendants) {
  if (document && document.body && document.body.children) {
    for (let i = 0; i < t.length; i++) {
      var tmpNode;
      if (t[i].shadowRoot) {
        tmpNode = t[i].shadowRoot;
        recurseAndAdd(tmpNode, descendants, true);
      }
      tmpNode = t[i];
      //if (G.allowSVG || trimmer(tmpNode.innerText).length > 0) {
      if (isItHidden(tmpNode, false) == false && checker(tmpNode.tagName.toLowerCase())) {
        recurseAndAdd(tmpNode, descendants);
      }
      //}
    }
  }
}



export function getNextTarget(_curentTarget) {

  let i = G._ultra_index;
  if( G.resumeFromTarget > 0 ){
      i = G.resumeFromTarget;
      G.resumeFromTarget = 0;
  }

  for (; i < G._ultra_descendants.length; i++) {
    /*the way it "works":
      it first finds the current target and sets the index
      the index is used for everything after that.
    */

    var targetIndex = -1;
    if (G._ultra_index == 0) {
      if (_curentTarget == G._ultra_descendants[i].parentNode || _curentTarget == G._ultra_descendants[i] || isBookMark(G._ultra_descendants[i])) {
        targetIndex = i;
      } else {
        G._ultra_xLengthRead += trimmer(G._ultra_descendants[i].nodeValue).length;
      }
    } else {
      targetIndex = G._ultra_index;
    }

    if (targetIndex >= 0) {
      values = traverseTargets(targetIndex);
      if (values[1] != null) {
        G._ultra_index = values[1]; // update the index!!!!
      }
      return values; //0th element is the target
    }
  }
  return null;
}


//used to traverse targets, pass false to look ahead without committing the data, as long as G._ultra_index is > 0
export function traverseTargets(targetIndex, commit = true) {
  var ultraNode = G._ultra_descendants;

  for (var j = targetIndex; j < ultraNode.length; j++) {


    if (checkAllParents(ultraNode[j]) || filterByAttributeNameAndValue(ultraNode[j]) ) {
      continue;
    }

    try {
      if (ultraNode[j].nodeName.match(/\bp\b/gi)) {
        let tmpBR = "\n";
        if (commit) {
          G.constantlyChangingContent && (G._ultra_Xstr += tmpBR);
          insertListToTail(tmpBR);
        }
        return [ultraNode[j], j + 1, tmpBR];
      } else if (ultraNode[j].nodeName.match(/\bbr\b/gi)) {
        let tmpBR = "\n";
        const style = window.getComputedStyle(ultraNode[j]);
        if (style.display === "none" || style.visibility === "hidden") {
            tmpBR = "";
        }
        if (commit) {
          //addBuffer( tmpBR );
          G.constantlyChangingContent && (G._ultra_Xstr += tmpBR);
          insertListToTail(tmpBR);
        }
        return [ultraNode[j], j + 1, tmpBR];
      } else if (ultraNode[j] && ultraNode[j].nodeValue) {

        var tmpStr = ultraNode[j].nodeValue;
        //tmpStr = callReplace(tmpStr);
        var voiceChange = "";
        commit && (voiceChange = nodeReplace(tmpStr, ultraNode[j]).added);
        if (!hasWhiteSpaceStyle(ultraNode[j])) {
          tmpStr = replaceGlobally(tmpStr, "\n", " ");
        }

        if (trimmer(tmpStr).length > 0) {
          var NewLineOrSpaceOrNothing = "";
          if (tmpStr != " " && (trimmer(tmpStr, true).length > 0 || areThereDelimiters(tmpStr))) {
            if (tmpStr.replace(/\s{2,}/, " ") != " ") {
              NewLineOrSpaceOrNothing = newlineSpaceOrNothign(ultraNode[j], commit);
            }
            if (commit) {
              //addBuffer(NewLineOrSpaceOrNothing + tmpStr);
              //G._ultra_Xstr += NewLineOrSpaceOrNothing + tmpStr;
              G.constantlyChangingContent && (G._ultra_Xstr += callReplace(NewLineOrSpaceOrNothing + tmpStr));
              if (NewLineOrSpaceOrNothing.length > 0) {
                insertListToTail(NewLineOrSpaceOrNothing);
              }

              if (G.attributeName && G.attributeValue && voiceChange.length > 0) {
                insertListToTail(voiceChange + tmpStr + " ...", voiceChange.length * -1);
              } else {
                insertListToTail(tmpStr);
              }
            }
          } else {
            if (commit) {
              //addBuffer( tmpStr );
              G.constantlyChangingContent && (G._ultra_Xstr += tmpStr);
              insertListToTail(tmpStr);
            }
          }

          if (commit) {
            addBuffer(trimmer(ultraNode[j].nodeValue).length);
          }

          tmpStr = callReplace(tmpStr);
          commit && (tmpStr = nodeReplace(tmpStr, ultraNode[j]).tmpStr);
          return [ultraNode[j], j + 1, NewLineOrSpaceOrNothing, tmpStr];
        }
      }
    } catch (Ex) {
    }
  }

  return [null, null, null];
}

export function getRangesFromLocation(c1, start, end) {
  try {
    let range = document.createRange();
    range.setStart(c1, start);
    range.setEnd(c1, end);
    return range.getClientRects();
  } catch (e) {
    console.log(e);
    return null;
  }
}

export function newlineSpaceOrNothign(el, commit) {
  let str = "";
  const regxMatch = /\btext\b|\bbdi\b|\bspan\b|\bfont\b|\bbasefont\b|\bstrong\b|\bem\b|\bsup\b|\bi\b|\bcode\b|\ba\b|\bb\b|\btime\b|\bkbd\b|\bmark\b|\bsamp\b|\bsub\b|\bu\b|\bwbr\b|\bvar\b|\bli\b/gi;
  if (el.parentNode.tagName.match(regxMatch)) {
    
    var parent = findNearestBlockContainer(el) ?? findTopParent(el, regxMatch);
    str = whatToAdd(parent, commit);

    
    if (el.parentNode.tagName.match(/\ba\b/gi)) {
      str += " ";
    }

    if (G.treatSpanAsDiv == true && str != "\n" && el.parentNode.tagName.match(/\bspan\b/gi)) {
      str += " ";
    }
  } else {
    str = whatToAdd(el, commit);
  }
  return str;
}



export function nodeFromIndex(i) {
  var id = G.spanidOfAlldescendants[i];
  for (let j = 0; j < st.allSelectedNodes.length; j++) {
    if (st.allSelectedNodes[j] && st.allSelectedNodes[j].dom.firstChild === G.alldescendants[id]) {
      return { node: st.allSelectedNodes[j].dom.firstChild, id: id };
    }
  }

  return { node: null, id: id };
}

export function countSpacesArray(elArray, commit) {
  var length = 0;
  var string = "";
  var value;
  var el;
  for (let i = 0; i < elArray.length; i++) {
    if (i == 0 && elArray[i] - 1 >= 0) {
      el = nodeFromIndex(elArray[i] - 1);
      value = countSpaces(el, commit);
      //length += value.length;
      string += value.string;
    }

    el = nodeFromIndex(elArray[i]);
    value = countSpaces(el, commit);
    length += value.length;
    string += value.string;
  }
  const count = (string.match(/ <readxspace-1337\n>|<readxspace-1337\n> /g) || []).length;
  length -= count;
  return { length: length, string: string };
}

export function countSpaces(elval, commit) {
  let str = "";
  tmpStr = "";
  let add = "";

  el = elval.node;
  //if( el == null && G.alldescendants[elval.id]?.nodeValue?.replace(/\s+/, " ") == " " ){
  //return { length: 0, string:" "};
  //}

  if (el && el.nodeValue) {
    var tmpStr = el.nodeValue;
    tmpStr = callReplace(tmpStr);
    commit && (tmpStr = nodeReplace(tmpStr, el).tmpStr);
    if (!hasWhiteSpaceStyle(el)) {
      tmpStr = replaceGlobally(tmpStr, "\n", " ");
    }

    if (trimmer(tmpStr).length > 0) {
      if (tmpStr.replace(/\s{2,}/, " ") != " " && (trimmer(tmpStr, true).length > 0 || areThereDelimiters(tmpStr))) {
        el = el.firstChild;
        while (el?.parentNode?.tagName?.length > 0 && el.parentNode.tagName.match("CUSTOMREADXSPAN")) {
          el = el.parentNode;
        }
        str = newlineSpaceOrNothign(el, commit);
      }
    }
  }

  if (str.length > 0) {
    add = "<readxspace-1337\n>";
  }

  return { length: str.length, string: add + tmpStr };
}

export function checkID(id, value) {
  if (id && id.length > 0 && id.indexOf(value)) {
    return true;
  }
  return false;
}

export function checkElementAttributes(element) {
  el = element.parentNode;

  while (
    el instanceof HTMLElement &&
    (checkID(el.getAttribute("id"), "ttsh") || checkID(el.getAttribute("id"), "ttshmyHighlight") || checkID(el.getAttribute("id"), "mycustomreadxhspan"))
  ) {
    el = el.parentNode;
  }

  if (el instanceof HTMLElement) {
    if (G.attributeValue && G.attributeName && G.attributeValue.trim().length > 0 && el.getAttribute(G.attributeName)) {
      if (el.getAttribute(G.attributeName).toLowerCase().indexOf(G.attributeValue) >= 0) {
        return true;
      }
    }
  }
  return false;
}

export function nodeReplace(tmpStr, element) {
  if (checkElementAttributes(element) == true) {
    let css_before = window.getComputedStyle(element.parentNode, ":before").content;
    let remove = "x";
    if (G.removeNickNames) {
      remove = "o";
    }

    let before = "";
    if (css_before && css_before.match(/@/g)) {
      return { tmpStr: tmpStr, added: "" };
    }

    tmpStr = "ApplyVoiceChange:" + remove + " " + before + tmpStr + " ...";
    let str = "ApplyVoiceChange:" + remove + " ";
    return { tmpStr: tmpStr, added: str };
  }

  return { tmpStr: tmpStr, added: "" };
}

export function findTopParent(node, regxMatch) {
  while (node.parentNode.tagName.match(regxMatch)) {
    node = node.parentNode;
  }
  return node;
}

export function addBuffer(BLength) {
  //trimmer(G._ultra_descendants[i].nodeValue).length
  G._ultra_xLengthBuffer += BLength;
}

export function isCurrentItemFollowedByANewLine() {
  if (G._ultra_index > 0) {
    var values = traverseTargets(G._ultra_index, false);
    if (values && values[2] != null) {
      return values[2] == "\n";
    } else {
      return true; // reached the end so it doesn't matter.
    }
  }
  return false;
}

export function areThereMoreElements() {
  if (G._ultra_index > 0) {
    var values = traverseTargets(G._ultra_index, false);
    if (values && values[2] != null) {
      return { hasMore: true, values: values };
    } else {
      return { hasMore: false, values: null }; // reached the end
    }
  }
  return { hasMore: true, values: null }; //return true, haven't started reading;
}







// measure the rectangle of an object and return if it's below or next to previous one
export function whatToAdd(node, commit = true) {

  var addition = "";
  //var rect = node.getBoundingClientRect();
  var target = node.nodeType === 3 ? node.parentNode : node;
  var rect = target.getBoundingClientRect();

  /*if( commit ){
    console.log( node.parentNode );
    console.log( node.nodeValue);
    console.log (rect);
  }*/
  if (G._ultra_lastRect != null) {
    if (G._ultra_lastRect == rect) {
      addition = "";
    } else if (pointInRect(G._ultra_lastRect.left, G._ultra_lastRect.top, G._ultra_lastRect.right, G._ultra_lastRect.bottom, rect.left, rect.top)) {
      addition = "";
    } else if (G._ultra_lastRect.bottom == rect.bottom && pointInRect(rect.left, rect.top, rect.right, rect.bottom, G._ultra_lastRect.left, G._ultra_lastRect.top)) {
      //added recently, not sure if accurate
      addition = "";
    } else if (!theSame(G._ultra_lastRect, rect)) {
      addition = "\n";
    } else if (G._ultra_lastRect.left == rect.left && G._ultra_lastRect.top == rect.top) {
      //if it's the same parent, don't add spaces
      addition = "";
    } else {
      addition = " ";
    }

    //in case there is a span across two different child elements with different parents
    if( addition == "" && target !==  G._ultra_lastRectNode ){
      addition = " ";
    }

  }
  if (commit) {
    G._ultra_lastRect = rect;
    G._ultra_lastRectNode = target;
  }
  return addition;
}




export function mapIndexForHighlight(shouldAwait = false) {
  /*console.log("mapping indexes");*/
  if (G.readMultipleNodes == true) {
    G.mappingMultipleNodes = true;
    st.allowBR = true;
  }

  G._ultrafast = true;
  if (document && document.body && document.body.children) {
    if (G.doc != null) {
      if( G.serverAddress && G.serverAddress.trim().length > 0 ){
        
        //console.log( shouldIHighlight(SIH_offset) ); //keep it here in case we ever find a probelm this causes.
        if( st.lastPos == -1 || shouldIHighlight(st.SIH_offset) ){
          //removeMyHighlight(); //remove this highlight check because server does it's own highlighting? Maybe?
        }
      }else{
        removeMyHighlight();
      }
      
    }

    setTargetBufferVariables();

    //printUltra();
    getTargetBuffer();

    processKeyValuesForReplace("\\s{2,}", { value: " ", params: "ig" }, G._globalLinkedList, G._globalLinkedList.giveMeTheString());

    if (G.emergencyRescanEnabled ){
      setEmergency_rescan_contents( 
        G._globalLinkedList.giveMeTheString().replace(/ApplyVoiceChange:.|\.\.\./gm, "") 
      );

      resetEmergencyRescanState();
      setScannedOriginalText(true);
    }
    replaceValuesInList(G._globalLinkedList);
    G.x = G._globalLinkedList.giveMeTheString();
    G.x = removeEmoji(G.x);
    mapSpanX();

    if (G.outputOriginalText) {
      console.log("ORIGINAL TEXT:");
      console.log(G.x);
    }
    G.x = eraseWords(G.x);

    return;
  } else {
    return;
  }
}

export function setTargetBufferVariables() {
  //reset these variables on new iteration.
  if (G.alldescendants.length == 0) {
    G._ultra_descendants = [];
    G._ultra_index = 0;
    G._ultra_xLength = 0;
    G._ultra_xLengthRead = 0;
    var t = document.body.children;
    G._mapping_xLength = true;
    mapNodesFromRootVal(t, G._ultra_descendants);
    G._mapping_xLength = false;
  } else {
    G._ultra_xLengthRead += G._ultra_xLengthBuffer;
  }

  G._ultra_xLengthBuffer = 0;
  G._ultra_lastRect = null;
  G.totalReadStrLen = 0;
  G.lastReadstr = "";

  G.fromEnd = false;
  G.alldescendants = [];
  G.nodesToWords = [];
  G.wordsToNodes = [];
  G._ultra_Xstr = "";
  G._globalLinkedList = new LinkedList();
  G._globalLinkedListChildren = [];
  G._allDescendantsCounter = 0;
}









export function getTargetBuffer() {
  var i;
  var nextTarget;

  for (i = 0; G._curentTarget && (nextTarget = getNextTarget(G._curentTarget)) != null; i++) {
    //let nextTarget = getNextTarget(G._curentTarget); // zeroth element is the target
    if (nextTarget && nextTarget[0]) {
      if (!nextTarget[0].nodeName.match(/\bbr\b|\bp\b/gi)) {
        G.alldescendants.push(nextTarget[0]);
        G._allDescendantsCounter++;
      }
    } else {
      break;
    }
    G._ultra_Loops = i;

    var readTargetsValues = traverseTargets(G._ultra_index, false);
    var readTargets = readTargetsValues[0];
    if (readTargets && (G.richCaretIndex == 0 || !insideCur(readTargets, G._curentTarget)) && readTargets.parentNode !== nextTarget[0].parentNode) {
      //limiting the amount of data the for loop can grab while ensuring it's not going to be empty.
      if (G.constantlyChangingContent) {
        if (nextTarget && nextTarget.length == 4 && readTargets && nextTarget[0].nodeValue !== undefined) {
          // makes sure the next element isn't empty, and if it is read the one after that.
          if (isCurrentItemFollowedByANewLine() && isNotEmpty(G._ultra_Xstr) /*&& isNotEmpty(nextTarget[3])*/) {
            break;
          }
        }
      } else if ((G._ultra_xLengthBuffer > 600 || (G._ultra_xLengthBuffer > 400 && i > 30)) && isCurrentItemFollowedByANewLine()) {
        break;
      } else if ((G._ultra_xLengthBuffer > 2500 || (G._ultra_xLengthBuffer > 1500 && i > 40)) && isCurrentItemFollowedByANewLine()) {
        break;
      }
    }
  }

  G._curentTarget = nextTarget;
  G._ultra_Loops = i;
}

export function mapSpanX() {
  var curLength = 0;
  G.spanxLocations = [];
  G.spanidOfAlldescendants = Array(G.alldescendants.length).fill(-1);
  G.alldescendantsToSpanid = Array(G.alldescendants.length).fill(-1);
  G.wordsToNodes = [];
  G.nodesToWords = [];

  var current = G._globalLinkedList?.next;
  var nodeIndex = -1;
  let mapIndexOffset = 0;
  i = 0;

  while (current != null) {
    G.nodesToWords[curLength] = curLength;
    G.wordsToNodes[curLength] = curLength;

    if (current?.extra?.nodeIndex != nodeIndex) {
      G.spanxLocations.push(curLength);
      let nu = mapIndexOffset; //current?.extra?.nodeIndex - (_startingNodeIndex + mapIndexOffset);
      mapIndexOffset++;
      G._globalLinkedListChildren[nu] = current;
      G.spanidOfAlldescendants[nu] = current?.extra?.nodeIndex;
      G.alldescendantsToSpanid[current?.extra?.nodeIndex] = nu;
    }
    nodeIndex = current?.extra?.nodeIndex;
    current = current.next;
    curLength++;
  }

  G.nodesToWords[curLength] = curLength;
  G.wordsToNodes[curLength] = curLength;
  G.spanxLocations.push(curLength);
}

export function isNotEmpty(str) {
  return trimmer(isItAWord(eraseWords(str), voices[G.currentVoice].name)).length > 0;
}

export function callReplace(tmpStr) {
  tmpStr = MapForReplace(tmpStr).giveMeTheString();

  var reg = new RegExp(G.unified_emoji_ranges.join("|"), "g");
  if (G.readMultipleNodes == true) {
    tmpStr = tmpStr.replace(reg, G.spaceAlternative);
  } else {
    tmpStr = tmpStr.replace(reg, " ");
  }

  /*Remove accents / diacritics in a string*/
  /*tmpStr = tmpStr.normalize("NFD").replace(/[\u0300-\u036f]/g, "");*/

  return tmpStr;
}

export function removeEmoji(tmpStr) {
  var reg = new RegExp(G.unified_emoji_ranges.join("|"), "g");
  if (G.readMultipleNodes == true) {
    tmpStr = tmpStr.replace(reg, G.spaceAlternative);
  } else {
    tmpStr = tmpStr.replace(reg, " ");
  }
  return tmpStr;
}




export function areThereDelimiters(myTrim) {
  var word_regexp = /[\.\?\!'"]|[\u2018\u2019\u201A\u201B\u2032\u2035]|[\u201C\u201D\u201E\u201F\u2033\u2036]/;
  if (myTrim.match(word_regexp)) {
    return true;
  }
  return false;
}

export function isBookMark(ultraNode) {
  if (G._ultrafast && trimmer(ultraNode.nodeValue).length > 0 && trimmer(G.bookmarkString).length > 0) {
    if (ultraNode.nodeValue == G.bookmarkString) {
      G.bookmarkString = "";
      return true;
    }
  }
  return false;
}

export function update() {
  if (G.doc != null) {
    removeMyHighlight();
  }
  if( G.resumeFromTarget == 0 ){
    G.alldescendants = [];
    G.nodesToWords = [];
    G.wordsToNodes = [];
  }

  mapIndexForHighlight();

  /*console.log( G.x + " mapped this" );*/
  if (!hasSelection() && G.canceled == false) {
    highlight();
  } else if (!hasSelection() && G.lastDoc != null && G.supressHighlight == false) {
    highlight(false);
    /*addDialogToNode(G.lastDoc);*/
  }
}

export function updateIndexes(ms = 2000, shouldUpdate = false) {
  update();
}