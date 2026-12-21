
import { CONFIG } from "./config.js";
import { prepareText, createOffsetMapper } from "./replace.js";
import { alignSegment, alignSpoken, activeIndex } from "./align.js";

const $ = s => document.querySelector(s);
const SR = 24000;
const MAX_CHARS = 99999999;
const SPEED_KEY = "kokoro8MSpeed";   // remembered speed (chrome.storage.local)
const HL_KEY = "kokoro8MHighlight";   // remembered word-highlight toggle
const MP3_KEY = "kokoro8MGenMp3";     // remembered preference to generate mp3 on demand
const BACKEND_KEY = "kokoro8MBackend";
// Word timestamps come from the TTS model itself (tts-worker.js sends them with every chunk).
const ALIGN_AHEAD = 9;               // align the segment being read + this many after it
//CHANGED RECYCLE_SECONDS!!!!! UNDO IF CRASH 100 * 3600
const RECYCLE_SECONDS = 100 * 3600;//600;         // restart the worker after this much generated audio (10 min)
const DEBUG = false;

const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.87l11-6.5a1 1 0 0 0 0-1.74l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
};

// ── Storage (chrome.storage.local in the extension, localStorage fallback) ──
const hasChrome = typeof chrome !== "undefined" && chrome.storage?.local;
const store = {
  get: (defaults) => new Promise(res => {
    if (hasChrome) chrome.storage.local.get(defaults, res);
    else res({ ...defaults, ...JSON.parse(localStorage.getItem("kokoro8M") || "{}") });
  }),
  set: (obj) => {
    if (hasChrome) chrome.storage.local.set(obj);
    else localStorage.setItem("kokoro8M", JSON.stringify({ ...JSON.parse(localStorage.getItem("kokoro8M") || "{}"), ...obj }));
  },
};

let ctx = null;
function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    try { ctx = new AC({ sampleRate: SR }); } catch { ctx = new AC(); }   // SR-rate context: decoded segments need no resampling
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// ── lamemin.js (MP3 Encoder) Loader ────────────────────────────────────────
let lameLoaded = false;
async function loadLame() {
  if (lameLoaded || window.lamejs) return;
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = chrome.runtime?.getURL ? chrome.runtime.getURL("lamemin.js") : "lamemin.js";
    s.onload = () => { lameLoaded = true; resolve(); };
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// ── Word highlighting ─────────────────────────────────────────────────────
const hlog = (...a) => DEBUG && console.log("[highlight]", ...a);
let hlOn = true;
let alignEpoch = 0;       // bumped on new utterance / cancel / toggle: stale results are dropped
const collapse = s => (s || "").replace(/\s+/g, " ").trim();

async function runAlign(u, e, idx) {
  if (e.got < e.parts) return;                         // long sentence: wait until every piece has arrived
  hlog(`align requested for segment ${idx + 1}`);
  e.st = "busy";
  try {
    const text = collapse(e.original);
    const dur = (e.lenSamples ?? u.chunkLen[e.ci]) / SR;   // all pieces of the sentence, not just the first
    // align against the SPOKEN (number-expanded) text when we have it, mapped back to the original tokens
    const align = w => e.spoken
      ? alignSpoken(e.spoken, e.reals, e.rangeStart, e.original, w, dur)
      : alignSegment(text, w, dur);
    let a = align(null);                               // single-word segments need no timings at all
    const words = e.words || [];
    if (!a && words.length) a = align(words);          // timestamps straight from the TTS model
    e.align = a;
    e.st = a ? "done" : "failed";
    hlog(`segment ${idx + 1}: model gave ${words.length} words, ${a ? "aligned" : "no usable alignment"}`);
    if (a && hlOn && u.capIdx === idx) showSegment(u, idx);   // swap plain caption for highlighted one
  } catch (err) {
    e.st = "failed";                                 // this segment just shows without highlights
    console.warn("[highlight] alignment failed:", err);
  } finally {
    flushQueue(u);
  }
}

// ── Playback gate: with highlighting on, a segment is only scheduled once its
//    alignment has come back (or failed), so highlights are ready when it starts.
const segSettled = e => !hlOn || !e || e.st === "done" || e.st === "failed";

// Audio is fed to WebAudio one chunk at a time, never more than LOOKAHEAD seconds ahead of the playhead, so
// memory stays flat however long the text is and a seek/resume never builds a buffer of "everything from here on".
const LOOKAHEAD = 45;                // seconds of audio kept scheduled ahead of the playhead

function chunkIndexAt(u, pos) {      // binary search: index of the chunk containing sample `pos`
  const o = u.chunkOff;
  let lo = 0, hi = o.length - 1;
  if (hi < 0) return -1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (o[mid] <= pos) lo = mid; else hi = mid - 1; }
  return lo;
}

function flushQueue(u) {
  if (!u || !u.playing) return;
  if (u.pendingStart != null) {                        // seek / resume: begin at the chunk holding this position
    if (!segSettled(u.map[chunkAt(u, u.pendingStart)])) return;
    const ci = chunkIndexAt(u, u.pendingStart);
    if (ci < 0) return;
    u.feedIdx = ci;
    u.skip = u.pendingStart - u.chunkOff[ci];
    u.pendingStart = null;
  }
  const c = audioCtx();
  while (u.feedIdx < u.chunkLen.length) {
    if (u.next - c.currentTime >= LOOKAHEAD) break;    // enough queued; onended / the 1s timer / each frame tops it up
    if (!segSettled(u.chunkEntry[u.feedIdx])) break;
    const ci = u.feedIdx, pcm = u.chunkPcm[ci];
    schedule(u, ci, pcm, u.skip);
    u.skip = 0;
    u.feedIdx++;
  }
}
const feedBlocked = u => u.feedIdx < u.chunkLen.length && (!ctx || u.next - ctx.currentTime < LOOKAHEAD) &&
  !segSettled(u.chunkEntry[u.feedIdx]);
const isGated = u => u.playing && hlOn && (u.pendingStart != null || feedBlocked(u));

function alignCursor(u, pos) {
  const targetPos = u.pendingStart != null
    ? u.pendingStart
    : pos;

  return chunkAt(u, targetPos);
}

// Called from the playback tick only: current segment first, then the next ones.
function pumpAlign(u, pos) {
  const cur = alignCursor(u, pos);
  if (cur < 0) return;

  // Only request model workers when there's work in the allowed window.
  const end = Math.min(cur + ALIGN_AHEAD, u.map.length - 1);
  let hasPending = false;

  for (let i = cur; i <= end; i++) {
    if (u.map[i] && !u.map[i].st) {
      hasPending = true;
      break;
    }
  }
  if (!hasPending) return;

  for (let i = cur; i <= end; i++) {
    const e = u.map[i];
    if (e && !e.st && e.got >= e.parts) runAlign(u, e, i);   // skip sentences still being generated
  }
}

function updateHighlight(u, pos) {
  const e = u.map[u.capIdx];
  if (!e?.align || u.hlFor !== e) return;

  const t = (pos - e.offset) / SR;
  const times = e.align.times;
  const spans = u.hlSpans;

  if (!spans?.length || !times?.length) return;

  // Find the latest word whose start time has been reached.
  const i = activeIndex(times, t);

  // No word has started yet.
  if (i < 0) {
    if (u.hlActive !== -1) {
      spans.forEach(span => span.classList.remove("on"));
      u.hlActive = -1;
      pageWord(u, e, -1);
    }
    return;
  }

  // Change the highlight only when a new word starts.
  // Enforce exactly one active word.
  if (i === u.hlActive && spans[i]?.classList.contains("on")) return;

  spans.forEach((span, index) => {
    span.classList.toggle("on", index === i);
  });

  u.hlActive = i;
  pageWord(u, e, i);
}

// ── Worker lifecycle ───────────────────────────────────────────────────────
let worker = null;
let workerSamples = 0;

function newWorker() {
  const w = new Worker('./tts-worker.js');
  w.onerror = e => { if (w !== worker) return; e.preventDefault(); showError(e.message || "the speech worker could not start"); };
  w.onmessage = ({ data: m }) => { if (w === worker) onWorkerMessage(m); };
  worker = w;
  workerSamples = 0;
  return w;
}
function killWorker() {
  if (!worker) return;
  worker.onmessage = worker.onerror = null;
  worker.terminate();
  worker = null;
  workerSamples = 0;
  ready.clear(); pending.clear(); progress.clear();
  showLoader();
}
function send(msg) {
  (worker ?? newWorker()).postMessage(msg);
}

const ui = {
  text: $("#text"), count: $("#count"), speed: $("#speed"), speedVal: $("#speedVal"),
  speak: $("#speak"), pauseGen: $("#pauseGen"), loader: $("#loader"), loaderBar: $("#loader i"), loaderText: $("#loaderText"),
  player: $("#player"), play: $("#play"), rewind: $("#rewind"), back10: $("#back10"), fwd10: $("#fwd10"), time: $("#time"), download: $("#download"),
  bar: $("#bar"), barFill: $("#barFill"),
  stats: $("#stats"), error: $("#error"), backend: $("#backend"), hl: $("#hl"), genMp3: $("#genMp3"),
  caption: $("#caption"), segInfo: $("#segInfo"), capSpinner: $("#capSpinner"),
  pageView: $("#pageView"), pageSpin: $("#pageSpinner"), viewInput: $("#viewInput"), viewPage: $("#viewPage"),
};

let voice = "af_heart";
let nextId = 1;
let utt = null;
const ready = new Set();
const pending = new Set();
const progress = new Map();

const fmt = samples => { const s = Math.max(0, samples / SR); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };
function updateCount() { ui.count.textContent = `${ui.text.value.length} / ${MAX_CHARS}`; }

function applySpeedLabel() { ui.speedVal.textContent = `${(+ui.speed.value).toFixed(2)}×`; }
store.get({ [SPEED_KEY]: 1.0 }).then(items => {
  const v = Number(items[SPEED_KEY]);
  if (v >= +ui.speed.min && v <= +ui.speed.max) ui.speed.value = v;
  applySpeedLabel();
});

store.get({ [BACKEND_KEY]: "webgpu" }).then(items => {
  ui.backend.value = items[BACKEND_KEY];
  prefetch(voice);          // moved here from the bottom of the file
});

// ── Word-highlight toggle ──────────────────────────────────────────────────
// Word timestamps come from the TTS model itself, so there is nothing to download.
const hlPrompt = $("#hlPrompt");                       // leftover markup from the old speech-model prompt
if (hlPrompt) hlPrompt.hidden = true;

function applyHl(on, persist) {
  hlOn = on; ui.hl.checked = on;
  ui.pageView.classList.toggle("wordhl", on);
  if (persist) store.set({ [HL_KEY]: on });
  alignEpoch++;
  if (!on) utt?.map.forEach(e => { if (e.st === "busy") e.st = undefined; });
  if (utt && utt.map.length) showSegment(utt, Math.max(0, utt.capIdx));
  flushQueue(utt);
}
ui.hl.addEventListener("change", () => applyHl(ui.hl.checked, true));

// One-time cleanup: free the speech model earlier builds downloaded (~40 MB in Cache Storage / IndexedDB).
(async () => {
  const FLAG = "kokoro8MVoskRemoved";
  try {
    if ((await store.get({ [FLAG]: false }))[FLAG]) return;
    try { await caches.delete("kokoro8M-vosk-v1"); } catch {}
    await new Promise(res => {
      try { const q = indexedDB.deleteDatabase("/vosk"); q.onsuccess = q.onerror = q.onblocked = () => res(); } catch { res(); }
    });
    store.set({ [FLAG]: true });
  } catch {}
})();

(async () => {
  const items = await store.get({ [HL_KEY]: true, [MP3_KEY]: true });
  hlOn = items[HL_KEY] !== false;
  ui.hl.checked = hlOn;
  ui.genMp3.checked = items[MP3_KEY] !== false;        // enabled by default
})();

ui.speed.addEventListener("input", applySpeedLabel);
ui.speed.addEventListener("change", () => store.set({ [SPEED_KEY]: +ui.speed.value }));
ui.genMp3.addEventListener("change", () => store.set({ [MP3_KEY]: ui.genMp3.checked }));

function loadSelectedText(tries = 6) {
  if (!hasChrome || !chrome.runtime?.sendMessage) return;
  chrome.runtime.sendMessage({ type: "getSelectedText" }, (response) => {
    const t = response?.lastSelectedText;
    if (t && t.trim()) { ui.text.value = t; updateCount(); }
    else if (tries > 0) setTimeout(() => loadSelectedText(tries - 1), 400);
  });
}

// ── Page view ──────────────────────────────────────────────────────────────
// Shows the whole text as paragraphs. Highlights are drawn with the CSS Custom Highlight API
// (Range objects over the untouched text nodes), so one sentence/word can span any markup and the
// DOM is never rewritten while reading. The current paragraph is kept vertically centred.
const hasHlApi = typeof CSS !== "undefined" && !!CSS.highlights && typeof Highlight !== "undefined";
const pageHl = hasHlApi ? { seg: new Highlight(), word: new Highlight() } : null;
if (pageHl) { pageHl.word.priority = 1; CSS.highlights.set("page-seg", pageHl.seg); CSS.highlights.set("page-word", pageHl.word); }

let pageMode = false;
let page = null;                                     // { raw, nodes: [{ node, el, start, end }], key }

const clearPageHl = () => { if (pageHl) { pageHl.seg.clear(); pageHl.word.clear(); } };

function renderPage(raw, reading) {
  clearPageHl();
  ui.pageView.classList.toggle("reading", !!reading);
  ui.pageView.scrollTop = 0;
  if (!raw) {
    ui.pageView.innerHTML = '<p class="empty">Nothing to show yet — type or paste some text in Input view.</p>';
    page = null;
    return;
  }
  const frag = document.createDocumentFragment(), nodes = [];
  let pos = 0;
  for (const line of raw.split("\n")) {
    if (line.trim()) {
      const p = document.createElement("p"), node = document.createTextNode(line);
      p.append(node); frag.append(p);
      nodes.push({ node, el: p, start: pos, end: pos + line.length });
    }
    pos += line.length + 1;
  }
  ui.pageView.replaceChildren(frag);
  page = { raw, nodes, key: null, reading: !!reading };   // reading = snapshot taken when Speak was pressed
  sizePagePad();
}

// half the box height, so the first and last paragraphs can also reach the centre
function sizePagePad() {
  const v = Math.max(24, Math.round(ui.pageView.offsetHeight / 2) - 24) + "px";
  if (ui.pageView.style.getPropertyValue("--pad") !== v) ui.pageView.style.setProperty("--pad", v);
}
// Observe the border box (padding changes can't alter it) and apply on the next frame, so the callback never
// triggers another resize notification in the same frame ("ResizeObserver loop completed…").
if (typeof ResizeObserver !== "undefined") {
  let padRaf = 0, lastH = -1;
  new ResizeObserver(entries => {
    const h = Math.round(entries[entries.length - 1].borderBoxSize?.[0]?.blockSize ?? ui.pageView.offsetHeight);
    if (!pageMode || h === lastH) return;
    lastH = h;
    cancelAnimationFrame(padRaf);
    padRaf = requestAnimationFrame(sizePagePad);
  }).observe(ui.pageView, { box: "border-box" });
}

function pagePoint(off, isEnd) {
  const ns = page.nodes;
  let lo = 0, hi = ns.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (isEnd ? ns[mid].end < off : ns[mid].end <= off) lo = mid + 1; else hi = mid;
  }
  const n = ns[lo];
  return [n.node, Math.min(Math.max(off - n.start, 0), n.node.length)];
}
function pageRange(a, b) {
  const r = new Range();
  r.setStart(...pagePoint(a, false));
  r.setEnd(...pagePoint(b, true));
  return r;
}

// Fallback only: the link list normally supplies each segment's exact span; this searches for it by text.
function pageLocate(u, e) {
  if (e.pageR !== undefined) return;
  e.pageR = null;
  const t = collapse(e.original);
  if (!t || !u.raw) return;
  const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = t.split(" ");
  const from = u.pageCursor || 0;
  const win = u.raw.slice(from, from + t.length * 3 + 4000);   // bounded window: never scan the rest of a book per segment
  let m = new RegExp(words.map(esc).join("\\s+")).exec(win);
  if (!m && words.length > 6) {                       // text was slightly altered: anchor on its first words
    m = new RegExp(words.slice(0, 6).map(esc).join("\\s+")).exec(win);
    if (m) m = { index: m.index, 0: win.slice(m.index, m.index + t.length) };
  }
  if (!m) return;
  e.pageR = { start: from + m.index, end: from + m.index + m[0].length };
  e.pageSrc = e.pageR;
  u.pageCursor = e.pageR.end;
}

// The segment's span without surrounding whitespace (erased text becomes blanks, so spans can start/end on them).
function pageSpan(e) {
  if (!e.pageR || !page) return null;
  let { start, end } = e.pageR;
  const raw = page.raw;
  while (start < end && /\s/.test(raw[start])) start++;
  while (end > start && /\s/.test(raw[end - 1])) end--;
  return start < end ? { start, end } : null;
}

// Per-word [start, end) offsets in the raw text, from the aligner's tokens (which index the whitespace-collapsed text).
function pageWords(e) {
  if (e.pageW !== undefined) return e.pageW;
  e.pageW = null;
  if (!e.pageSrc || !e.align || !page) return null;
  const seg = page.raw.slice(e.pageSrc.start, e.pageSrc.end);
  const map = [];
  let prevSpace = true;
  for (let i = 0; i < seg.length; i++) {
    const sp = /\s/.test(seg[i]);
    if (sp) { if (!prevSpace) map.push(i); prevSpace = true; }
    else { map.push(i); prevSpace = false; }
  }
  e.pageW = e.align.tokens.map(tk => {
    const a = map[tk.start], z = map[tk.end - 1];
    return a == null || z == null ? null : [e.pageSrc.start + a, e.pageSrc.start + z + 1];
  });
  return e.pageW;
}

function pageWord(u, e, i) {
  if (!pageHl || !page || page.raw !== u.raw) return;
  pageHl.word.clear();
  if (i < 0 || !hlOn) return;
  const w = pageWords(e)?.[i];
  if (w) pageHl.word.add(pageRange(w[0], w[1]));
}

// Keep the current paragraph vertically centred (if a paragraph is taller than the box, centre the sentence's first line).
function pageScroll(e, instant) {
  const box = ui.pageView;
  const sp = e && pageSpan(e);
  if (!pageMode || !sp || !box.clientHeight) return;
  const r = pageRange(sp.start, sp.end);
  const p = r.startContainer.parentElement;
  if (!p) return;
  const fits = p.offsetHeight <= box.clientHeight - 16;
  const key = fits ? p : e;
  if (key === page.key && !instant) return;
  page.key = key;
  let center;
  if (fits) center = p.offsetTop + p.offsetHeight / 2;
  else {
    const rr = r.getClientRects()[0] || r.getBoundingClientRect();
    center = box.scrollTop + (rr.top - box.getBoundingClientRect().top) + rr.height / 2;
  }
  box.scrollTo({ top: Math.max(0, center - box.clientHeight / 2), behavior: instant ? "auto" : "smooth" });
}

function pageSegment(u, i, instant) {
  ui.pageView.classList.toggle("wordhl", hlOn);
  if (!pageHl || !page || page.raw !== u.raw) return;
  const e = u.map[i];
  clearPageHl();
  if (!e) return;
  pageLocate(u, e);
  const sp = pageSpan(e);
  if (!sp) return;
  pageHl.seg.add(pageRange(sp.start, sp.end));
  if (hlOn && e.align && u.hlFor === e && u.hlActive >= 0) pageWord(u, e, u.hlActive);   // keep the active word across a refresh
  pageScroll(e, instant);
}

function setPageMode(on) {
  pageMode = on;
  document.body.classList.toggle("page-mode", on);
  ui.viewInput.classList.toggle("a", !on); ui.viewInput.setAttribute("aria-pressed", String(!on));
  ui.viewPage.classList.toggle("a", on);   ui.viewPage.setAttribute("aria-pressed", String(on));
  if (!on) return;
  const cur = ui.text.value.trim().slice(0, MAX_CHARS);
  // Once Speak has been pressed the page keeps its own snapshot of the text being read, so edits in the
  // textarea can't change it. Only before the first Speak is it a live preview of the textarea.
  if (!page || (!page.reading && page.raw !== cur)) renderPage(cur, false);
  sizePagePad();
  if (utt && page && page.raw === utt.raw && utt.map.length) pageSegment(utt, Math.max(0, utt.capIdx), true);
}
ui.viewInput.addEventListener("click", () => { if (pageMode) setPageMode(false); });
ui.viewPage.addEventListener("click", () => { if (!pageMode) setPageMode(true); });

function setCaption(text, entry, u) {
  const t = collapse(text);
  if (!t) return;
  if (entry?.align && u) {
    // one wrapper element: the caption box is a flex container, loose children would become columns
    const wrap = document.createElement("span");
    const spans = [];
    let last = 0;
    for (const tk of entry.align.tokens) {
      if (tk.start > last) wrap.append(t.slice(last, tk.start));
      const s = document.createElement("span");
      s.className = "w"; s.textContent = t.slice(tk.start, tk.end);
      wrap.append(s); spans.push(s); last = tk.end;
    }
    if (last < t.length) wrap.append(t.slice(last));
    ui.caption.replaceChildren(wrap);
    u.hlSpans = spans; u.hlActive = -1; u.hlFor = entry;
  } else {
    ui.caption.textContent = t;
    if (u) { u.hlSpans = []; u.hlActive = -1; u.hlFor = null; }
  }
  const n = t.length;
  ui.caption.className = "caption-display " + (n < 60 ? "short" : n < 150 ? "medium" : n < 300 ? "long" : "extra-long");
  ui.caption.style.fontSize = "";
  let px = parseFloat(getComputedStyle(ui.caption).fontSize);
  while (ui.caption.scrollHeight > ui.caption.clientHeight + 1 && px > 12) {
    px -= 1;
    ui.caption.style.fontSize = px + "px";
  }
}

let lastSegupdate = null;
function updateSegInfo(segment) {
  if (lastSegupdate === segment) return;

  ui.segInfo.textContent = segment;
  lastSegupdate = segment;
}

function resetCaption() {
  setCapBusy(false);
  ui.caption.className = "caption-display";
  ui.caption.style.fontSize = "";
  ui.caption.innerHTML = '<span class="caption-placeholder">Captions will appear here while reading…</span>';
  updateSegInfo( "" );  //ui.segInfo.textContent = "";
}
function chunkAt(u, pos) {
  const m = u.map;
  let i = Math.min(u.capIdx, m.length - 1);
  if (i < 0) return -1;
  while (i > 0 && m[i].offset > pos) i--;
  while (i + 1 < m.length && m[i + 1].offset <= pos) i++;
  return i;
}
function updateCaption(u, pos) {
  if (!u.map.length) return;
  const i = chunkAt(u, pos);
  if (i === u.capIdx && u.capShown) return;
  u.capIdx = i; u.capShown = true;
  showSegment(u, i);
}
// "Segment 39 / 100" once generation is finished, "Segment 39 (44 generated)" while it is still running.
// const segLabel = (u, i) => {
//   if (u.done) return `Segment ${i + 1} / ${u.map.length}`;
//   const pct = u.cleaned.length ? Math.min(100, Math.round(100 * u.cursor / u.cleaned.length)) : 0;
//   return `Segment ${i + 1} (${u.map.length} generated) · ${pct}% processed`;
// };
let lastSegLabel = "";
let lastSegLabelTime = 0;

const segLabel = (u, i) => {
  const now = Date.now();
  if (now - lastSegLabelTime < 150) return lastSegLabel;
  lastSegLabelTime = now;

  if (u.done) {
    lastSegLabel = `Segment ${i + 1} / ${u.map.length}`;
  } else {
    const pct = u.cleaned.length
      ? Math.min(100, Math.round(100 * u.cursor / u.cleaned.length))
      : 0;

    lastSegLabel = `Segment ${i + 1} (${u.map.length} generated) · ${pct}% processed`;
  }
  return lastSegLabel;
};


function showSegment(u, i) {
  const e = u.map[i];
  if (!e) return;
  // Don't rebuild a caption that is already showing this segment's highlighted words: rebuilding
  // wipes the highlight, which then stays off until the next animation frame (a visible blink).
  const already = hlOn && e.align && u.hlFor === e;
  if (!already) setCaption(e.original, hlOn ? e : null, u);
  updateSegInfo( segLabel(u, i));
  pageSegment(u, i);
  if (hlOn && u.playing && i === u.capIdx) updateHighlight(u, currentPos());   // restore the active word immediately
}

function prefetch(v) {
  const cacheKey = `${v}_${ui.backend.value}`;
  if (ready.has(cacheKey) || pending.has(cacheKey)) return;
  pending.add(cacheKey);
  send({ type: "load", voice: v, provider: ui.backend.value });
}
ui.backend.addEventListener("change", () => {
  store.set({ [BACKEND_KEY]: ui.backend.value });
  ui.error.hidden = true;   // ← add
  killWorker();
  prefetch(voice);
});

function showLoader() {
  if (!pending.size) { ui.loader.hidden = true; return; }
  let loaded = 0, total = 0;
  for (const p of progress.values()) { loaded += p.loaded; total += p.total; }
  const pct = total ? Math.min(100, (100 * loaded) / total) : 0;
  ui.loader.hidden = false;
  ui.loaderBar.style.width = `${pct}%`;
  ui.loaderText.textContent = `Loading models and runtime: ${pct.toFixed(0)}%...`;
  if (utt && !utt.chunkLen.length && !utt.done) setSpeakButton("loading", pct);
}

function setSpeakButton(state, pct = 0) {
  ui.speak.classList.toggle("busy", state !== "idle");
  ui.speak.innerHTML = state === "idle" ? `${ICON.speak}<span>Speak</span>`
    : state === "loading" ? `${ICON.stop}<span>Loading ${pct.toFixed(0)}%</span>` : `${ICON.stop}<span>Stop</span>`;
}

function stopAudio() {
  if (!utt) return;
  for (const s of utt.sources) { s.onended = null; try { s.stop(); } catch {} try { s.disconnect(); } catch {} }
  utt.sources.clear();
}

function locate(cleaned, chunkText, cursor) {
  const t = (chunkText || "").trim();
  if (!t) return null;
  let at = cleaned.indexOf(t, cursor);
  if (at >= 0) return { start: at, end: at + t.length };
  const re = new RegExp(t.split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "g");
  re.lastIndex = cursor;
  const m = re.exec(cleaned);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

async function speak() {
  const raw = ui.text.value.trim().slice(0, MAX_CHARS);
  if (!raw) { ui.text.focus(); return; }
  if (utt && !utt.done) { cancel(); return; }
  audioCtx();
  stopAudio();
  if (utt) utt.playing = false;                        // nothing may keep feeding the old utterance while we set up
  alignEpoch++;
  ui.error.hidden = true;
  resetCaption();

  try { await loadLame(); } catch (e) { console.warn("lamemin.js failed to load.", e); }

  const { replaceStr } = await store.get({ replaceStr: "" });
  let prepared;
  try { prepared = prepareText(raw, replaceStr); }
  catch (e) { console.error(e); prepared = null; }
  const cleaned = prepared ? prepared.cleaned : raw;
  const mapOffsets = prepared ? createOffsetMapper(prepared.list, prepared.originalText) : null;
  const originalText = prepared ? prepared.originalText : raw;

  if (worker && workerSamples >= RECYCLE_SECONDS * SR) killWorker();

  const speed = +ui.speed.value;
  const provider = ui.backend.value;
  const id = nextId++;
  const needsLoad = !ready.has(`${voice}_${provider}`);

  const prev = utt;
  utt = { id, voice, chunkLen: [], chunkOff: [], chunkEntry: [], chunkPcm: [],
          feedIdx: 0, skip: 0,
          samples: 0, segs: [], sources: new Set(), next: 0, done: false,
          playing: true, pausedAt: 0, t0: performance.now(), firstAt: null, compute: 0, needsLoad,
          estimate: (cleaned.length / 14 / speed) * SR, genPaused: false,
          pendingStart: null, gated: false, hlSpans: [], hlActive: -1, hlFor: null,
          raw, originalText, pageCursor: 0, pageEnd: 0, cleaned, mapOffsets, cursor: 0, map: [], capIdx: 0, capShown: false, speed, provider, recycles: 0 };

  disposeUtt(prev);                                    // release the previous run's audio and per-segment data
  
  if (needsLoad) pending.add(`${voice}_${provider}`);
  renderPage(raw, true);                               // page view always mirrors the text being read
  
  ui.pauseGen.hidden = false;
  ui.pauseGen.textContent = "Pause Gen";
  setSpeakButton(needsLoad ? "loading" : "busy");
  ui.player.hidden = false;
  ui.download.disabled = true;
  ui.play.innerHTML = ICON.pause;
  ui.stats.replaceChildren();
  ui.backend.disabled = true;

  send({ type: "speak", id, voice, text: cleaned, speed, provider });
  loop();
}

// Drop every large structure of a finished-with utterance so nothing can pin it (late callbacks, closures, etc.).
function disposeUtt(u) {
  if (!u) return;
  u.playing = false; u.done = true;
  for (const s of u.sources) { s.onended = null; try { s.stop(); } catch {} try { s.disconnect(); } catch {} }
  u.sources.clear();
  for (const e of u.map) { e.align = null; e.pageW = null; e.words = null; }
  u.map = []; u.chunkLen = []; u.chunkOff = []; u.chunkEntry = []; u.chunkPcm = []; u.segs = []; u.openEntry = null;
  u.hlSpans = []; u.hlFor = null;
}

function cancel() {
  worker?.postMessage({ type: "cancel" });
  alignEpoch++;
  killWorker(); // Instantly block incoming chunks
  if (utt) { finish(utt, true); stopAudio(); utt.playing = false; utt.pausedAt = 0; ui.play.innerHTML = ICON.play; }
}

function finish(u, cancelled = false) {
  if (u.done) return;
  u.done = true;
  if (workerSamples >= RECYCLE_SECONDS * SR) killWorker();

  ui.backend.disabled = false;
  ui.pauseGen.hidden = true;
  setSpeakButton("idle");
  ui.download.disabled = !u.samples;
  if (u.map.length) updateSegInfo(`Segment ${Math.max(0, u.capIdx) + 1} / ${u.map.length}`);
  if (!u.samples) { ui.player.hidden = true; return; }
  const secs = u.samples / SR, compute = u.compute / 1000;
  const stat = (html, hot) => { const s = document.createElement("span"); s.className = `stat${hot ? " hot" : ""}`; s.innerHTML = html; return s; };
  ui.stats.replaceChildren(
    stat(`<b>${secs.toFixed(1)} s</b> of audio computed in <b>${compute.toFixed(2)} s</b>`),
    stat(`<b>${(secs / compute).toFixed(1)}×</b> faster than real time`, true),
    stat(`first sound after <b>${(u.firstAt / 1000).toFixed(2)} s</b>${u.needsLoad ? " (incl. model load)" : ""}`),
    stat(`Backend: ${ui.backend.value.toUpperCase()}`),
    ...(cancelled ? [stat("stopped early")] : []),
  );
}

// ── Playback (WebAudio, chunks scheduled gaplessly as they arrive) ─────────
// Using Int16Array up until the last second to massively slash RAM overhead
function schedule(u, ci, pcm, skip = 0) {
  const c = audioCtx();
  const n = pcm.length - skip;
  if (n <= 0) return;
  const buf = c.createBuffer(1, n, SR);
  const ch = buf.getChannelData(0);                    // convert straight into the buffer: no temporary Float32 copy
  for (let i = 0; i < n; i++) ch[i] = pcm[i + skip] / 32768;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.connect(c.destination);
  const when = Math.max(c.currentTime + 0.04, u.next);
  // when a chunk finishes, release its node (and with it the AudioBuffer) and refill the lookahead window
  src.onended = () => { u.sources.delete(src); try { src.disconnect(); } catch {} flushQueue(u); };
  src.start(when);
  u.sources.add(src);
  while (u.segs.length > 1 && u.segs[1].when <= c.currentTime) u.segs.shift();   // keep only what currentPos() needs
  u.segs.push({ when, offset: u.chunkOff[ci] + skip, length: n });
  u.next = when + n / SR;
}

function playFrom(pos) {
  const u = utt;
  if (!u || !u.samples) return;
  stopAudio();
  u.segs = [];
  u.next = 0;
  pos = Math.max(0, Math.min(Math.floor(pos), u.samples - 1));
  u.playing = true;
  u.pendingStart = pos;
  
  //update the player's cursor position
  u.pausedAt = pos;
  u.capIdx = chunkAt(u, pos);
  u.capShown = false;
  render();

  // released by flushQueue once its highlight data is ready
  flushQueue(u);
  ui.play.innerHTML = ICON.pause;
  loop();
}

function pauseMain() {
  if (!utt || !utt.playing) return;
  utt.pausedAt = utt.pendingStart ?? currentPos();
  utt.pendingStart = null;
  utt.playing = false;
  stopAudio();
  ui.play.innerHTML = ICON.play;
}

function currentPos() {
  const u = utt;
  if (!u) return 0;
  if (!u.playing || !ctx || !u.segs.length) return u.pausedAt;
  const t = ctx.currentTime;
  let pos = u.segs[0].offset;
  for (const s of u.segs) {
    if (t < s.when) break;
    pos = Math.min(s.offset + (t - s.when) * SR, s.offset + s.length);
  }
  return pos;
}

function showError(message) {
  killWorker();                 
  ui.backend.disabled = false;
  ui.error.hidden = false;
  ui.error.textContent = `Something went wrong: ${message}`;
  if (utt && !utt.done) finish(utt, true);
  setSpeakButton("idle");
}

function recycle(u, fromOffset) {
  killWorker();
  u.recycles++;
  send({ type: "speak", id: u.id, voice: u.voice, text: u.cleaned.slice(fromOffset), speed: u.speed, provider: u.provider });
}

function onWorkerMessage(m) {
  if (m.type === "progress") {
    progress.set(m.label, { loaded: m.loaded, total: m.total });
    showLoader();
  } else if (m.type === "ready") {
    ready.add(`${m.voice}_${m.provider}`);
    pending.delete(`${m.voice}_${m.provider}`);
    if (!pending.size) progress.clear();
    showLoader();
    if (utt && utt.voice === m.voice && !utt.done && !utt.chunkLen.length) setSpeakButton("busy");
  } else if (m.type === "chunk") {
    const u = utt;
    if (!u || m.id !== u.id || u.done) return;
    u.compute += m.g2pMs + m.runMs;

    if (m.text && m.text.trim() && workerSamples >= RECYCLE_SECONDS * SR) {
      const at = locate(u.cleaned, m.text, u.cursor);
      if (at) { recycle(u, at.start); return; }
    }

    workerSamples += m.audio.length;
    const offset = u.samples;

    // Convert chunk instantly down to Int16Array, completely dropping the Float32Array payload
    const pcm = new Int16Array(m.audio.length);
    for (let i = 0; i < m.audio.length; i++) {
        let s = Math.max(-1, Math.min(1, m.audio[i]));
        pcm[i] = s < 0 ? s * 32768 : s * 32767;
    }

    const ci = u.chunkOff.length;
    u.chunkOff.push(offset);
    u.chunkLen.push(pcm.length);
    u.chunkPcm.push(pcm);
    u.samples += m.audio.length;

    let entry = null;
    if (m.text && m.text.trim()) {
      let original = m.text, range = null;
      const hit = locate(u.cleaned, m.text, u.cursor);
      const cBase = u.cursor;                          // the mapped range starts here, before the cursor moves
      if (hit) {
        if (u.mapOffsets) {                            // exact span in the text the user entered (via the link list)
          range = u.mapOffsets(u.cursor, hit.end);
          original = u.originalText.substring(range.start, range.end);
        }
        u.cursor = hit.end;
      }
      entry = { offset, original, ci, idx: u.map.length, words: m.words ?? null,   // words: model timestamps
                lenSamples: pcm.length, parts: m.parts ?? 1, got: 1 };      // a long sentence arrives as several pieces
      u.openEntry = entry;
      if (range) {
        entry.pageSrc = range;                         // exactly what `original` was cut from (word offsets rely on it)
        entry.spoken = u.cleaned.slice(cBase, hit.end); // text Kokoro actually read (numbers expanded)
        entry.reals = range.reals;                     // reals[k] = original index of spoken char (cBase + k)
        entry.rangeStart = range.start;
        const s = Math.max(range.start, u.pageEnd);    // keep spans moving forward
        entry.pageR = { start: s, end: Math.max(range.end, s) };
        u.pageEnd = entry.pageR.end;
      }
      u.map.push(entry);
      pageLocate(u, entry);                            // fallback text search only if the link list gave nothing
    }

    // Continuation piece of a sentence longer than the model's input window: its word times are relative to
    // the piece, so shift them by how far into the sentence the piece starts, then fold them into the entry.
    if (!entry && m.part > 0 && u.openEntry) {
      const oe = u.openEntry;
      const shift = (offset - oe.offset) / SR;
      oe.words = (oe.words && m.words) ? oe.words.concat(m.words.map(w => ({ ...w, start: w.start + shift, end: w.end + shift }))) : null;
      oe.lenSamples += pcm.length;
      oe.got++;
      if (oe.got >= oe.parts && hlOn) runAlign(u, oe, oe.idx);
    }

    u.chunkEntry.push(entry);
    // The model already told us when each word starts, so align right away (once all pieces are here).
    if (entry && entry.got >= entry.parts && hlOn) runAlign(u, entry, entry.idx);

    if (u.firstAt === null) { u.firstAt = performance.now() - u.t0; setSpeakButton("busy"); }
    if (u.playing) flushQueue(u);
  } else if (m.type === "done") {
    if (utt && m.id === utt.id) finish(utt);
  } else if (m.type === "error") {
    showError(m.message);
  }
}

const setCapBusy = on => {
  if (ui.capSpinner.hidden === on) ui.capSpinner.hidden = !on;
  if (ui.pageSpin.hidden === on) ui.pageSpin.hidden = !on;
};

// ── UI tick: progress bar, time, caption ───────────────────────────────────
function render() {
  const u = utt;
  if (!u || ui.player.hidden) { setCapBusy(false); return; }
  const pos = currentPos();
  const total = u.done ? u.samples : Math.max(u.samples, u.estimate);
  ui.barFill.style.width = `${total ? Math.min(100, (100 * pos) / total) : 0}%`;
  ui.time.textContent = `${fmt(pos)} / ${fmt(u.samples)}${u.done ? "" : " …"}`;
  if (hlOn && u.playing && u.map.length) pumpAlign(u, pos);
  flushQueue(u);
  if (u.playing || !u.capShown) updateCaption(u, pos);
  if (hlOn && u.playing && u.map.length) updateHighlight(u, pos);
  const gated = isGated(u);
  if (u.map.length) {
  const cur = Math.max(0, alignCursor(u, pos));
  let ready = 0;
  let total = 0;

  for (let k = 0; k <= ALIGN_AHEAD; k++) {
    const e = u.map[cur + k];
    if (!e) break;
    total++;
    if (e.st === "done" || e.st === "failed") ready++;
  }

  const detail = total > 0 && ready < total
      ? `preparing word highlights (${ready}/${total} ready)…`
      : `${ready}/${total} segments aligned`;

  updateSegInfo(`${segLabel(u, cur)} · ${detail}`);
  }
  if (gated !== u.gated) { u.gated = gated; if (!gated && u.map.length) showSegment(u, Math.max(0, u.capIdx)); }
  if (u.playing && u.done && pos >= u.samples - 1) { u.playing = false; u.pausedAt = 0; ui.play.innerHTML = ICON.play; }
  const starved = u.pendingStart != null || !u.segs.length || !ctx || ctx.currentTime >= u.next - 0.05;
  setCapBusy(isGated(u) && starved);
}

let looping = false;

function loop() {
  if (looping) return;
  looping = true;

  const tick = () => {
    render();

    // Keep updating during playback or active generation.
    const active = utt &&
      (utt.playing || (!utt.done && !utt.genPaused));

    if (active) {
      setTimeout(tick, 100); // Update every 100 ms (~13 times/sec)
    } else {
      looping = false;
      setCapBusy(false);
    }
  };

  tick();
}

// ── Events ─────────────────────────────────────────────────────────────────
ui.speak.addEventListener("click", speak);
ui.text.addEventListener("input", updateCount);
ui.text.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); speak(); } });

ui.pauseGen.addEventListener("click", () => {
  if (!utt || utt.done) return;
  if (utt.genPaused) {
    utt.genPaused = false;
    ui.pauseGen.textContent = "Pause Gen";
    recycle(utt, utt.cursor);
    loop(); // Restart UI updates
  }else {
    utt.genPaused = true;
    ui.pauseGen.textContent = "Resume Gen";
    killWorker(); // Instantly suspends generation completely
  }
});

ui.play.addEventListener("click", () => {
  if (!utt) return;
  if (utt.playing) pauseMain();
  else { audioCtx(); playFrom(utt.pausedAt >= utt.samples - 1 ? 0 : utt.pausedAt); }
});

// Jump relative to the playhead (or to the start). Keeps the paused/playing state: while paused it only moves the cursor.
function seekTo(pos) {
  const u = utt;
  if (!u || !u.samples) return;
  pos = Math.max(0, Math.min(Math.floor(pos), u.samples - 1));   // can't pass what has been generated so far
  audioCtx();
  if (u.playing) { u.capShown = false; playFrom(pos); }
  else { u.pausedAt = pos; u.capIdx = chunkAt(u, pos); u.capShown = false; render(); }
}
ui.rewind.addEventListener("click", () => seekTo(0));
ui.back10.addEventListener("click", () => seekTo(currentPos() - 10 * SR));
ui.fwd10.addEventListener("click", () => seekTo(currentPos() + 10 * SR));

ui.bar.addEventListener("click", e => {
  if (!utt || !utt.samples) return;
  const r = ui.bar.getBoundingClientRect();
  const total = utt.done ? utt.samples : Math.max(utt.samples, utt.estimate);
  const pos = ((e.clientX - r.left) / r.width) * total;
  if (pos >= 0 && pos < utt.samples) { audioCtx(); utt.capShown = false; playFrom(pos); }
});

ui.download.addEventListener("click", async () => {
  if (!utt || !utt.samples) return;
  const wantMp3 = ui.genMp3.checked;
  const origText = ui.download.textContent;
  ui.download.textContent = wantMp3 ? "Encoding MP3..." : "Saving WAV...";
  ui.download.disabled = true;

  try {
    let blob;
    if (wantMp3) {
      await loadLame();
      if (!window.lamejs) throw new Error("MP3 encoder failed to load. Try unchecking 'Save as MP3' to save as WAV.");
      
      const enc = new window.lamejs.Mp3Encoder(1, SR, 128);
      const data = [];
      for (let i = 0; i < utt.chunkPcm.length; i++) {
        const mp3buf = enc.encodeBuffer(utt.chunkPcm[i]);
        if (mp3buf.length > 0) data.push(mp3buf);
        // Yield occasionally to keep UI responsive
        if (i % 5 === 0) {
          await new Promise(r => setTimeout(r, 0));
          ui.download.textContent = `Encoding MP3... ${Math.round(i / utt.chunkPcm.length * 100)}%`;
        }
      }
      const finalChunk = enc.flush();
      if (finalChunk.length > 0) data.push(finalChunk);
      blob = new Blob(data, { type: "audio/mp3" });
    } else {
      blob = wavBlob(utt);
    }

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kokoro-${utt.voice}.${blob.type === "audio/mp3" ? "mp3" : "wav"}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (err) {
    console.error("Download failed:", err);
    alert("Download failed: " + err.message);
  } finally {
    ui.download.textContent = origText;
    ui.download.disabled = false;
  }
});

$("#try").addEventListener("pointerenter", () => prefetch(voice), { once: true });
ui.text.addEventListener("focus", () => prefetch(voice), { once: true });

function wavBlob(u) {                                  // header + the existing chunks: no concatenated copy
  const n = u.samples, head = new ArrayBuffer(44), v = new DataView(head);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 2, true);
  return new Blob([head, ...u.chunkPcm], { type: "audio/wav" });
}

// Safety net: rAF stops in background tabs, so top up the lookahead window (and alignment) from a timer too.
setInterval(() => {
  const u = utt;
  if (!u || !u.playing) return;
  if (hlOn && u.map.length) pumpAlign(u, currentPos());
  flushQueue(u);
}, 1000);

ui.text.maxLength = MAX_CHARS;
updateCount();
setSpeakButton("idle");
loadSelectedText();
//prefetch(voice);
