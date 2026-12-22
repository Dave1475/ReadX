// offscreen.js

// 1. Maintain a pool of workers to enable multi-threading
let workerPool = [];
let currentLang = null;

async function clearWorkerPool() {
  await Promise.all(workerPool.map(w => w?.terminate()));
  workerPool = [];
}

async function getWorker(lang, workerIndex = 0) {
  if (lang !== currentLang) {
    await clearWorkerPool();
    currentLang = lang;
  }

  if (workerPool[workerIndex]) return workerPool[workerIndex];

  const TesseractModule = await import(chrome.runtime.getURL("ocr/tesseract.esm.min.js"));
  
  const langPath = lang === "eng"
    ? chrome.runtime.getURL("ocr/")
    : "https://tessdata.projectnaptha.com/4.0.0";

  const worker = await TesseractModule.default.createWorker(lang || "eng", 1, {
    workerPath: chrome.runtime.getURL("ocr/worker.min.js"),
    corePath: chrome.runtime.getURL("ocr/tesseract-core-simd-lstm.wasm.js"),
    langPath: langPath,
    workerBlobURL: false,
    gzip: lang === "eng" ? false : true
  });

  workerPool[workerIndex] = worker;
  return worker;
}

async function safeRecognize(worker, canvas, lang, index) {
  try {
    return await worker.recognize(canvas);
  } catch (err) {
    console.error("OCR worker crashed. Restarting...", err);

    try {
      await worker.terminate();
    } catch (_) {}

    workerPool[index] = null;

    const newWorker = await getWorker(lang, index);

    return await newWorker.recognize(canvas);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "RUN_OCR") {
    processImage(message.payload)
      .then(sendResponse)
      .catch(err => {
        console.error("Offscreen OCR crashed:", err);
        // Force a response so the background script doesn't hang!
        sendResponse({ error: err.message, checksum: -1 }); 
      });
    return true; 
  }
});

// Helper: Strip circular references for Chrome Messaging
// function cleanTesseractData(data) {
//   return JSON.parse(JSON.stringify(data, (key, value) => {
//     if (["page", "block", "paragraph", "line", "word"].includes(key)) return undefined; 
//     return value;
//   }));
// }

// Helper: Shift bounding box coordinates when merging
const shiftBBox = (obj, offsetX, offsetY) => {
  if (obj && obj.bbox) {
    obj.bbox.x0 += offsetX;
    obj.bbox.x1 += offsetX;
    obj.bbox.y0 += offsetY;
    obj.bbox.y1 += offsetY;
  }
  ['blocks', 'paragraphs', 'lines', 'words', 'symbols'].forEach(key => {
    if (obj[key] && Array.isArray(obj[key])) {
      obj[key].forEach(child => shiftBBox(child, offsetX, offsetY));
    }
  });
};

function cleanTesseractData(data) {
  return {
    text: data.text,
    words: data.words.map(w => ({
      text: w.text,
      bbox: { ...w.bbox }
    }))
  };
}

async function processImage({ dataUrl, rect, hasSeparator, selectedLang, dpr }) {
  const img = new Image();
  await new Promise(resolve => { img.onload = resolve; img.src = dataUrl; });

  if (hasSeparator) {
    let halfW = Math.floor(rect.width / 2);

    const canvasLeft = document.createElement("canvas");
    canvasLeft.width = halfW;
    canvasLeft.height = rect.height;
    const ctxLeft = canvasLeft.getContext("2d");
    ctxLeft.drawImage(img, rect.left * dpr, rect.top * dpr, halfW * dpr, rect.height * dpr, 0, 0, halfW, rect.height);

    const canvasRight = document.createElement("canvas");
    canvasRight.width = rect.width - halfW;
    canvasRight.height = rect.height;
    const ctxRight = canvasRight.getContext("2d");
    ctxRight.drawImage(img, (rect.left + halfW) * dpr, rect.top * dpr, (rect.width - halfW) * dpr, rect.height * dpr, 0, 0, canvasRight.width, rect.height);

    // Load two workers (loaded serially to prevent IndexedDB race conditions on first download)
    const worker1 = await getWorker(selectedLang, 0);
    const worker2 = await getWorker(selectedLang, 1);

    // Execute OCR concurrently (Spreads the load across 2 CPUs)
    const [resLeft, resRight] = await Promise.all([
      safeRecognize(worker1, canvasLeft, selectedLang, 0),
      safeRecognize(worker2, canvasRight, selectedLang, 1)
    ]);

    let safeLeft = cleanTesseractData(resLeft.data);
    let safeRight = cleanTesseractData(resRight.data);

    // Two-column path: optionally do the same per half-rect
    [safeLeft, safeRight].forEach((side, i) => {
      if (side.words.length === 1) {
        const w = side.words[0].bbox;
        const sideCanvasWidth = i === 0 ? halfW : rect.width - halfW; // derive width per side
        const tol = 1;
    
        const widthMatch  = Math.abs((w.x1 - w.x0) - sideCanvasWidth) <= tol;
        const heightMatch = Math.abs((w.y1 - w.y0) - rect.height) <= tol;
    
        if (widthMatch || heightMatch) {
          side.text = "";
          side.words = [];
        }
      }
    });
 
    // Shift right-side word bboxes back into their true horizontal position
    safeRight.words.forEach(w => {
      w.bbox.x0 += halfW;
      w.bbox.x1 += halfW;
    });

    // Merge text and words
    let mergedText = safeLeft.text + "\n" + safeRight.text;

    // Cross-column regex stitching fix
    const leftLines = safeLeft.text.trimEnd().split("\n");
    const rightLines = safeRight.text.trimStart().split("\n");
    const leftLast = leftLines.at(-1)?.trim();
    const rightFirst = rightLines[0]?.trim();
    if (leftLast && rightFirst) {
      const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      mergedText = mergedText.replace(
        new RegExp(escape(leftLast) + "\\s+" + escape(rightFirst)),
        leftLast + " " + rightFirst
      );
    }

    const mergedData = { text: mergedText, words: [...safeLeft.words, ...safeRight.words] };
    return { text: mergedText, data: mergedData, checksum: mergedText.length };

  } else {


    // SINGLE THREAD PATH (For regular images without a separator)
    const canvas = document.createElement("canvas");
    const isOversized = rect.width >= 99999;
    
    // 1. Calculate source dimensions
    const srcW = isOversized ? Math.min(rect.width * dpr, img.naturalWidth)  : rect.width * dpr;
    const srcH = isOversized ? Math.min(rect.height * dpr, img.naturalHeight) : rect.height * dpr;
    
    // 2. Assign canvas dimensions (which also act as our destination dimensions)
    canvas.width  = isOversized ? srcW : rect.width;
    canvas.height = isOversized ? srcH : rect.height;
    
    // 3. Execute a single drawImage call
    canvas.getContext("2d").drawImage(
      img, 
      rect.left * dpr, 
      rect.top * dpr, 
      srcW, 
      srcH, 
      0, 
      0, 
      canvas.width,  // Perfectly matches rect.width OR srcW
      canvas.height  // Perfectly matches rect.height OR srcH
    );


    const worker = await getWorker(selectedLang, 0);
    const { data } = await safeRecognize(
      worker, canvas, selectedLang, 0
    );

    const safeData = cleanTesseractData(data);

    // Single-column path: check for full-rect filler word
    if (safeData.words.length === 1) {
      const w = safeData.words[0].bbox;
      const widthMatch = Math.abs(w.x1 - w.x0 - rect.width) <= 1; // allow tiny margin
      const heightMatch = Math.abs(w.y1 - w.y0 - rect.height) <= 1;

      if (widthMatch || heightMatch) {
        return { text: "", data: { text: "", words: [] }, checksum: 0 };
      }
    }

    return { text: safeData.text, data: safeData, checksum: safeData.text.length };
  }
}

// Firefox loads this file as a module, so share what other files call.
globalThis.processImage = processImage;