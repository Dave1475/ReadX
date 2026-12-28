import { G } from './globalvars.js';

import {
  LinkedList, insertListToTail, replaceValuesInList
} from './linkedlist.js';

import {
    SpeechSynthesisMessage,
} from './contentstate.js';


import {
    stopOrPauseSynthesis, eraseWords, confirmExit, isChromeorFirefoxMobile, sendMessageToBackground
} from './helpers.js';

import { 
  setImportantStyles, hideCircleBriefly
} from './circle.js';

import {
    speakMessage
} from './reading.js';

import {
    SynthesisSpeakMessage,
} from './audio.js';

let startScrollX = 0;
let startScrollY = 0;

export class OCRSelector {
  
   constructor({ readText, playPauseAudioToggle, clearAlldescendants, getIsAllowedHost }) {

    this.OCRdataBundle = [];
    this.OCRdata;

    this.OCRrect;
    this.OCRx;

    this.getIsAllowedHost = getIsAllowedHost;
    this.clearAlldescendants = clearAlldescendants;
    this.playPauseAudioToggle = playPauseAudioToggle;
    this.readText = readText
    this.selector = null;
    this.worker = null;
    this.visible = false;
    this.lastRect = null;
    this.selectedLang = "eng";
    this.allowResettingFadeTimer = true;
    this.wasHidden = false;

    this.isAmazonReader = !!window.location.hostname.match(/^read\.amazon\./);

    this.loadSeparator = async () => {
      if (this.isAmazonReader) {
        const result = await chrome.storage.local.get({ "ocr-separator": true });
        this.hasSeparator = result["ocr-separator"] || false;
      } else {
        this.hasSeparator = false; // default for non-Amazon pages
      }
    };

    // Center UI States
    this.fadeTimer = null;
    this.isRightDragging = false;
    this.hasSeparator = false;
    this.separator = null;

    this.rightStartX = 0;
    this.rightStartY = 0;
    this.boxStartLeft = 0;
    this.boxStartTop = 0;
    this.draggedTooFar = false;

    // Bind event handlers
    this.onGlobalMouseDown = this.onGlobalMouseDown.bind(this);
    this.onGlobalMouseMove = this.onGlobalMouseMove.bind(this);
    this.onGlobalMouseUp = this.onGlobalMouseUp.bind(this);
    this.onGlobalContextMenu = this.onGlobalContextMenu.bind(this);
    this.resetFadeTimer = this.resetFadeTimer.bind(this);

    // load last saved language from storage
    this.loadLang = async () => {
      const result = await chrome.storage.local.get({ "ocr-lang": "eng" });
      this.selectedLang = result["ocr-lang"] || "eng";
    };
  }
  
  isMobile() {
    if (navigator.userAgentData) {
      return navigator.userAgentData.mobile;
    }
    return false;
  }


  // ─────────────────────────────────────────────────────────────────────────────
// showMobileGallery  –  tap = instant G.OCR,  long-press = open region editor
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// showMobileGallery  –  tap = instant G.OCR,  long-press = open region editor
// ─────────────────────────────────────────────────────────────────────────────
async showMobileGallery() {
  document.getElementById("ocr-mobile-gallery")?.remove();

  const visible = [...document.querySelectorAll("img")].filter(img => {
    if (img.naturalWidth < 100 || img.naturalHeight < 100) return false;
    const r = img.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0 && r.width > 0;
  });

  if (!visible.length) return;

  const backdrop = document.createElement("div");
  backdrop.id = "ocr-mobile-gallery";
  this.setStyles(backdrop, {
    position: "fixed", inset: "0",
    background: "rgba(0,0,0,0.75)", zIndex: "2147483647",
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "flex-end",
    backdropFilter: "blur(4px)"
  });

  const sheet = document.createElement("div");
  this.setStyles(sheet, {
    width: "100%", maxHeight: "60vh",
    background: "rgba(8,12,24,0.95)",
    borderRadius: "16px 16px 0 0",
    border: "1px solid rgba(99,140,255,0.25)",
    padding: "12px", boxSizing: "border-box",
    overflowY: "auto", display: "flex",
    flexDirection: "column", gap: "10px"
  });

  const header = document.createElement("div");
  this.setStyles(header, {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: "4px"
  });

  const label = document.createElement("span");
  label.innerHTML = "Tap&nbsp;= G.OCR &nbsp;·&nbsp; Hold&nbsp;= Edit regions";
  this.setStyles(label, {
    color: "rgba(180,195,255,0.85)", fontSize: "12px",
    fontFamily: "monospace", letterSpacing: "0.05em"
  });

  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  this.setStyles(closeBtn, {
    background: "rgba(200,60,60,0.2)", color: "rgba(255,120,120,0.9)",
    border: "1px solid rgba(200,60,60,0.3)", borderRadius: "6px",
    padding: "4px 10px", cursor: "pointer",
    fontFamily: "monospace", fontSize: "13px"
  });
  closeBtn.onclick = () => backdrop.remove();

  header.appendChild(label);
  header.appendChild(closeBtn);
  sheet.appendChild(header);

  const langSelect = document.createElement("select");
  langSelect.id = "ocr-langSelect";
  this.setStyles(langSelect, {
    background: "rgba(8,12,24,0.7)", color: "rgba(180,195,255,0.85)",
    border: "1px solid rgba(99,140,255,0.25)", borderRadius: "6px",
    padding: "3px 5px", fontSize: "14px",
    fontFamily: "monospace", cursor: "pointer", outline: "none"
  });

  const languages = [
    { code: "eng", label: "English" }, { code: "ara", label: "Arabic" },
    { code: "ben", label: "Bengali" }, { code: "chi_sim", label: "Chinese (Sim)" },
    { code: "chi_tra", label: "Chinese (Trad)" }, { code: "nld", label: "Dutch" },
    { code: "fra", label: "French" }, { code: "deu", label: "German" },
    { code: "guj", label: "Gujarati" }, { code: "heb", label: "Hebrew" },
    { code: "hin", label: "Hindi" }, { code: "ita", label: "Italian" },
    { code: "jpn", label: "Japanese" }, { code: "kor", label: "Korean" },
    { code: "mar", label: "Marathi" }, { code: "fas", label: "Persian" },
    { code: "por", label: "Portuguese" }, { code: "rus", label: "Russian" },
    { code: "spa", label: "Spanish" }, { code: "tam", label: "Tamil" },
    { code: "tel", label: "Telugu" }, { code: "tha", label: "Thai" },
    { code: "tur", label: "Turkish" }, { code: "vie", label: "Vietnamese" }
  ];
  languages.forEach(lang => {
    const opt = document.createElement("option");
    opt.value = lang.code; opt.textContent = lang.label;
    if (lang.code === this.selectedLang) opt.selected = true;
    langSelect.appendChild(opt);
  });
  langSelect.onchange = () => {
    this.selectedLang = langSelect.value;
    try { chrome.storage.local.set({ "ocr-lang": this.selectedLang }); } catch(e) {}
  };
  sheet.appendChild(langSelect);

  const grid = document.createElement("div");
  this.setStyles(grid, {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: "8px"
  });

  const getDisplaySrc = (img) => new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width  = img.naturalWidth  || img.width;
    canvas.height = img.naturalHeight || img.height;
    try {
      canvas.getContext("2d").drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    } catch {
      fetch(img.currentSrc || img.src)
        .then(r => r.blob())
        .then(blob => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        })
        .catch(() => resolve(null));
    }
  });

  for (const img of visible) {
    const src = await getDisplaySrc(img);
    if (!src) continue;

    const wrapper = document.createElement("div");
    this.setStyles(wrapper, { position: "relative" });

    const thumb = document.createElement("img");
    thumb.src = src;
    this.setStyles(thumb, {
      width: "100%", aspectRatio: "1", objectFit: "cover",
      borderRadius: "8px", border: "2px solid rgba(99,140,255,0.2)",
      cursor: "pointer", display: "block", userSelect: "none"
    });

    const hint = document.createElement("div");
    hint.textContent = "✎";
    this.setStyles(hint, {
      position: "absolute", bottom: "4px", right: "4px",
      background: "rgba(8,12,24,0.75)",
      color: "rgba(120,160,255,0.8)", fontSize: "14px",
      borderRadius: "4px", padding: "1px 5px",
      fontFamily: "monospace", pointerEvents: "none"
    });

    wrapper.appendChild(thumb);
    wrapper.appendChild(hint);

    let pressTimer   = null;
    let didLongPress = false;
    let shouldSupressContext = true;

    const suppressNextContextMenu = () => {
      window.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, { capture: true, once: true });
    };

    const startPress = () => {
      didLongPress = false;
      this.setStyles(thumb, { border: "2px solid rgba(99,140,255,0.6)" });
      pressTimer = setTimeout(() => {
        shouldSupressContext && suppressNextContextMenu(); // 🔑 add this
        shouldSupressContext = true;

        didLongPress = true;
        this.setStyles(thumb, { border: "2px solid rgba(99,140,255,0.9)" });
        backdrop.remove();
        this.showMobileOCREditor(src, this.selectedLang || "eng", false);
      }, 500);
    };

    const cancelPress = () => {
      clearTimeout(pressTimer);
      this.setStyles(thumb, { border: "2px solid rgba(99,140,255,0.2)" });
      shouldSupressContext = true;
    };

    // 1. Prevent native right-click / long-press context menu
    thumb.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    // 2. Add CSS rules to prevent iOS callouts and selections
    this.setStyles(thumb, {
      WebkitTouchCallout: "none",
      WebkitUserSelect: "none",
      userSelect: "none",
      WebkitUserDrag: "none"
    });

    thumb.addEventListener("touchstart", startPress,  { passive: true });
    thumb.addEventListener("touchend",   cancelPress);
    thumb.addEventListener("touchmove",  cancelPress,  { passive: true });

        // ─── Mouse long-press handlers ───
    thumb.addEventListener("mousedown", (e) => {
      // Only left button
      if (e.button !== 0) return;

      shouldSupressContext = false;
      startPress();

      const cancel = () => cancelPress();
      // cancel on mouseup or leaving the element
      window.addEventListener("mouseup", cancel, { once: true });
      thumb.addEventListener("mouseleave", cancel, { once: true });
    });
    

    thumb.onclick = () => {
      if (didLongPress) return;
      backdrop.remove();
      chrome.runtime.sendMessage({
        type: "OCR_FROM_URL",
        src, rect: { left: 0, top: 0, width: 99999, height: 99999 },
        lang: this.selectedLang || "eng"
      });
    };

    grid.appendChild(wrapper);
  }

  sheet.appendChild(grid);
  backdrop.appendChild(sheet);
  backdrop.addEventListener("click", e => { if (e.target === backdrop) backdrop.remove(); });
  document.body.appendChild(backdrop);
}

addTapOrClickListener(element, callback) {
  let startX = 0;
  let startY = 0;
  let moved = false;
  let handled = false;

  element.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    moved = false;
  }, { passive: true });

  element.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (Math.abs(t.clientX - startX) > 5 || Math.abs(t.clientY - startY) > 5) {
      moved = true;
    }
  }, { passive: true });

  element.addEventListener("touchend", (e) => {
    if (!moved) {

      // 1. Prevent the browser from firing the synthetic "ghost click"
      if (e.cancelable) {
        e.preventDefault(); 
      }
      
          
      handled = true;
      e.stopPropagation();
      callback(e); // Trigger the action
      
      // Safety reset for the ghost click window
      setTimeout(() => { handled = false; }, 400);
    }
  });

  element.addEventListener("click", (e) => {
    if (handled) {
      handled = false; // Ignore synthetic click, reset flag
      e.stopPropagation();
      return; 
    }
    e.stopPropagation();
    callback(e);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// showMobileOCREditor
//
//  Mode A — "drawing" (addRectBtn is active / highlighted):
//    Every drag replaces the current pending rectangle (same SVG element,
//    no new entry in rects[]). The rectangle is not committed until the user
//    taps [＋ Rectangle] again to start a new one.
//
//  Mode B — idle:
//    Drag does nothing. User reviews committed rects.
//
//  [✕ Clear]  — removes all committed rects + discards any pending one
//  [✓ Done]   — crops each committed rect in order, sends to G.OCR, frees memory
//  [✖ Close]  — closes editor without G.OCR
// ─────────────────────────────────────────────────────────────────────────────
showMobileOCREditor(srcData, lang, startInDrawMode = false){
  document.getElementById("ocr-region-editor")?.remove();

  let naturalW = 0, naturalH = 0;

  // ── Root ──────────────────────────────────────────────────────────────────────
  const root = document.createElement("div");
  root.id = "ocr-region-editor";
  this.setStyles(root, {
    position: "fixed", inset: "0", zIndex: "2147483647",
    background: "rgba(6,10,20,0.97)",
    display: "flex", flexDirection: "column",
    fontFamily: "monospace"
  });

  // ── Toolbar ───────────────────────────────────────────────────────────────────
  const toolbar = document.createElement("div");
  this.setStyles(toolbar, {
    display: "flex", alignItems: "center", gap: "8px",
    padding: "10px 12px", flexShrink: "0",
    borderBottom: "1px solid rgba(99,140,255,0.18)",
    background: "rgba(8,12,24,0.98)"
  });

  const makeSVG = (path, vb = "0 0 14 14") => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", vb);
  
    // Move presentational attrs to !important styles
    setImportantStyles(svg, {
      width: "14px",
      height: "14px",
      fill: "none",
      "flex-shrink": "0",
      display: "inline-block",
      overflow: "visible",
      // Prevent page CSS from collapsing or hiding the SVG
      "max-width": "none",
      "max-height": "none",
      "min-width": "0px",
      "min-height": "0px",
      "vertical-align": "middle",
      "pointer-events": "none",
    });
  
    svg.innerHTML = path;
  
    // Also force styles on child elements (paths, rects, lines)
    // since page CSS like "svg * { fill: ... }" can override them
    requestAnimationFrame(() => {
      for (const el of svg.querySelectorAll("*")) {
        const stroke = el.getAttribute("stroke");
        const fill = el.getAttribute("fill");
        if (stroke) setImportantStyles(el, { stroke });
        if (fill)   setImportantStyles(el, { fill });
      }
    });
  
    return svg;
  };
  
  const makeBtn = (svgPath, label, bg, fg, border, svgVb) => {
    const b = document.createElement("button");
    this.setStyles(b, {
      background: bg, color: fg,
      border: `1px solid ${border}`,
      borderRadius: "8px", padding: "8px 14px",
      fontFamily: "monospace", fontSize: "13px",
      cursor: "pointer", touchAction: "manipulation",
      WebkitTapHighlightColor: "transparent", flexShrink: "0",
      display: "inline-flex", alignItems: "center", gap: "6px",
    });
    if (svgPath) b.appendChild(makeSVG(svgPath, svgVb));
    if (label)   b.appendChild(Object.assign(document.createTextNode(label)));
    return b;
  };
  
  const addRectBtn = makeBtn(
    `<rect x="1" y="1" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.5 2"/>`,
    "Select",
    "rgba(25,60,45,0.7)", "rgba(90,220,130,0.95)", "rgba(60,180,90,0.45)"
  );
  
  const clearBtn = makeBtn(
    `<path d="M5.5 6L2 9.5l1.5 1.5 7-7L9 2.5 5.5 6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
     <line x1="9" y1="10" x2="13" y2="10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    "Erase all",
    "rgba(70,50,10,0.7)", "rgba(255,210,80,0.95)", "rgba(200,160,30,0.5)",
    "0 0 14 13"
  );


  const doneBtn = makeBtn(
    `<path d="M1.5 5.5L5 9 11.5 1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Done",
    "rgba(20,55,120,0.7)", "rgba(120,180,255,0.95)", "rgba(70,130,220,0.5)",
    "0 0 13 11"
  );
  
  const closeBtn = makeBtn(
    `<path d="M1 11L11 1M1 1l10 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    null,
    "rgba(60,30,30,0.5)", "rgba(220,120,120,0.85)", "rgba(160,60,60,0.4)",
    "0 0 12 12"
  );
  closeBtn.title   = "Close editor";

  const countBadge = document.createElement("span");
  this.setStyles(countBadge, {
    background: "rgba(99,140,255,0.15)", color: "rgba(150,175,255,0.8)",
    border: "1px solid rgba(99,140,255,0.25)",
    borderRadius: "10px", padding: "3px 9px",
    fontSize: "11px", marginLeft: "auto"
  });

  //toolbar.append(addRectBtn, clearBtn, doneBtn, countBadge, closeBtn);
  // Wrap buttons in a scrollable container
  const scrollWrap = document.createElement("div");
  this.setStyles(scrollWrap, {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    flexGrow: "1",
    scrollbarWidth: "thin", // for Firefox
    WebkitOverflowScrolling: "touch" // smooth scroll on iOS
  });

  // move buttons into scrollWrap
  scrollWrap.append(addRectBtn, clearBtn, doneBtn, countBadge);
  toolbar.append(scrollWrap, closeBtn); // keep closeBtn pinned

  // optionally hide scrollbars visually if you want
  scrollWrap.style.msOverflowStyle = "none"; // IE/Edge
  scrollWrap.style.scrollbarWidth = "none"; // Firefox
  scrollWrap.style.overflow = "-moz-scrollbars-none";
  scrollWrap.style.overflowX = "auto";
  scrollWrap.style.overflowY = "hidden";
  
  root.appendChild(toolbar);

  // ── Canvas wrap ───────────────────────────────────────────────────────────────
  const canvasWrap = document.createElement("div");
  this.setStyles(canvasWrap, {
    flex: "1", overflow: "auto", position: "relative",
    display: "flex", alignItems: "flex-start", justifyContent: "center",
    background: "repeating-conic-gradient(rgba(30,35,60,0.55) 0% 25%, transparent 0% 50%) 0 0 / 16px 16px",
    userSelect: "none", WebkitUserSelect: "none"
  });

  const imgEl = document.createElement("img");
  imgEl.src = srcData;
  imgEl.draggable = false;
  this.setStyles(imgEl, {
    display: "block", maxWidth: "100%",
    userSelect: "none", WebkitUserSelect: "none",
    /*pointerEvents: "none"*/
  });

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  this.setStyles(svg, {
    position: "absolute", top: "0", left: "0",
    width: "100%", height: "100%",
    overflow: "visible", pointerEvents: "none"
  });

  const imgWrap = document.createElement("div");
  this.setStyles(imgWrap, {
    position: "relative", display: "inline-block", lineHeight: "0"
  });
  imgWrap.appendChild(imgEl);
  imgWrap.appendChild(svg);
  canvasWrap.appendChild(imgWrap);
  root.appendChild(canvasWrap);

  // ── State ─────────────────────────────────────────────────────────────────────
  //
  // committedRects[] — finalised, numbered rectangles.
  //   Each: { x, y, w, h, svgRect, svgLabel }  — x/y/w/h normalised 0-1
  //
  // pendingRect — the rectangle currently being drawn/redrawn in draw mode.
  //   Exists as a single SVG <rect> that is reused on every drag.
  //   Not in committedRects[]. Committed when user taps [＋ Rectangle] again.
  //
  const committedRects = [];
  let pendingRect = null;   // { x, y, w, h, svgRect }  or null
  let drawMode    = false;
  let isDragging  = false;

  const COLORS = [
    "rgba(99,210,255,0.9)", "rgba(110,235,110,0.9)",
    "rgba(255,185,70,0.9)", "rgba(215,100,255,0.9)",
    "rgba(255,100,130,0.9)","rgba(70,235,205,0.9)"
  ];
  const colorOf = i => COLORS[i % COLORS.length];

  const updateBadge = () => {
    const n = committedRects.length + (pendingRect ? 1 : 0);
    countBadge.textContent = `${n} region${n !== 1 ? "s" : ""}`;
  };
  updateBadge();

  // ── Coord helper ─────────────────────────────────────────────────────────────
  // Returns {x, y} normalised 0-1 relative to imgEl.
  // Works for mouse events and touch events (including touchend via changedTouches).
  const getPoint = (e) => {
    const src = (e.changedTouches && e.changedTouches.length)
      ? e.changedTouches[0]
      : (e.touches && e.touches.length)
        ? e.touches[0]
        : e;
    const bnd = imgEl.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (src.clientX - bnd.left) / bnd.width)),
      y: Math.max(0, Math.min(1, (src.clientY - bnd.top)  / bnd.height))
    };
  };

  // ── SVG helpers ───────────────────────────────────────────────────────────────
  // All pixel values are relative to imgEl's rendered size (= SVG's size).
  const imgRendered = () => imgEl.getBoundingClientRect();

  const toSvgPx = (nx, ny, nw, nh) => {
    const b = imgRendered();
    return { x: nx * b.width, y: ny * b.height, w: nw * b.width, h: nh * b.height };
  };

  const setSvgRect = (el, { x, y, w, h }) => {
    el.setAttribute("x",      x);
    el.setAttribute("y",      y);
    el.setAttribute("width",  Math.max(0, w));
    el.setAttribute("height", Math.max(0, h));
  };

  const refreshCommitted = () => {
    committedRects.forEach(r => {
      G.px = toSvgPx(r.x, r.y, r.w, r.h);
      setSvgRect(r.svgRect, G.px);
      r.svgLabel.setAttribute("x", G.px.x + 5);
      r.svgLabel.setAttribute("y", G.px.y + 5);
    });
  };

  const refreshPending = () => {
    if (!pendingRect) return;
    setSvgRect(pendingRect.svgRect, toSvgPx(
      pendingRect.x, pendingRect.y, pendingRect.w, pendingRect.h
    ));
  };

  new ResizeObserver(() => { refreshCommitted(); refreshPending(); }).observe(imgEl);

  // ── Pending rect SVG element ──────────────────────────────────────────────────
  // Created once when draw mode is first entered; reused on every redraw.
  const ensurePendingSvgRect = () => {
    if (pendingRect) return;   // already exists
    const col  = colorOf(committedRects.length);
    const svgR = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    svgR.setAttribute("fill",          col.replace("0.9)", "0.08)"));
    svgR.setAttribute("stroke",        col);
    svgR.setAttribute("stroke-width",  "2");
    svgR.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(svgR);
    pendingRect = { x: 0, y: 0, w: 0, h: 0, svgRect: svgR };
  };

  // ── Draw events ───────────────────────────────────────────────────────────────
  let dragStart = null;   // {x, y} where the current drag began

  const onDown = (e) => {
    if (!drawMode) return;
    if (!imgWrap.contains(e.target) && e.target !== imgWrap) return;
    e.preventDefault();
    ensurePendingSvgRect();
    dragStart  = getPoint(e);
    isDragging = true;
    // Reset pending to zero size at the start point so it's invisible until moved
    pendingRect.x = dragStart.x; pendingRect.y = dragStart.y;
    pendingRect.w = 0;           pendingRect.h = 0;
    refreshPending();
  };

  const onMove = (e) => {
    if (!isDragging || !pendingRect) return;
    e.preventDefault();
    const p = getPoint(e);
    pendingRect.x = Math.min(dragStart.x, p.x);
    pendingRect.y = Math.min(dragStart.y, p.y);
    pendingRect.w = Math.abs(p.x - dragStart.x);
    pendingRect.h = Math.abs(p.y - dragStart.y);
    refreshPending();
  };

  const onUp = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    isDragging = false;
    const p = getPoint(e);
    if (pendingRect) {
      pendingRect.x = Math.min(dragStart.x, p.x);
      pendingRect.y = Math.min(dragStart.y, p.y);
      pendingRect.w = Math.abs(p.x - dragStart.x);
      pendingRect.h = Math.abs(p.y - dragStart.y);
      // Discard if too small (accidental tap)
      if (pendingRect.w < 0.02 || pendingRect.h < 0.02) {
        pendingRect.svgRect.remove();
        pendingRect = null;
      } else {
        refreshPending();
      }
    }
    updateBadge();
    // Stay in draw mode — user drags again to refine, or taps [＋ Rectangle]
    // to commit this one and start fresh.
  };

  canvasWrap.addEventListener("mousedown",  onDown);
  canvasWrap.addEventListener("mousemove",  onMove);
  canvasWrap.addEventListener("mouseup",    onUp);
  canvasWrap.addEventListener("touchstart", onDown, { passive: false });
  canvasWrap.addEventListener("touchmove",  onMove, { passive: false });
  canvasWrap.addEventListener("touchend",   onUp,   { passive: false });

  // ── Commit pending → new pending slot ────────────────────────────────────────
  // Called when [＋ Rectangle] is tapped while already in draw mode (i.e. the
  // user has finished drawing the current rect and wants to add another).
  const commitPending = () => {
    if (!pendingRect || pendingRect.w < 0.02 || pendingRect.h < 0.02) return;

    const idx = committedRects.length;
    const col = colorOf(idx);

    // Lock in the colour on the existing SVG rect
    pendingRect.svgRect.setAttribute("stroke", col);
    pendingRect.svgRect.setAttribute("fill",   col.replace("0.9)", "0.08)"));

    // Add a number label
    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.textContent = String(idx + 1);
    txt.setAttribute("fill",              col);
    txt.setAttribute("font-size",         "15");
    txt.setAttribute("font-family",       "monospace");
    txt.setAttribute("font-weight",       "bold");
    txt.setAttribute("dominant-baseline", "hanging");
    txt.setAttribute("paint-order",       "stroke");
    txt.setAttribute("stroke",            "rgba(6,10,20,0.85)");
    txt.setAttribute("stroke-width",      "3");
    const px = toSvgPx(pendingRect.x, pendingRect.y, pendingRect.w, pendingRect.h);
    txt.setAttribute("x", px.x + 5);
    txt.setAttribute("y", px.y + 5);
    svg.appendChild(txt);

    committedRects.push({
      x: pendingRect.x, y: pendingRect.y,
      w: pendingRect.w, h: pendingRect.h,
      svgRect: pendingRect.svgRect, svgLabel: txt
    });
    pendingRect = null;   // next drag will create a fresh SVG rect
    updateBadge();
  };

  // ── Draw-mode toggle ──────────────────────────────────────────────────────────
  const setDrawMode = (on) => {
    drawMode = on;
    if (on) {
      this.setStyles(addRectBtn, {
        background: "rgba(40,140,70,0.65)",
        border: "1px solid rgba(80,220,110,0.85)",
        boxShadow: "0 0 10px rgba(50,200,90,0.3)"
      });
      canvasWrap.style.overflow   = "hidden";
      canvasWrap.style.touchAction = "none";
    } else {
      this.setStyles(addRectBtn, {
        background: "rgba(25,60,45,0.7)",
        border: "1px solid rgba(60,180,90,0.45)",
        boxShadow: ""
      });
      canvasWrap.style.overflow    = "auto";
      canvasWrap.style.touchAction = "auto";
    }
  };

  // [＋ Rectangle] tap behaviour:
  //   • If idle          → enter draw mode
  //   • If drawing with a valid pending rect → commit it, stay in draw mode (fresh slot)
  //   • If drawing with no/tiny pending rect → exit draw mode (cancel)
  const onAddRect = (e) => {
    //e.preventDefault();
    e.stopPropagation();
    if (!drawMode) {
      setDrawMode(true);
    } else if (pendingRect && pendingRect.w >= 0.02 && pendingRect.h >= 0.02) {
      commitPending();
      // Stay in draw mode for the next rectangle
      ensurePendingSvgRect();   // pre-create the next SVG rect (invisible until dragged)
    } else {
      // No valid rect drawn yet — toggle off
      if (pendingRect) { pendingRect.svgRect.remove(); pendingRect = null; }
      setDrawMode(false);
      updateBadge();
    }
  };

  this.addTapOrClickListener( addRectBtn, onAddRect);

  // addRectBtn.addEventListener("touchend", onAddRect);
  // addRectBtn.addEventListener("click",    onAddRect);

  


  // ── Clear ─────────────────────────────────────────────────────────────────────
  const onClear = (e) => {
    //e.preventDefault();
    e.stopPropagation();
    committedRects.forEach(r => { r.svgRect.remove(); r.svgLabel.remove(); });
    committedRects.length = 0;
    if (pendingRect) { pendingRect.svgRect.remove(); pendingRect = null; }
    setDrawMode(false);
    updateBadge();
  };
  // clearBtn.addEventListener("touchend", onClear);
  // clearBtn.addEventListener("click",    onClear);


  this.addTapOrClickListener( clearBtn, onClear);

  // ── Close ─────────────────────────────────────────────────────────────────────
  const onClose = (e) => {
    //e.preventDefault();
    e.stopPropagation();
    root.remove();
  };
  // closeBtn.addEventListener("touchend", onClose);
  // closeBtn.addEventListener("click",    onClose);
  this.addTapOrClickListener( closeBtn, onClose);

  // ── Done ──────────────────────────────────────────────────────────────────────
  // Commit any pending rect first, then crop each committed rect in order,
  // send to G.OCR sequentially (awaiting sendResponse each time), free memory.
  const runDone = async () => {
    // Auto-commit whatever is pending
    if (pendingRect && pendingRect.w >= 0.02 && pendingRect.h >= 0.02) {
      commitPending();
    }
    if (!committedRects.length) { root.remove(); return; }
    if (!naturalW || !naturalH) { root.remove(); return; }

    [addRectBtn, clearBtn, doneBtn, closeBtn].forEach(b => {
      b.disabled = true; b.style.opacity = "0.4";
    });
    setDrawMode(false);

    // Decode source image once into an ImageBitmap
    let bmp = null;
    try {
      const res  = await fetch(srcData);
      const blob = await res.blob();
      bmp = await createImageBitmap(blob);
    } catch {
      bmp = imgEl;   // fallback
    }

    for (let i = 0; i < committedRects.length; i++) {
      doneBtn.textContent = `Sending ${i + 1} / ${committedRects.length}…`;
    
      const r  = committedRects[i];
      const px = Math.round(r.x * naturalW);
      const py = Math.round(r.y * naturalH);
      const pw = Math.max(1, Math.round(r.w * naturalW));
      const ph = Math.max(1, Math.round(r.h * naturalH));
    
      const canvas = document.createElement("canvas");
      canvas.width  = pw;
      canvas.height = ph;
      canvas.getContext("2d").drawImage(bmp, px, py, pw, ph, 0, 0, pw, ph);
      const croppedSrc = canvas.toDataURL("image/png");
    
      // send without waiting
      chrome.runtime.sendMessage({
        type: "OCR_FROM_URL",
        src: croppedSrc,
        rect: { left: 0, top: 0, width: 99999, height: 99999 },
        lang,
        index: i
      });
    
      canvas.width = 0;
      canvas.height = 0; // free canvas memory immediately
    
      // ⬇️ small delay before next
      await new Promise(r => setTimeout(r, 1500)); // 1 second
    }

    if (bmp && typeof bmp.close === "function") bmp.close();
    bmp     = null;
    srcData = null;   // release data-URL string for GC

    root.remove();
  };

  // doneBtn.addEventListener("touchend", (e) => { e.preventDefault(); e.stopPropagation(); runDone(); });
  // doneBtn.addEventListener("click",    (e) => { e.stopPropagation(); runDone(); });
  this.addTapOrClickListener( doneBtn, (e) => { e.stopPropagation(); runDone(); });


  // ── Natural dimensions ────────────────────────────────────────────────────────
  imgEl.onload = () => { naturalW = imgEl.naturalWidth; naturalH = imgEl.naturalHeight; };
  if (imgEl.complete) { naturalW = imgEl.naturalWidth; naturalH = imgEl.naturalHeight; }

  document.body.appendChild(root);

  if (startInDrawMode) {
    setDrawMode(true);
    ensurePendingSvgRect();
  }

  }
  // ---------- Public ----------
  
  async toggle( fromMobile = false ) {

    if (/*this.isMobile() ||*/ fromMobile) {
      await this.loadLang();
      this.showMobileGallery();

      return;
    }

    this.wasHidden = false; // only hidden through hide

    if (!this.visible) {
      await this.loadLang();
      await this.loadSeparator(); // <-- call here before creating UI
      this.fxMobile = await isChromeorFirefoxMobile();
      this.safeCreate();
    } else {
      this.remove();
    }
    this.visible = !this.visible;
  }

  hide() {
    if (this.visible) {
      this.remove();
      this.wasHidden = true;
      this.visible = false;
    }
  }

  // ---------- DOM Safety ----------
  getRoot() {
    return document.body || document.documentElement;
  }
  

  safeCreate() {
    if (!this.getRoot()) {
      window.addEventListener("DOMContentLoaded", () => this.create(), { once: true });
    } else {
      this.create();
    }
  }

  // ---------- Global Listeners (Right Click & Fade) ----------
  // ---------- Global Listeners ----------
  onGlobalMouseDown(e) {
    if (!this.visible || !this.selector) return;
  
    const rect = this.selector.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right &&
                   e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inside) return;
  
    if (e.button === 2) { // right-click
      e.preventDefault();
      e.stopPropagation();        // completely suppress propagation
      document.body.style.userSelect = "none";
  
      this.isRightDragging = true;
      this.rightStartX = e.clientX;
      this.rightStartY = e.clientY;
      this.boxStartLeft = rect.left;
      this.boxStartTop = rect.top;
      this.draggedTooFar = false;
  
      this.selector.style.pointerEvents = "auto"; // capture drag
    }
  }
  
  onGlobalMouseMove(e) {
    if (!this.isRightDragging) return;
  
    e.preventDefault(); // suppress selection
    e.stopPropagation(); // suppress any other handlers
  
    const dx = e.clientX - this.rightStartX;
    const dy = e.clientY - this.rightStartY;
  
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) this.draggedTooFar = true;
  
    this.selector.style.left = this.boxStartLeft + dx + "px";
    this.selector.style.top = this.boxStartTop + dy + "px";
  }
  
  onGlobalMouseUp(e) {
    if (!this.isRightDragging || e.button !== 2) return;
  
    this.isRightDragging = false;
    document.body.style.userSelect = "";
    this.selector.style.pointerEvents = "none"; // restore left-click pass-through
  
    e.preventDefault();
    e.stopPropagation(); // suppress click propagation
  
    const dx = e.clientX - this.rightStartX;
    const dy = e.clientY - this.rightStartY;
    const moved = Math.abs(dx) > 5 || Math.abs(dy) > 5;
  
    if (!moved) {
      // Short right-click -> toggle separator
      this.hasSeparator = !this.hasSeparator;
      if (this.separator) {
        this.separator.style.display = this.hasSeparator ? "block" : "none";
        this.separator.style.opacity = "1";
      }

      // Save separator preference for Amazon reader pages
      if (this.isAmazonReader) {
        chrome.storage.local.set({ "ocr-separator": this.hasSeparator });
      }

    }
    
  
    this.resetFadeTimer();
  }
  
  // Prevent default context menu anywhere inside the selector
  onGlobalContextMenu(e) {
    if (!this.visible || !this.selector) return;
  
    const rect = this.selector.getBoundingClientRect();
    if (e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom) {
      e.preventDefault();
      e.stopPropagation(); // fully suppress context menu propagation
    }
  }

  resetFadeTimer() {
    if (!this.allowResettingFadeTimer) return;
    if (this.fadeTimer) clearTimeout(this.fadeTimer);
  
    // Show everything immediately
    if (this.selector) {
      this.selector.style.background = "rgba(26,10,191,0.05)"; // slight initial fill
      const buttons = this.selector.querySelectorAll("button, select");
      buttons.forEach(btn => btn.style.opacity = "1");

      this.selector.style.borderWidth = "2.0px";        // fade to thinner

      const toolbar = document.getElementById("ocr-toolbar");
      if (toolbar) {
        toolbar.style.opacity = "1";
        toolbar.style.pointerEvents = "auto"; // ensure it can be clicked
      }

    }
  
    // Separator always visible
    if (this.hasSeparator && this.separator) {
      this.separator.style.opacity = "1";
    }
  
    this.fadeTimer = setTimeout(() => {
      if (!this.selector) return;

      // Prevent fade if any select is focused
      const select = this.selector.querySelector("select:focus");
      if (select) {
        // re-run fade check in a bit
        this.resetFadeTimer();
        return;
      }
      
      // Remove background fill but keep border
      this.selector.style.background = "rgba(0,0,0,0)"; // transparent fill
      this.selector.style.borderWidth = "1.5px";        // fade to thinner
  
      // Fade out buttons & dropdowns
      const buttons = this.selector.querySelectorAll("button, select");
      buttons.forEach(btn => btn.style.opacity = "0");

      const toolbar = document.getElementById("ocr-toolbar");
      if (toolbar) toolbar.style.opacity = "0"; // or display = "none" if you want full hide
  
      // Separator stays fully visible
      if (this.hasSeparator && this.separator) {
        this.separator.style.opacity = "1";
      }
    }, 5000);
  }


// ─── !important style helper (extension-safe) ─────────────
// Object.assign(el.style, {...}) cannot apply !important.
// setProperty with "important" priority overrides any page CSS.
setStyles = (el, styles) => {
  for (const [prop, value] of Object.entries(styles)) {
    // Convert camelCase to kebab-case
    const kebab = prop.replace(/([A-Z])/g, m => "-" + m.toLowerCase());
    el.style.setProperty(kebab, value, "important");
  }
  return el;
};


setSVGBtnIcon(btn, svgString) {
  const svg = btn.querySelector("svg");
  if (!svg) {
    btn.innerHTML = svgString;
    return;
  }
  const tmp = document.createElement("div");
  tmp.innerHTML = svgString;
  const newSvg = tmp.querySelector("svg");
  if (newSvg) svg.innerHTML = newSvg.innerHTML;
}


create() {
  if (this.selector) return;

  const root = this.getRoot();
  if (!root) return;

  // ─── Reset any stale capture state ───────────────────────
  this.allowResettingFadeTimer = true;

  // ─── State ───────────────────────────────────────────────
  this.autoAdvance = this.autoAdvance ?? false;
  this.autoFlow    = this.autoFlow    ?? false;

  // helper to get current mode as string
  const getMode = () => !this.autoAdvance ? "off" : !this.autoFlow ? "auto" : "flow";
  const setMode = (mode) => {
    this.autoAdvance = mode !== "off";
    this.autoFlow    = mode === "flow";
  };

  const setStyles = this.setStyles.bind(this);

  // Override the local css() helper used throughout this function
  const css = (el, styles) => { setStyles(el, styles); return el; };

  // ─── Root container ──────────────────────────────────────
  const box = document.createElement("div");
  this.selector = box;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = this.lastRect;

  const defaultRect = {
    left:   vw * 0.065,
    top:    vh * 0.06,
    width:  vw * 0.87,
    height: vh * 0.85
  };

  const rawLeft   = rect?.left   ?? defaultRect.left;
  const rawTop    = rect?.top    ?? defaultRect.top;
  const rawWidth  = rect?.width  ?? defaultRect.width;
  const rawHeight = rect?.height ?? defaultRect.height;

  const maxWidth  = vw * 0.95;
  const maxHeight = vh * 0.95;

  const safeRect = {
    left:   Math.max(0, rawLeft),
    top:    Math.max(0, rawTop),
    width:  Math.min(rawWidth,  vw - Math.max(0, rawLeft), maxWidth),
    height: Math.min(rawHeight, vh - Math.max(0, rawTop),  maxHeight)
  };

  setStyles(box, {
    position:      "fixed",
    left:          safeRect.left   + "px",
    top:           safeRect.top    + "px",
    width:         safeRect.width  + "px",
    height:        safeRect.height + "px",
    border:        "2.0px solid rgba(99,140,255,0.55)",
    borderRadius:  "6px",
    background:    "rgba(10,14,28,0.06)",
    zIndex:        "2147483647",
    boxSizing:     "border-box",
    pointerEvents: "none",
    backdropFilter:"none",
    boxShadow:     "0 0 0 1px rgba(99,140,255,0.12), inset 0 0 30px rgba(99,140,255,0.03)",
    transition:    "background 0.5s ease, border-color 0.3s ease"
  });

  // ─── Middle Vertical Separator ───────────────────────────
  this.separator = document.createElement("div");
  setStyles(this.separator, {
    position:      "absolute",
    left:          "50%",
    top:           "0",
    bottom:        "0",
    width:         "1.5px",
    background:    "rgba(99,140,255,0.5)",
    display:       this.hasSeparator ? "block" : "none",
    opacity:       "1",
    transition:    "opacity 0.5s ease",
    pointerEvents: "none"
  });
  box.appendChild(this.separator);

  // ─── Resize Handles ──────────────────────────────────────
  const tl = this.tl = this.createHandle("nwse-resize");
  setStyles(tl, { left: "-5px", top: "-5px", pointerEvents: "auto" });

  const br = this.br = this.createHandle("nwse-resize");
  setStyles(br, { right: "-5px", bottom: "-5px", pointerEvents: "auto" });

  box.appendChild(tl);
  box.appendChild(br);

  // ─── Drag Bar ────────────────────────────────────────────
  const dragBar = document.createElement("div");
  setStyles(dragBar, {
    position:        "absolute",
    top:             "-1px",
    left:            "50%",
    transform:       "translateX(-50%)",
    width:           "48px",
    height:          "4px",
    background:      "rgba(99,140,255,0.45)",
    borderRadius:    "0 0 4px 4px",
    cursor:          "move",
    pointerEvents:   "auto",
    transition:      "background 0.2s"
  });
  dragBar.onmouseenter = () => dragBar.style.setProperty("background", "rgba(99,140,255,0.9)", "important");
  dragBar.onmouseleave = () => dragBar.style.setProperty("background", "rgba(99,140,255,0.45)", "important");
  box.appendChild(dragBar);

  this.dragBar = dragBar;
  if (this.fxMobile) this.enableTouchControls(box, tl, br, dragBar);

  // ─── Toolbar (bottom-left) ───────────────────────────────
  const toolbar = document.createElement("div");
  toolbar.id = "ocr-toolbar";
  setStyles(toolbar, {
    position:        "absolute",
    bottom:          "18px",
    left:            "8px",
    display:         "flex",
    alignItems:      "center",
    gap:             "5px",
    pointerEvents:   "auto",
    background:      "rgba(8,12,24,0.82)",
    border:          "1px solid rgba(99,140,255,0.25)",
    borderRadius:    "10px",
    padding:         "5px 8px",
    backdropFilter:  "blur(12px)",
    boxShadow:       "0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,140,255,0.08)",
    transform:       "scale(1.3)",
    transformOrigin: "top left",
    transition:      "opacity 0.3s ease"
  });

  // ─── Icon SVGs ────────────────────────────────────────────
  const SVG = {
    play:     `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`,
    pause:   `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><rect x="2" y="1" width="2" height="8" style="fill:white!important"/><rect x="6" y="1" width="2" height="8" style="fill:white!important"/></svg>`,
    camera:  `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    append:  `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8"/><path d="M12 3v4"/></svg>`,
    close:   `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2.5!important;stroke-linecap:round!important"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    advance: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2.5!important;stroke-linecap:round!important;stroke-linejoin:round!important"><polyline points="13,17 18,12 13,7"/><polyline points="6,17 11,12 6,7"/></svg>`
  };

  // ─── Button factory ──────────────────────────────────────
  const makeBtn = ({ icon, title, round = false, size = 28, color = "rgba(99,140,255,0.15)", hoverColor = "rgba(99,140,255,0.3)" } = {}) => {
    const btn = document.createElement("button");
    btn.title = title || "";
  
    setStyles(btn, {
      width:            size + "px",
      height:           size + "px",
      padding:          "0",
      background:       color,
      color:            "rgba(200,210,255,0.85)",
      border:           "1px solid rgba(99,140,255,0.2)",
      borderRadius:     round ? "50%" : "6px",
      cursor:           "pointer",
      display:          "flex",
      alignItems:       "center",
      justifyContent:   "center",
      lineHeight:       "0",
      transition:       "background 0.15s, border-color 0.15s, transform 0.1s",
      flexShrink:       "0",
      outline:          "none",
      margin:           "0",
      fontFamily:       "inherit",
      fontSize:         "inherit",
      boxSizing:        "border-box",
      appearance:       "none",
      webkitAppearance: "none"
    });
  
    // Inject SVG and immediately harden its styles
    if (icon) {
      btn.innerHTML = icon;
      const svg = btn.querySelector("svg");
      if (svg) {
        // Pull declared width/height off the SVG before overriding
        const w = svg.getAttribute("width")  || "100%";
        const h = svg.getAttribute("height") || "100%";
        setStyles(svg, {
          width:         w,
          height:        h,
          display:       "block",
          flexShrink:    "0",
          maxWidth:      "none",
          maxHeight:     "none",
          overflow:      "visible",
          pointerEvents: "none",
        });
        // Do NOT touch children — their inline presentation attributes
        // (fill="white", stroke="currentColor") are already highest-priority
        // and must not be locked via !important or currentColor breaks
      }
    }
  
    btn.onmouseenter = () => {
      btn.style.setProperty("background",    hoverColor,                   "important");
      btn.style.setProperty("border-color",  "rgba(99,140,255,0.55)",      "important");
      btn.style.setProperty("transform",     "scale(1.05)",                "important");
    };
    btn.onmouseleave = () => {
      btn.style.setProperty("background",    color,                        "important");
      btn.style.setProperty("border-color",  "rgba(99,140,255,0.2)",       "important");
      btn.style.setProperty("transform",     "scale(1)",                   "important");
    };
    btn.onmousedown = () => btn.style.setProperty("transform", "scale(0.94)", "important");
    btn.onmouseup   = () => btn.style.setProperty("transform", "scale(1.05)", "important");
  
    return btn;
  };

  // ─── Thin divider ─────────────────────────────────────────
  const divider = () => {
    const d = document.createElement("div");
    setStyles(d, { width: "1px", height: "16px", background: "rgba(99,140,255,0.15)", flexShrink: "0" });
    return d;
  };

  // ─── Play button ──────────────────────────────────────────
  const playBtn = makeBtn({ icon: (!G.x || G.x === "" || G.canceled) ? SVG.play : SVG.pause, title: "Play / Pause", round: true, size: 30, color: "rgba(60,100,255,0.7)", hoverColor: "rgba(80,120,255,0.9)" });
  playBtn.id = "ocr-playBtn";
  setStyles(playBtn, { boxShadow: "0 2px 8px rgba(60,100,255,0.35)" });

// ─── Triple toggle: OFF · AUTO · FLOW ────────────────────
const advanceWrap = this.advanceWrap = document.createElement("div");
advanceWrap.title = "OFF: manual  ·  AUTO: auto-advance  ·  FLOW: speak unfinished sentence from page end on next page";
setStyles(advanceWrap, {
  display:        "flex",
  alignItems:     "center",
  gap:            "0",
  borderRadius:   "8px",
  cursor:         "pointer",
  border:         "1px solid transparent",
  padding:        "0 8px 0 6px",
  height:         "28px",
  userSelect:     "none",
  boxSizing:      "border-box",
  transition:     "background 0.2s, border-color 0.2s, box-shadow 0.2s"
});

// Track (clicking cycles)
const trackEl = document.createElement("div");
setStyles(trackEl, {
  width:          "40px",
  height:         "13px",
  borderRadius:   "7px",
  position:       "relative",
  flexShrink:     "0",
  cursor:         "pointer",
  marginRight:    "7px",
  transition:     "background 0.25s ease",
  boxSizing:      "border-box"
});

const knob = document.createElement("div");
setStyles(knob, {
  position:     "absolute",
  top:          "1.5px",
  width:        "10px",
  height:       "10px",
  background:   "#fff",
  borderRadius: "50%",
  boxShadow:    "0 1px 4px rgba(0,0,0,0.5)",
  transition:   "left 0.22s cubic-bezier(0.34,1.56,0.64,1)",
  pointerEvents:"none"
});
trackEl.appendChild(knob);

// Segment labels
const makeSegLabel = (text) => {
  const s = document.createElement("span");
  s.textContent = text;
  setStyles(s, {
    fontSize:      "8.5px",
    letterSpacing: "0.1em",
    fontWeight:    "700",
    fontFamily:    "monospace",
    cursor:        "pointer",
    padding:       "4px 3px",
    borderRadius:  "4px",
    transition:    "color 0.18s",
    whiteSpace:    "nowrap"
  });
  return s;
};

const segOff  = makeSegLabel("OFF");
const segDot1 = makeSegLabel("·");
const segAuto = makeSegLabel("AUTO");
const segDot2 = makeSegLabel("·");
const segFlow = makeSegLabel("FLOW");
setStyles(segDot1, { cursor: "default", padding: "0 1px", fontSize: "7px" });
setStyles(segDot2, { cursor: "default", padding: "0 1px", fontSize: "7px" });


  advanceWrap.appendChild(trackEl);
  advanceWrap.appendChild(segOff);
  advanceWrap.appendChild(segDot1);
  advanceWrap.appendChild(segAuto);
  advanceWrap.appendChild(segDot2);
  advanceWrap.appendChild(segFlow);

  const updateAdvanceUI = () => {
    const mode = getMode();
  
    // Track background
    const trackBg = mode === "off"  ? "rgba(255,255,255,0.07)"
                  : mode === "auto" ? "linear-gradient(90deg, rgba(60,100,255,0.65), rgba(99,140,255,0.8))"
                  :                   "linear-gradient(90deg, rgba(60,100,255,0.8), rgba(130,170,255,0.95))";
    trackEl.style.setProperty("background", trackBg, "important");
  
    // Knob position
    const knobLeft = mode === "off" ? "1.5px" : mode === "auto" ? "calc(50% - 5px)" : "calc(100% - 11.5px)";
    knob.style.setProperty("left", knobLeft, "important");
  
    // Wrap background + border
    const wrapBg     = mode === "off"  ? "transparent"
                     : mode === "auto" ? "rgba(80,120,255,0.1)"
                     :                   "rgba(80,120,255,0.16)";
    const wrapBorder = mode === "off"  ? "transparent"
                     : mode === "auto" ? "rgba(99,140,255,0.28)"
                     :                   "rgba(99,140,255,0.45)";
    advanceWrap.style.setProperty("background",    wrapBg,     "important");
    advanceWrap.style.setProperty("border-color",  wrapBorder, "important");
  
    // Label colors
    segOff.style.setProperty("color",  mode === "off"  ? "rgba(180,200,255,0.7)"  : "rgba(99,140,255,0.25)",  "important");
    segAuto.style.setProperty("color", mode !== "off"  ? "rgba(140,170,255,0.9)"  : "rgba(99,140,255,0.25)",  "important");
    segFlow.style.setProperty("color", mode === "flow" ? "rgba(160,190,255,0.95)" : "rgba(99,140,255,0.18)",  "important");
    segDot1.style.setProperty("color", "rgba(99,140,255,0.2)", "important");
    segDot2.style.setProperty("color", mode === "flow" ? "rgba(99,140,255,0.5)" : "rgba(99,140,255,0.2)", "important");
  };

  const states = ["off", "auto", "flow"];
  trackEl.onclick = (e) => {
    e.stopPropagation();
    const next = states[(states.indexOf(getMode()) + 1) % states.length];
    setMode(next);
    updateAdvanceUI();
    try { chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow }); } catch(e) {}
  };

  segOff.onclick  = (e) => { e.stopPropagation(); setMode("off");  updateAdvanceUI(); try { chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow }); } catch(e) {} };
  segAuto.onclick = (e) => { e.stopPropagation(); setMode("auto"); updateAdvanceUI(); try { chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow }); } catch(e) {} };
  segFlow.onclick = (e) => { e.stopPropagation(); setMode("flow"); updateAdvanceUI(); try { chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow }); } catch(e) {} };

  updateAdvanceUI();

  advanceWrap.onclick = () => {
    this.autoAdvance = !this.autoAdvance;
    updateAdvanceUI();
    try { chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance }); } catch(e) {}
  };

  // ─── Screenshot & Append buttons ─────────────────────────
  const shot   = makeBtn({ icon: SVG.camera, title: "Screenshot" });
  shot.id = "ocr-shot";

  const append = makeBtn({ icon: SVG.append, title: "Append" });
  append.id = "ocr-append";

  // ─── Language select ──────────────────────────────────────
  const langSelect = document.createElement("select");
  langSelect.id = "ocr-langSelect";
  setStyles(langSelect, {
    background:    "rgba(8,12,24,0.7)",
    color:         "rgba(180,195,255,0.85)",
    border:        "1px solid rgba(99,140,255,0.25)",
    borderRadius:  "6px",
    padding:       "3px 5px",
    fontSize:      "16px",
    fontFamily:    "monospace",
    cursor:        "pointer",
    outline:       "none",
    maxWidth:      "110px",
    boxSizing:     "border-box",
    appearance:    "none",
    webkitAppearance: "none",
    margin:        "0"
  });

  const languages = [
    { code: "eng",     label: "English" },
    { code: "ara",     label: "Arabic" },
    { code: "ben",     label: "Bengali" },
    { code: "chi_sim", label: "Chinese (Sim)" },
    { code: "chi_tra", label: "Chinese (Trad)" },
    { code: "nld",     label: "Dutch" },
    { code: "fra",     label: "French" },
    { code: "deu",     label: "German" },
    { code: "guj",     label: "Gujarati" },
    { code: "heb",     label: "Hebrew" },
    { code: "hin",     label: "Hindi" },
    { code: "ita",     label: "Italian" },
    { code: "jpn",     label: "Japanese" },
    { code: "kor",     label: "Korean" },
    { code: "mar",     label: "Marathi" },
    { code: "fas",     label: "Persian" },
    { code: "por",     label: "Portuguese" },
    { code: "rus",     label: "Russian" },
    { code: "spa",     label: "Spanish" },
    { code: "tam",     label: "Tamil" },
    { code: "tel",     label: "Telugu" },
    { code: "tha",     label: "Thai" },
    { code: "tur",     label: "Turkish" },
    { code: "vie",     label: "Vietnamese" }
  ];
  const sorted = [languages.find(l => l.code === "eng"), ...languages.filter(l => l.code !== "eng").sort((a,b) => a.label.localeCompare(b.label))];
  sorted.forEach(lang => {
    const opt = document.createElement("option");
    opt.value = lang.code;
    opt.textContent = lang.label;
    langSelect.appendChild(opt);
  });
  langSelect.value = this.selectedLang;
  langSelect.onchange = () => {
    this.selectedLang = langSelect.value;
    chrome.storage.local.set({ "ocr-lang": this.selectedLang });
  };

  // ─── Close button ─────────────────────────────────────────
  const closeBtn = makeBtn({ icon: SVG.close, title: "Stop and Close", color: "rgba(200,60,60,0.15)", hoverColor: "rgba(220,60,60,0.35)" });
  closeBtn.id = "ocr-closeBtn";
  setStyles(closeBtn, { borderColor: "rgba(200,60,60,0.2)" });
  closeBtn.onmouseenter = () => {
    closeBtn.style.setProperty("background",    "rgba(220,60,60,0.35)",  "important");
    closeBtn.style.setProperty("border-color",  "rgba(220,60,60,0.55)",  "important");
  };
  closeBtn.onmouseleave = () => {
    closeBtn.style.setProperty("background",    "rgba(200,60,60,0.15)",  "important");
    closeBtn.style.setProperty("border-color",  "rgba(200,60,60,0.2)",   "important");
  };
  closeBtn.onclick = () => { 
    if (currentHighlights == null || currentHighlights.length <= 0) {
      this.toggle();
      this.getIsAllowedHost() && chrome.storage.local.set({ ocrAutoOpen: false });
    }
    sendMessageToBackground("paused");
    resetOCR(this); 
    this.OCRx = "";
    this.clearAlldescendants();
    this.setSVGBtnIcon(playBtn, SVG.play);

  };

  // ─── Hide buttons, capture ────────────────────────────────
  const allBtns = () => [playBtn, langSelect, closeBtn, shot, append];
  const hideButtonsThenCapture = async (doAppend, popup = 1) => {

    this.allowResettingFadeTimer = false; 

    if (!this.selector) return;

    this.selector.style.setProperty("transition", "none",           "important");
    this.selector.style.setProperty("background", "rgba(0,0,0,0)", "important");
    tl.style.setProperty("visibility", "hidden",  "important");
    br.style.setProperty("visibility", "hidden",  "important");
    this.dragBar?.style.setProperty("visibility", "hidden", "important");

    allBtns().forEach(el => el.style.setProperty("visibility", "hidden", "important"));
    advanceWrap.style.setProperty("visibility", "hidden", "important");
    const toolbar = document.getElementById("ocr-toolbar");
    if (toolbar) toolbar.style.setProperty("visibility", "hidden", "important");

    hideCircleBriefly();
    await new Promise(r => setTimeout(r, 500));
    this.createProcessingIndicator(this.selector.getBoundingClientRect());
    await this.capture(doAppend, popup);
    this.clearProcessingIndicator();

    if (!this.selector) {
      this.allowResettingFadeTimer = true;
      return;
    }
    
    this.selector.style.setProperty("transition", "background 0.5s ease, border-color 0.3s ease", "important");

    // 1. Temporarily disable transitions so opacity snaps to 0 instantly
    if (toolbar) toolbar.style.setProperty("transition", "none", "important");
    allBtns().forEach(el => el.style.setProperty("transition", "none", "important"));

    tl.style.setProperty("visibility", "visible", "important");
    br.style.setProperty("visibility", "visible", "important");
    this.dragBar?.style.setProperty("visibility", "visible", "important");
    advanceWrap.style.setProperty("visibility", "visible", "important");
    
    allBtns().forEach(el => {
      el.style.setProperty("visibility", "visible", "important");
      el.style.setProperty("opacity", "0", "important");
    });
    
    if (toolbar) {
        toolbar.style.setProperty("visibility", "visible", "important");
        toolbar.style.setProperty("opacity", "0", "important");
    }

    // 2. Force layout recalculation so the browser applies the 0 opacity without animating
    void this.selector.offsetHeight;

    // 3. Restore original transitions for future fades
    if (toolbar) {
        toolbar.style.setProperty("transition", "opacity 0.3s ease", "important");
    }
    allBtns().forEach(el => {
        // Select dropdown doesn't have a transition originally, but buttons do
        if (el.tagName === "BUTTON") {
            el.style.setProperty("transition", "background 0.15s, border-color 0.15s, transform 0.1s", "important");
        } else {
            el.style.removeProperty("transition");
        }
    });

    if (popup !== 0) {
      this.selector.style.setProperty("background", "rgba(10,14,28,0.06)", "important");
      this.allowResettingFadeTimer = true;
      this.resetFadeTimer();
      //set interval to resttore transition.
    } else {
      this.selector.style.setProperty("background", "rgba(0,0,0,0)", "important");
      this.allowResettingFadeTimer = true;
      // mousemove over selector will trigger resetFadeTimer naturally
    }
  };
  this._hideButtonsThenCapture = hideButtonsThenCapture;

  shot.onclick   = () => hideButtonsThenCapture(false);
  append.onclick = () => hideButtonsThenCapture(true);

  // ─── Play button logic ────────────────────────────────────
  playBtn.onclick = () => {

    const fromUser = !playBtn.dataset.fromScript;

    if ( G.readingFromOCR && fromUser && G.serverAddress?.trim().length > 0 && G.x == "" && G.canceled == true && currentHighlights.length > 0 &&
        (G._audio?.[0]?.audio != null || G._audio?.[1]?.audio != null)  ) {
      
      let state = this.playPauseAudioToggle();
      if( state.isPlaying ){
        this.setSVGBtnIcon(playBtn, SVG.pause);
      }else{
        this.setSVGBtnIcon(playBtn, SVG.play);
      }

      return;
    }
    
    if (G.readingFromOCR && G.canceled === false && G.x !== "") {
      sendMessageToBackground("paused");
      if (G.serverAddress?.trim().length > 0) {
        this.playPauseAudioToggle();
      } else {
        window.speechSynthesis.cancel();
      }
      window.onbeforeunload = null;
      G.canceled = true;
      this.setSVGBtnIcon(playBtn, SVG.play);
    } else if ( G.readingFromOCR && G.x && G.x !== "") {
      if (G.serverAddress?.trim().length > 0) {
        this.playPauseAudioToggle();
      } else {
        const oldLastOffset = G.lastoffset;
        const oldOffset = G.offset;
        const oldBeforeLastOffset = G.beforelastoffset;

        let latest = this.OCRdataBundle[0];
        G.lastoffset = latest.lastoffset;
        G.offset = latest.offset;
        G.beforelastoffset = latest.beforelastoffset;

        G.canceled = false;

        speakMessage();
        SynthesisSpeakMessage(SpeechSynthesisMessage, true);

        G.lastoffset = oldLastOffset;
        G.offset = oldOffset;
        G.beforelastoffset = oldBeforeLastOffset;
      }
      window.onbeforeunload = confirmExit;
      G.canceled = false;
      this.setSVGBtnIcon(playBtn, SVG.pause);
    } else {
      if( fromUser ){

        OCRremainder = "";
        G.ocrHasBoundaryData = false;

        chrome.storage.local.get(
          { onOff: "on", isPlaying: "off" },
          (data) => {
            if (data.isPlaying == "off") {
              if (!G.serverAddress || G.serverAddress.trim().length === 0) {
                window.speechSynthesis.cancel();
              }
              this.OCRx = "";
              hideButtonsThenCapture(false, 0);
              this.setSVGBtnIcon(playBtn, SVG.pause);
            }
          }
        );
      } else {
        if (!G.serverAddress || G.serverAddress.trim().length === 0) {
          window.speechSynthesis.cancel();
        }
        hideButtonsThenCapture(false, 0);
        this.setSVGBtnIcon(playBtn, SVG.pause);
      }
    }
    playBtn.blur();
  };

  // ─── Assemble toolbar ─────────────────────────────────────
  let row1 = toolbar;
  let row2 = toolbar;

  if (this.fxMobile) {
    setStyles(toolbar, {
      flexDirection:   "column",
      alignItems:      "flex-start",
      transformOrigin: "bottom left"   // grow upward so row 2 stays inside the box
    });

    const rowStyle = {
      display:    "flex",
      alignItems: "center",
      gap:        "5px"
    };

    row1 = document.createElement("div");
    row2 = document.createElement("div");

    setStyles(row1, rowStyle);
    setStyles(row2, rowStyle);

    toolbar.appendChild(row1);
    toolbar.appendChild(row2);
  }

  row1.appendChild(playBtn);
  row1.appendChild(advanceWrap);

  if (!this.fxMobile) {
    toolbar.appendChild(divider());   // only needed on the single-row layout
  }

  row2.appendChild(shot);
  row2.appendChild(append);
  row2.appendChild(divider());
  row2.appendChild(langSelect);
  row2.appendChild(divider());
  row2.appendChild(closeBtn);

  box.appendChild(toolbar);
  root.appendChild(box);

  // ─── Global events & fade ────────────────────────────────
  document.addEventListener("mousedown",    this.onGlobalMouseDown);
  document.addEventListener("mousemove",    this.onGlobalMouseMove);
  document.addEventListener("mouseup",      this.onGlobalMouseUp);
  document.addEventListener("contextmenu",  this.onGlobalContextMenu);

  this.selector.addEventListener("mousemove",  this.resetFadeTimer, { passive: true });
  this.selector.addEventListener("mousedown",  this.resetFadeTimer, { passive: true });
  this.selector.addEventListener("mouseenter", this.resetFadeTimer, { passive: true });

  this.resetFadeTimer();
  this.enableResize(box, tl, br, dragBar);

  this.updateCloseBtn();

  // ─── Load persisted auto-advance pref ────────────────────
  try {
    chrome.storage.local.get(["ocr-auto-advance", "ocr-auto-flow"], (res) => {
      if (res["ocr-auto-advance"] !== undefined) this.autoAdvance = res["ocr-auto-advance"];
      if (res["ocr-auto-flow"]    !== undefined) this.autoFlow    = res["ocr-auto-flow"];
      updateAdvanceUI();
    });
  } catch(e) {}
}
  
  showButtonsAfterCApture() {
    const closeBtn = document.getElementById("ocr-closeBtn");
    const langSelect = document.getElementById("ocr-langSelect");
    const shot = document.getElementById("ocr-shot");
    const append = document.getElementById("ocr-append");
    const playBtn = document.getElementById("ocr-playBtn");

    if (!closeBtn || !langSelect || !shot || !append) return;

    closeBtn.style.visibility =
    playBtn.style.visibility =
      langSelect.style.visibility =
      shot.style.visibility =
      append.style.visibility =
        "visible";
  }

  remove() {
    if (this.selector?.parentNode) {
      const rect = this.selector.getBoundingClientRect();
      this.lastRect = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
      this.selector.parentNode.removeChild(this.selector);
    }
    this.selector = null;
    
    // Clear global events and timers to prevent memory leaks
    document.removeEventListener("mousedown", this.onGlobalMouseDown);
    document.removeEventListener("mousemove", this.onGlobalMouseMove);
    document.removeEventListener("mouseup", this.onGlobalMouseUp);
    document.removeEventListener("contextmenu", this.onGlobalContextMenu);
    if (this.fadeTimer) clearTimeout(this.fadeTimer);
  }

  // ---------- Buttons ----------
  makeButton(type) {
    const btn = document.createElement("button");
    Object.assign(btn.style, {
      width: "28px",
      height: "28px",
      padding: "0",
      background: "blue",
      color: "white",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      lineHeight: "0",
      pointerEvents: "auto"
    });

    if (type === "shot") {
      btn.title = "Screenshot";
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
    } else if (type === "append") {
      btn.title = "Append";
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8"/><path d="M12 3v4"/></svg>`;
    }

    return btn;
  }

  createHandle(cursor) {
    const h = document.createElement("div");
    Object.assign(h.style, {
      position: "absolute",
      width: "12px",
      height: "12px",
      background: "blue",
      cursor
    });
    return h;
  }

  // ---------- Resize / Move ----------
  enableResize(box, tl, br, dragBar) {
    const toolbar = document.getElementById("ocr-toolbar");
    const scale = 1.35; // whatever you scaled it
    const minWidth  = toolbar ? toolbar.offsetWidth  * scale : 100;
    const minHeight = toolbar ? toolbar.offsetHeight * (scale + 0.5) : 40;
  
    let mode = null;
    let startX, startY, startRect;
  
    const start = (e, type) => {
      e.preventDefault();
      mode = type;
      startX = e.clientX;
      startY = e.clientY;
      startRect = box.getBoundingClientRect();
    };
  
    tl.onmousedown = (e) => start(e, "tl");
    br.onmousedown = (e) => start(e, "br");
    dragBar.onmousedown = (e) => start(e, "move");
    box.onmousedown = (e) => { if (e.target === box) start(e, "move"); };
  
    document.addEventListener("mousemove", (e) => {
      if (!mode) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
  
      let newWidth  = startRect.width;
      let newHeight = startRect.height;
      let newLeft   = startRect.left;
      let newTop    = startRect.top;
  
      if (mode === "br") {
        newWidth  = Math.max(startRect.width  + dx, minWidth);
        newHeight = Math.max(startRect.height + dy, minHeight);
      }
      if (mode === "tl") {
        newLeft   = startRect.left + dx;
        newTop    = startRect.top  + dy;
        newWidth  = Math.max(startRect.width  - dx, minWidth);
        newHeight = Math.max(startRect.height - dy, minHeight);
      }
      if (mode === "move") {
        newLeft = startRect.left + dx;
        newTop  = startRect.top  + dy;
      }
  
      Object.assign(box.style, {
        width:  newWidth  + "px",
        height: newHeight + "px",
        left:   newLeft   + "px",
        top:    newTop    + "px"
      });
    });
  
    document.addEventListener("mouseup", () => mode = null);
  }

  // ---------- Worker ----------
  async getWorker() {
    if (this.worker) return this.worker;

    const TesseractModule = await import(
      chrome.runtime.getURL("ocr/tesseract.esm.min.js")
    );

    this.worker = await TesseractModule.default.createWorker(this.selectedLang || "eng", 1, {
      workerPath: chrome.runtime.getURL("ocr/worker.min.js"),
      corePath: chrome.runtime.getURL("ocr/tesseract-core-simd-lstm.wasm.js"),
      langPath: "https://tessdata.projectnaptha.com/4.0.0"
    });

    return this.worker;
  }

 transitionGreen() {
  
  if (!this.selector) return;

  const el = this.selector;
  const originalTransition = el.style.transition;

  el.style.transition = "none";
  el.style.borderColor = "rgba(0,255,0,0.8)";

  void el.offsetHeight;

  el.style.transition = "border-color 2.5s ease";
  el.style.borderColor = "rgba(99,140,255,0.55)";

  setTimeout(() => {
    el.style.transition = originalTransition;
  }, 3000);
}

  async autoCapture() {
    if (!this.visible) {
        await this.loadLang();
        await this.loadSeparator();
        await this.ghostCapture();
    } else {
        const btn = document.getElementById("ocr-playBtn");
        btn.dataset.fromScript = "1";
        btn.click();
        delete btn.dataset.fromScript;
    }
}

  // Call this wherever currentHighlights changes
  updateCloseBtn() {

    const SVG = {
      close:   `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
      reset: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>`,
      play:     `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`,  
      pause:   `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><rect x="2" y="1" width="2" height="8" style="fill:white!important"/><rect x="6" y="1" width="2" height="8" style="fill:white!important"/></svg>`,
    };

    const closeBtn = document.getElementById("ocr-closeBtn");
    const playBtn = document.getElementById("ocr-playBtn");
    if (!closeBtn) return;
    if (currentHighlights.length > 0) {
      this.setSVGBtnIcon(closeBtn, SVG.reset);
      this.setSVGBtnIcon(playBtn, SVG.pause);
      //closeBtn.innerHTML = SVG.reset; // ↺ icon
      closeBtn.title = "Reset (remove highlights)";
      closeBtn.style.background    = "rgba(255,160,40,0.12)";
      closeBtn.style.borderColor   = "rgba(255,160,40,0.22)";
      closeBtn.style.color         = "rgba(255,195,100,0.85)";
    } else {
      this.setSVGBtnIcon(closeBtn, SVG.close);
      this.setSVGBtnIcon(playBtn, SVG.play);
      //closeBtn.innerHTML = SVG.close; // ✕ icon
      closeBtn.title = "Close";
      closeBtn.style.background    = "rgba(200,60,60,0.15)";
      closeBtn.style.borderColor   = "rgba(200,60,60,0.2)";
      closeBtn.style.color         = "";
    }
  }

  // --------- ghost capture ------

  async ghostCapture() {
      const root = this.getRoot();
      if (!root) return;

      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const rect = this.lastRect;
      const defaultRect = {
          left: vw * 0.065, top: vh * 0.06,
          width: vw * 0.87,  height: vh * 0.85
      };
      const safeRect = {
          left:   rect?.left   ?? defaultRect.left,
          top:    rect?.top    ?? defaultRect.top,
          width:  rect?.width  ?? Math.min(defaultRect.width,  vw - (rect?.left ?? defaultRect.left)),
          height: rect?.height ?? Math.min(defaultRect.height, vh - (rect?.top  ?? defaultRect.top))
      };

      const setStyles = this.setStyles.bind(this);

      // Minimal box — border only, no toolbar, no handles, no buttons
      const ghost = document.createElement("div");
      setStyles(ghost, {
        position:     "fixed",
        left:         safeRect.left   + "px",
        top:          safeRect.top    + "px",
        width:        safeRect.width  + "px",
        height:       safeRect.height + "px",
        border:       "2.0px solid rgba(99,140,255,0.55)",
        borderRadius: "6px",
        background:   "rgba(0,0,0,0)",
        zIndex:       "2147483647",
        boxSizing:    "border-box",
        pointerEvents:"none",
        boxShadow:    "0 0 0 1px rgba(99,140,255,0.12)"
      });


      // Separator if needed
      if (this.hasSeparator) {
          const sep = document.createElement("div");
          Object.assign(sep.style, {
              position:   "absolute",
              left:       "50%",
              top:        "0",
              bottom:     "0",
              width:      "1.5px",
              background: "rgba(99,140,255,0.5)",
              pointerEvents: "none"
          });
          ghost.appendChild(sep);
      }

      root.appendChild(ghost);
      hideCircleBriefly();
      await new Promise(r => setTimeout(r, 150)); // let browser paint the border

      // Capture using ghost rect directly
      startScrollX = window.scrollX ?? 0;
      startScrollY = window.scrollY ?? 0;
      const captureRect = ghost.getBoundingClientRect();
      this.createProcessingIndicator(captureRect); // ← after paint, rect is accurate


      await new Promise((resolve) => {
          sendCaptureAndOCR({
              type: "CAPTURE_AND_OCR",
              rect: {
                  left:   captureRect.left,
                  top:    captureRect.top,
                  width:  captureRect.width,
                  height: captureRect.height
              },
              hasSeparator:  this.hasSeparator,
              selectedLang:  this.selectedLang || "eng",
              dpr:           window.devicePixelRatio || 1
          }, (response) => {
              ghost.parentNode?.removeChild(ghost);
              this.clearProcessingIndicator(); // ← clean up with ghost
              if (!response?.data) { resolve(); return; }
              resetOCR(this);
              readOCRText(response.text, response.data, captureRect, this);
              resolve();
          });
      });
  }

  createProcessingIndicator(rect, timeout = 15000) {
    const indicator = document.createElement("div");
    indicator.id = "ocr-processing";
  
    this.setStyles(indicator, {
      position:      "fixed",
      left:          rect.left + "px",
      top:           (rect.bottom + 6) + "px",
      color:         "rgba(99,140,255,1.0)",
      fontSize:      "11px",
      fontFamily:    "monospace",
      letterSpacing: "0.05em",
      zIndex:        "2147483647",
      pointerEvents: "none",
      userSelect:    "none"
    });
  
    indicator.textContent = "processing.";
    document.body.appendChild(indicator);
  
    const dots = [".", "..", "..."];
    let i = 0;
    this._processingTimer = setInterval(() => {
      i = (i + 1) % dots.length;
      indicator.textContent = "processing" + dots[i];
    }, 500);

    this._processingWatchdog = setTimeout(() => this.clearProcessingIndicator(), timeout);
  }
  
  clearProcessingIndicator() {
    clearInterval(this._processingTimer);
    this._processingTimer = null;
    clearTimeout(this._processingWatchdog);
    this._processingWatchdog = null;
    document.getElementById("ocr-processing")?.remove();
  }

  // ---------- Capture ----------
  async capture(append, popup) {

    startScrollX = window.scrollX ?? 0;
    startScrollY = window.scrollY ?? 0;
    
    const rect = this.selector.getBoundingClientRect();
    this.resetFadeTimer(); 

    if (popup == 0) { 
      G._ultra_descendants = [];
      resetOCR(this);
    }

    return new Promise((resolve) => {
      sendCaptureAndOCR(
        {
          type: "CAPTURE_AND_OCR",
          rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
          hasSeparator: this.hasSeparator,
          selectedLang: this.selectedLang || "eng",
          dpr: window.devicePixelRatio || 1
        },
        (response) => {
          if (!response || !response.data) {
            this.clearProcessingIndicator();
            resolve();
            return;
          }
          
          const { text, data } = response;

          if (popup == 0) { 
            readOCRText(text, data, rect, this);
          }

          //this.showButtonsAfterCApture();
          
          if (popup == 1) {
            chrome.runtime.sendMessage({
              type: "OCR_RESULT_INTERNAL",
              text: text,
              append
            });
          }

          resolve();
        }
      );
    });
  }


  toggleSeparator() {
    this.hasSeparator = !this.hasSeparator;
    if (this.separator) {
      this.separator.style.setProperty("display", this.hasSeparator ? "block" : "none", "important");
      this.separator.style.setProperty("opacity", "1", "important");
    }
    if (this.isAmazonReader) chrome.storage.local.set({ "ocr-separator": this.hasSeparator });
  }

  enableTouchControls(box, tl, br, dragBar) {
    const set = this.setStyles;
    set(tl, { width: "36px", height: "36px", left: "-17px", top: "-17px", borderRadius: "8px", zIndex: "2", opacity: "0.45"});
    set(br, { width: "36px", height: "36px", right: "-17px", bottom: "-17px", borderRadius: "8px", zIndex: "2", opacity: "0.45" });
    set(dragBar, { width: "72px", height: "24px", top: "-12px", borderRadius: "8px", zIndex: "2" });

    const bind = (el, type) => {
      set(el, { touchAction: "none", userSelect: "none" });
      el.addEventListener("contextmenu", e => e.preventDefault());

      let s = null;
      el.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse" || !e.isPrimary) return; // mouse stays with enableResize
        e.preventDefault();
        e.stopPropagation();
        el.setPointerCapture(e.pointerId);
        s = { x: e.clientX, y: e.clientY, r: box.getBoundingClientRect(), moved: false };
        this.resetFadeTimer();
      });

      el.addEventListener("pointermove", e => {
        if (!s) return;
        e.preventDefault();
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!s.moved && Math.hypot(dx, dy) < 10) return; // finger jitter still counts as a tap
        s.moved = true;

        const toolbar = document.getElementById("ocr-toolbar");
        const minW = Math.min((toolbar?.offsetWidth || 100) * 1.3, window.innerWidth * 0.6);
        const minH = Math.max(80, (toolbar?.offsetHeight || 40) * 1.3 + 30);
        let { left, top, width, height } = s.r;

        if (type === "br") {
          width = Math.max(minW, width + dx);
          height = Math.max(minH, height + dy);
        } else if (type === "tl") {
          width = Math.max(minW, width - dx);
          height = Math.max(minH, height - dy);
          left = s.r.right - width;   // opposite corner stays put
          top = s.r.bottom - height;
        } else {
          left = Math.min(Math.max(left + dx, 40 - width), window.innerWidth - 40);
          top = Math.min(Math.max(top + dy, 12), window.innerHeight - 40);
        }

        set(box, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
        this.resetFadeTimer();
      });

      el.addEventListener("pointerup", () => {
        if (s && !s.moved && type !== "move") this.toggleSeparator();
        s = null;
      });
      el.addEventListener("pointercancel", () => { s = null; });
    };

    bind(tl, "tl");
    bind(br, "br");
    bind(dragBar, "move");
  }

}

// Screenshots show the visual viewport; DOM rects use the layout viewport.
function sendCaptureAndOCR(message, callback) {
  const vv = window.visualViewport;
  const s = vv?.scale ?? 1;
  const r = message.rect;
  const rect = {
    left: (r.left - (vv?.offsetLeft ?? 0)) * s,
    top: (r.top - (vv?.offsetTop ?? 0)) * s,
    width: r.width * s,
    height: r.height * s
  };
  // Firefox captures by page position instead (see background.js).
  const pageRect = {
    x: r.left + window.scrollX,
    y: r.top + window.scrollY,
    width: r.width,
    height: r.height
  };
  chrome.runtime.sendMessage({ ...message, rect, pageRect }, (response) => {
    // Word boxes come back in zoomed units; convert to page CSS pixels.
    response?.data?.words?.forEach(({ bbox }) => {
      for (const k of ["x0", "y0", "x1", "y1"]) bbox[k] /= s;
    });
    callback(response);
  });
}

function determineRemainder(x, limit = 300) {
  if (!G.x) return;
  
  const text = G.x;

  // Limit search to last `limit` chars
  const offset = Math.max(0, text.length - limit);
  const truncated = text.slice(offset).trimEnd();;

  // OPTIMIZED: Use a loop to avoid Array allocation overhead
  let lastMatch = null;
  for (const match of truncated.matchAll(/([,.!?…]+[”"’')\]]*(?=\s|$)|[\n])/g)) {
    lastMatch = match;
  }

  // If text ends with punctuation/quotes or no punctuation, no remainder
  if (!lastMatch || /[,.!?'“”’")\]…]\s*$/.test(text)) {
    OCRremainder = "";
    return G.x;
  }

  // Calculate the split index using the match's index AND length
  const splitIndex = offset + lastMatch.index + lastMatch[0].length;

  // Split using the dynamic index
  const newX = text.slice(0, splitIndex).trimEnd();
  const raw = text.slice(splitIndex).trim();
  
  OCRremainder = raw.endsWith('-') ? raw : raw + " ";

  return newX;
}


function cleanupOCRBoundingBoxesHybrid(words) {
  const wordsArray = Array.isArray(words) ? words : words?.words || [];
  if (!wordsArray.length) return;

  const TOLERANCE = 4;
  const lines = [];

  // 1️⃣ Group into lines
  wordsArray.forEach(w => {
    if (!w?.bbox) return;

    const existingLine = lines.find(
      l => Math.abs(l.y0 - w.bbox.y0) <= TOLERANCE
    );

    if (existingLine) {
      existingLine.words.push(w);
    } else {
      lines.push({ y0: w.bbox.y0, words: [w] });
    }
  });

  // 2️⃣ Global median height (stable reference)
  const allHeights = wordsArray
    .map(w => w?.bbox ? (w.bbox.y1 - w.bbox.y0) : 0)
    .filter(h => h > 0);

  if (!allHeights.length) return;

  const sortedGlobal = [...allHeights].sort((a,b)=>a-b);
  const globalMedian =
    sortedGlobal[Math.floor(sortedGlobal.length / 2)];

  if (!globalMedian) return;

  // 3️⃣ Normalize each line
  lines.forEach(line => {

    if (!line.words.length) return;

    // Sort left-to-right
    line.words.sort((a,b)=>a.bbox.x0 - b.bbox.x0);

    // Line median height
    const heights = line.words.map(w => w.bbox.y1 - w.bbox.y0);
    const sortedLine = [...heights].sort((a,b)=>a-b);
    let lineMedian =
      sortedLine[Math.floor(sortedLine.length / 2)] || globalMedian;

    // Clamp line median to reasonable range
    const maxAllowed = globalMedian * 1.25;
    const minAllowed = globalMedian * 0.75;

    if (lineMedian > maxAllowed) lineMedian = maxAllowed;
    if (lineMedian < minAllowed) lineMedian = minAllowed;

    // Compute average vertical center of the line
    const centerY =
      line.words
        .map(w => (w.bbox.y0 + w.bbox.y1) / 2)
        .reduce((a,b)=>a+b,0) / line.words.length;

    const halfHeight = lineMedian / 2;

    // 4️⃣ Force every word in line to match normalized height
    line.words.forEach(w => {
      w.bbox.y0 = centerY - halfHeight;
      w.bbox.y1 = centerY + halfHeight;
    });
  });
}


let originalOCRText;
let OCRLinkListArray = [];
let OCRremainder = "";


function readOCRText(text, data, rect, objPointer ){

  if( text.trim() == "" ){
    return;
  } 
     
  if (data) {
    //cleanupOCRBoundingBoxesHybrid(data);
  }
  objPointer.OCRdata = data;
  objPointer.OCRrect = rect;
  G.spanidOfAlldescendants = null;

  //current = null;
  G.richCaretIndex = 0;
  G.spanxLocations = [];
  objPointer.OCRdataBundle = [];

  // Remove single newlines not followed by another newline
  text = text.replace(/\n(?!\n)/g, " ");
  // Replace double newlines with a single newline
  text = text.replace(/\n\n/g, "\n");
  
  //store the original 
  originalOCRText = text;

  //the goods tuff.
  G._globalLinkedList = new LinkedList();
  insertListToTail( OCRremainder, OCRremainder.length * -1 );
  OCRremainder = "";
  insertListToTail(text);
  replaceValuesInList(G._globalLinkedList);
  G.x = G._globalLinkedList.giveMeTheString();
  G.x = eraseWords(G.x);

  if( G.ocr.autoFlow ){
    G.x = determineRemainder(G.x);
  }
  var current = G._globalLinkedList?.next;
  OCRLinkListArray = [];
  while (current != null) {
    OCRLinkListArray.push(current);
    current = current.next;
  }
  if( objPointer.OCRx != "" && (objPointer.OCRx ?? "").trim() === (G.x ?? "").trim() ){
    //we've reached the end?
    objPointer.OCRx = "";
    G.x = ""; 
    stopOrPauseSynthesis();
    G.readingFromOCR = false;
    return;
  }
  
  G.readingFromOCR = true;
  objPointer.OCRx = G.x;
  objPointer.readText();
}


function afterCapture() {
  if (!G.ocr.autoAdvance) return; // ← stays on current page when toggle is OFF


  const rtlLangs = new Set(["ara", "heb", "fas"]);
  const isRTL = rtlLangs.has(G.ocr.selectedLang);

  const key = isRTL ? "ArrowLeft" : "ArrowRight";
  const keyCode = isRTL ? 37 : 39;

  document.dispatchEvent(new KeyboardEvent("keydown", {
    key,
    code: key,
    keyCode,
    which: keyCode,
    bubbles: true,
    cancelable: true
  }));


  G.x = "";

  G.ocr.transitionGreen();
  setTimeout(() => {
    G.ocr.autoCapture();
  }, 1500);
}

let currentHighlights = [];

export function resetOCR( objPointer ){


  if( G.x && G.x != "" ){
    const SVG = {
      play:     `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`,
    };
    const playBtn = document.getElementById("ocr-playBtn");
    if (playBtn) {
      G.ocr.setSVGBtnIcon(playBtn, SVG.play);
    }
  }

  window.onbeforeunload = null;
  currentHighlights.forEach(h => h.remove());
  currentHighlights = [];
  
  G.ocr?.updateCloseBtn();

  G._globalLinkedList = null;

  G.spanidOfAlldescendants = null;
  G.richCaretIndex = 0;
  G.spanxLocations = [];
  if (objPointer) {
    objPointer.OCRdataBundle = [];
  }
  G.x="";
  stopOrPauseSynthesis();
  G.readingFromOCR = false;
  
}

export function highlightOCRSubstring(text, data, startOffset, endOffset, rect) {
  
  if( !G.readingFromOCR ){
    return;
  }

  currentHighlights.forEach(h => h.remove());
  currentHighlights = [];

  if( !text ){

    G.ocr?.updateCloseBtn();

    try{
      // 1. Remove focus from your UI
      if (document.activeElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }
      // 2. Ensure body can receive focus
      if (!document.body.hasAttribute("tabindex")) {
        document.body.tabIndex = -1;
      }
      // 3. Give focus back to the page
      document.body.focus({ preventScroll: true });
    }catch( error ){ console.error('Error:', error);}

    afterCapture();
    return;
  }

  //do the stuff here, the above needs text that's passed to function :/
   text = originalOCRText;
   startOffset = OCRLinkListArray[startOffset]?.realIndex;
   if (endOffset >= OCRLinkListArray.length) {
    endOffset = OCRLinkListArray[OCRLinkListArray.length-1]?.realIndex;
   }else{
    endOffset = OCRLinkListArray[endOffset]?.lastIndex ?? OCRLinkListArray[endOffset]?.realIndex
   }
  while (text[startOffset] === "\n") startOffset++;
  while (endOffset > startOffset && text[endOffset - 1] === "\n") endOffset--;
  if (startOffset >= endOffset) return;

  const substring = text.substring(startOffset, endOffset).trim();
  if (!substring) return;

  // Find starting word index by walking charCounter through modified text
  let charCounter = 0;
  let wordIndex = -1;

  if (!data?.words?.length) return;
  for (let i = 0; i < data.words.length; i++) {
      const w = data.words[i];
      const wordStart = charCounter;
      const wordEnd = charCounter + w.text.length;

      if (wordStart <= startOffset && startOffset < wordEnd) {
          wordIndex = i;
          break;
      }
      if (wordStart > startOffset) {
          wordIndex = i;
          break;
      }

      charCounter += w.text.length;
      while (charCounter < text.length && /\s/.test(text[charCounter])) {
          charCounter++;
      }
  }

  if (wordIndex === -1) return;

  // Walk forward from wordIndex until charCounter passes endOffset
  // instead of relying on wordsInSubstring.length
  const wordsInRange = [];
  for (let i = wordIndex; i < data.words.length; i++) {
      if (charCounter >= endOffset) break;
      wordsInRange.push(data.words[i]);
      charCounter += data.words[i].text.length;
      while (charCounter < text.length && /\s/.test(text[charCounter])) {
          charCounter++;
      }
  }

  if (!wordsInRange.length) return;

  // Group words into lines by y0 with tolerance
  const TOLERANCE = 4;
  const lines = [];

  wordsInRange.forEach(w => {
      const existingLine = lines.find(l => Math.abs(l.y0 - w.bbox.y0) <= TOLERANCE);
      if (existingLine) {
          existingLine.words.push(w);
      } else {
          lines.push({ y0: w.bbox.y0, words: [w] });
      }
  });

  // 1. Calculate the full bounding box for each line
  const lineBoxes = lines.map(line => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;

    line.words.forEach(w => {
      x0 = Math.min(x0, w.bbox.x0);
      y0 = Math.min(y0, w.bbox.y0);
      x1 = Math.max(x1, w.bbox.x1);
      y1 = Math.max(y1, w.bbox.y1);
    });

    return { x0, y0, x1, y1 };
  });

  // 2. Find the total bounding box of all lines combined to size our SVG container
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  
  lineBoxes.forEach(box => {
    minX = Math.min(minX, box.x0);
    minY = Math.min(minY, box.y0);
    maxX = Math.max(maxX, box.x1);
    maxY = Math.max(maxY, box.y1);
  });

  // Prevent creating empty SVGs
  if (maxX <= minX || maxY <= minY) return currentHighlights;

  // 3. Create a single SVG element to act as a unified highlight layer
  const svgns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgns, "svg");

  const absoluteTop = rect.top + minY + startScrollY;
  const absoluteLeft = rect.left + minX + startScrollX;

  svg.style.cssText = `
    position: absolute; 
    left: ${absoluteLeft}px;
    top: ${absoluteTop}px;
    width: ${maxX - minX}px;
    height: ${maxY - minY}px;
    pointer-events: none;
    z-index: 9999;
  `;

  // 4. Draw all lines as sub-paths inside a single SVG Path.
  // Overlapping sub-paths union natively. They do NOT compound opacity!
  let pathData = "";
  lineBoxes.forEach(box => {
    // Translate global coordinates to local SVG coordinates
    const lx0 = box.x0 - minX;
    const ly0 = box.y0 - minY;
    const lx1 = box.x1 - minX;
    const ly1 = box.y1 - minY;
    
    // M(ove) to top-left, L(ine) to top-right, L(ine) to bottom-right, L(ine) to bottom-left, Z (close)
    pathData += `M ${lx0} ${ly0} L ${lx1} ${ly0} L ${lx1} ${ly1} L ${lx0} ${ly1} Z `;
  });

  const path = document.createElementNS(svgns, "path");
  path.setAttribute("d", pathData.trim());

  path.style.setProperty("fill", normalizeHighlightColor(G.highlightColor), "important");
  path.style.setProperty("fill-opacity", "1", "important");
  path.style.setProperty("opacity", "1", "important");
  
  path.setAttribute("fill-rule", "nonzero"); // This SVG rule ensures overlapping areas don't cut out

  svg.appendChild(path);
  document.body.appendChild(svg);
  
  // Push the SVG to currentHighlights so your cleanup logic still removes it correctly
  currentHighlights.push(svg);

  G.ocr?.updateCloseBtn();

  return currentHighlights;

}

function normalizeHighlightColor(color, alpha = 0.3) {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.fillStyle = "#ffff00";   // stays if color is invalid
  ctx.fillStyle = color;
  const c = ctx.fillStyle;     // "#rrggbb" or "rgba(...)"
  if (!c.startsWith("#")) return c;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}