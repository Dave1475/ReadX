var firstLoadShouldSaveName = false;

let lastSaved = {};   // top level, outside the function

function legacyStorageData() {
  chrome.storage.sync.get(
    {
      voiceIndex: "10",
      voiceName: "Microsoft Aria",
      voiceSeed: 100,
      replaceStr: "",
      divhilight: false,
      yhighlightonly: true,
      clickValue: true,
      slideValue: true,
      audoHideOnMobile: false,
      dragsizeValue: "30",
      continousValue: true,
      spacebarValue: true,
      autoscrollValue: true,
      longestWord: "",
      lastMaxSpeed: 200,
      useDoubleClick: true,
      rescan: false,
    },
    function (items) {
      if (items.voiceName != "Microsoft Aria") {
        loadItems(items);
        setTimeout(function () {
          save_options();
        }, 1000);
      }
    }
  );
}

function periodicSaveIfNeeded() {
  try {
    if (!myCodeMirror) {
      clearInterval(periodicSaveInterval);
      return;
    }

    if (myCodeMirror.getScroll().clientHeight <= 0) return;
    const scan = JSON.stringify([myCodeMirror.getScroll(), myCodeMirror.getFolds()]);
    if (lastScan != "" && lastScan != scan) {
      save_options();
    }
    lastScan = scan;
  } catch (ex) {
    clearInterval(periodicSaveInterval);
  }
}

// Saves options to chrome.storage
function save_options() {
  var markLocations = myCodeMirror?.getFolds() ?? [];
  
  var selectElement = document.getElementById("voice");
  var index = selectElement.value;
  var selectedOption = selectElement.querySelector(`option[value="${index}"]`);
  var name = regexEscape( selectedOption?.realName ?? regexUnescape(g_voiceName));
  loadLanguageTranslation(name);

  if (name.includes("WebGPU") || name.startsWith("Remote") ) {
    chrome.runtime.sendMessage({ type: "setCondition", value: true });
  }else{
    chrome.runtime.sendMessage({ type: "setCondition", value: false });
  }

  var speed = document.getElementById("speed").value;
  //var replace = document.getElementById("replace").value;
  var replace = myCodeMirror?.getValue();
  var spacetoplay = document.getElementById("txtspacebartoplay").value;
  var autoplay = document.getElementById("txtautoplay").value;
  var highlightonly = document.getElementById("highlightonly").checked;
  var highlight = document.getElementById("highlight").checked;
  var click = document.getElementById("click").checked;
  var slide = document.getElementById("slide").checked;
  var audoHide = document.getElementById("audoHide").checked;
  var dragsize = document.getElementById("dragsize").value;
  var continous = document.getElementById("continous").checked;
  var spacebar = document.getElementById("spacebar").checked;
  var autoscroll = document.getElementById("autoscroll").checked;
  var useDoubleClick = document.getElementById("double").checked;
  var listenForShiftKey = document.getElementById("shiftModifier").checked
  var rescan = document.getElementById("rescan").checked;
  const shown = myCodeMirror?.getScroll().clientHeight > 0;
  var CMtopPos = shown ? myCodeMirror.getTopPos() : undefined;

  const current = {
      voiceIndex: index,
      voiceName: name,
      voiceSeed: speed,
      replaceStr: replace,
      spacetoplay: spacetoplay,
      autoplay: autoplay,
      divhilight: highlight,
      yhighlightonly: highlightonly,
      clickValue: click,
      slideValue: slide,
      audoHideOnMobile: audoHide,
      dragsizeValue: dragsize,
      continousValue: continous,
      spacebarValue: spacebar,
      autoscrollValue: autoscroll,
      longestWord: longestWord,
      highlightColor: highlightColor,
      myBackgroundColor: myBackgroundColor,
      lastMaxSpeed: lastMaxSpeed,
      useDoubleClick: useDoubleClick,
      listenForShiftKey:listenForShiftKey,
      rescan: rescan,
      CMtopPos: CMtopPos,
      markLocations,
      onnxVoiceList: onnxVoiceList,
  };

  const changed = {};
  for (const [key, value] of Object.entries(current)) {
    const json = JSON.stringify(value);
    if (json !== undefined && json !== lastSaved[key]) {
      changed[key] = value;
      lastSaved[key] = json;
    }
  }

  if (Object.keys(changed).length === 0) return;

  chrome.storage.local.set( changed, function () {
      // Update status to let user know options were saved.
      var status = document.getElementById("status");
      status.textContent = "";
      sendMessageToBackground("readx save update");
      setTimeout(function () {
        status.textContent = "";
      }, 750);
    }
  );
}

let noVoiceTimer = null;
let noVoiceWarned = false;
let noVoiceActive = false; // true once we know the saved voice isn't available

function scheduleNoVoiceCheck() {
  // Restart the countdown every time the dropdown is rebuilt
  clearTimeout(noVoiceTimer);

  noVoiceTimer = setTimeout(() => {
    const select = document.getElementById("voice");
    if (select.value !== "-1") return; // a real voice is selected

    // Blank only the visible text. Keep realName, so saving doesn't store ""
    select.options[select.selectedIndex].text = "";

    // No voice to take a language from, so translate the UI to the browser's
    noVoiceActive = true;
    loadLanguageTranslation(g_voiceName);

    if (!noVoiceWarned) {
      noVoiceWarned = true;
      showNoVoiceDialog();
    }
  }, noVoiceWarned ? 0 : 5000);
}

let closeNoVoiceDialog = () => {};
let refreshNoVoiceText = () => {};

function showNoVoiceDialog() {
  const { container, dialogMessage, dialogHeader, btnYes, btnNo } = progressDialog.elements;
  const box = container[0];
  const select = document.getElementById("voice");
  if (box.style.display === "block") return; // don't take over a download/delete dialog

  let yesLabel = btnYes.textContent;
  // The element is shared with the download/delete dialogs, so the key is temporary
  const originalKey = dialogMessage.dataset.i18n;
  dialogMessage.dataset.i18n = "dialogs.no_voice_selected";

  refreshNoVoiceText = () => {
    // remember the newly translated label so closing restores it
    if (btnYes.textContent !== "OK") yesLabel = btnYes.textContent;
    dialogHeader.textContent = "";
    const key = dialogMessage.dataset.i18n;
    dialogMessage.textContent =
      getString(translations?.[currentlyTranslatedLang], key) ??
      getString(translations?.["English"], key) ??
      "No voice is selected. Please choose one from the Voice list.";
    btnYes.textContent = "OK";
  };
  refreshNoVoiceText();
  dialogMessage.style.fontSize = "15px";
  btnNo.style.display = "none";

  box.style.animation = "none";
  box.style.backgroundColor = "";
  box.style.border = "4px solid red";
  box.style.display = "block";
  box.style.borderColor = "#f3716d"; // final color after the fade
  const blink = box.animate(
    [
      { borderColor: "transparent", easing: "ease-in-out" },
      { borderColor: "#f3716d", easing: "ease-in-out" },
      { borderColor: "transparent", easing: "ease-in-out" },
      { borderColor: "#f3716d" }
    ],
    { duration: 3000 }
  );


  const onOk = (e) => {
    e.stopImmediatePropagation(); // keep startDownload from running
    closeNoVoiceDialog();
  };

  closeNoVoiceDialog = () => {
    blink.cancel();
    box.style.border = "";
    box.style.display = "none";
    if (originalKey) dialogMessage.dataset.i18n = originalKey;
    else delete dialogMessage.dataset.i18n;
    btnYes.textContent = yesLabel;
    btnNo.style.display = "";
    btnYes.removeEventListener("click", onOk, true);
    select.removeEventListener("change", closeNoVoiceDialog, true);
    closeNoVoiceDialog = () => {};
    refreshNoVoiceText = () => {};
    dialogMessage.style.fontSize = ""; // so download dialogs keep their normal size

  };

  btnYes.addEventListener("click", onOk, true);
  // Close before the existing change handler can open a download dialog
  select.addEventListener("change", closeNoVoiceDialog, true);
}

function loadLangList() {
  const hasVoiceIndex = selectVoice(g_voiceName);
  g_voiceIndex = hasVoiceIndex;

  if (hasVoiceIndex == -1) {
    const select = document.getElementById("voice");
    const displayName = regexUnescape(g_voiceName);

    const placeholder = document.createElement("option");
    placeholder.value = "-1";
    placeholder.text = displayName;
    placeholder.realName = displayName;
    placeholder.selected = true;
    placeholder.disabled = true;
    placeholder.hidden = true;
    select.appendChild(placeholder);
    setLongestWord(displayName);
  }

  var j = 0;
  for( let i = 0 ; i < onnxVoiceList.length; i++){
    option = addVoiceTolist( j, onnxVoiceList[i].voiceName );
    if (j == g_voiceIndex) {
      option.selected = "true";
      loadLanguageTranslation(g_voiceName);
    }
    j++;
  }

  for (let i = 0; i < voices.length; i++) {
    option = addVoiceTolist(j, voices[i].name);
    if (j == g_voiceIndex) {
      option.selected = "true";
      loadLanguageTranslation(g_voiceName);

      if( firstLoadShouldSaveName ){
        firstLoadShouldSaveName = false;
        chrome.storage.local.set({ voiceName: regexEscape(option.realName) });
      }
    }
    j++;
  }
  
  document.getElementById("body").style.visibility = "visible";

  if (hasVoiceIndex >= 0) {
    noVoiceActive = false;
    closeNoVoiceDialog();
  }
  scheduleNoVoiceCheck(); // new

  return hasVoiceIndex >= 0;
}

function loadLanguageTranslation(voiceListName) {
  const noVoice = noVoiceActive && document.getElementById("voice").value === "-1";
  const lang = noVoice
    ? detectLocaleLanguage() || "English"
    : detectLanguage(voiceListName);
  const strings = translations[lang] || translations["English"];
  if ( progressDialog && progressDialog.elements.data.action === "deleteVoice" ){
    progressDialog.cancelDownload();
  }
  
  if( lang == currentlyTranslatedLang ){
    return;
  }
  currentlyTranslatedLang = lang;
  
  // Set lang attribute for CSS targeting
  const langAttrMap = {
    "Japanese":          "ja",
    "Korean":            "ko",
    "Cantonese (HK)":    "zh-HK",
    "Mandarin (Taiwan)": "zh-TW",
    "Mandarin (China)":  "zh-CN",
  };
  document.documentElement.lang = langAttrMap[lang] || "en";

  // Translate text content
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const value = getString(strings, key);
    if (value !== undefined) {
      el.textContent = value;
      currentTranslations[key] = value; // store current value
    }
  });

  // Translate tooltips
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const key = el.dataset.i18nTitle;
    if (strings[key] !== undefined) {
      el.title = strings[key];
      currentTranslations[key] = strings[key]; // store current value
    }
  });

  // Translate placeholders
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (strings[key] !== undefined) {
      el.placeholder = strings[key];
      currentTranslations[key] = strings[key]; // store current value
    }
  });

  currentTranslations["replace_placeholder"] =  strings["replace_placeholder"];
  currentTranslations.hints = strings.hints || {};
  // Dialog strings are read from here, so don't rely on an element carrying the key
  for (const key of ["download_voice", "download_selected_voice"]) {
    currentTranslations[key] = strings[key] ?? translations["English"]?.[key];
  }
  currentTranslations["delete_voice"] =  strings["delete_voice"];
  currentTranslations["confirm_delete_voice"] =  strings["confirm_delete_voice"];


  myCodeMirror?.setPlaceholder(currentTranslations.replace_placeholder);

  if (progressDialog) {
    progressDialog.refreshText( false );
  }
  
  refreshNoVoiceText(); // new

  // modify the iframe here.
  updateReadme(lang);

}

async function updateReadme(lang) {

  let safelang = lang.toLowerCase().replace(/[()]/gm,'');
  
  const iframe = document.querySelector(".right-element iframe");
  const doc = iframe.contentDocument || iframe.contentWindow.document;

  const res = await fetch(chrome.runtime.getURL(`readmelangs/${safelang}.html`));
  const html = await res.text();

  const temp = document.createElement("div");
  temp.innerHTML = html;


  const contentlist = ["#guide-content", "#translated-content"];
  for( let i = 0; i < contentlist.length; i++){
      const source = temp.querySelector( contentlist[i] );
      const target = doc.querySelector(contentlist[i]);
      if (source && target) {
        target.innerHTML = source.innerHTML;
      }
  }


}

function sendMessageToBackground(message) {
  chrome.runtime.sendMessage({ greeting: message }, (result) => {
    if (!chrome.runtime.lastError) {
    } else {
      console.log(chrome.runtime.lastError.message);
    }
  });
}

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  let message = request.msg;


  if (message && message != undefined && message.match(/failed to download model/gim)) {
    progressDialog.downloadError("Failed to download model");
    setTimeout(function() {
      // Your function code here
      progressDialog.cancelDownload();
    }, 3000); // 3000 milliseconds = 3 seconds

  }
  if (message && message != undefined && message.match(/download progress/gim)) {

    
    let subject = request.data?.subject;
    let percentComplete = subject?.percentComplete;
    let skip = subject?.skip;
    let voiceIndex = subject?.voiceIndex;
    let espeakVoice = subject?.espeakVoice;
    let errorMessage = subject?.errorMessage?.error  || "";

    let delayMultiplier = 1;
    if (errorMessage) delayMultiplier = 5;

    if( percentComplete == 101 ){


      progressDialog.downloadComplete(errorMessage);

      if( onnxVoiceList[voiceIndex] ){
        !skip && (onnxVoiceList[voiceIndex].needsDownload = false);
        onnxVoiceList[voiceIndex].region = espeakVoice;
      }
      
      let selectedIndex = document.getElementById("voice").value;
      let selectElement = document.getElementById("voice");
      let selectedOption = selectElement.options[selectedIndex];
      //g_voiceName = selectedOption.realName;
      g_voiceName = regexEscape( selectedOption.realName );
      chrome.storage.local.set({ 
        voiceName: g_voiceName,
        //onnxVoiceList: onnxVoiceList 
      });
      delete lastSaved.voiceName;

      //hide the dialog
      hideprogressDialogAfterDelay(delayMultiplier);
    }

    if( percentComplete == 404 ){
      progressDialog.downloadError("Failed to save model. \n" + errorMessage);

      //hide the dialog
      hideprogressDialogAfterDelay(delayMultiplier);
    }

   
    let fileIndex = subject?.fileIndex;
    let downloaded = subject?.downloaded;
    let total = subject?.total;
    if( percentComplete <= 100 ){

      if( progressDialog && ! progressDialog?.listenersAdded ){  
        progressDialog.init( { action: 'downloadVoice', onnxVoiceList:null, voiceIndex:null } );
          // Hide confirmation dialog
          progressDialog.elements.confirmation.style.display = 'none';
          // Show progress container
          progressDialog.elements.progress.style.display = 'block';
      }

      progressDialog.updateProgress(percentComplete, downloaded, total, fileIndex);
    }

    if( percentComplete == 100 ){
      progressDialog.downloadComplete();
    }

  }


});

function getTabUrl() {
  var query = { active: true, currentWindow: true };
  chrome.tabs.query(query, callback);
}

function callback(tabs) {
  var currentTab = tabs[0];
  console.log(currentTab.url);
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  document.getElementById("save").style.display = "none";

  var toggleBtn = document.getElementById("toggle");
  toggleBtn.style.width = "32px";
  toggleBtn.style.height = "32px";
  toggleBtn.addEventListener("click", function () {
    sendMessageToBackground("readx toggle");
    if (toggleBtn.checked == true) {
      startIt();
    } else {
      stopIt();
    }
  });

  //tab switching
  document.getElementById("first").addEventListener("click", openTab);
  document.getElementById("second").addEventListener("click", openTab);
  //tab select functions
  document.getElementById("btnspacebartoplay").addEventListener("click", select);
  document.getElementById("btnautoplay").addEventListener("click", select);

  //speed slider
  document.getElementById("speed").addEventListener("input", function () {
    document.getElementById("mySpeedValue").textContent = this.value / 100;
  });
  //drag to read slider value
  document.getElementById("dragsize").addEventListener("input", function () {
    document.getElementById("dragsizeValue").textContent = this.value;
    rescaleSpeechCircle(this.value);
  });

  //drag to read slider change refresh ui
  document.getElementById("slide").addEventListener("change", function () {
    redoUI();
  });

  function select(e) {
    sendMessageToBackground("readx select " + e.target.name);
    window.close();
  }

  function openTab(e) {
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
    }
    document.getElementById(e.target.name).style.display = "block";

    let tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
      tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    e.currentTarget.className += " active";
  }

  chrome.storage.local.get({ onOff: "on" }, function (data) {
    if (data.onOff === "on") {
      toggleBtn.checked = true;
      startIt();
    } else {
      toggleBtn.checked = false;
      stopIt();
    }
  });




const localeVoiceMapEdge = {
  "de":    "German",
  "es":    "Spanish",
  "fr":    "French",
  "hi":    "Hindi",
  "id":    "Indonesian",
  "it":    "Italian",
  "ja":    "Japanese",
  "ko":    "Korean",
  "nl":    "Dutch",
  "pl":    "Polish",
  "pt":    "Portuguese",
  "ru":    "Russian",
  "zh-CN": regexEscape("Chinese (Mainland)"),
  "zh-HK": "Cantonese",
  "zh-TW": "Taiwan",
};

const localeVoiceMapGoogle = {
  "de":    "Deutsch",
  "es":    "español",
  "fr":    "français",
  "hi":    "हिन्दी",
  "id":    "Bahasa Indonesia",
  "it":    "italiano",
  "ja":    "日本語",
  "ko":    "한국의",
  "nl":    "Nederlands",
  "pl":    "polski",
  "pt":    "português",
  "ru":    "русский",
  "zh-CN": "中国大陆",
  "zh-HK": "香港",
  "zh-TW": "臺灣",
};

const locale = chrome?.i18n?.getUILanguage?.() || navigator.language || "en";
const lookupKey = locale.startsWith("zh") ? locale : locale.split("-")[0];
const isEdge = /Edg/.test(navigator.userAgent);

const map = isEdge ? localeVoiceMapEdge : localeVoiceMapGoogle;
let tmpVoiceHolder = map[lookupKey] || (isEdge ? "Microsoft Aria Online" : "English");

  // Use default value color = 'red' and likesColor = true.
  chrome.storage.local.get(
    {
      voiceIndex: "10",
      voiceName: tmpVoiceHolder,
      voiceSeed: 100,
      replaceStr: "",
      spacetoplay: "",
      autoplay: "",
      divhilight: false,
      yhighlightonly: true,
      clickValue: true,
      slideValue: true,
      audoHideOnMobile: false,
      dragsizeValue: "30",
      continousValue: true,
      spacebarValue: true,
      autoscrollValue: true,
      longestWord: "",
      highlightColor: "yellow",
      myBackgroundColor: "#AECBFA",
      lastMaxSpeed: 200,
      useDoubleClick: true,
      listenForShiftKey: false,
      playPauseShortcutKey: "",
      rescan: false,
      CMtopPos: 0,
      markLocations: null,
      onnxVoiceList: [
        { voiceName:"Onnx - Af heart WASM (beta)",
        onnxPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx", 
        jsonPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx.json", 
        region:"en-us", 
        readtype:"readsentences", 
        needsDownload:true, dontRemoveFromList:true },  
        {
        voiceName:"Onnx - GlaDOS WASM (beta)",
        onnxPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx", 
        jsonPath:"https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx.json", 
        region:"en-us", 
        readtype:"readsentences", 
        needsDownload:true, dontRemoveFromList:true },  
        {
        voiceName:"Onnx - Kokoro WebGPU (beta)",
        onnxPath:"https://huggingface.co/onnx-community/Kokoro-82M-ONNX/resolve/main/onnx/model.onnx", 
        jsonPath:`{"voice":"af_heart", "chunkSize":140}`, 
        region:"en-us", 
        readtype:"readsentences", 
        needsDownload:true, dontRemoveFromList:true, oneOfAKind:true },
        {
        voiceName: "Onnx - Reader Kokoro 8M US English (CPU)",
        onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx",
        // not read by tts-worker, but popup.js needs an http...json value to route it correctly
        jsonPath: "None:TIL",
        region: "en-us",
        readtype: "readsentences",
        needsDownload: true,   // tts-worker downloads and caches it on first use
        dontRemoveFromList: true
        }
      ]
    },
    function (items) {
      if (items.voiceName === tmpVoiceHolder) {
        firstLoadShouldSaveName = true;
      }
      loadItems(items);
      /*if ( items.voiceName == "Microsoft Aria") {
        legacyStorageData();
      }*/
    }
  );
}

function loadItems(items) {

  let toAdd = {
    voiceName: "Onnx - Kokoro WebGPU (beta)",
    onnxPath: "https://huggingface.co/onnx-community/Kokoro-82M-ONNX/resolve/main/onnx/model.onnx",
    jsonPath: `{"voice":"af_heart", "chunkSize":140}`,
    region: "en-us",
    readtype: "readsentences",
    needsDownload: true,
    dontRemoveFromList: true,
    oneOfAKind: true
  };

  // Check inside items.onnxVoiceList
  const alreadyExists = items.onnxVoiceList?.some(item => item.oneOfAKind === true);
  if (!alreadyExists) {
    items.onnxVoiceList.push(toAdd);
  }


  const cpuVoiceName = "Onnx - Reader Kokoro 8M US English (CPU)";
  if (!items.onnxVoiceList.some(v => v.voiceName === cpuVoiceName)) {
    items.onnxVoiceList.splice(3, 0, {   // 4th position
      voiceName: cpuVoiceName,
      onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx",
      jsonPath: "None:TIL",
      region: "en-us",
      readtype: "readsentences",
      needsDownload: true,
      dontRemoveFromList: true
    });
    chrome.storage.local.set({ onnxVoiceList: items.onnxVoiceList });
  }

  onnxVoiceList = items.onnxVoiceList;

  document.getElementById("speed").max = items.lastMaxSpeed;

  myBackgroundColor = items.myBackgroundColor;
  highlightColor = items.highlightColor;
  longestWord = items.longestWord;
  g_voiceIndex = items.voiceIndex;
  g_voiceName = items.voiceName;
  g_rate = items.voiceSeed;
  document.getElementById("mySpeedValue").textContent = g_rate / 100;
  document.getElementById("speed").value = g_rate;

  document.getElementById("dragsizeValue").textContent = items.dragsizeValue;
  document.getElementById("dragsize").value = items.dragsizeValue;

  document.getElementById("replace").placeholder = "Replace spoken words.\n\nExample:\nthat're=>that are\nJan.=>January\n\nOr with RegEx\nRegEx=>that[\\u2018\\u2019']re=>that are\nRegEx=>\\bJan\\.\=>January";

  const hintHelp = {
    "#domain:all": "Limits the rules below to a site.\nExample: #domain:spacebattles.com\nUse #domain:all for every site.",
    "#voice:": "Override the voice for this domain.\nPartial name match is fine.",
    "#listOfVoices:": "Voices to rotate through, e.g. for comment pages.\nExample: #listOfVoices:united states, australia",
    "#listOfLocales:": "Languages/locales for the voice rotation.\nExample: #listOfLocales:english",
    "#attributeName:": "HTML attribute that identifies comment blocks.\nUse with #attributeValue:\nExample: #attributeName:class",
    "#attributeValue:": "Value that attribute must contain.\nUse lowercase.\nExample: #attributeValue:username",
    "#removeNicknames:yes": "yes/no\nStrip usernames before reading each comment.",
    "#dynamicContent:yes": "yes/no\nDetect dynamically added content.",
    "#detectPageChanges:": "yes/limited/no\nWatch for live updates while reading, e.g. chatbots.",
    "#lastParagraphShortcutKey:": "Shortcut to jump to the previous paragraph.",
    "#nextParagraphShortcutKey:": "Shortcut to jump to the next paragraph.",
    "#playPauseShortcutKey:": "Play/pause shortcut for this domain.\nExample: ctrl + space",
    "#readAriaHidden:yes": "yes/no\nInclude elements marked aria-hidden.",
    "#readWholeParagraphs:yes": "yes/no\nRead full paragraphs instead of sentences.",
    "#filter:": "Skip elements matching attribute=value.\nExample: #filter:class=bbcodeblock--quote",
    "#querySelectOnly:": "Read only inside these CSS selectors.\nExample: #querySelectOnly:.bbWrapper",
    "#outputWhatIsBeingRead:yes": "yes\nLog the spoken text, for debugging.",
    "#outputOriginalText:yes": "yes\nAlso log the unprocessed text.",
    "#serverAddress:": "Address of your TTS server.",
    "#authKey:": "Key for your TTS server.",
    "#params:": "Speaker ID sent to the TTS server.",
    "#playInPopup:": "yes/no\nPlay server audio in the popup.",
  };

  var comp = [
    ["erase=>", "erase=>http(?:s)?://[^s]*[^ .]=>igm"],
    ["RegEx=>"],
    [
      "#attributeName:",
      "#attributeValue:",
      "#domain:all",
      "#dynamicContent:yes",
      "#listOfVoices:",
      "#listOfLocales:",
      "#voice:",
      "#removeNicknames:yes",
      "#outputWhatIsBeingRead:yes",
      "#outputOriginalText:yes",
      "#lastParagraphShortcutKey:",
      "#nextParagraphShortcutKey:",
      "#playPauseShortcutKey:",
      "#readAriaHidden:yes",
      "#readWholeParagraphs:yes",
      "#authKey:",
      "#serverAddress:",
      "#params:",
      "#playInPopup:",
      "#detectPageChanges:",
      "#filter:",
      "#querySelectOnly:"
      
    ],
    [
      "#attributeName:",
      "#attributeValue:",
      "#domain:all",
      "#dynamicContent:yes",
      "#listOfVoices:",
      "#listOfLocales:",
      "#voice:",
      "#removeNicknames:yes",
      "#outputWhatIsBeingRead:yes",
      "#outputOriginalText:yes",
      "#lastParagraphShortcutKey:",
      "#nextParagraphShortcutKey:",
      "#playPauseShortcutKey:",
      "#readAriaHidden:yes",
      "#readWholeParagraphs:yes",
      "#authKey:",
      "#serverAddress:",
      "#params:",
      "#playInPopup:",
      "#detectPageChanges:",
      "#filter:",
      "#querySelectOnly:"
    ],
  ];

  var comp2 = []; // default: nothing offered after the colon

  let listOptions = [
    { word:"#filter:", option:[":attributeName=value1 value2"] },
    { word:"#detectPageChanges:", option:[":yes",":limited",":no"] },
    { word:"#domain:", option:[":all"] },
    { word:"#playPauseShortcutKey:", option:[":space", ":ctrl + a"] },
    { word:"#querySelectOnly:", option:[":article.hasThreadmark .message-body .bbWrapper"] },
    { word:"#playInPopup:", option:[":yes", ":no"] },

    // on-only settings: offered again if "yes" gets deleted
    { word:"#removeNicknames:", option:[":yes"] },
    { word:"#dynamicContent:", option:[":yes"] },
    { word:"#readAriaHidden:", option:[":yes"] },
    { word:"#readWholeParagraphs:", option:[":yes"] },
    { word:"#outputWhatIsBeingRead:", option:[":yes"] },
    { word:"#outputOriginalText:", option:[":yes"] },
  ];
  
  function MergeArrays(useBoth, currentLine) {
    // Check if currentLine starts with any word in listOptions
    let optionsToUse = comp2; // Default to comp2
    
    for (let i = 0; i < listOptions.length; i++) {
      if (currentLine.startsWith(listOptions[i].word)) {
        // If currentLine starts with a word from listOptions, use its options array instead
        optionsToUse = listOptions[i].option;
        break;
      }
    }
    
    // Merge arrays based on useBoth parameter and the determined options
    const mergedArray = useBoth ? comp.concat(optionsToUse) : comp;
    
    // Flatten the array and make it unique
    return {list:[...new Set(mergedArray.flat())], val:optionsToUse!=comp2};
  }

  function synonyms(editor, option) {
    var cursor = editor.getCursor();
    var currentLine = editor.getLine(cursor.line);
    var start = cursor.ch;
    var end = start;
    while (end < currentLine.length && /[\w$]+/.test(currentLine.charAt(end))) ++end;
    while (start && /[\w$#=>:]+/.test(currentLine.charAt(start - 1)) && currentLine.charAt(start) != ":" ) --start;

    var curWord = start != end && currentLine.slice(start, end);
    var hasColon = containsString(curWord, ":");

    if( hasColon ){
      start++;
    }

    var addedOptions = MergeArrays(containsString(curWord, ":"), currentLine);
    var list = addedOptions.list;
    var regex = new RegExp('^' + curWord, 'i');
    var result = {
        list: (!curWord ? list : list.filter(function (item) {
            return item.match(regex);
        }))/*.sort()*/,
        from: ReadXEditor.Pos(cursor.line, start),
        to: ReadXEditor.Pos(cursor.line, end)
    };

    if (hasColon) {
      result.list = result.list.map(item => item.replace(':', ''));
    }

    !addedOptions.val && result.list.sort();

    // last, after everything that expects plain strings
    //result.list = result.list.map(item => ({ label: item, info: hintHelp[item] }));
    const directive = currentLine.slice(0, currentLine.indexOf(":") + 1 );
    const hintFor = key => currentTranslations.hints?.[key] || hintHelp[key];

    result.list = result.list.map(item => ({
      label: item,
      info: hintFor(item) || (hasColon ? hintFor(directive) : undefined),
    }));

    const colon = currentLine.indexOf(":");
    const afterColon = currentLine.startsWith("#") && colon > -1 && cursor.ch > colon;

    if (!result.list.length && afterColon && hintFor(directive)) {
      result.list = [{ label: "…", info: hintFor(directive), hintOnly: true }];
    }

    return result;
};

  function containsString( str, contains ){
    if (str && str.indexOf( contains ) !== -1) {
      return true;
    }
    return false;
  }

  var myTextArea = document.getElementById("replace");
  myTextArea.value = items.replaceStr;
  myCodeMirror = ReadXEditor.create(myTextArea, { hint: synonyms });
  myCodeMirror.on("cursor", () => {
    document.getElementById("save").style.display = "";
  });

  myCodeMirror.on("blur", function () {
    saveOnChange();
  });

  //CodeMirror.commands.foldAll(myCodeMirror);
  let mLoc = items.markLocations;
  for (i = 0; mLoc && i < mLoc.length; i++) {
    myCodeMirror.fold(mLoc[i].from);
  }
  myCodeMirror.scrollToPos(items.CMtopPos);

  if (items.spacetoplay !== undefined) {
    document.getElementById("txtspacebartoplay").value = items.spacetoplay;
  }
  if (items.autoplay !== undefined) {
    document.getElementById("txtautoplay").value = items.autoplay;
  }

  document.getElementById("highlight").checked = items.divhilight;
  document.getElementById("highlightonly").checked = items.yhighlightonly;

  if (items.divhilight == false) {
    document.getElementById("hidden").style.display = "none";
  }

  document.getElementById("continous").checked = items.continousValue;
  document.getElementById("spacebar").checked = items.spacebarValue;

  document.getElementById("autoscroll").checked = items.autoscrollValue;

  document.getElementById("double").checked = items.useDoubleClick;

  document.getElementById("shiftModifier").checked = items.listenForShiftKey;

  document.getElementById("keyBinding").textContent = items.playPauseShortcutKey || "Space";
  playPauseShortcutKey = items.playPauseShortcutKey;

  document.getElementById("rescan").checked = items.rescan;

  document.getElementById("click").checked = items.clickValue;
  updateClicktype(items.clickValue);

  document.getElementById("slide").checked = items.slideValue;

  document.getElementById("audoHide").checked = items.audoHideOnMobile;
  updateAudoHide();

  variablesAreloaded();

  periodicSaveInterval = setInterval(() => {
    periodicSaveIfNeeded();
  }, 1000);

  redoUI();
  addListeners();
  initColorPicker();
  sendMessageToBackground("readx select nothing");
}

function addListeners() {
  //auto save code for elements

  //on key and mouse up
  document.getElementById("dragsize").addEventListener("mouseup", function () {
    saveOnChange();
  });

  document.getElementById("dragsize").addEventListener("touchend", function () {
    saveOnChange();
  });

  document.getElementById("speed").addEventListener("mouseup", function () {
    saveOnChange();
  });

  //on key and key up
  document.getElementById("dragsize").addEventListener("keyup", function () {
    saveOnChange();
  });
  document.getElementById("speed").addEventListener("keyup", function () {
    saveOnChange();
  });

  //on change listeners
  document.getElementById("voice").addEventListener("change", function () {
    adjustMaximumSpeed();
    updateAudoHide();
    saveOnChange();
    checkifneedsdonload();
  });
  document.getElementById("continous").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("slide").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("spacebar").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("click").addEventListener("change", function (e) {
    updateClicktype(e.target.checked);
    saveOnChange();
  });

  document.getElementById("highlightonly").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("autoscroll").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("single").addEventListener("change", function () {
    saveOnChange();
  });
  document.getElementById("double").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("shiftModifier").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("rescan").addEventListener("change", function () {
    saveOnChange();
  });

  document.getElementById("replace").addEventListener("change", function () {
    //alert("alert");
    saveOnChange();
  });

  document.getElementById("replace").addEventListener("keyup", function () {
    //alert("alert");
    //document.getElementById("save").style.display = "";
  });

  document.getElementById("txtspacebartoplay").addEventListener("change", function () {
    //alert("alert");
    saveOnChange();
  });

  document.getElementById("txtautoplay").addEventListener("change", function () {
    //alert("alert");
    saveOnChange();
  });
}

document.addEventListener("DOMContentLoaded", restore_options);
document.getElementById("save").addEventListener("click", function () {
  document.getElementById("save").style.display = "none";
});

const progressDialog = {
  elements: {
    data: {},
    confirmation: document.getElementById('progressDialog-confirmation'),
    progress: document.getElementById('progressDialog-progress'),
    header: document.getElementById('progressDialog-header'),
    bar: document.getElementById('progressDialog-bar'),
    text: document.getElementById('progressDialog-text'),
    size: document.getElementById('progressDialog-size'),
    complete: document.getElementById('progressDialog-complete'),
    btnYes: document.getElementById('progressDialog-btnYes'),
    btnNo: document.getElementById('progressDialog-btnNo'),
    container: document.getElementsByClassName('progressDialog-container'), // Add the container element
    dialogMessage: document.getElementsByClassName('progressDialog-message')[0],
    dialogHeader: document.getElementById('progressDialog-header-title')
  },
  
  init: function( data ) {
    closeNoVoiceDialog(); // don't leave its key or handlers on a download/delete dialog

    // Set up event listeners
    if (!this.listenersAdded) {
      this.elements.btnYes.addEventListener('click', this.startDownload.bind(this));
      this.elements.btnNo.addEventListener('click', this.cancelDownload.bind(this));
      this.listenersAdded = true;
    }

    let contain = this.elements.container;
    for( let i = 0; i < contain.length; i++ ){
      contain[i].style.display = 'block';
    }

    this.elements.data = data;
    this.refreshText( true );

    // this.elements.container.style.animation = 'none';
    // this.elements.container.style.animation = 'shimmerTwice 2s ease-in-out';
  },  
  
  refreshText: function (replayAnimation = false) {

    
    const ptrToData = this.elements;
    if( this.elements.data.action === "deleteVoice" ){
      ptrToData.dialogMessage.innerText = currentTranslations.confirm_delete_voice + "\n" +  this.elements.data.realName;
      ptrToData.dialogHeader.textContent = currentTranslations.delete_voice;
      if (replayAnimation) {
        ptrToData.container[0].style.animation = "shimmerTwice 3s ease-in-out";
      }
    }else{

      if( !this?.elements?.data?.onnxVoiceList?.voiceName ){
        return;
      }

      const realName = this?.elements?.data?.onnxVoiceList?.voiceName || "abc";
      let appendedJsonPath = "";
      if( this?.elements?.data?.onnxVoiceList?.jsonPath == "skip" ){
        appendedJsonPath = "<br><strong>Kokoro 8M by MithrilMan · WebGPU</strong>";
      }

       ptrToData.dialogMessage.innerHTML = currentTranslations.download_selected_voice + "<br>" + realName + appendedJsonPath;
       ptrToData.dialogHeader.textContent = currentTranslations.download_voice;
       if (replayAnimation) {
        ptrToData.container[0].style.animation = "blinkBlue 3s ease-in-out"; 
      }
    }

    const container = ptrToData.container[0]
    container.addEventListener("animationend", () => {
      if (this.elements.data.action === "deleteVoice") {
          container.style.backgroundColor = "#f3716d"; // final color after shimmerTwice
      } else {
          container.style.backgroundColor = "#58a0ec"; // final color after blinkBlue
      }

    });

  },
  
  /**
   * Start the download process
   */
  startDownload: function() {

    if (this.elements.data.action === 'deleteVoice') {

      const { pairs, modelUrl, selectedIndex } = this.elements.data;

      if (pairs?.length) {
        deleteFiles(pairs).then(() => {
          console.log('Files deleted successfully');
        }).catch(error => {
          console.error('Error deleting files:', error);
        });
      }

      if (selectedIndex >= 0 && selectedIndex < onnxVoiceList.length) {
        if (onnxVoiceList[selectedIndex]?.dontRemoveFromList != true) {
          onnxVoiceList.splice(selectedIndex, 1);
        } else {
          onnxVoiceList[selectedIndex].needsDownload = true;
        }
      }

      const stillInUse = modelUrl && onnxVoiceList.some(v => v.onnxPath === modelUrl);
      if (modelUrl && !stillInUse) {
        deleteCachedModel(modelUrl).then(() => {
          console.log('Cached TIL model deleted successfully');
        }).catch(error => {
          console.error('Error deleting cached TIL model:', error);
        });
      }
  
      g_voiceName = "Microsoft Aria Online";
      if (/Edg/.test(navigator.userAgent) == false) {
        g_voiceName = "English";
      }
  
      variablesAreloaded();
      document.querySelector("select").selectedIndex = g_voiceIndex;
  
      setTimeout(function () {
        saveOnChange();
      }, 250);
  
      this.cancelDownload();
      return;
    }

    

    // Hide confirmation dialog
    this.elements.confirmation.style.display = 'none';
    
    // Show progress container
    this.elements.progress.style.display = 'block';
    
    // Initialize the download
    //this.initializeDownload();
    chrome.runtime.sendMessage(this.elements.data );


  },
  
  /**
   * Cancel the download process
   */
  cancelDownload: function() {
    // Hide the entire dialog or close the popup
    const container = document.querySelector('.progressDialog-container');
    if (container) {
      container.style.display = 'none';
    
    
      this.updateProgress(0,0, 0);
      this.elements.confirmation.style.display = 'block';
      this.elements.progress.style.display = 'none';
      this.elements.text.textContent = '0%';
      this.elements.complete.style.display = 'none';

      this.elements.progress.style.backgroundColor = ''; // reset error background
      this.elements.text.style.color = '';               // reset text color
      this.elements.complete.textContent = '';           // clear error message
      this.elements.complete.style.color = '';           // reset error color

    }
  },
  
  /**
   * Initialize the download process
   */
  initializeDownload: function() {
    // This is where you would connect to your actual download mechanism
    // For demonstration, we'll use a simulated download
    this.simulateDownload();
  },
  
  /**
   * Simulate a download with progress updates
   */
  simulateDownload: function() {
    let progress = 0;
    const totalSize = 1024; // KB (simulated)
    
    // Simulate download progress
    const interval = setInterval(() => {
      progress += 5;
      
      if (progress <= 100) {
        // Update progress bar
        this.updateProgress(progress, (progress * totalSize / 100).toFixed(0), totalSize);
      } else {
        // Download complete
        clearInterval(interval);
        this.downloadComplete();
      }
    }, 300);
  },
  
  /**
   * Update the progress bar and text
   * @param {number} percent - The progress percentage
   * @param {number} downloaded - The downloaded size in KB
   * @param {number} total - The total size in KB
   */
  updateProgress: function(percent, downloaded, total, fileIndex) {

    let totalFilesToDownload = 2;
    if( progressDialog.elements?.data?.onnxVoiceList?.jsonPath == "skip" ){
      totalFilesToDownload = 1;
      fileIndex = 1;
    }

    this.elements.header.textContent = fileIndex > 0 ? `Downloading (${fileIndex} of ${totalFilesToDownload})...` : `Downloading...`;

    this.elements.bar.style.width = `${percent}%`;
    this.elements.text.textContent = `${percent}%`;
    this.elements.size.textContent = `${downloaded} MB / ${total} MB`;
  },
  
  /**
   * Handle download completion
   */
  downloadComplete: function(errorMessage) {
    this.elements.text.textContent = '100%';
    this.elements.complete.style.display = 'block';

    if (errorMessage) {
      this.elements.complete.textContent = `Download Complete! ${errorMessage}`;
      this.elements.complete.style.color = 'orange'; // yellow/orange for warning
    } else {
      this.elements.complete.textContent = 'Download Complete!';
      this.elements.complete.style.color = ''; // default color (green via CSS)
    }
    
    // You can add additional actions here, such as:
    // - Enabling installation button
    // - Auto-installing the downloaded content
    // - Redirecting to another page
  },
  
  /**
   * Handle download error
   * @param {string} errorMessage - The error message
   */
  downloadError: function(errorMessage) {
    // Handle download errors
    this.elements.progress.style.backgroundColor = '#ffebee';
    this.elements.text.textContent = 'Error';
    this.elements.text.style.color = '#d32f2f';
    
    // Display error message
    this.elements.complete.textContent = `Error: ${errorMessage}`;
    this.elements.complete.style.color = '#d32f2f';
    this.elements.complete.style.display = 'block';
  }
};

document.getElementById("audoHide").addEventListener("change", function () {
  saveOnChange();
});

function updateAudoHide() {
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobi/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const show = mobile && document.getElementById("slide").checked;
  document.getElementById("audoHideWrap").style.display = show ? "inline" : "none";
}

document.getElementById("slide").addEventListener("change", updateAudoHide);