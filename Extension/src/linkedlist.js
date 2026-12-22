import { G } from './globalvars.js';
import{ replaceNumbers, romanToInt } from './numberreformat.js'


class LinkNode {
  constructor(data, realIndex, extra = null, next = null, lastIndex = null) {
    this.data = data;
    this.extra = extra;
    this.realIndex = realIndex;
    this.lastIndex = lastIndex;
    this.next = next;
  }
}

export class LinkedList {
  constructor() {
    this.next = null;
    this.size = 0;
    this.tail = null;
    this.resumeFrom = null;
    this.resumeNode = null;
  }

  /*Insert into the tail if nothing was deleted, would have to update tail otherwise*/
  insertToTail(data, realIndex, extra = null, next = null, lastIndex = null) {
    const node = new LinkNode(data, realIndex, extra, next, lastIndex);
    if (this.tail == null) {
      this.next = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }

    this.size++;
  }
  /*insertToTail(data, realIndex) {
    const node = new LinkNode(data, realIndex);
    let tail = null;
    if (!this.next) {
      this.next = node;
    } else {
      tail = this.next;
      while (tail.next) {
        tail = tail.next;
      }
      tail.next = node;
    }
    this.size++;
  }*/

  giveMeTheString() {
    var current = this;
    var str = "";
    while (current.next != null) {
      str += current.next.data;
      current = current.next;
    }
    return str;
  }

  giveMeTheStringAndIndex() {
    var current = this;
    var str = "";
    while (current.next != null) {
      str += "|" + current.next.realIndex + "|";
      str += current.next.data;
      current = current.next;
    }

    return str;
  }

  removeAndReplaceFromIndex(myStart, myLength, newString) {
    var current = this;
    /*traverse to the node before myStart*/

    if (this.size < myStart + myLength) {
      /*console.log("element doesn't exist");*/
      return false;
    }

    var i = 0;
    if (this.resumeFrom && myStart > this.resumeFrom) {
      i = this.resumeFrom;
      current = this.resumeNode;
    }

    for (; current.next != null && i < myStart; i++) {
      current = current.next;
    }
    this.resumeFrom = i;
    this.resumeNode = current;
    if (current.next != null) {
      var firstIndex = current.next.realIndex;
      var extra = current.next.extra;
      var lastExtra = current.next.extra;
    } else {
      firstIndex = myLength * -1;
      extra = { nodeIndex: -1 };
      lastExtra = { nodeIndex: -1 };
    }
    var lastIndex = 0;

    //if a zero length string is inserted we need to set the indexes for the link list
    if (myLength == 0) {
      //lastIndex = current.next.realIndex;
      if (current.next.lastIndex != null) {
        lastIndex = current.next.lastIndex;
      } else {
          lastIndex = current.next.realIndex;
      }
      
      lastExtra = current.next.extra;
    }

    for (var i = 0; i < myLength; i++) {
      if (i + 1 == myLength) {
        //lastIndex = current.next.realIndex;
        if (current.next.lastIndex != null) {
          lastIndex = current.next.lastIndex;
        } else {
            lastIndex = current.next.realIndex;
        }

        lastExtra = current.next.extra;
      }
      current.next = current.next.next;
      this.size--;
    }

    var myStringArray = Array.from(newString);
    for (var i = 0; i < myStringArray.length; i++) {
      const node = new LinkNode(myStringArray[i], firstIndex);
      if (myStringArray.length == 1) {
        node.realIndex = firstIndex;
      } else {
        if (i + 1 == myStringArray.length) {
          node.realIndex = lastIndex;
        }
      }

      if (i > 0) {
        if (lastExtra != extra) {
          node.realIndex = 0;
        }
        node.extra = lastExtra;
      } else {
        node.extra = extra;
      }

      node.lastIndex = lastIndex;
      node.next = current.next;
      current.next = node;
      current = current.next;
      this.size++;
    }

    return true;
  }
}

export function insertListToTail(str, start = 0) {
  const extra = { nodeIndex: G._allDescendantsCounter };
  for (var i = 0; i < str.length; i++) {
    let index = start;
    if (start < 0) {
      index = 0;
    }
    G._globalLinkedList.insertToTail(str.substring(i, i + 1), index, extra);
    start++;
  }
}


export function replaceValuesInList(linkedList) {
  var OriginalStr = linkedList.giveMeTheString();
  for (const [key, value] of Object.entries(G.replaceDictionary)) {
    try {
      const regex = new RegExp(G.spaceAlternative, "g");
      OriginalStr = OriginalStr.replace(regex, " ");
      OriginalStr = processKeyValuesForReplace(key, value, linkedList, OriginalStr);
    } catch (ex) {
      console.log(ex);
    }
  }
}


//had AI rewrite this for me, hopefully it works as intended
export function processKeyValuesForReplace(key, data, linkedList, OriginalStr) {
  
  let value, params = "ig", my_tmpStr, groupFix, excludeList;
  if (data instanceof Object) {
      my_tmpStr = data.value;
      value = data.value;
      params = data.params.replace(/[^gmisuyd]/gi, "");
      if (!params) params = "ig";
  } else {
      my_tmpStr = data;
      value = data;
  }

  groupFix = my_tmpStr;
  if (groupFix.startsWith("{replaceRomanNumerals}")) {
    excludeList = key.trim() !== "" ? key : null;
    key = "(?<!\\S -)\\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\\b|\\s|-|$|[.,!?])";
  }

  const mykey = key;
  const reg = new RegExp(mykey, params);
  let result, possibleChange = false, replaceOffset = 0;
  const hasG = params.includes("g");

  while ((result = reg.exec(OriginalStr)) !== null) {
      possibleChange = true;
      if (result.index === reg.lastIndex && hasG) {
          reg.lastIndex++;
      }

      if (groupFix.startsWith("{Lcase}")) {
          my_tmpStr = result[0].toLowerCase();
      }

      if (groupFix.startsWith("{replaceRomanNumerals}")) {
        my_tmpStr = replaceRomanNumerals( result[0], excludeList );
      }

      if (groupFix.startsWith("{replaceNumbers}")) {
        my_tmpStr = replaceNumbers( result[0], excludeList );
      }
      

      if (value.match(/\$\d/gi)) {
          for (let i = 1; i < result.length; i++) {
              const tmpResult = result[i];
              if (typeof tmpResult !== "undefined") {
                  const myExp = new RegExp("\\$" + i, "ig");
                  my_tmpStr = my_tmpStr.replace(myExp, tmpResult);
              }
          }
      }

      let newstr = "";
      let success;
      if (mykey === "\\s+" || mykey === "\\s{2,}") {
          const word_regexp = /\n/;
          newstr = result[0].match(word_regexp) ? "\n" : my_tmpStr;
          success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, newstr);
      } else {
          success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, my_tmpStr);
      }

      if (success) {
          replaceOffset += Array.from(my_tmpStr).length - result[0].length;
      }

      my_tmpStr = groupFix;
      if (reg.lastIndex === 0) break;
  }
  return possibleChange ? linkedList.giveMeTheString() : OriginalStr;
}

function replaceRomanNumerals(input, excludeList = null) {
  const defaultExcludedPatterns = [
    "I", "IV", "V", "XL", "MC", "CD", "DC", "X", "C", "L", "D", "M",
    "VI", "XI", "IX", "CI", "DI", "LI", "MI", "CLI", "MCI", "CIV", 
    "DIV", "LIV", "MIX", "VIC", "MDI", "CV", "DM", "LC", "LI", "MC", 
    "MD", "VI", "IM", "MM", "MX", "IC", "XI", "IX", "CX", "DX", "LX", 
    "MV", "CM", "DM", "LM", "MM", "VM", "CC", "ML"
  ];

  // Parse the excludeList string into an array or use the default
  const excludedPatterns = excludeList
    ? excludeList.split(',').map(pattern => pattern.trim())
    : defaultExcludedPatterns;
  
  return input.replace(
    /(?<!\S \-)\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\b|\s|\-|$|[.,!?])/g, 
    match => {
      // Check if the match is in the exclusion list
      if (excludedPatterns.includes(match)) {
        return match; // Return the original text, don't convert it
      }
      return romanToInt(match); // Convert valid Roman numerals
    }
  );
}