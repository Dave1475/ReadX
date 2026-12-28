/*
 * shared.js
 *
 * Code common to options.js and popup.js.
 *
 * LOAD ORDER: include this file BEFORE options.js / popup.js, e.g.
 *   <script src="shared.js"></script>
 *   <script src="options.js"></script>      (or popup.js)
 * Both are classic (non-module) scripts, so everything declared here is a
 * page-global, exactly as it was when it lived in each file.
 *
 * Functions here call a few helpers that each page defines for itself
 * (they differ between options and popup), resolved at call time:
 *   save_options, loadItems, restore_options, loadLangList, swapColors,
 *   loadLanguageTranslation, sendMessageToBackground, progressDialog
 */

var voices;
var g_voiceIndex;
var g_voiceName;
var g_rate;
var longestWord = "";
var lastMaxSpeed = 200;
var myCodeMirror;
var periodicSaveInterval;
var highlightColor = "yellow";
var myBackgroundColor = "#AECBFA";
var leftClickedLast = true;
var onnxVoiceList = [];
var playPauseShortcutKey = "";
const processChange = debounce(() => saveOnChange());
var lastScan = "";

function swapColors(selectedColorBox, backgroundColorBox, selectedColor, textInput){
  leftClickedLast = true;
  selectedColor = myBackgroundColor;
  myBackgroundColor = highlightColor;
  highlightColor = selectedColor;
  //set the colors
  selectedColorBox.style.backgroundColor = selectedColor;
  backgroundColorBox.style.backgroundColor = myBackgroundColor;

  textInput.value = rgbToHex(selectedColor);
  
  saveOnChange();

}


function objToString(obj) {
  if (obj instanceof Object == false) {
    return obj;
  }
  let str = "";
  for (const [key, value] of Object.entries(obj)) {
    str += `${key} ${objToString(value)}`;
  }
  return str;
}

async function loadTranslations() {
  const response = await fetch("translations.json"); // relative to the HTML page
  return await response.json();
}

let translations;
let listenerCounter = 0;
let lastVoiceLength = 0;
let lastOnnxVoiceLength = 0;

function variablesAreloaded(){
   // call async version without breaking existing code
   variablesAreloadedasync().catch(err => console.error(err));
}

let voiceLoadInProgress = false;

async function variablesAreloadedasync() {

  if (voiceLoadInProgress) return;
  voiceLoadInProgress = true;

  if( !translations){
    translations = await loadTranslations();
  }

  if (listenerCounter === 0 ) {
    speechSynthesis.onvoiceschanged = variablesAreloaded;
    addVoiceTolist(0, g_voiceName.replace(/\\/gi, ""));
    addVoiceTolist(1, longestWord);

    // Show UI immediately — don't wait for voices
    document.getElementById("body").style.visibility = "visible";
  }
  listenerCounter++;
  
  // Kill listener after too many attempts - something is broken
  if (listenerCounter > 150) {
    speechSynthesis.onvoiceschanged = null;
    console.log("Voice loading multiple attempts");
    return;
  }
  //load the voices we have first.
  voices = {length :0};
  processVoiceLoadVariables();

  const start = Date.now();
  const maxTime = 5000;

  const interval = setInterval(() => {
    voices = speechSynthesis.getVoices();
    const timedOut = Date.now() - start >= maxTime;

    if ( voices.length || timedOut) {
      voiceLoadInProgress = false;
      clearInterval(interval);
      if( lastVoiceLength !== voices.length || onnxVoiceList.length !== lastOnnxVoiceLength ){
        document.getElementById("voice").innerHTML = "";
        processVoiceLoadVariables();
      }
    }
  }, 100);
 
}

function processVoiceLoadVariables(){
        document.getElementById("voice").innerHTML = "";
        const valid = loadLangList();
        adjustMaximumSpeed();
        valid && checkifneedsdonload();
        lastVoiceLength = voices.length;
        lastOnnxVoiceLength =  onnxVoiceList.length;
}

function addVoiceTolist(i, name) {
  var option = document.createElement("option");
  option.setAttribute("value", i);
  option.text = name;
  option.realName = name;
  document.getElementById("voice").appendChild(option);
  setLongestWord(name);

  return option;
}

const supportedLangs = [
  { key: "German", variants: ["Deutsch", "German", "german"] },
  { key: "English", variants: ["English", "english", "Anglais"] },
  { key: "Spanish", variants: ["español", "Spanish", "spanish", "Español"] },
  { key: "French", variants: ["français", "French", "french", "Français"] },
  { key: "Hindi", variants: ["हिन्दी", "Hindi", "hindi"] },
  { key: "Indonesian", variants: ["Bahasa Indonesia", "Indonesian", "indonesian"] },
  { key: "Italian", variants: ["italiano", "Italian", "italian"] },
  { key: "Japanese", variants: ["日本語", "Japanese", "japanese"] },
  { key: "Korean", variants: ["한국어", "한국의", "Korean", "korean"] },
  { key: "Dutch", variants: ["Nederlands", "Dutch", "dutch"] },
  { key: "Polish", variants: ["polski", "Polish", "polish"] },
  { key: "Brazilian Portuguese", variants: ["português do Brasil", "Portuguese", "Brazilian Portuguese", "brazilian portuguese"] },
  { key: "Russian", variants: ["русский", "Russian", "russian"] },
  { key: "Cantonese (HK)", variants: ["粤語", "Hong Kong", "Cantonese", "cantonese"] },
  { key: "Mandarin (Taiwan)", variants: ["國語", "Taiwan", "Taiwanese Mandarin", "taiwanese mandarin"] },
  { key: "Mandarin (China)", variants: ["普通话", "China", "Chinese", "Mandarin", "mandarin"] }
];

function detectLanguage(vendorString) {
  const lower = vendorString.toLowerCase();
  for (const lang of supportedLangs) {
    if (lang.variants.some(v => lower.includes(v.toLowerCase()))) {
      return lang.key; // English canonical key
    }
  }
  return "English"; // fallback
}

// Browser UI language -> supportedLangs key, or null if unsupported
function detectLocaleLanguage() {
  const locale = chrome?.i18n?.getUILanguage?.() || navigator.language || "en";
  const [base, ...rest] = locale.toLowerCase().replace(/_/g, "-").split("-");

  let key;
  if (base === "yue") {
    key = "Cantonese (HK)";
  } else if (base === "zh") {
    if (rest.includes("hk") || rest.includes("mo")) key = "Cantonese (HK)";
    else if (rest.includes("tw") || rest.includes("hant")) key = "Mandarin (Taiwan)";
    else key = "Mandarin (China)";
  } else {
    key = {
      de: "German", en: "English", es: "Spanish", fr: "French", hi: "Hindi",
      id: "Indonesian", in: "Indonesian", it: "Italian", ja: "Japanese",
      ko: "Korean", nl: "Dutch", pl: "Polish", pt: "Brazilian Portuguese",
      ru: "Russian"
    }[base];
  }

  return supportedLangs.some(lang => lang.key === key) ? key : null;
}

// Supports flat keys ("download_voice") and nested ones ("dialogs.no_voice_selected")
function getString(strings, key) {
  return strings?.[key] ?? key.split(".").reduce((obj, part) => obj?.[part], strings);
}

let currentlyTranslatedLang = "";
const currentTranslations = {}; // global or module-level variable

function setLongestWord(word) {
  if (word.length > longestWord.length) {
    longestWord = word;
  }
}

function selectVoice(strMatch) {

  var j = 0;
  for (let i = 0; i < onnxVoiceList.length; i++) {
    if (onnxVoiceList[i].voiceName.match(new RegExp("^" + strMatch + "$", "i"))) {
      return j;
    }
    j++;
  }

  for ( let i = 0; i < voices.length; i++) {
    if (voices[i].name.match(new RegExp(strMatch, "ig"))) {
      return j;
    }
    j++;
  }
  //if no match found
  return -1;
}

function regexUnescape(str) {
  if (str == null) {
    return "";
  }

  return str.replace(/\\([-\/\\^$*+?.()|[\]{}])/g, "$1");
}

function regexEscape(str) {
  if (str == null) {
    return "";
  }

  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

function hideprogressDialogAfterDelay( delayMultiplier = 1 ){
  //hide the dialog
  setTimeout(function() {
    // Your function code here
    progressDialog.cancelDownload();
  }, 2000 * delayMultiplier ); // 3000 milliseconds = 3 seconds
}

function redoUI() {
  var dragdiv = document.getElementById("dragSizesDiv");
  var dragsizeValue = document.getElementById("dragsize").value;
  var slideIsChecked = document.getElementById("slide").checked;
  if (slideIsChecked) {
    dragdiv.style.display = "initial";
  } else {
    dragdiv.style.display = "none";
  }

  rescaleSpeechCircle(dragsizeValue);
}

function updateClicktype(checked) {
  let clicktype = document.getElementById("clicktype");
  if (checked) {
    clicktype.style.display = ""; // keep the stylesheet's flex layout
  } else {
    clicktype.style.display = "none";
  }
}

function rescaleSpeechCircle(value) {
  var speechCircle = document.getElementById("draggula");
  if (speechCircle) {
    speechCircle.style.lineHeight = value + "px";
    speechCircle.style.height = value + "px";
    speechCircle.style.width = value + "px";
  }
}

addSpacebarKeyBindings(); // add spacebar keyBinding listener

function addSpacebarKeyBindings(){
    const keyBinding = document.getElementById('keyBinding');
    
    keyBinding.addEventListener('click', () => {
        keyBinding.classList.add('active');
        keyBinding.textContent = "\u200B";
        
        const pressedKeys = new Set();
        let mainKey = null; // Track the one main (non-modifier) key
        let modifiers = new Set(); // Track modifier keys separately
        
        const isModifier = (code) => {
            return ['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 
                    'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'].includes(code);
        };
        
        const normalizeKey = (code) => {
            if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
            if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
            if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
            if (code === 'MetaLeft' || code === 'MetaRight') return 'Meta';
            return code.replace('Key', '').replace('Digit', '');
        };
        
        const updateDisplay = () => {
            const parts = [...modifiers];
            if (mainKey) parts.push(mainKey);
            keyBinding.textContent = parts.length > 0 ? parts.join(' + ') : "\u200B";
        };
        
        const cleanup = (saveCombo = false) => {
            keyBinding.classList.remove('active');
            document.removeEventListener('keydown', keydownListener);
            document.removeEventListener('keyup', keyupListener);
            document.removeEventListener('click', clickOutsideListener);
            keyBinding.removeEventListener('blur', blurListener);
            
            if (!saveCombo || (!mainKey && modifiers.size === 0)) {
                // Restore previous text or show placeholder
                keyBinding.textContent = keyBinding.dataset.previousValue || playPauseShortcutKey || "Space";
            }
        };
        
        // Store previous value
        if (!keyBinding.dataset.previousValue && keyBinding.textContent !== "\u200B") {
            keyBinding.dataset.previousValue = keyBinding.textContent;
        }
        
        const keydownListener = (e) => {
            e.preventDefault();
            
            if (e.code === 'Escape') {
                // Cancel input
                cleanup(false);
                return;
            }
            
            const normalizedKey = normalizeKey(e.code);
            
            if (isModifier(e.code)) {
                // Add modifier
                if (!modifiers.has(normalizedKey)) {
                    modifiers.add(normalizedKey);
                    pressedKeys.add(normalizedKey);
                    updateDisplay();
                }
            } else {
                // Only allow one main key
                if (!mainKey && !pressedKeys.has(normalizedKey)) {
                    mainKey = normalizedKey;
                    pressedKeys.add(normalizedKey);
                    updateDisplay();
                }
            }
        };
        
        const keyupListener = (e) => {
            e.preventDefault();
            
            const normalizedKey = normalizeKey(e.code);
            
            // Only finalize when the main key is released
            if (!isModifier(e.code) && mainKey === normalizedKey) {
                const parts = [...modifiers];
                parts.push(mainKey);
                const finalCombo = parts.join(' + ');
                
                keyBinding.textContent = finalCombo;
                keyBinding.dataset.previousValue = finalCombo;
                
                cleanup(true);
                
                chrome.storage.local.set({ playPauseShortcutKey: finalCombo + '\u200B' }, () => {
                    setTimeout(() => {
                        sendMessageToBackground("readx save update");
                    }, 10);
                });
            }
        };
        
        // Cancel on click outside
        const clickOutsideListener = (e) => {
            if (!keyBinding.contains(e.target)) {
                cleanup(false);
            }
        };
        
        // Cancel on blur
        const blurListener = () => {
            cleanup(false);
        };
        
        document.addEventListener('keydown', keydownListener);
        document.addEventListener('keyup', keyupListener);
        
        // Use timeout to prevent immediate trigger from the initial click
        setTimeout(() => {
            document.addEventListener('click', clickOutsideListener);
        }, 0);
        
        keyBinding.addEventListener('blur', blurListener);
    });
}

function initColorPicker(){
  const canvas = document.getElementById('colorPicker');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const selectedColorBox = document.getElementById('selectedColorBox');
  const backgroundColorBox = document.getElementById('backgroundColorBox');
  const textInput = document.getElementById('textInput');

  let selectedBackgroundColor = myBackgroundColor;
  let selectedColor = highlightColor; // Default to yellow

  selectedColorBox.style.backgroundColor = selectedColor;
  backgroundColorBox.style.backgroundColor = selectedBackgroundColor;

  textInput.value = rgbToHex(selectedColor);

  canvas.style.cursor = 'pointer';

  // Draw a smooth gradient on the canvas
  const drawGradient = () => {
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, 'red');
    gradient.addColorStop(0.17, 'orange');
    gradient.addColorStop(0.34, 'yellow');
    gradient.addColorStop(0.51, 'green');
    gradient.addColorStop(0.58, 'blue');
    gradient.addColorStop(0.75, 'skyblue'); 
    gradient.addColorStop(0.85, 'indigo');
    gradient.addColorStop(1, 'violet');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  // Initialize the gradient
  drawGradient();

  // Handle color selection from the canvas
  canvas.addEventListener('contextmenu', (e) => e.preventDefault()); // Suppress right-click menu
  canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;

      // Get the pixel data at the clicked position
      const imageData = ctx.getImageData(x, 10, 1, 1).data; // 10 is half the canvas height
      const color = `rgb(${imageData[0]}, ${imageData[1]}, ${imageData[2]})`;
      textInput.value = rgbToHex(color);

      if (e.button === 2) { // Right-click
          leftClickedLast = false;
          selectedBackgroundColor = color;
          myBackgroundColor = selectedBackgroundColor;
          backgroundColorBox.style.backgroundColor = selectedBackgroundColor; // Update a different UI element
      } else { // Left-click
          leftClickedLast = true;
          selectedColor = color;
          highlightColor = selectedColor;
          selectedColorBox.style.backgroundColor = selectedColor;
      }

      saveOnChange();
  });


   // Reset to yellow when clicking the selected color box
   selectedColorBox.addEventListener('click', () => {
    leftClickedLast = true;
    let selectedColor = 'yellow';
    highlightColor = selectedColor;
    myBackgroundColor = "#AECBFA";
    textInput.value = selectedColor;
    saveOnChange();
    selectedColorBox.style.backgroundColor = selectedColor;
    backgroundColorBox.style.backgroundColor = myBackgroundColor;
  });

  //right click, swap color pallet
  selectedColorBox.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    swapColors(selectedColorBox, backgroundColorBox, selectedColor, textInput);
  });
  
  backgroundColorBox.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    swapColors(selectedColorBox, backgroundColorBox, selectedColor, textInput);
  });

  textInput.addEventListener('input', (event) => {
    // Get the entered value from the text input
    const colorValue = event.target.value;  
    // Validate if the entered value is a valid hex color
    const isValidHex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(colorValue);
  
    let valid = false 
    if (colorValue.startsWith('#') && isValidHex ) {
      valid = true;
    }else{
      valid = validateColor(colorValue);
    }

    if (valid) {
      // Update the displayed color
      if( leftClickedLast ){
        selectedColorBox.style.backgroundColor = colorValue;
        highlightColor = colorValue;
      }else{
        backgroundColorBox.style.backgroundColor = colorValue;
        myBackgroundColor = colorValue;
      }
      
      saveOnChange();
    }
  });

}

const validateColor = (color) => {
  // Create a temporary element to test if the color is valid
  const tempElement = document.createElement('div');
  tempElement.style.color = color;
  
  // If the color is invalid, the browser will default to an empty string
  // or keep the previous value
  return tempElement.style.color !== '';
};

function rgbToHex(color) {
  // Check if the input is already a hex color
  if (color.startsWith('#')) {
    return color; // Return as-is if it's already hex
  }

  // Extract the RGB values using a regular expression
  const match = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
  if (!match) {
    return color;
    //throw new Error('Invalid RGB color format');
  }

  // Convert each RGB component to a two-digit hexadecimal string
  const r = parseInt(match[1], 10).toString(16).padStart(2, '0');
  const g = parseInt(match[2], 10).toString(16).padStart(2, '0');
  const b = parseInt(match[3], 10).toString(16).padStart(2, '0');

  // Combine the components into a hex color string
  return `#${r}${g}${b}`;
}

function saveOnChange() {
  document.getElementById("save").style.display = "none";
  save_options();
}

function adjustMaximumSpeed(){
  try{
  
    // let index = document.getElementById("voice").value;
    // let name = regexEscape(voices[index].name);

    let index = document.getElementById("voice").value;
    let selectElement = document.getElementById("voice");
    let selectedOption = selectElement.options[index];
    let name = regexEscape( selectedOption.realName);


    if (name.toLowerCase().includes("online") || name.toLowerCase().includes("google")) {
      document.getElementById("speed").max = 200;
      lastMaxSpeed = 200;
    }else{
      document.getElementById("speed").max = 300;
      lastMaxSpeed = 300;
    }

    var speed = document.getElementById("speed").value;
    document.getElementById("mySpeedValue").textContent = speed / 100;
  
  }catch(ex){}
}

//PopUp dialog variables
const piperTabBtn = document.getElementById('piperTabBtn');

const openaiTabBtn = document.getElementById('openaiTabBtn');
const piperTabContent = document.getElementById('piperTabContent');
const openaiTabContent = document.getElementById('openaiTabContent');

 // Set up tab switching
 piperTabBtn.addEventListener('click', () => {
  openpiperTabs();
});

openaiTabBtn.addEventListener('click', () => {
  openaiTabs();
});

function resetPopupVisibility( fromEdit ){


  var addvoicecaption = document.getElementById("addvoicecaption");
  !fromEdit && (addvoicecaption.innerText =  currentTranslations.add_voice_tooltip);//"Add Voice");

  document.getElementById('piperTabBtn').textContent = "Piper Voice";

  document.getElementById('jsonPathLabel').style.display = 'block';
  document.getElementById('jsonPath').style.display = 'block';

  document.getElementById('voiceDropdownLabel').style.display = 'none';
  document.getElementById('voiceDropdown').style.display = 'none';
  document.getElementById('chunkSizeLabel').style.display = 'none';
  document.getElementById('chunkSize').style.display = 'none';  
  document.getElementById('piperRegion').disabled = false;     

}

function openaiTabs(){
  openaiTabBtn.classList.add('active');
  piperTabBtn.classList.remove('active');
  openaiTabContent.classList.add('active');
  piperTabContent.classList.remove('active');
}

function openpiperTabs(){  
  piperTabBtn.classList.add('active');
  openaiTabBtn.classList.remove('active');
  piperTabContent.classList.add('active');
  openaiTabContent.classList.remove('active');
}

// Get dialog elements
const addVoiceButton = document.getElementById('addVoice');

const editVoiceButton = document.getElementById('editVoice');
const removeVoiceButton = document.getElementById('removeVoice');
const addVoiceDialog = document.getElementById('addVoiceDialogOverlay');
const okButton = document.getElementById('okButton');
const cancelButton = document.getElementById('cancelButton');

// Show the dialog when "Add Voice" button is clicked
addVoiceButton.addEventListener('click', () => {
  
  resetPopupVisibility();
  addVoiceDialog.style.display = 'block'; // Show dialog

});

let webGPUAvailableCache = null;
async function isWebGPUAvailable() {
  if (webGPUAvailableCache !== null) return webGPUAvailableCache;

  let available = false;
  try {
    if (navigator.gpu) {
      const adapter = await navigator.gpu.requestAdapter();
      available = adapter !== null;
    }
  } catch {
    available = false;
  }

  webGPUAvailableCache = available;
  return available;
}

async function isModelCached(url) {
  try {
    const dbs = await indexedDB.databases();
    if (!dbs.some((d) => d.name === "model-cache")) return false;

    const db = await new Promise((res, rej) => {
      const req = indexedDB.open("model-cache");
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });

    try {
      if (!db.objectStoreNames.contains("models")) return false;

      const value = await new Promise((res, rej) => {
        const req = db.transaction("models").objectStore("models").get(url);
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      });

      // Adjust to match what you store
      const size = value?.size ?? value?.byteLength ?? value?.data?.size ?? 0;
      return size > 0;
    } finally {
      db.close();
    }
  } catch {
    return false;
  }
}

async function checkifneedsdonload(){

  var selectElement = document.getElementById("voice");
  var index = selectElement.value;
  var selectedOption = selectElement.querySelector(`option[value="${index}"]`);
  var voiceName = selectedOption?.realName;
  if (voiceName == null) return;

  const existingIndex = onnxVoiceList.findIndex(v => v.voiceName === voiceName);
  if (existingIndex !== -1) {
    if (voiceName.toLowerCase().startsWith("onnx")) {
      //let data = onnxVoiceList[existingIndex];
      
      let data;
      if (onnxVoiceList && onnxVoiceList[existingIndex] ){ 
        data = { ...onnxVoiceList[existingIndex] };
      }
      
      const needsDownload = data?.needsDownload === true;
      const isOneOfAKind = data?.oneOfAKind === true;

      const hasValidPaths =
        typeof data?.onnxPath === "string" &&
        data.onnxPath.toLowerCase().endsWith(".onnx") &&
        typeof data?.jsonPath === "string" &&
        data.jsonPath.toLowerCase().endsWith(".json");

        const isTilCpu = data?.jsonPath?.trim().toLowerCase() == "none:til";
    

      if (needsDownload && (isOneOfAKind || hasValidPaths || isTilCpu  ) ) {

          if ( voiceName === "Onnx - Af heart WASM (beta)" && await isWebGPUAvailable() ) {
            const modelUrl = "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx";
            
            data.onnxPath = "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx";
            data.jsonPath = "skip"; 

            if (await isModelCached(modelUrl)) {
              return;
            }
          }

          if( isTilCpu ){
            if (await isModelCached(data?.onnxPath)) {
              return;
            }
          }
        
        progressDialog.init( { action: 'downloadVoice', onnxVoiceList:data, voiceIndex:existingIndex } );

        //if (!confirm(`Download "${selectedOption.realName}" voice?`)) return;
        //chrome.runtime.sendMessage({ action: 'downloadVoice', onnxVoiceList:data, voiceIndex:existingIndex });
      } 
    }
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ReadXDB', 1);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('messages')) {
        db.createObjectStore('messages');
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function deleteFiles(filenames) {
  const db = await openDatabase();
  const tx = db.transaction('messages', 'readwrite');
  const store = tx.objectStore('messages');
  console.log(filenames);
  
  for (const filename of filenames) {
    store.delete(filename);
  }
  await tx.complete; // Changed from tx.done to tx.complete
  db.close();
}

const PROTECTED_TIL_URL =
  "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx";

async function deleteCachedModel(url) {
  if (!url || url.trim() === PROTECTED_TIL_URL) return;

  const dbs = await indexedDB.databases();
  if (!dbs.some((d) => d.name === "model-cache")) return;

  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("model-cache");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  try {
    if (!db.objectStoreNames.contains("models")) return;

    await new Promise((resolve, reject) => {
      const tx = db.transaction("models", "readwrite");
      tx.objectStore("models").delete(url);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

editVoiceButton.addEventListener('click', () => {
  
  var addvoicecaption = document.getElementById("addvoicecaption");
  addvoicecaption.innerText = currentTranslations.edit_voice_tooltip;//"Edit Voice";

  var selectElement = document.getElementById("voice");
  var index = selectElement.value;
  var selectedOption = selectElement.querySelector(`option[value="${index}"]`);
  var voiceName = selectedOption?.realName;
  if (voiceName == null) return;

  const existingIndex = onnxVoiceList.findIndex(v => v.voiceName === voiceName);
  if (existingIndex !== -1) {

    const piperTabBtn = document.getElementById('piperTabBtn');
    const openaiTabBtn = document.getElementById('openaiTabBtn');
    const piperTabContent = document.getElementById('piperTabContent');
    const openaiTabContent = document.getElementById('openaiTabContent');

    if (voiceName.toLowerCase().startsWith("onnx")) {
      openpiperTabs();
      let data = onnxVoiceList[existingIndex];

      // Populate the fields with the existing data
      document.getElementById('piperVoiceName').value = data.voiceName.substring(7);
      document.getElementById('onnxPath').value = data.onnxPath;
      document.getElementById('jsonPath').value = data.jsonPath;
      document.getElementById('piperRegion').value = data.region;
      document.getElementById('piperModel').value = data.readtype;

      if (data.jsonPath.trim().startsWith("{")) {

        document.getElementById('piperTabBtn').textContent = "Kokoro Voice";

        const voices = [
          "af_heart", "af_alloy", "af_aoede", "af_bella", "af_jessica", "af_kore",
          "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky", "am_adam",
          "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx",
          "am_puck", "am_santa", "bf_alice", "bf_emma", "bf_isabella", "bf_lily",
          "bm_daniel", "bm_fable", "bm_george", "bm_lewis"
        ];
      
        document.getElementById('jsonPathLabel').style.display = 'none';
        document.getElementById('jsonPath').style.display = 'none';
      
        let kokoroJsonData = JSON.parse(data.jsonPath);
      
        document.getElementById('voiceDropdownLabel').style.display = 'block';
        document.getElementById('voiceDropdown').style.display = 'block';
        document.getElementById('chunkSizeLabel').style.display = 'block';
        document.getElementById('chunkSize').style.display = 'block';
        document.getElementById('piperRegion').disabled = true;
        document.getElementById('piperRegion').value = 'en';

      
        const voiceDropdown = document.getElementById('voiceDropdown');
        const chunkSizeInput = document.getElementById('chunkSize');
        const jsonPathInput = document.getElementById('jsonPath');
      
        chunkSizeInput.value = kokoroJsonData.chunkSize;
      
        voiceDropdown.innerHTML = '';
        voices.forEach(voice => {
          const option = document.createElement('option');
          option.value = voice;
          option.textContent = voice;
          if (voice === kokoroJsonData.voice) option.selected = true;
          voiceDropdown.appendChild(option);
        });
      
        voiceDropdown.addEventListener('change', () => {
          kokoroJsonData.voice = voiceDropdown.value;
          jsonPathInput.value = JSON.stringify(kokoroJsonData);
        });
      
        chunkSizeInput.addEventListener('input', () => {
          kokoroJsonData.chunkSize = parseInt(chunkSizeInput.value, 10);
          jsonPathInput.value = JSON.stringify(kokoroJsonData);
        });
      
      } else {
        resetPopupVisibility( true );
      }
      
      


    }else{
      openaiTabs();
      let data = onnxVoiceList[existingIndex];

      // Populate the fields with the existing data
      document.getElementById('openaiVoiceName').value = data.voiceName.substring(9);;
      document.getElementById('openaiServer').value = data.aiserver;
      document.getElementById('openaiParams').value = data.aiparams;
      document.getElementById('openaiKey').value = data.aikey;
      document.getElementById('openaiModel').value = data.readtype;

      

    }  

    addVoiceDialog.style.display = 'block'; // Show dialog
  }
});

removeVoiceButton.addEventListener('click', () => {
  
  var selectElement = document.getElementById("voice");
  var selectedIndex = selectElement.value;
  var selectedOption = selectElement.querySelector(`option[value="${selectedIndex}"]`);
  var name = selectedOption?.realName;
  if (name == null) return;

  if( ! (name.toLowerCase().startsWith("onnx") ||  name.toLowerCase().startsWith("remote")) ){
    return;
  }  

  const voiceEntry = onnxVoiceList[selectedIndex];
  if (!voiceEntry) return;

  // Prevent deleting the built-in voice that uses til_af_heart_durations.onnx
  if (voiceEntry.dontRemoveFromList && voiceEntry.onnxPath?.trim() === PROTECTED_TIL_URL) {
    return;
  }

  const isTil = voiceEntry.jsonPath?.trim().toLowerCase() === "none:til";
  const pairs = isTil
    ? []
    : [voiceEntry.voiceName + ".json", voiceEntry.voiceName + ".onnx"];

  // open custom dialog instead of confirm
  progressDialog.init({
    action: 'deleteVoice',
    pairs: pairs,
    modelUrl: isTil ? voiceEntry.onnxPath : null,
    selectedIndex: Number(selectedIndex),
    realName: selectedOption.realName
  });


});

// Close the dialog when "Cancel" button is clicked
cancelButton.addEventListener('click', () => {

  const fields = ['piperVoiceName', 'onnxPath', 'jsonPath', 'piperRegion','openaiVoiceName', 'openaiServer', 'openaiParams', 'openaiKey'];
  fields.forEach(id => document.getElementById(id).value = '');

  addVoiceDialog.style.display = 'none'; // Hide dialog
});

// Handle "OK" button click (you can add further functionality here)
okButton.addEventListener('click', () => {


  const isPiperActive = piperTabBtn.classList.contains('active');
  
  if (isPiperActive) {
    let voiceName = document.getElementById('piperVoiceName').value;
    let onnxPath = document.getElementById('onnxPath').value;
    let jsonPath = document.getElementById('jsonPath').value;
    const region = document.getElementById('piperRegion').value;
    const readtype = document.getElementById('piperModel').value;

    if (voiceName && onnxPath && jsonPath && region ) {
      // Perform the action to add the voice here
      voiceName = "Onnx - " + voiceName;

      //onnxVoiceList.push({ voiceName, onnxPath, jsonPath, region });
      const existingIndex = onnxVoiceList.findIndex(v => v.voiceName === voiceName);
      const isNew = existingIndex === -1;

      if (!isNew) {
        let needsDownload = onnxVoiceList[existingIndex]?.needsDownload ?? false;
        let dontRemoveFromList = onnxVoiceList[existingIndex]?.dontRemoveFromList ?? false;

        if( dontRemoveFromList ){
          onnxPath = onnxVoiceList[existingIndex].onnxPath;
          if( onnxVoiceList[existingIndex]?.oneOfAKind !== true ){
            jsonPath = onnxVoiceList[existingIndex].jsonPath;
          }
        }

        onnxVoiceList[existingIndex] = {
          ...onnxVoiceList[existingIndex],
          voiceName,
          onnxPath,
          jsonPath,
          region,
          readtype,
          needsDownload,
          dontRemoveFromList
        };
      } else {
        onnxVoiceList.push({ voiceName, onnxPath, jsonPath, region, readtype, needsDownload:true });
      }

      if (isNew) {
        // 1. Set the target for the UI reload
        g_voiceName = regexEscape(voiceName);
        chrome.storage.local.set({ 
          voiceName: g_voiceName,
          onnxVoiceList: onnxVoiceList 
        });
        variablesAreloaded();

      }else{    
        setTimeout(function () {
          saveOnChange();
        }, 250);
      }

      setTimeout(function () {
        checkifneedsdonload();
      }, 250);

      const fields = ['piperVoiceName', 'onnxPath', 'jsonPath', 'piperRegion','openaiVoiceName', 'openaiServer', 'openaiParams', 'openaiKey'];
      fields.forEach(id => document.getElementById(id).value = '');

      addVoiceDialog.style.display = 'none'; // Hide dialog after submitting
    } else {
      alert('Please fill in all fields.');
    }
  }else{
    let voiceName = document.getElementById('openaiVoiceName').value;
    const aiserver = document.getElementById('openaiServer').value;
    const aiparams = document.getElementById('openaiParams').value;
    const aikey = document.getElementById('openaiKey').value;
    const readtype = document.getElementById('openaiModel').value;

    if (voiceName && aiserver && aiparams ) {
      voiceName = "Remote - " + voiceName;
      //onnxVoiceList.push({ voiceName, aiserver, aiparams, aikey });
      const existingIndex = onnxVoiceList.findIndex(v => v.voiceName === voiceName);
      const isNew = existingIndex === -1;

      if (!isNew) {
        onnxVoiceList[existingIndex] = { voiceName, aiserver, aiparams, aikey, readtype };
      } else {
        onnxVoiceList.push({ voiceName, aiserver, aiparams, aikey, readtype });
      }

      if (isNew) {
        // 1. Set the target for the UI reload
        g_voiceName = regexEscape(voiceName);
        chrome.storage.local.set({ 
          voiceName: g_voiceName,
          onnxVoiceList: onnxVoiceList 
        });
        variablesAreloaded();

      }else{    
        setTimeout(function () {
          saveOnChange();
        }, 250);
      }

      const fields = ['piperVoiceName', 'onnxPath', 'jsonPath', 'piperRegion','openaiVoiceName', 'openaiServer', 'openaiParams', 'openaiKey'];
      fields.forEach(id => document.getElementById(id).value = '');

      addVoiceDialog.style.display = 'none'; // Hide dialog after submitting
    }else{
      alert('Please fill in all fields.');
    }

  }


});

function debounce(func, timeout = 500) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(this, args);
    }, timeout);
  };
}

var c = document.getElementById("c");
var ctx = c.getContext("2d");

c.height = 1080 * 0.56; //window.innerHeight;

c.width = 1920 * 0.56; //window.innerWidth;

var chinese = "田由甲申甴电甶男甸甹町画甼甽甾甿畀畁畂畃畄畅畆畇畈畉畊畋界畍畎畏畐畑";

chinese = chinese.split("");

var font_size = 10;
var columns = c.width / font_size;
var drops = [];
var erase = [];
var redLine = -1;

for (var x = 0; x < columns; x++) {
  drops[x] = c.height;
  erase[x] = c.height;
}

function draw() {
  // Fade old trails toward transparent instead of painting white over them
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = "source-over";

  ctx.font = font_size + "px arial";
  for (var i = 0; i < drops.length; i++) {
    if (checkDrops(drops[i])) {
      drops[i] = 0;
    }
    if (drops[i] < c.height && checkDrops(erase[i]) && drops[i] > 20) {
      erase[i] = 0;
    }

    var text = chinese[Math.floor(Math.random() * chinese.length)];
    ctx.fillStyle = "#BDBDE9";
    ctx.fillText(text, i * font_size, drops[i] * font_size);
    drops[i]++;

    // Erase the tail with a transparent square instead of a white one
    ctx.clearRect(i * font_size, erase[i] * font_size, font_size, font_size);
    erase[i]++;
  }
}

function checkDrops(e) {
  return e * font_size > c.height && Math.random() > 0.975;
}

var interV = 0;

function startIt() {
  if (interV == 0) {
    interV = setInterval(draw, 66);
  }
}

function stopIt() {
  if (interV != 0) {
    clearInterval(interV);
    interV = 0;
  }
}

//ctx.fillStyle = "rgba(255, 255, 255, 1.0)";
//ctx.fillRect(0, 0, c.width, c.height);
