var firstLoadShouldSaveName = false;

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
    if (!myCodeMirror?.getScrollInfo()) {
      clearInterval(periodicSaveInterval);
      return;
    }

    let scan = objToString(myCodeMirror?.getScrollInfo());
    scan += objToString(myCodeMirror?.getDoc().getAllMarks().length);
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
  var marks = myCodeMirror?.getDoc().getAllMarks();
  var markLocations = [];
  for (let i = marks?.length - 1; i >= 0; i--) {
    var fnd = marks[i].find();
    markLocations.push({ from: fnd.from.line, to: fnd.to.line });
  }
  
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
  var dragsize = document.getElementById("dragsize").value;
  var continous = document.getElementById("continous").checked;
  var spacebar = document.getElementById("spacebar").checked;
  var autoscroll = document.getElementById("autoscroll").checked;
  var useDoubleClick = document.getElementById("double").checked;
  var listenForShiftKey = document.getElementById("shiftModifier").checked
  var rescan = document.getElementById("rescan").checked;
  var CMscrollTop = myCodeMirror?.getScrollInfo().top;

  chrome.storage.local.set(
    {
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
      CMscrollTop: CMscrollTop,
      markLocations,
      markLocations,
      onnxVoiceList: onnxVoiceList,
    },
    function () {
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

  return hasVoiceIndex >= 0;
}

function loadLanguageTranslation(voiceListName) {
  const lang = detectLanguage(voiceListName);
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
    if (strings[key] !== undefined) {
      el.textContent = strings[key];
      currentTranslations[key] = strings[key]; // store current value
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

  currentTranslations["delete_voice"] =  strings["delete_voice"];
  currentTranslations["confirm_delete_voice"] =  strings["confirm_delete_voice"];


  myCodeMirror.setOption("placeholder",  currentTranslations.replace_placeholder);

  if (progressDialog) {
    progressDialog.refreshText( false );
  }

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
      CMscrollTop: 0,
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
        needsDownload:true, dontRemoveFromList:true, oneOfAKind:true }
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
  //document.getElementById("replace").value = items.replaceStr;

  CodeMirror.defineInitHook(function (cm) {
    //cm.on("cursorActivity", function(){ processChange(); } );
    cm.on("cursorActivity", function () {
      document.getElementById("save").style.display = "";
    });
  });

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
      "#filter:"
      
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
      "#filter:"
    ],
  ];

  var comp2 = [
    [":yes", ":no"],
   
  ];
  
  let listOptions = [ 
    { word:"#filter:", option:[":attributeName=value1 value2"] },
    { word:"#detectPageChanges:", option:[":yes",":limited",":no"] },
    { word:"#domain:", option:[":all"] },
    { word:"#playPauseShortcutKey:", option:[":space", ":ctrl + a"] },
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
        from: CodeMirror.Pos(cursor.line, start),
        to: CodeMirror.Pos(cursor.line, end)
    };

    if( hasColon ){
       console.log( result.list );
       result.list = result.list.map(item => item.replace(':', ''));
    }

    !addedOptions.val &&  result.list.sort();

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
  myCodeMirror = CodeMirror.fromTextArea(myTextArea, {
    tabSize: 4,
    mode: "readxconf",
    theme: "default",
    lineWrapping: true,
    value: myTextArea.value,
    lineNumbers: true,
    extraKeys: { "Ctrl-Space": "autocomplete", "Tab": false },
    hintOptions: { hint: synonyms },
    styleActiveSelected: false,
    styleActiveLine: false,
    indentWithTabs: false,
    matchBrackets: false,
    highlightMatches: false,
    foldGutter: true,
    gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
  });

  myCodeMirror.on("blur", function () {
    saveOnChange();
  });

  myCodeMirror.setSize("99%", "195px");

  //CodeMirror.commands.foldAll(myCodeMirror);
  let mLoc = items.markLocations;
  for (i = 0; mLoc && i < mLoc.length; i++) {
    myCodeMirror.foldCode(CodeMirror.Pos(mLoc[i].from, mLoc[i].to), "fold");
  }
  myCodeMirror.scrollTo(0, items.CMscrollTop);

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

      const { pairs, selectedIndex } = this.elements.data;
  
      deleteFiles(pairs).then(() => {
        console.log('Files deleted successfully');
      }).catch(error => {
        console.error('Error deleting files:', error);
      });
  
      if (selectedIndex >= 0 && selectedIndex < onnxVoiceList.length) {
        if (onnxVoiceList[selectedIndex]?.dontRemoveFromList != true) {
          onnxVoiceList.splice(selectedIndex, 1);
        } else {
          onnxVoiceList[selectedIndex].needsDownload = true;
        }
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

