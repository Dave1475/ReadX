// align.js — maps Vosk word timestamps onto the words of a caption segment.
// Ported from the alignWordsSimple / findBestLookahead / makeWordsUnique code
// in your other project, rewritten to work on arrays (no string round-trips)
// and with no dependency on isItAWord / replaceNumbers.
//
// Only ever called lazily from app.js during playback — never during generation.

// Same word tokenizer as the original (keeps "1,000" / "3.5" as one token).
//const WORD_RE = /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g;
// Symbols that count as words even when they were NOT replaced (add or remove characters here, nowhere else).
// Written for use inside a regex character class: \ is a backslash, \/ is a slash.
const KEEP = '@+%\&' + '\\/' + '\\\\';   // @ + % then \/ (slash) and \\ (backslash), ready for a character class
const WORD_RE = new RegExp('[\\p{L}\\p{N}\'’‘' + KEEP + ']+', 'gu');
const HAS_WORD_CHAR = new RegExp('[\\p{L}\\p{N}' + KEEP + ']', 'u');
const NOT_WORD_CHAR = new RegExp('[^\\p{L}\\p{N}\'' + KEEP + ']', 'gu');

// Plays the role of isItAWord(): lowercase, letters / digits / apostrophes only.
const strip = w => (w || "").toLowerCase().replace(NOT_WORD_CHAR, "");

export function tokenize(text) {
  const out = [];
  WORD_RE.lastIndex = 0;
  let m;
  while ((m = WORD_RE.exec(text)) !== null) {
    if (!HAS_WORD_CHAR.test(m[0])) continue;       // skip pure punctuation
    out.push({ start: m.index, end: m.index + m[0].length, word: m[0] });
  }
  return out;
}

function levenshtein(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}

function isSimilarWord(w1, w2, threshold = 0.7) {
  const a = strip(w1), b = strip(w2);
  if (a && b && a === b) return true;
  if (a.length <= 5 || b.length <= 5) return false;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length) >= threshold;
}
const scoreWord = (a, b) => (a && b && isSimilarWord(a, b)) ? 1 : 0;

// If the text repeats a word more times than Vosk heard it, earlier repeats get
// a junk suffix so they can't steal the one real Vosk match (as in your original).
function makeWordsUnique(words, lines) {
  const textCount = {}, voskCount = {}, seen = {};
  words.forEach(w => { const k = strip(w); textCount[k] = (textCount[k] || 0) + 1; });
  lines.forEach(l => { const k = strip(l.words); voskCount[k] = (voskCount[k] || 0) + 1; });
  return words.map(w => {
    const k = strip(w);
    seen[k] = (seen[k] || 0) + 1;
    if (textCount[k] > (voskCount[k] || 0) && seen[k] < textCount[k]) {
      return w + "replaced" + "dup".repeat(seen[k]);
    }
    return w;
  });
}

function alignSimple(lines, words, maxLookahead) {
  const times = [];
  const anchors = [];                                  // true where the time came from a real Vosk match
  let idx = 0;
  let lastValidTime = lines[0]?.time ?? 0;
  let canUpdateTime = true;
  let totalConfidence = 0;
  const skipPenalty = 0.7;

  while (idx < lines.length && times.length < words.length) {
    const { time, words: vw } = lines[idx];
    const inputWord = vw.toLowerCase();
    const remaining = words.slice(times.length, times.length + maxLookahead).map(w => w.toLowerCase());
    const maxSkipScore = remaining.length * skipPenalty;

    let best = { idx: -1, score: 0 };
    for (let i = 0; i < remaining.length; i++) {
      const base = scoreWord(inputWord, remaining[i]);
      if (!base) continue;
      let neighbor = 0;
      if (i > 0) neighbor += scoreWord(lines[idx - 1]?.words?.toLowerCase() ?? "", remaining[i - 1]) * 0.4;
      if (i + 1 < remaining.length) neighbor += scoreWord(lines[idx + 1]?.words?.toLowerCase() ?? "", remaining[i + 1]) * 0.4;
      const adjusted = base + neighbor + maxSkipScore - i * skipPenalty;
      if (adjusted > best.score) best = { idx: i, score: adjusted };
    }

    const matchIndex = best.score >= 0.6 ? best.idx : -1;
    if (matchIndex === -1) {
      if (canUpdateTime) lastValidTime = time;
      canUpdateTime = false;
      idx++;
      continue;
    }
    canUpdateTime = true;

    for (let i = 0; i < matchIndex; i++) { times.push(lastValidTime); anchors.push(false); }   // skipped script words
    if (times.length < words.length) {
      totalConfidence += Math.min(1, best.score);
      times.push(time); anchors.push(true);
    }
    if (idx + 1 < lines.length) lastValidTime = lines[idx + 1].time;
    idx++;
  }
  while (times.length < words.length) { times.push(lastValidTime); anchors.push(false); }

  return { times, anchors, matchRate: totalConfidence / (words.length || 1) };
}

function findBestLookahead(lines, words) {
  const unique = makeWordsUnique(words, lines);
  let best = null;
  for (const la of [1, 2, 3, 4, 5, 6]) {
    const r = alignSimple(lines, unique, la);
    if (r.matchRate === 1) return r;
    if (!best || r.matchRate > best.matchRate) best = r;
  }
  return best;
}

// Matched words keep Vosk's own start time. Words Vosk missed are placed BETWEEN their
// matched neighbours (weighted by word length) instead of piling onto the next match, which
// used to make the highlight lag behind the voice and then sprint to catch up.
// The first word is always lit from the very start of the segment.
function placeWords(times, anchors, tokens, total) {
  const n = times.length;
  const weight = i => tokens[i].word.length + 2;
  const knots = [];                                    // {i: word index, t: seconds}, strictly increasing t
  let last = 0;
  for (let i = 0; i < n; i++) {
    if (!anchors[i]) continue;
    const t = Math.min(times[i], total);
    if (t > last || (i === 0 && !knots.length)) { knots.push({ i, t: i === 0 ? 0 : t }); last = Math.max(last, t); }
  }
  if (!knots.length || knots[0].i !== 0) knots.unshift({ i: 0, t: 0 });
  knots.push({ i: n, t: Math.max(total, last) });      // sentinel: end of the segment

  const out = new Array(n);
  for (let k = 0; k < knots.length - 1; k++) {
    const { i: a, t: ta } = knots[k], { i: b, t: tb } = knots[k + 1];
    let sum = 0;
    for (let m = a; m < b; m++) sum += weight(m);
    let acc = 0;
    for (let m = a; m < b; m++) { out[m] = ta + ((tb - ta) * acc) / sum; acc += weight(m); }
  }
  return out;
}

/**
 * text       – the (whitespace-collapsed) caption text for one segment
 * voskWords  – [{ word, start, end }] from Vosk, seconds relative to segment start
 * duration   – segment length in seconds
 * returns    – { tokens: [{start,end,word}], times: [seconds…] } or null
 */
export function alignSegment(text, voskWords, duration) {
  const tokens = tokenize(text);
  if (tokens.length === 1) return { tokens, times: [0] };   // one word: nothing to align, light it for the whole segment
  const lines = (voskWords || [])
    .filter(w => w && w.word)
    .map(w => ({ time: +w.start, words: String(w.word) }));
  if (!tokens.length || !lines.length) return null;
  const { times, anchors, matchRate } = findBestLookahead(lines, tokens.map(t => t.word));
  if (matchRate < 0.15) return null;                  // Vosk heard something unrelated — don't mislead
  return { tokens, times: placeWords(times, anchors, tokens, duration) };
}

// Index of the word being spoken at time t (largest i with times[i] <= t), or -1.
export function activeIndex(times, t) {
  let lo = 0, hi = times.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

// ── align against the SPOKEN text (what the replace list produced), then map back to the written text ──
// The highlightable tokens are decided by the SPOKEN string: tokenize(spoken) is the only word filter.
// Each spoken word is traced back through `reals` to the span of the original it came from, so
// "&" -> "and" is highlighted because "and" is a word, and an unreplaced "&" is not because it isn't.
// The original is only consulted to widen a span to the whole written word ("$29,593", "R&D", ...).
const collapseWs = s => (s || "").replace(/\s+/g, " ").trim();
export function alignSpoken(spoken, reals, rangeStart, original, voskWords, duration) {
  const oText = collapseWs(original);
  const oTok = tokenize(oText);                  // used ONLY to widen spans, never as the filter
  // hyphen -> space keeps every offset the same, but lets "thirty-four" match the model's "thirty" "four"
  const sp = alignSegment(spoken.replace(/-/g, " "), voskWords, duration);
  if (!sp) return null;
  // raw original offset -> index in the whitespace-collapsed text
  const inv = new Int32Array(original.length + 1);
  let ci = 0, prevSpace = true;
  for (let i = 0; i < original.length; i++) {
    const sp1 = /\s/.test(original[i]);
    if (sp1) { inv[i] = ci; if (!prevSpace) ci++; prevSpace = true; }
    else { inv[i] = ci++; prevSpace = false; }
  }
  inv[original.length] = ci;

  const groups = [];                             // one per written span that produced spoken words
  sp.tokens.forEach((tk, j) => {
    const r0 = reals[tk.start], r1 = reals[tk.end - 1];
    if (r0 == null) return;
    const p0 = r0 - rangeStart;
    if (p0 < 0 || p0 >= original.length) return;
    let p1 = r1 == null ? p0 : r1 - rangeStart;
    if (!(p1 >= p0 && p1 < original.length)) p1 = p0;
    let a = inv[p0], b = inv[p1] + 1;
    for (const t of oTok) if (a < t.end && b > t.start) { a = Math.min(a, t.start); b = Math.max(b, t.end); }
    while (a < b && oText[a] === " ") a++;
    while (b > a && oText[b - 1] === " ") b--;
    if (b <= a) return;
    const prev = groups[groups.length - 1];
    if (prev && a < prev.b && b > prev.a) {      // another spoken word of the same written span ("twenty" "nine" ...)
      prev.a = Math.min(prev.a, a); prev.b = Math.max(prev.b, b);
    } else groups.push({ a, b, time: sp.times[j] });
  });
  if (!groups.length) return null;
  const tokens = groups.map(g => ({ start: g.a, end: g.b, word: oText.slice(g.a, g.b) }));
  const times = groups.map(g => g.time);
  for (let k = 1; k < times.length; k++) if (times[k] < times[k - 1]) times[k] = times[k - 1];
  times[0] = 0;
  return { tokens, times };
}
