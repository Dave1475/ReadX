// word boundary outdated logic 

import { G } from './globalvars.js';
import{ replaceNumbers } from './numberreformat.js'

function isSimilarWord(word1, word2, threshold = 0.7) {

  let text1 =  isItAWord( word1, "Multilingual" );
  let text2 =  isItAWord( word2, "Multilingual" )

  if( text1.length > 0 && text2.length > 0 &&  text1 == text2  ){
    return true;
  }

  if (word1.length <= 5 || word2.length <= 5) {
      return false;
  }
  
  // Optimized Levenshtein distance with early termination and memoization
  function levenshteinDistance(s1, s2) {
      const memo = {};

      function compute(i, j) {
          if (i === 0) return j;
          if (j === 0) return i;

          const key = `${i}-${j}`;
          if (key in memo) return memo[key];

          if (s1[i - 1] === s2[j - 1]) {
              memo[key] = compute(i - 1, j - 1);
          } else {
              const cost = 1 + Math.min(
                  compute(i - 1, j),    // deletion
                  compute(i, j - 1),    // insertion
                  compute(i - 1, j - 1) // substitution
              );
              memo[key] = cost;
          }

          return memo[key];
      }

      return compute(s1.length, s2.length);
  }
  
  // Calculate similarity ratio
  const maxLength = Math.max(word1.length, word2.length);
  const distance = levenshteinDistance(word1, word2);
  const similarityRatio = 1 - (distance / maxLength);

  return similarityRatio >= threshold;
}


function normalizeTimestampedText(input) {
  // Split the input into lines
  const lines = input.trim().split('\n');
  
  // Create an array to store processed items
  const processedItems = [];
  
  // Regular expression to match timestamp and word
  const timeWordRegex = /(\d+(?:\.\d+)?)\s+(.*)/;
  
  // Function to split compound terms
  function splitCompoundTerm(timestamp, term) {
      // First, handle the case where term is just a single character
      if (term.length === 1) {
          if (!(term === '.' || term === '-' || term === ',')) {
              return [{
                  timestamp,
                  word: term
              }];
          }
          return [];
      }
      
      // For compound terms
      const words = term.split(/(?=[.])|(?<=[.])/);
      return words
          .map(word => word.trim())
          .filter(word => word && !(word === '.' || word === '-' || word === ','))
          .map(word => ({
              timestamp,
              word: word.replace(/[""]/g, '').replace(/[;]/g, '').trim()
          }))
          .filter(item => item.word.length > 0); // Only include items with non-empty words
  }
  
  // Process each line
  for (const line of lines) {
      const match = line.match(timeWordRegex);
      if (match) {
          const [, timestamp, word] = match;
          const cleanWord = word.replace(/[""]/g, '').trim();
          
          if (cleanWord) {
              const items = splitCompoundTerm(parseFloat(timestamp), cleanWord);
              if (items.length > 0) {
                  processedItems.push(...items);
              }
          }
      }
  }
  
  // Create the final formatted string, ensuring no undefined values
  return processedItems
      .filter(item => item && item.word && item.word.trim().length > 0)
      .map(item => `${item.timestamp.toFixed(3)} ${item.word}`)
      .join('\n');
}

/***  GPT SLOP ****/

function normalize(w) {
  return w.toLowerCase();
}


// Dependency mocks (Keep these if you don't have them globally defined)
const scoreWord = (a, b) => (a && b && isSimilarWord(a.toLowerCase(), b.toLowerCase())) ? 1 : 0;


function buildCandidates(lines, i) {
  if (i < 0 || i >= lines.length) return []; // ⚠ prevent out-of-bounds

  const out = [];
  out.push({ text: normalize(lines[i].words), time: lines[i].time, next: i + 1 });

  if (i + 1 < lines.length) {
    out.push({
      text: normalize(lines[i].words + lines[i + 1].words),
      time: lines[i].time,
      next: i + 2
    });
  }
  return out;
}


/***** END GPT SLOP  */
const alignWordsSimple = (linesArray, text, maxLookahead) => {

    
  let result = [];
  let inputIndex = 0;
  let lastValidTime = linesArray?.[0]?.time ?? 0.03;
  let canupdateTime = true;
 
  //const actualWords = text.match(/\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)|[^\s\d,.;!?"]-[^\s\d,.;!?"]+|[^\s\d,.;!?"()\[\]\\{}]+|\d+/g).filter(word => !(word === '.' || word === '-' || word === ','));
  
  //const actualWords = text.match(/(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g).filter(word => !(word === '.' || word === '-' || word === ','));
  const actualWords = (
    text.match(
        /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g
      ) ?? []
    ).filter(word =>
      word !== '.' &&
      word !== '-' &&
      word !== ',' &&
      isItAWord(word, "Multilingual").length !== 0
    );



  const matchResults = {
    successfulMatches: 0,
    totalAttempts: 0
  };

  let totalConfidence = 0;

  matchResults.totalAttempts = actualWords.length;
  while (inputIndex < linesArray.length && result.length < actualWords.length) {
    const { time, words: wordParts } = linesArray[inputIndex];
    const inputWord = wordParts.toLowerCase();
  
    // actualWords are the text 
    // lines are the data from server

    const remainingActualWords = actualWords.slice(result.length, result.length + maxLookahead).map(w => w.toLowerCase());

    const skipPenalty = 0.7;
    const maxSkipScore = remainingActualWords.length * skipPenalty;

    
    let best = { idx: -1, score: 0 };

    for (let i = 0; i < remainingActualWords.length; i++) {
      const base = scoreWord(inputWord, remainingActualWords[i]);
      if (!base) continue;

      const skipped = i;
      
      let neighbor = 0;
      // left neighbor
      if (i > 0) {
        neighbor += scoreWord(
          linesArray[inputIndex - 1]?.words?.toLowerCase() ?? '',
          remainingActualWords[i - 1]
        ) * 0.4;
      }

      // right neighbor
      if (i + 1 < remainingActualWords.length) {
        neighbor += scoreWord(
          linesArray[inputIndex + 1]?.words?.toLowerCase() ?? '',
          remainingActualWords[i + 1]
        ) * 0.4;
      }

      const adjusted = base + neighbor + maxSkipScore - skipped * skipPenalty;


      if (adjusted > best.score) {
        best = { idx: i, score: adjusted };
      }
    }

    let matchIndex = best.score >= 0.6 ? best.idx : -1;

    if (matchIndex === -1) {
      canupdateTime && (lastValidTime = time);
      canupdateTime = false;
      inputIndex++;
      continue;
    }else{
      canupdateTime = true;
    }

    for (let i = 0; i < matchIndex; i++) {
      result.push(`${lastValidTime} ${actualWords[result.length]}`);
    }

    if (result.length < actualWords.length) {
      totalConfidence += Math.min(1, best.score);
      result.push(`${time} ${actualWords[result.length]}`);
    }
    
    if( inputIndex+1 < linesArray.length){
      lastValidTime = linesArray[inputIndex+1].time;
    }

    inputIndex++;
  }
  
  while (result.length < actualWords.length) {
    result.push(`${lastValidTime} ${actualWords[result.length]}`);
  }
  
  return { 
    result: result.join('\n'), 
    linesArray:linesArray,
    matchRate: totalConfidence / matchResults.totalAttempts 
  };

};

// Test multiple lookahead strategies
function findBestLookahead(linesArray, text) {
  const lookaheadOptions = [1,2,3,4,5,6];
  let bestResult = null;

  const actualWords = (
    text.match(
        /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g
      ) ?? []
    ).filter(word =>
      word !== '.' &&
      word !== '-' &&
      word !== ',' &&
      isItAWord(word, "Multilingual").length !== 0
    );
  const uniqueWords = makeWordsUnique(actualWords, linesArray);

  for (const lookahead of lookaheadOptions) {


    const alignmentResult = alignWordsSimple(linesArray, uniqueWords, lookahead);
    if (alignmentResult.matchRate === 1) {
      return {
        lookahead,
        linesArray: alignmentResult.linesArray,
        result: alignmentResult.result,
        matchRate: alignmentResult.matchRate
      };
    }

    if (!bestResult || alignmentResult.matchRate > bestResult.matchRate) {
      bestResult = {
        lookahead,
        linesArray: alignmentResult.linesArray,
        result: alignmentResult.result,
        matchRate: alignmentResult.matchRate
      };
    }
  }

  return bestResult;
}


const makeWordsUnique = (actualWords, linesArray) => {
  const wordCounts = {};
  const seenWords = {};
  const voskWordCounts = {};
  
  // Count occurrences in actual text
  actualWords.forEach(word => {
    const lower = word.toLowerCase();
    wordCounts[lower] = (wordCounts[lower] || 0) + 1;
  });
  
  // Count occurrences in VOSK results
  linesArray.forEach(line => {
    const lower = line.words.toLowerCase();
    voskWordCounts[lower] = (voskWordCounts[lower] || 0) + 1;
  });
  
  return actualWords.map(word => {
    const lower = word.toLowerCase();
    
    // Track how many times we've seen this word
    seenWords[lower] = (seenWords[lower] || 0) + 1;
    
    const actualCount = wordCounts[lower];
    const voskCount = voskWordCounts[lower] || 0;
    
    // Only rename if VOSK found fewer instances than actual text
    // AND this is NOT the last occurrence
    if (actualCount > voskCount && seenWords[lower] < actualCount) {
      if (seenWords[lower] === 1) {
        return word + 'replacedduplicate';
      } else if (seenWords[lower] === 2) {
        return word + 'replacedtriplicate';
      } else if (seenWords[lower] === 3) {
        return word + 'replacedquadruplicate';
      } else {
        return word + 'replaced' + replaceNumbers(seenWords[lower] + 1 + "" ).replace(/[\s-]/g, '') + 'plicate';
      }
    }
    
    // Last occurrence or VOSK has enough instances - keep original
    return word;
  }).join(' ');
};


function inputTexttoLinesArray( inputText ){
  const lines = inputText.split("\n")
   .map(line => line.trim())
   .filter(line => line.length > 0);

  let linesArray = [];
  // Loop through the lines and split each one into `time` and `words`
  for (let i = 0; i < lines.length; i++) {
    const [time, wordParts] = lines[i].split(' ');  // Split the line into time and words
    
    // Create an object for each line and store it in `linesArray`
    linesArray.push({
      time: time,
      words: wordParts
    });
  }
  return linesArray;
}

function mergeWordParts(linesArray) {
  return linesArray.map(line => line.words).join(' ').trim();
}

function splitWordParts(linesArray, replacedWords){

  let lines = replacedWords.split(" ");
  if (lines.length !== linesArray.length) {
    return linesArray;
  }

  linesArray.forEach((line, i) => {
    line.words = lines[i];
  });

  return linesArray;
}


function replaceValuesInString(string) {
  for (const [key, value] of Object.entries(G.replaceDictionary)) {
    try {
      string = replaceWordsWithoutNeedingALinkedList(key, value, string);
    } catch (ex) {
      console.log(ex);
    }
  }
  return string;
}

function replaceWordsWithoutNeedingALinkedList(key, data, string) {
  let value = typeof data === "object" ? data.value : data;
  if( value.trim().startsWith("{") ){
    return string;
  }

  let params = data?.params?.replace(/[^gmisuyd]/gi, "") || "ig";
  value = value.trim();
  //return the string if it's more than a single word if it's empty
  if (!value || /\s|[.!,$"]/.test(value)) { return string; } 
  return string.replace(new RegExp(key, params), value);
}

function replaceWordsInLinesArray( linesToReplace ){
  linesToReplace = replaceValuesInString( linesToReplace );
  return linesToReplace;
}


function parseKokoroData(inputText, text) {


  if( inputText.match(/WORD BOUNDARY DATA WITH INDEX/gm) ){
    let myResult = parseBoundaryIndexData( inputText, text );
    return myResult;
  }
  // Remove the "KOKORO" line from the inputText
  inputText = inputText.replace("WORD BOUNDARY DATA", "").trim();

  inputText = normalizeTimestampedText(inputText);
  // Split the inputText into lines

  let linesArray = inputTexttoLinesArray( inputText );
  let replacedWords = replaceWordsInLinesArray ( mergeWordParts( linesArray ) );
  linesArray = splitWordParts( linesArray, replacedWords );


  const bestAlignment = findBestLookahead(linesArray, text );
  inputText = bestAlignment.result;
  const lines = inputText.split("\n").map(line => line.trim()).filter(line => line.length > 0);

  // Split the text into words
  let padding = text.match(/^ */)[0].length;
  text = text.trim();


  // Initialize the result array
  const result = [];

  // Iterate over each word in the text
  //const regex =  /\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)|[^\s\d,.;!?"]-[^\s\d,.;!?"]+|[^\s\d,.;!?"()\[\]\\{}]+|\d+/g;  // /\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)|[^\s,.;!?"]+/g;
  const regex =  /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g;  // /\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)|[^\s,.;!?"]+/g;

  
  let match;
  let wordIndex = 0;

  while ((match = regex.exec(text)) !== null) {
    const word = match[0];
    
    // Skip periods and commas
    if (word === '.' || word === ',' || word === '-' || isItAWord(word, "Multilingual").length === 0) {
      continue;
    }


    // Only process if we have a corresponding line
    if (wordIndex < lines.length) {
      const line = lines[wordIndex];
      const [timeIndex, phoneme] = line.split(" ");
      const synthesizedTimeIndex = parseFloat(timeIndex);

      result.push({
        charIndex: match.index + padding,
        charLength: word.length,
        word: word,
        synthesizedTimeIndex: synthesizedTimeIndex
      });

      wordIndex++;
    } else {
      break;
    }
  }


  for( let i = 0; i < result.length -1 ; i++){
    if (result[i].synthesizedTimeIndex == result[i+1].synthesizedTimeIndex ){
      result[i+1].charLength =   result[i+1].charIndex - result[i].charIndex + result[i+1].charLength;
      result[i+1].charIndex = result[i].charIndex;
    } 
  }
  return result;
}


function parseBoundaryIndexData( inputText, text ){

  // Split the data section into lines
  const lines = inputText.split('\n').map(line => line.trim()).filter(line => line !== '');

  // Array to store parsed results
  const parsedData = [];
 
  //let offsetByOne = text.charAt(0).match(/\s/) ? 1 : 0;
  // Match all leading spaces using regex
  const leadingSpaces = text.match(/^\s*/);
  // Count the number of leading spaces
  const spaceCount = leadingSpaces ? leadingSpaces[0].length : 0;

  // Process each line
  for (const line of lines) {
      // Split the line by spaces
      const parts = line.split(/\s+/); // Split by one or more spaces

      // Ensure the line has exactly three parts
      if (parts.length !== 3 || isItAWord( parts[1], "Multilingual" ).length == 0 ) {
          //console.warn(`Skipping invalid line: ${line}`);
          continue;
      }
      // Extract the values
      const startTime = parseFloat(parts[0]); // start_time (float)
      const word = parts[1]; // token.text (string)
      const tokenIndex = parseInt(parts[2], 10); // tokenindex (integer)

      // Calculate charIndex and charLength (assuming padding = 0 for simplicity)
      const charLength = word.length;

      // Populate the result object
      parsedData.push({
          charIndex: tokenIndex + spaceCount,
          charLength: charLength,
          word: word,
          synthesizedTimeIndex: startTime,
      });
  }

  return parsedData;
}

export function parsePiperData(inputText , text){

  if( inputText.match(/WORD BOUNDARY DATA WITH INDEX/gm) ){
    let result = parseBoundaryIndexData( inputText, text );
    return result;
    // the python function generates 
    // voice_data += f"{start_time:.3f} {token.text} {token_index}\n" ... _ WORD BOUNDARY DATA WITH INDEX\n
    // charIndex: match.index + padding,
    // charLength: word.length,
    // word: word,
    // synthesizedTimeIndex: synthesizedTimeIndex


  }else if( inputText.match(/KOKORO/gm) || inputText.match(/WORD BOUNDARY DATA/gm) ){
    let result = parseKokoroData( inputText, text );
    return result;
  }
  
  try{
    //For some strange reason there are spaces at the end at times. 
    //Also ignore ... since PIPER seems to keep reading, and not treating it as a punctuation.
    inputText = inputText.replace(/Converting (0) phoneme\(s\)/g, "");
    text = text.replace(/\.{2,}/g, (match) => " " + " ".repeat(match.length - 1) ).trimEnd();
    //const regex = /Converting (\d+) phoneme\(s\) to ids: .*?(.)\s*\[.*?\]\s*\[.*?\]\s*\[.*?\]\s*Synthesized (\d+\.\d+) second\(s\)/gs;
    const regex = /Converting (\d+) phoneme\(s\) to ids: (.*?)(.)\s*\[.*?\]\s*\[.*?\]\s*\[.*?\]\s*Synthesized (\d+\.\d+) second\(s\)/gs
    //const audioDurationMatch = inputText.match(/audio=([\d.]+)/)[1];

    var matches = [];
    var tmpMatch = [];
    let match;
    let cumulativeDuration = 0;

    let lastSubtracted = 0;

    while ((match = regex.exec(inputText)) !== null) {

      // Push the object with the cumulative duration
      if( match[1] != null && match[1] != "0" && match[3].match(/[!?,.]/) ){
        matches.push({
            charIndex:-1,
            charLength:-1,
            phonemeCount: match[1], // This remains a string
            phonemeString: match[2],
            englishPhonemeString:PtoEConv(match[2]),
            lastCharacter: match[3], // This is the punctuation at the end as in . or a letter if it's the last sentence, at times.
            synthesizedTimeIndex: cumulativeDuration // Use the cumulative duration
        });

        cumulativeDuration += parseFloat(lastSubtracted);
        lastSubtracted = 0;
     }else{
        tmpMatch.push({
          charIndex:-1,
          charLength:-1,
          phonemeCount: match[1], // This remains a string
          phonemeString: match[2],
          englishPhonemeString:PtoEConv(match[2]),
          lastCharacter: match[3], // This is the punctuation at the end as in . or a letter if it's the last sentence, at times.
          synthesizedTimeIndex: cumulativeDuration // Use the cumulative duration
      });
      cumulativeDuration += parseFloat(lastSubtracted);
      lastSubtracted = 0;

      cumulativeDuration -= parseFloat(match[4]);
      lastSubtracted = parseFloat(match[4]);

     }

      // Convert the current duration to a float and add it to the cumulative total
      cumulativeDuration += parseFloat(match[4]);
    }

    if( matches.length == 0 ){
      matches = tmpMatch;
    }

    let currentIndex = 0; // Start searching from the beginning of the string

    for (let i = 0; i < matches.length; i++) {
        const { lastCharacter } = matches[i];


        // Advance currentIndex by half the phoneme length to avoid falling short of target
        let padding = 0;
        let phonemeLength = matches[i].englishPhonemeString.length;
        if( phonemeLength > 6 ){
          padding = phonemeLength / 2;
        }

        // Find the index of lastCharacter starting from currentIndex
        let charIndex = findNonNumericChar( text, lastCharacter, currentIndex + padding);
        if (lastCharacter === ",") {
          let commaCount = countCommas(matches[i].englishPhonemeString);
          for (let c = 0; c <= commaCount; c++) { // Loop up to commaCount
              charIndex = text.indexOf(lastCharacter, currentIndex + 1); // Find next comma
          }
        }

        if( charIndex > text.length ){
          charIndex = text.length;
        }
        
        if (lastCharacter.match(/[^!?,.]/)) {
          charIndex = text.length-1;
        }
        //this is when next delimiter can't be found
        if( charIndex == -1 && i > 0 ){
          charIndex = text.length-1;
        }

        // this is for last element
        if(  i == matches.length -1 ){
          charIndex = charIndex < text.length-2 ? text.length-1 : charIndex;
        }

        //this is if there is only one element
        if( matches.length == 1  ){
          matches[i].charIndex = 0;
          matches[i].charLength = text.length;
          continue;
        }else if (matches.length != 1 && charIndex !== -1) {
            matches[i].charIndex = currentIndex === 0 ? 0 : matches[i - 1].charIndex + matches[i - 1].charLength + 1; // Set charIndex for the first match to 0, others to previous's charIndex + charLength
            matches[i].charLength = charIndex - matches[i].charIndex + 1; // Calculate charLength based on the distance to the current charIndex
            // Update currentIndex to be the index of lastCharacter plus 1 for the next search
            currentIndex = charIndex + 1;
        } else {
            // If not found, you may want to handle it here, e.g., set to -1 or continue
            matches[i].charIndex =  0; // Or any other logic you want to implement
            matches[i].charLength = 0;
        }
    }

    return matches;
  }catch (error) {
    console.error('Error:', error);
    return "";
  }
}

function findNonNumericChar(text, char, currentIndex) {
  currentIndex = Math.floor(currentIndex);
  
  // Escape special characters in `char`
  const escapedChar = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Regex for finding `char` not followed by digits
  const regex = char.match(/[.!?]/)
                  
    ? new RegExp(`([.!?])(?!\\.*[.!?])(?!\\d)`)
    : new RegExp(`${escapedChar}(?!\\d)`);

  const match = text.slice(currentIndex).match(regex);
  return match ? currentIndex + match.index : -1;
}


// Count commas using regex
function countCommas(text) {
  const matches = text.match(/,/g); // Match all commas
  return matches ? matches.length : 0; // Return count, or 0 if no commas
}

const phonemeToEnglishMap = {
  // Vowels
  'ɐ': 'a',
  'æ': 'a',
  'ɑ': 'a',
  'ə': 'a',
  'ʌ': 'u',
  'ɛ': 'e',
  'ɪ': 'i',
  'i': 'ee',
  'iː': 'ee',
  'ɔ': 'o',
  'ʊ': 'oo',
  'u': 'u',
  'uː': 'oo',
  'ɜ': 'ur',
  
  // Diphthongs
  'eɪ': 'ay',
  'aɪ': 'i',
  'ɔɪ': 'oy',
  'oʊ': 'o',
  'aʊ': 'ow',
  'ɪə': 'ea',
  'ɛə': 'air',
  'ʊə': 'ure',
  
  // Consonants
  'b': 'b',
  'd': 'd',
  'ð': 'th',
  'dʒ': 'j',
  'f': 'f',
  'g': 'g',
  'h': 'h',
  'j': 'y',
  'k': 'k',
  'l': 'l',
  'm': 'm',
  'n': 'n',
  'ŋ': 'ng',
  'p': 'p',
  'r': 'r',
  'ɹ': 'r',
  's': 's',
  'ʃ': 'sh',
  't': 't',
  'θ': 'th',
  'v': 'v',
  'w': 'w',
  'z': 'z',
  'ʒ': 'zh',
  'ɾ': 't',
  'ːʔ': 'te',
  'n̩': 'n',
  
  // Common combinations
  'ɪŋ': 'ing',
  'ɚ': 'er',
  'ɝ': 'ur',
  'ju': 'u',
  'ˈɪɹ': 'ir',
  'ˈeɪ': 'ay',
  'ˈɪ': 'i',
  'ˈɛ': 'e',
  'ˈæ': 'a',
  'ˈoʊ': 'o',
  'ˈu': 'u',
  
  // Stress and other symbols
  'ˌ': '',
  'ᵻ': 'i',
  '.': ' ',
  ' ': ' ', 
};

function convertPhonemeTranscriptionToEnglish(transcription) {
  if (!transcription) return '';
  let result = transcription;
  // Create a regex pattern that matches the longest phonemes first
  const phonemePattern = Object.keys(phonemeToEnglishMap)
      .sort((a, b) => b.length - a.length)
      .map(phoneme => phoneme.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');
  const regex = new RegExp(phonemePattern, 'g');
  // Replace all matches with their English equivalents
  result = result.replace(regex, match => phonemeToEnglishMap[match] || match);
  // Clean up multiple spaces and trim
  result = result.replace(/\s+/g, ' ').trim();
  // Capitalize first letter
  result = result.charAt(0).toUpperCase() + result.slice(1);
  result = result.replace(/[ˈˌː]/g, '');
  return result;
}

function PtoEConv( txt ){
return convertPhonemeTranscriptionToEnglish(txt);
}

export function isItAWord(msgStr, currentVoice) {
  // NOTE: some of these symbols aren't available in some of the non english languages

  if( G.serverAddress && G.serverAddress.trim().length > 0 ){
    currentVoice = "Multilingual";
  }

  var extras = "^@#$%^&*=";
  if (currentVoice.match(/Multilingual/gi) != null) {
      let regex = new RegExp(
      /[^@#$%^&*=0-9\u0041-\u005A\u0061-\u007A\u00AA\u00B5\u00BA\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u0527\u0531-\u0556\u0559\u0561-\u0587\u05D0-\u05EA\u05F0-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u08A0\u08A2-\u08AC\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0977\u0979-\u097F\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C33\u0C35-\u0C39\u0C3D\u0C58\u0C59\u0C60\u0C61\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D05-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D60\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E87\u0E88\u0E8A\u0E8D\u0E94-\u0E97\u0E99-\u0E9F\u0EA1-\u0EA3\u0EA5\u0EA7\u0EAA\u0EAB\u0EAD-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F4\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u1700-\u170C\u170E-\u1711\u1720-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1877\u1880-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191C\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19C1-\u19C7\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4B\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1CE9-\u1CEC\u1CEE-\u1CF1\u1CF5\u1CF6\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2C2E\u2C30-\u2C5E\u2C60-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312D\u3131-\u318E\u31A0-\u31BA\u31F0-\u31FF\u3400-\u4DB5\u4E00-\u9FCC\uA000-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA697\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA78E\uA790-\uA793\uA7A0-\uA7AA\uA7F8-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA80-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uABC0-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]+/,
      "g"
    );
    msgStr = msgStr.replace(regex, "");
  } else if (currentVoice.match(/english/gi) != null) {
    let regex = new RegExp("[" + extras + "a-z0-9]", "gi");
    msgStr = msgStr.replace(regex, "");
  } else if (currentVoice.match(/русский|russian/gi) != null) {
    let regex = new RegExp("[" + extras + "a-z0-9а-я]", "gi");
    msgStr = msgStr.replace(regex, "");
  } else {
    let regex = new RegExp(
      /[^0-9\u0041-\u005A\u0061-\u007A\u00AA\u00B5\u00BA\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u0527\u0531-\u0556\u0559\u0561-\u0587\u05D0-\u05EA\u05F0-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u08A0\u08A2-\u08AC\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0977\u0979-\u097F\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C33\u0C35-\u0C39\u0C3D\u0C58\u0C59\u0C60\u0C61\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D05-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D60\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E87\u0E88\u0E8A\u0E8D\u0E94-\u0E97\u0E99-\u0E9F\u0EA1-\u0EA3\u0EA5\u0EA7\u0EAA\u0EAB\u0EAD-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F4\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u1700-\u170C\u170E-\u1711\u1720-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1877\u1880-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191C\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19C1-\u19C7\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4B\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1CE9-\u1CEC\u1CEE-\u1CF1\u1CF5\u1CF6\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2C2E\u2C30-\u2C5E\u2C60-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312D\u3131-\u318E\u31A0-\u31BA\u31F0-\u31FF\u3400-\u4DB5\u4E00-\u9FCC\uA000-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA697\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA78E\uA790-\uA793\uA7A0-\uA7AA\uA7F8-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA80-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uABC0-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]+/,
      "g"
    );
    msgStr = msgStr.replace(regex, "");
  }

  return msgStr;
}