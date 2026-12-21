import { G } from './globalvars.js';


import {
  emergencyRescan, getEmergency_rescan_count
} from './emergencyscan.js';

const colorCache = new Map();
let ctx;
function getCtx() {
  if (ctx) return ctx;
  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(1, 1)
      : document.createElement("canvas");
  if (canvas instanceof HTMLCanvasElement) {
    canvas.width = 1;
    canvas.height = 1;
  }
  ctx = canvas.getContext("2d", { willReadFrequently: true });
  return ctx;
}
function toCanvasColor(color) {
  if (colorCache.has(color)) return colorCache.get(color);
  const c = getCtx();
  c.fillStyle = color;
  const normalized = c.fillStyle;
  if (colorCache.has(normalized)) {
    const hit = colorCache.get(normalized);
    colorCache.set(color, hit);
    return hit;
  }
  c.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
  const result = {
    rgb: [r, g, b],
    alpha: a / 255
  };
  colorCache.set(normalized, result);
  colorCache.set(color, result);
  return result;
}


export function getOtteranceColor(otterranceColor, local_lastDoc) {

  let backgroundColor = G.myBackgroundColor;
  if( G.myBackgroundColor == "#AECBFA" ){
    backgroundColor = "green";
  }

  if (G.yellowHighlightOnly) {
    
    let elemBackground;
    let color

    try{
      elemBackground = getEffectiveBackgroundColor(local_lastDoc);
      color = window.getComputedStyle(local_lastDoc).getPropertyValue("color");
      color = splitColor(color);
    }catch( error ){ 
      if( getEmergency_rescan_count() == 0 ){
        console.log('Error:', error);
      }
      if( G.emergencyRescanEnabled == true ){
        emergencyRescan();
      }
      return G.highlightColor;//"yellow";
    }

    const valid =
      color != null &&
      elemBackground != null;

    if ( valid) {
      let hfc = splitColor(G.highlightColor);
      let hbc = splitColor(backgroundColor);
      hfc.color = G.highlightColor;
      hbc.color = backgroundColor;
      otterranceColor = pickHighlightColor(color, hbc, hfc, elemBackground);
    } else {
      otterranceColor = G.highlightColor; //"yellow";
    }
  }

  return otterranceColor;

}

function getEffectiveBackgroundColor(el) {
  while (el) {
    const bg = window.getComputedStyle(el).getPropertyValue("background-color");
    const colorObj = splitColor(bg);

    if (colorObj.alpha > 0) return colorObj;

    // move up: parentElement normally, fallback to shadow host
    el = el.parentElement || (el.getRootNode && el.getRootNode().host);
  }

  // fallback if nothing found
  return splitColor("#ffffff");
}


function splitColor(color) {
  const format = color.slice(0, color.indexOf('(')).toLowerCase();
  const raw = color.slice(color.indexOf('(') + 1, -1).trim();

  let [main, alphaPart] = raw.split('/');
  let alpha = parseAlpha(alphaPart);

  let values;

  if (format === 'rgb' || format === 'rgba') {
    const parts = main.includes(',')
      ? main.split(',').map(s => s.trim())
      : main.trim().split(/\s+/);
 
    values = parts.slice(0, 3).map(v => {
      if (v === 'none') return 0;
      return v.endsWith('%')
        ? (parseFloat(v) / 100) * 255
        : parseFloat(v);
    });

    // rgba comma syntax fallback
    if (parts[3] && alphaPart === undefined) {
      alpha = parseAlpha(parts[3]);
    }

  } else if (format === 'oklab') {
    const parts = main.trim().split(/\s+/).filter(Boolean).map(parseOrZero);
    values = oklabToRGB(parts[0], parts[1], parts[2]);

  } else if (format === 'oklch') {
    const parts = main.trim().split(/\s+/).filter(Boolean).map(parseOrZero);
    values = oklchToRGB(parts[0], parts[1], parts[2]);

  } else {

    if (color.length > 1024){
      throw new Error(`Color input too large: length=${color.length}`);
    }

    return toCanvasColor(color);
    //throw new Error(`Unsupported color format: "${format}"`);
  }

  return {
    rgb: values.map(v => Math.round(clamp(v, 0, 255))),
    alpha
  };
}

function oklchToRGB(L, C, h) {
  const hRad = (h * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  return oklabToRGB(L, a, b);
}

function oklabToRGB(L, a, b) {
  const l = L + 0.3963377774 * a + 0.2158037573 * b;
  const m = L - 0.1055613458 * a - 0.0638541728 * b;
  const s = L - 0.0894841775 * a - 1.2914855480 * b;

  const l_ = l ** 3;
  const m_ = m ** 3;
  const s_ = s ** 3;

  let r =  4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  let g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  let b_ = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_;

  return [
    linearToSRGB(r) * 255,
    linearToSRGB(g) * 255,
    linearToSRGB(b_) * 255
  ];
}

function linearToSRGB(c) {
  c = clamp(c, 0, 1);
  return c <= 0.0031308
    ? 12.92 * c
    : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function clamp(x, min, max) {
  return Math.min(max, Math.max(min, x));
}

function parseOrZero(v) {
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

function parseAlpha(s) {
  if (!s) return 1;
  const t = s.trim();
  const n = t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t);
  return isNaN(n) ? 1 : clamp(n, 0, 1);
}
// function splitRGB(rgb) {
//   rgb = rgb
//     .substring(4, rgb.length - 1)
//     .replace(/ /g, "")
//     .split(",");

//   return rgb;
// }

function pickHighlightColor(textColor, backgroundColor, highlightColor, elemBackground) {

  const getLuminance = ([r, g, b]) => {
    const srgb = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928
        ? v / 12.92
        : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
  };

  const contrast = (l1, l2) => {
    const [a, b] = l1 > l2 ? [l1, l2] : [l2, l1];
    return (a + 0.05) / (b + 0.05);
  };

  const lText = getLuminance(textColor.rgb);
  const lBg   = getLuminance(elemBackground.rgb);

  const cA = contrast(lText, getLuminance(highlightColor.rgb));
  const cB = contrast(lText, getLuminance(backgroundColor.rgb));

  const MIN = 3.0;

  // -------------------------------------------------
  // ROLE: based ONLY on background comparison
  // -------------------------------------------------
  const isLightText = lText > lBg;

  const preferred = isLightText ? backgroundColor : highlightColor;
  const fallback  = isLightText ? highlightColor : backgroundColor;

  const cPreferred = isLightText ? cB : cA;
  const cFallback  = isLightText ? cA : cB;

  // -------------------------------------------------
  // SAFETY ONLY (NO PREFERENCE OVERRIDE)
  // -------------------------------------------------
  const preferredOK = cPreferred >= MIN;
  const fallbackOK  = cFallback >= MIN;

  if (preferredOK) {
    return preferred.color;
  }

  if (fallbackOK) {
    return fallback.color;
  }

  // worst case: pick less bad (no “best choice” logic)
  return cPreferred >= cFallback ? preferred.color : fallback.color;
}

export function calculateTotalHeight(items) {
  try {

    let allSelectedNodes = items;
    let rectA = allSelectedNodes[0].dom.getBoundingClientRect();

    var i = 1;
    for (; i < items.length; i++) {
      if (allSelectedNodes[items.length - i]?.dom != null) {
        break;
      }
    }

    let rectB = allSelectedNodes[items.length - i].dom.getBoundingClientRect();
    //if both are the same rect
    if (rectA.top == rectB.top) {
      return Math.max(rectA.height, rectB.height);
    }
    return rectB.top - rectA.top + rectB.height;
  } catch (ex) {
  }
}
