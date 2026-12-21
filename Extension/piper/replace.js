// replace.js — text clean-up pipeline ported from index.js (ReadX).
// Keeps the original LinkedList so every spoken chunk can be mapped back
// to the exact text the user originally pasted.

let replaceDictionary = {};
let eraseDictionary = {};
let domain = "All";
let _globalLinkedList = null;

const numberWordRegex = /\b[\p{L}\p{N}.,_-]*\p{N}[\p{L}\p{N}.,_-]*\b/gu;

function regexEscape(str) {
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

// ---- number -> words (verbatim from index.js) ----
function formatLargeNumber(number) {
  if (number === 0) {
    return "0"; // Return "0" for the literal zero case, might not need it, regex should be ignoring anything that starts with zero
  }

  const trillion = 1000000000000;
  const billion = 1000000000;
  const million = 1000000;
  const thousand = 1000;

  let result = [];

  if (number >= trillion) {
    const trillions = Math.floor(number / trillion);
    result.push(`${trillions} trillion`);
    number %= trillion;
  }

  if (number >= billion) {
    const billions = Math.floor(number / billion);
    result.push(`${billions} billion`);
    number %= billion;
  }

  if (number >= million) {
    const millions = Math.floor(number / million);
    result.push(`${millions} million`);
    number %= million;
  }

  if (number >= thousand) {
    const thousands = Math.floor(number / thousand);
    result.push(`${thousands} thousand`);
    number %= thousand;
  }

  if (number > 0) {
    result.push(`${Math.floor(number)}`);
  }

  return result.join(". ");
}


function wholeNumberToWords(input) {
  let numStr = input.replace(/,/g, '');
  if (!/^[+-]?\d+(\.\d+)?$/.test(numStr)) return input;

  let [intPart, decimalPart] = numStr.split('.');

  // Return small numbers immediately
  if (intPart.length <= 3) {
      return decimalPart ? intPart + '.' + decimalPart : intPart;
  }

  // Define scale names
  const scales = [
      '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion',
      'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion',
      'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion',
      'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion',
      'vigintillion', 'unvigintillion', 'duovigintillion', 'trevigintillion', 'quattuorvigintillion',
      'quinvigintillion', 'sexvigintillion', 'septenvigintillion', 'octovigintillion', 'novemvigintillion',
      'trigintillion', 'untrigintillion', 'duotrigintillion', 'tretrigintillion', 'quattuortrigintillion',
      'quintrigintillion', 'sextrigintillion', 'septentrigintillion', 'octotrigintillion', 'novemtrigintillion',
      'quadragintillion', 'quinquagintillion', 'sexagintillion', 'septuagintillion', 'octogintillion', 
      'nonagintillion', 'centillion'
  ];

  let groups = [];
  let str = intPart;
  while (str.length > 0) {
      groups.unshift(str.slice(-3));
      str = str.slice(0, -3);
  }

  let words = [];
  for (let i = 0; i < groups.length; i++) {
      let g = parseInt(groups[i], 10); // Convert to number to remove leading zeros
      let scale = scales[groups.length - 1 - i] || '';

      if (g === 0) continue;

      words.push(g + (scale ? ' ' + scale : ''));
  }

  // Join the scale parts together
  let result = words.join(' ').trim();

  // Attach the decimal to the end of the entire string
  return decimalPart ? result + '.' + decimalPart : result;
}

function replaceNumbers(input) {

  input = wholeNumberToWords( input ) ||  input;

  // Helper function to handle numbers from 1-999
  function convertLessThanOneThousand(num) {
    const onesWithoutComma = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 
                'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 
                'seventeen', 'eighteen', 'nineteen'];
    const tensWithoutComma = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const ones = onesWithoutComma.map(word => word === '' ? '' : word + '');
    const tens = tensWithoutComma.map(word => word === '' ? '' : word + '');
    
    if (num === 0) {
      return '';
    } else if (num < 20) {
      return ones[num];
    } else if (num < 100) {
      return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? '-' + ones[num % 10] : '');
    } else {
      return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + convertLessThanOneThousand(num % 100) : '');
    }
  }

  // Helper function to convert ordinal suffixes
  function getOrdinalWord(num) {
    const specialOrdinals = {
      1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
      6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
      11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
      16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth',
      30: 'thirtieth', 40: 'fortieth', 50: 'fiftieth', 60: 'sixtieth',
      70: 'seventieth', 80: 'eightieth', 90: 'ninetieth'
    };

    if (specialOrdinals[num]) {
      return specialOrdinals[num];
    }

    // For compound numbers (e.g., 21st, 33rd), modify only the last word
    let cardinalWords = convertToWords(num);
    
    // Handle numbers ending in -ty (e.g., twenty-one -> twenty-first)
    if (num % 10 !== 0) {
      const lastNum = num % 10;
      const ordinalEnding = specialOrdinals[lastNum];
      cardinalWords = cardinalWords.replace(/one$/, 'first')
                                   .replace(/two$/, 'second')
                                   .replace(/three$/, 'third')
                                   .replace(/five$/, 'fifth')
                                   .replace(/eight$/, 'eighth')
                                   .replace(/nine$/, 'ninth')
                                   .replace(/(four|six|seven)$/, '$1th');
    } else {
      // Numbers ending in 0 (100th, 1000th)
      cardinalWords = cardinalWords.replace(/twenty$/, 'twentieth')
                                   .replace(/thirty$/, 'thirtieth')
                                   .replace(/forty$/, 'fortieth')
                                   .replace(/fifty$/, 'fiftieth')
                                   .replace(/sixty$/, 'sixtieth')
                                   .replace(/seventy$/, 'seventieth')
                                   .replace(/eighty$/, 'eightieth')
                                   .replace(/ninety$/, 'ninetieth')
                                   .replace(/hundred$/, 'hundredth')
                                   .replace(/thousand$/, 'thousandth')
                                   .replace(/million$/, 'millionth')
                                   .replace(/billion$/, 'billionth')
                                   .replace(/trillion$/, 'trillionth')
                                   .replace(/quadrillion$/, 'quadrillionth')
                                   .replace(/quintillion$/, 'quintillionth');
    }

    return cardinalWords;
  }

  // Helper function to convert number strings with any formatting
  function convertNumberString(numStr) {
    const originalStr = numStr;
    
    // Remove all commas
    numStr = numStr.replace(/,/g, '');
    
    // Check if the entire string is just zeros (0, 00, 000, 0000, etc.)
    if (/^0+$/.test(numStr)) {
      const zeroCount = numStr.length;
      const zeros = [];
      for (let i = 0; i < zeroCount; i++) {
        zeros.push('zero');
      }
      return zeros.join(' ');
    }
    
    // Split by decimal points - keep the separators
    const parts = numStr.split('.');
    
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      
      // If it's the first part and not empty, convert as a number
      if (i === 0 && part !== '') {
        const mainNum = parseFloat(part);
        if (!isNaN(mainNum)) {
          result += convertToWords(mainNum);
        } else if (part !== '') {
          // If can't parse but not empty, just return original
          return originalStr;
        }
      } 
      // For subsequent parts or if first part is empty, read digits individually
      else if (part !== '' || (i > 0 && i < parts.length - 1)) {
        // Add "point" before this section
        if (result !== '' || i > 0) {
          result += ' point';
        } else {
          result += 'point';
        }
        
        // Read each digit in the part
        if (part !== '') {
          for (let j = 0; j < part.length; j++) {
            const char = part[j];
            if (/\d/.test(char)) {
              const digit = parseInt(char);
              result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
            }
          }
        }
      }
    }
    
    return result.trim();
  }

  // Main conversion function with support up to 10^20
  function convertToWords(num) {
    let originalNum = num;
    if (typeof num === 'string') {
      num = num.replace(/,/g, '');
      num = parseFloat(num);
    }

    if (isNaN(num)) {
      return String(originalNum);
    }

    if (num === 0) {
      if (typeof originalNum === 'string' && (originalNum.match(/0/g) || []).length > 1) {
        return originalNum;
      }
      return 'zero,';
    }

    const isNegative = num < 0;
    num = Math.abs(num);

    let integerPart = Math.floor(num);
    const decimalPart = num - integerPart;

    let result = '';
    let hasPrevious = false;

    // Extended scale: quintillion (10^18), quadrillion (10^15), trillion (10^12), etc.
    const scales = [
      { value: 1000000000000000000, name: 'quintillion' },  // 10^18
      { value: 1000000000000000, name: 'quadrillion' },     // 10^15
      { value: 1000000000000, name: 'trillion' },           // 10^12
      { value: 1000000000, name: 'billion' },               // 10^9
      { value: 1000000, name: 'million' },                  // 10^6
      { value: 1000, name: 'thousand' }                     // 10^3
    ];

    for (const scale of scales) {
      const scaleAmount = Math.floor(integerPart / scale.value);
      if (scaleAmount > 0) {
        result += convertLessThanOneThousand(scaleAmount) + ' ' + scale.name + ', ';
        hasPrevious = true;
      }
      integerPart = integerPart % scale.value;
    }

    // Handle remaining part (less than 1000)
    const remainder = integerPart;
    if (remainder > 0 || (num < 1 && num > 0)) {

      result += convertLessThanOneThousand(remainder); // US style

    } else if (hasPrevious) {
      result = result.slice(0, -2);
    }

    // Handle decimal part
    if (decimalPart > 0) {
      let decimalStr;
      if (typeof originalNum === 'string' && originalNum.includes('.')) {
        decimalStr = originalNum.split('.')[1];
      } else {
        const decimalDigits = decimalPart.toString().split('.')[1]?.length || 0;
        decimalStr = decimalPart.toFixed(decimalDigits).split('.')[1];
      }
      
      result += ' point';
      
      for (let i = 0; i < decimalStr.length; i++) {
        const digit = parseInt(decimalStr[i]);
        result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
      }
    }

    if (isNegative) {
      result = 'negative ' + result;
    }

    return result.replace(/,$/, '').trim();
  }

  // Check if input is a pure number string (only digits, commas, decimal point, negative sign)
  if (typeof input === 'string') {
    const trimmedInput = input.trim();
    
    // Check for ordinal suffixes (st, nd, rd, th)
    // Only process as ordinal if there are NO decimal points in the number part
    const ordinalMatch = trimmedInput.match(/^(-?[\d,]+)(st|nd|rd|th)$/i);
    if (ordinalMatch) {
      const numPart = ordinalMatch[1];
      const num = parseFloat(numPart.replace(/,/g, ''));
      if (!isNaN(num)) {
        return getOrdinalWord(num);
      }
    }

    // Check if it's a pure number (only contains digits, commas, dots, minus)
    // Accept any combination of digits, commas, and periods
    if (/^-?[\d,\.]+$/.test(trimmedInput) && /\d/.test(trimmedInput)) {
      return convertNumberString(trimmedInput);
    }

    
    // Check for mixed alphanumeric strings
    if (/\d/.test(trimmedInput)) {
      // Split into segments of consecutive digits and letters
      const segments = trimmedInput.split(/([\d,\.]+[a-zA-Z]*)/);

      return segments.map((segment) => {
        if (!segment) return '';

        const match = segment.match(/^([\d,\.]+)([a-zA-Z]*)$/);
        if (match) {
          const numberPart = match[1];
          const suffix = match[2] || '';

          const word = convertNumberString(numberPart);

          // Attach 's' directly if it's a single trailing 's'
          if (suffix === 's') return word + 's';

          // Otherwise, separate with a space
          return suffix ? word + ' ' + suffix : word;
        }
        
        return segment;
      })
      .filter(segment => segment !== '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    }
  }

  // If input is a number type, convert it
  if (typeof input === 'number') {
    return convertToWords(input);
  }

  // Return as-is if no processing needed
  return input;
}

// ---- roman numerals (verbatim) ----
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

  function romanToInt(roman) {
    const romanMap = {
        'I': 1,
        'V': 5,
        'X': 10,
        'L': 50,
        'C': 100,
        'D': 500,
        'M': 1000
    };
  
    let total = 0;
    let prevValue = 0;
  
    // Loop through each character of the Roman numeral from right to left
    for (let i = roman.length - 1; i >= 0; i--) {
        const currentValue = romanMap[roman[i]];
  
        // If the current value is less than the previous one, subtract it; otherwise, add it
        if (currentValue < prevValue) {
            total -= currentValue;
        } else {
            total += currentValue;
        }
  
        prevValue = currentValue;
    }
  
    if( total == 0 ){
      return "";
    }
  
    return total;
  }

// ---- LinkedList (verbatim) ----
  class LinkNode {
    constructor(data, realIndex, extra = null, next = null, lastIndex = null) {
      this.data = data;
      this.extra = extra;
      this.realIndex = realIndex;
      this.lastIndex = lastIndex;
      this.next = next;
    }
  }
  
  class LinkedList {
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
        lastIndex = current.next.realIndex;
        lastExtra = current.next.extra;
      }
  
      for (var i = 0; i < myLength; i++) {
        if (i + 1 == myLength) {
          lastIndex = current.next.realIndex;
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

function insertListToTail(str, start = 0) {
  const extra = { nodeIndex: 0 };
  for (let i = 0; i < str.length; i++) {
    let index = start;
    if (start < 0) index = 0;
    _globalLinkedList.insertToTail(str.substring(i, i + 1), index, extra);
    start++;
  }
}

// ---- preset parsing (from loadPresets / processLines) ----
// The page URL check (#domain:) is kept but now matches against the
// extension page URL, so "#domain:" blocks only apply if you target it.
function checkDomain(eachLine, checkIt) {
  if (checkIt) {
    const options = eachLine.split("#domain:");
    if (options.length == 2) domain = options[1].trim();
  }
  if (domain.match(/All/i) && domain.trim().toLowerCase() == "all") return false;
  try {
    if (window.location.href.match(new RegExp(domain))) return false;
  } catch {}
  return true;
}

function processLines(lines) {
  for (let i = 0; i < lines.length; i++) {
    const eachLine = lines[i].split("=>");
    if ((lines[i] || "").startsWith("//")) continue;
    if (checkDomain(lines[i], eachLine.length == 1)) continue;

    if (eachLine && eachLine[0] && eachLine.length > 1) {
      if (eachLine.length > 2) {
        if (eachLine[0].match(/erase/i)) {
          eraseDictionary[eachLine[1]] = eachLine[2];
        } else {
          const key = eachLine[1];
          const value = eachLine[2];
          let params = "ig";
          if (eachLine.length > 3 && eachLine[3]?.trim().length > 0) params = eachLine[3];
          replaceDictionary[key] = { value, params };
        }
      } else {
        replaceDictionary[regexEscape(eachLine[0])] = eachLine[1];
      }
    }
  }
}

export function loadPresets(replaceStr) {
  replaceDictionary = {
    "[\u0300-\u036f]": "",
    "[\u201C\u201D]": '"',
  };
  domain = "All";
  eraseDictionary = {};
  processLines((replaceStr || "").split(/\r?\n/));
  replaceDictionary[numberWordRegex.source] ??= { value: "{replaceNumbers}", params: "igmu" };
}

// ---- replace / erase (verbatim from index.js) ----
  function replaceValuesInList(linkedList) {
    var OriginalStr = linkedList.giveMeTheString();
    for (const [key, value] of Object.entries(replaceDictionary)) {
      try {
        OriginalStr = processKeyValuesForReplace(key, value, linkedList, OriginalStr);
      } catch (ex) {
        console.log(ex);
      }
    }
  }

function processKeyValuesForReplace(key, data, linkedList, OriginalStr) {
  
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

function eraseWords(str) {
    for (const [key, value] of Object.entries(eraseDictionary)) {
      str = erase(key, value, str);
    }
    return str;
  }

  function erase(key, value, OriginalStr) {
    /*tmpStr = replaceWord(tmpStr, key, value, false);*/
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

/**
 * Full pipeline. Returns:
 *   cleaned        – text that is sent to Kokoro
 *   originalText   – normalised-quote original (what the reader sees)
 *   list           – LinkedList, used to map cleaned offsets -> original offsets
 */
export function prepareText(raw, replaceStr) {
  let inputText = raw
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"');
  const originalText = inputText;

  loadPresets(replaceStr);
  _globalLinkedList = new LinkedList();
  insertListToTail(inputText);
  replaceValuesInList(_globalLinkedList);
  const cleaned = eraseWords(_globalLinkedList.giveMeTheString());
  return { cleaned, originalText, list: _globalLinkedList };
}

/**
 * Stateful mapper: call it with ascending cleaned-text ranges (one per spoken
 * chunk, as chunks stream in) and it returns the matching slice of the
 * original text.  Same walk as index.js synthesize(), but resumable so a
 * long document is traversed once instead of once per chunk.
 */
export function createOffsetMapper(list, originalText) {
  let current = list?.next;
  let idx = 0;
  return function map(newStart, newEnd) {
    while (current && idx < newStart) {
      if (current.next != null) { current = current.next; idx++; } else break;
    }
    const startReal = current ? current.realIndex : originalText.length;

    let addone = 0;
    const reals = [];                       // reals[k] = original index of cleaned char (newStart + k)
    while (current && idx < newEnd) {
      reals.push(current.realIndex);
      if (current.next != null) { current = current.next; idx++; } else { addone = 1; break; }
    }
    let endLoc = current ? current.realIndex + addone : originalText.length;
    if (current && current.lastIndex != null && current.lastIndex > 0 && current.lastIndex != endLoc) {
      endLoc = current.lastIndex + 1;
    }
    return { start: startReal, end: endLoc, reals };
  };
}

export function createRangeMapper(list, originalText) {
  const offsets = createOffsetMapper(list, originalText);
  return function map(newStart, newEnd) {
    const { start, end } = offsets(newStart, newEnd);
    return originalText.substring(start, end);
  };
}
