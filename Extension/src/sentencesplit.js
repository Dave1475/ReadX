import { G } from './globalvars.js';

//references voices.js here
import { isKokoroTTS, isItGoogle, langDetector } from './voices.js';
import { isItAWord } from './delimiterallignment.js';
import { trimmer } from './helpers.js';

// NOTE: `replaceGlobally` and `voices` are not imported; they are expected to be globals.

// Sentence break: punctuation + space + a non-lowercase/non-digit (ignored after
// short capitalized words such as "Mr."), or a bare .", ?, ! or newline.
// Every alternative consumes at least one character, so matching always advances.
const SENTENCE_BREAK = /(?<![A-Z][a-z]{1,2})(?:! [^a-z0-9]|\? [^a-z0-9]|\. [^a-z0-9.])|(?:\."|\?|!|\n)/;

// Punctuation followed by a newline, i.e. a line that really ends a sentence.
const ENDS_SENTENCE_BEFORE_NEWLINE = /[!?.](?:[^0-9a-z])?\n/i;

export function getIndex(str, start) {
  // `start` is not lastoffset: it is incremented on each iteration.
  // Treat a first-time 1 as 0, so a "\n" at index 1 can't stall us.
  const requestedStart = start;
  if (start == 1 && G.lastOffsetTracker != start) {
    start = 0;
  }
  G.lastOffsetTracker = requestedStart;

  const isCloudVoice = isItGoogle() || isKokoroTTS();
  if (isCloudVoice) {
    G._maximumChars = isKokoroTTS() ? 750 : 250;
    if (G.readMultipleNodes) {
      return cloudVoiceBreak(str, start);
    }
  } else {
    G._maximumChars = 700;
  }

  if (!G.NotOnboundary && G.readMultipleNodes) {
    return lineBreak(str, start);
  }

  return spanBreak(str, start || 0);
}

// Limit a break `index` (relative to `start`) to the maximum length,
// and convert it to a position in `str`.
function capLength(str, index, start) {
  const max = G._maximumChars;

  // Written as !(a > b) on purpose, so that NaN takes this path.
  if (!(index > max)) {
    return index + start + 1;
  }

  const chunk = str.substring(start, start + max);

  // Prefer the last end of a sentence.
  const lastSentenceEnd = [...chunk.matchAll(/[.!?] |\.!?$/gm)].pop();
  if (lastSentenceEnd && lastSentenceEnd.index > 1) {
    return start + lastSentenceEnd.index + 1;
  }

  // Otherwise the last punctuation followed by a space.
  let cutOff = Math.max(...[", ", ". ", "! ", "? "].map(mark => chunk.lastIndexOf(mark)));

  // Otherwise the last space.
  if (cutOff == -1) {
    cutOff = chunk.lastIndexOf(" ");
    if (cutOff > 0) cutOff--;
  }

  return cutOff == -1 ? start + max : start + cutOff + 1;
}

// capLength, then step over a closing quote or similar trailing character.
function breakAt(str, index, start) {
  return adjustForTrailingChar(str, capLength(str, index, start));
}

function adjustForTrailingChar(str, end) {
  // Back up over a newline, so nothing from the next line is carried over.
  if (end > 0 && str.charAt(end - 1) == "\n") {
    return end - 1;
  }

  // Include one more character if it is not a space or digit and
  // is followed by a space or newline.
  const next = str.charAt(end);
  const afterNext = str.charAt(end + 1);
  if (next != " " && /[ \n]/.test(afterNext) && !/[0-9]/.test(next)) {
    return end + 1;
  }

  return end;
}

// Google / Kokoro voices reading multiple nodes.
function cloudVoiceBreak(str, start) {
  const text = str.substring(start).replace(/^\n/, " ");

  // Take the first break past index 5, but never skip forward to a later newline.
  let chosen = null;
  for (const match of text.matchAll(new RegExp(SENTENCE_BREAK, "g"))) {
    if (chosen && match[0] === "\n") break;
    chosen = match;
    if (match.index > 5) break;
  }

  return breakAt(str, chosen ? chosen.index : str.length - start, start);
}

// Break on newlines, extending to the next parent element where needed.
function lineBreak(str, start) {
  const text = str.substring(start).replace(/^\n/, " ");
  const newline = text.indexOf("\n");

  if (newline == -1) {
    return breakAt(str, str.length - start, start);
  }

  // A <br> inside the same parent shouldn't cut a sentence in half.
  const nextParent = nextParentsElement(start - 1, text);
  const endsSentence = ENDS_SENTENCE_BEFORE_NEWLINE.test(text.substring(0, newline + 3));
  const extend = nextParent && newline + 1 < nextParent && !endsSentence;

  return breakAt(str, extend ? nextParent : newline, start);
}

// All other cases: choose between a sentence break and the next span boundary.
function spanBreak(str, start) {
  const multiple = G.readMultipleNodes;
  const mapped = multiple && G.nodesToWords;

  // Step back one character unless we are already just after a delimiter.
  if (multiple && start > 0 && !isDelimiter(str.charAt(start - 1))) {
    start--;
  }

  let text = str.substring(start, start + G._maximumChars + 100);
  if (multiple) {
    text = replaceGlobally(text, G.spaceAlternative, " ");
  }

  const match = SENTENCE_BREAK.exec(text);
  let sentenceEnd = match ? breakAt(str, match.index, start) : -1;
  let spanEnd = start;

  const spans = G.spanxLocations;
  for (let i = 0; i < spans.length; i++) {
    const position = mapped ? G.nodesToWords[spans[i]] : spans[i];
    const skip = (mapped && position < 0) || start > position;

    if (!skip) {
      // No delimiter found: fall back to the length limit.
      if (mapped && sentenceEnd < 0) {
        sentenceEnd = breakAt(str, str.length - start, start);
      }
      spanEnd = capLength(str, position - start - 1, start);
      break;
    }

    if (i == spans.length - 1) {
      // The "- 1" applies only to mapped nodes.
      return capLength(str, str.length - start - (mapped ? 1 : 0), start);
    }
  }

  if (sentenceEnd != -1 && (multiple || sentenceEnd <= spanEnd)) {
    return sentenceEnd;
  }

  if (isNaN(spanEnd) || mapped) {
    return capLength(str, str.length - start, start);
  }

  return spanEnd;
}

function isDelimiter(letter) {
  return [".", "!", "?", "\n"].includes(letter);
}

// Offset (relative to `indx`) of the first node with a different parent, or of
// an earlier node that ends a sentence. Returns null if there are no spans.
function nextParentsElement(indx, text) {
  const spans = G.spanxLocations;
  if (spans.length == 0) return null;

  const offsetOf = i => G.nodesToWords[spans[i]] - indx - 2;
  let firstNode = null;

  for (let i = 0; i < spans.length - 1; i++) {
    if (spans[i + 1] - 1 <= G.wordsToNodes[indx]) continue;

    if (firstNode == null) {
      firstNode = getNodeByIndx(i);
      continue;
    }

    const node = getNodeByIndx(i);
    if (node == null) continue;

    if (node.parentNode != firstNode.parentNode) return offsetOf(i);

    const offset = offsetOf(i);
    if (ENDS_SENTENCE_BEFORE_NEWLINE.test(text.substring(0, offset + 3))) return offset;
  }

  // Nothing suitable: use the rest of the string.
  const rest = G.x.length - indx - 1;
  G.outputWhatIsBeingRead && console.log(rest);
  return rest;
}

function getNodeByIndx(indx) {
  G.mappingMultipleNodes = true;
  const id = G.spanidOfAlldescendants[indx];
  const node = G.alldescendants[id];

  // For the document's first child, return the parent for comparison.
  // (mappingMultipleNodes deliberately stays true here, as before.)
  if (G.lastDoc?.firstChild && G.lastDoc.firstChild === node) {
    return node.parentNode;
  }

  const hasText = id >= 0 && node &&
    trimmer(node.nodeValue).length > 0 && node.nodeValue.trim().length > 0;

  G.mappingMultipleNodes = false;
  return hasText ? node : null;
}

function hasWords() {
  // Strip spaceAlternative so empty replaced words or sentences are skipped.
  const chunk = G.x
    .substring(G.lastoffset, G.offset)
    .replace(new RegExp(G.spaceAlternative, "g"), "");

  const voiceName = voices[langDetector(chunk)]?.name;

  return trimmer(isItAWord(chunk, voiceName)).length > 0;
}

export function getNextIndexThatIsNotEmpty() {
  let attempts = 0; // hard cap, so this loop always ends
  let found = false;

  do {
    G.offset = getIndex(G.x, G.lastoffset + 1);
    attempts++;

    found = hasWords();
    if (!found) {
      G.lastoffset = G.offset;
      G.beforelastoffset = G.lastoffset;
      if (G.x.charAt(G.beforelastoffset) == "\n") {
        G.beforelastoffset++;
      }
    }

    if (G.lastoffset == G.offset && G.offset > G.x.length) {
      return false;
    }
    // Deliberately checks again after lastoffset has moved.
  } while (!found && !(found = hasWords()) && attempts < 200);

  return found;
}

export function findSentence(startChar) {
  if (startChar == null) return null;

  const text = G.x;
  const isEndPunct = c => /[.!?…]/.test(c);

  // Walk backward to the sentence start.
  let start = startChar;
  while (start > 0 && text[start - 1] !== "\n" && !isEndPunct(text[start - 1])) {
    start--;
  }

  // Walk forward to the sentence end, including its punctuation.
  let end = startChar;
  while (end < text.length && text[end] !== "\n") {
    if (isEndPunct(text[end++])) break;
  }

  return { start, end, sentence: text.slice(start, end) };
}