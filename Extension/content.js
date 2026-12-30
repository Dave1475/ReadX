(() => {
  // src/globalvars.js
  var G = {
    alldescendants: [],
    currentlyPlayingAudio: null,
    audioTracker: 0,
    totalReadStrLen: 0,
    lastReadstr: "",
    currentAudio: -1,
    bookmarkString: "",
    pressedOnBookmarkOrPlay: false,
    lastItemOnPage: -2,
    miniFrameWidth: 500,
    miniFrameHeight: 500,
    debugOutputVar: false,
    debugSelectionVar: 0,
    filterValues: [],
    onlySelector: "",
    sendClickCalled: 0,
    FirstSentenceSendClickCalled: 0,
    ignorechanges: 0,
    somethingHasChanged: false,
    scanInterval: null,
    trackChanges: false,
    wakeLock: null,
    touch_capable: false,
    autoHideIndicator: void 0,
    debugging: false,
    x: void 0,
    spanx: void 0,
    spanxLocations: [],
    beforelastoffset: 0,
    lastoffset: 0,
    offset: 2,
    speechRate: 2,
    listenForShiftKey: false,
    readx_identification: Math.random().toString(36).substring(2, 11),
    lastOffsetTracker: 0,
    canceled: true,
    spaceBuffer: 0,
    richCaretIndex: 0,
    spanid: 0,
    playToggleCharIndex: 0,
    playToggleCharIndexNoToggle: 0,
    originalHtml: "",
    originalOffset: 0,
    doc: void 0,
    substringLocation: 0,
    whereDidweResume: void 0,
    lastHilight: -1,
    spanidOfAlldescendants: void 0,
    alldescendantsToSpanid: void 0,
    Mydialog: void 0,
    currentVoice: 2,
    voiceName: "Microsoft Aria Online",
    NotOnboundary: false,
    isEdge: false,
    _maximumChars: 250,
    px: void 0,
    py: void 0,
    canClick: false,
    loaded: false,
    hasspeechCircle: false,
    circlebottom: "10px",
    circleright: "10px",
    circleleft: null,
    circletop: null,
    dragsizeValue: 30,
    audoHideOnMobile: false,
    mobileScrollHider: void 0,
    ranAtLeastOnce: false,
    readMultipleNodes: false,
    mappingMultipleNodes: false,
    spaceAlternative: "",
    NullSpaceAlternative: "",
    autoscroll: true,
    rescan: false,
    startTimer: void 0,
    startedReadingIndex: void 0,
    originalTitle: "",
    tooBig: false,
    scrollLocation: null,
    resumeFromTarget: 0,
    _curentTarget: void 0,
    _brandNew: true,
    _ultrafast: true,
    _ultra_Xstr: "",
    _ultra_descendants: [],
    _ultra_index: 0,
    _ultra_lastRect: null,
    _ultra_lastRectNode: null,
    _globalLinkedList: null,
    _globalLinkedListChildren: [],
    _allDescendantsCounter: void 0,
    _mapping_xLength: false,
    _ultra_xLength: 0,
    _ultra_xLengthBuffer: 0,
    _ultra_xLengthRead: 0,
    _ultra_Loops: 0,
    myHilightSpan: void 0,
    childsNodeValue: void 0,
    docsFirstChild: void 0,
    lastDoc: void 0,
    oldBoundIndex: void 0,
    MylinkedList: void 0,
    nullOtterance: "",
    applyVoiceOtterance: "",
    lastIndexOfNU: 0,
    lastCharIndexOfNU: 0,
    ultraFastOtterance: "",
    rightOffset: 0,
    lastCurrent: void 0,
    lastCurrentIndex: 0,
    yellowHighlightOnly: true,
    highlightColor: "yellow",
    myBackgroundColor: "#AECBFA",
    useDoubleClick: true,
    iframeDisabled: 0,
    _currentURL: void 0,
    outputOriginalText: false,
    outputWhatIsBeingRead: false,
    wordsToNodes: void 0,
    nodesToWords: void 0,
    lastParagraphs: [],
    lastParagraphcharIndex: 0,
    lastParagraphShortcut: null,
    nextParagraphShortcut: null,
    playPauseToggle: null,
    playPauseShortcutKey: "",
    defaultKey: true,
    spacebarValue: false,
    supressHighlight: false,
    shadow_descendants: [],
    LinkListArray: [],
    whereWeStartedFrom: 0,
    onlyOnce: true,
    highlightSingleLine: false,
    _audio: new Array(5),
    audioArray: [],
    docInecies: [],
    serverAddress: "",
    speakerId: "",
    usePopupServer: false,
    useTabInsteadofPopup: false,
    playingInPopup: false,
    backgroundTts: false,
    popupDirectiveSet: false,
    playTarget: "popup",
    authKey: "",
    readWholeParagraphs: true,
    queueTheHighlight: "",
    fromPopUp: false,
    offsetsArray: [],
    richCaretIndexArray: [],
    blnFromPlay: void 0,
    LastLinkListArray: [],
    lastBeforeLastoffset: 0,
    lastRealIndex: 0,
    allowEditableScan: true,
    unified_emoji_ranges: ["[\uD800-\uDBFF]", "[\uDC00-\uDFFF]"],
    replaceDictionary: {
      "[\u0300-\u036F]": "",
      "[\u201C\u201D]": '"'
    },
    lastReplaceDictionaryStr: "",
    lastEraseDictionary: "",
    eraseDictionary: {},
    autoPlayList: {},
    domain: void 0,
    oncePerPage: false,
    nextTrigger: "",
    nextTriggerText: "",
    autoReadContainer: null,
    overflowArray: [],
    requestType: 0,
    urlDataArray: [],
    EngVoicesArr: [],
    pitch: 1,
    attributeName: void 0,
    attributeValue: void 0,
    removeNickNames: void 0,
    listOfVoices: "united states|new zealand|canda|united kingdom|australia|south africa",
    listOfLocales: "english",
    constantlyChangingContent: false,
    fromEnd: false,
    innerElements: [],
    delayedClickPressed: false,
    rerender: void 0,
    renderStart: void 0,
    renderEnd: void 0,
    allowSVG: false,
    readAriaHidden: false,
    treatSpanAsDiv: false,
    myHandle: null,
    emergencyRescanEnabled: false,
    hasGoogleOrMobileWordBoundaryData: false,
    ocr: void 0,
    readingFromOCR: false,
    ocrHasBoundaryData: false,
    numberWordRegex: /\b[\p{L}\p{N}.,_-]*\p{N}[\p{L}\p{N}.,_-]*\b/gu
  };

  // src/contentstate.js
  var SpeechSynthesisMessage = new SpeechSynthesisUtterance();
  var voices = speechSynthesis.getVoices();
  function refreshVoices() {
    voices = speechSynthesis.getVoices();
    return voices;
  }
  var updating = 0;
  var st = {
    repeatOffender: -1,
    nextAudioToPlay: 1,
    highLightedInx: -1,
    audioFetchPromise: null,
    pendingText: null,
    audioFetchStatus: 1,
    retryPlayingAttempts: 0,
    maxAttempts: 25,
    popUpHasBoundryData: false,
    IHasBoundryData: false,
    allSelectedNodes: [],
    bussyHilighting: false,
    allSelectedFillerNodes: [],
    lastID: null,
    siteBeforeClick: "",
    highlightRemoved: true,
    overflowElements: [],
    allRects: [],
    globlTopRect: null,
    allEventNodes: [],
    allowBR: false,
    supressDialog: false,
    addonisEnabled: false,
    isShiftKeyDown: false,
    extentionIsOn: false,
    prevLock: false,
    dialogIsOpen: false,
    speechCircle: void 0,
    replaceLen: null,
    firstCallFromLoaded: false,
    drag: null
  };

  // src/helpers.js
  function regexEscape(str) {
    return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
  }
  function stopOrPauseSynthesis() {
    G.finalClipPlaying = false;
    if (G.serverAddress && G.serverAddress.trim().length > 0) {
      const curAudioEl = G.currentlyPlayingAudio?.audio;
      const playingSlot = curAudioEl ? G._audio.findIndex((o) => o && o.audio === curAudioEl) : -1;
      G.currentlyPlayingAudio?.audio?.pause();
      G.currentAudio = -2;
      G.audioTracker++;
      for (var i = 0; i < 2; i++) {
        if (i === playingSlot) continue;
        if (G._audio[i]?.played === false) continue;
        cleanupAudio(i);
      }
      G.richCaretIndexArray = [];
    } else {
      if (G.backgroundTts) chrome.runtime.sendMessage({ type: "BG_SPEAK_STOP" });
      window.speechSynthesis.cancel();
    }
  }
  function cleanupAudio(audioIndex) {
    if (G._audio[audioIndex]?.audioUrl) {
      URL.revokeObjectURL(G._audio[audioIndex].audioUrl);
    }
    if (G._audio[audioIndex]?.audio) {
      G._audio[audioIndex].audio.onended = null;
      G._audio[audioIndex].audio?.pause();
      G._audio[audioIndex].audio.src = "";
      G._audio[audioIndex].audio.load();
    }
  }
  function eraseWords(str) {
    for (const [key, value] of Object.entries(G.eraseDictionary)) {
      str = erase(key, value, str);
    }
    return str;
  }
  function erase(key, value, OriginalStr) {
    try {
      var mykey = key;
      value = value.replace(/[^gmisuyd]/gi, "");
      if (value.length == 0) {
        value = "ig";
      }
      const reg = new RegExp(mykey, value);
      var result;
      let hasG = true;
      if (value.indexOf("g") < 0) {
        hasG = false;
      }
      while ((result = reg.exec(OriginalStr)) !== null) {
        if (result.index === reg.lastIndex && hasG) {
          reg.lastIndex++;
        }
        var my_start = result.index;
        var my_end = my_start + result[0].length;
        var firstHalf = OriginalStr.substring(0, my_start);
        let str = OriginalStr.substring(my_start, my_end);
        let regex = new RegExp(/[^\n]/, "gi");
        let erased = str.replace(regex, " ");
        var lastHalf = OriginalStr.substring(my_end);
        OriginalStr = firstHalf + erased + lastHalf;
        if (reg.lastIndex === 0) {
          break;
        }
      }
    } catch (ex) {
      console.log(ex);
    }
    return OriginalStr;
  }
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
        if (!G.wakeLock) {
          G.wakeLock = await navigator.wakeLock.request("screen");
          console.log("Screen wake lock acquired");
        } else {
          console.log("Wake lock is already active");
        }
      } else {
        console.log("Wake Lock API is not supported in this browser.");
      }
    } catch (err) {
      console.error("Failed to acquire wake lock:", err);
    }
  }
  function sendMessageToBackground(bgmessage) {
    if (bgmessage == "reading" && isMobileBrowser() && !G.wakeLock) {
      requestWakeLock();
    }
    if (bgmessage == "paused" || bgmessage == "paused from pause") {
      window.onbeforeunload = null;
      releaseWakeLock();
    }
    chrome.runtime.sendMessage({ greeting: bgmessage }, (result) => {
      if (!chrome.runtime.lastError) {
      } else {
      }
    });
  }
  function releaseWakeLock() {
    if (G.wakeLock) {
      G.wakeLock.release().then(() => {
        console.log("Screen wake lock released");
        G.wakeLock = null;
      }).catch((err) => {
        console.error("Failed to release wake lock:", err);
      });
    } else {
    }
  }
  function isMobileBrowser() {
    try {
      return navigator.userAgent.includes("Android");
    } catch {
      return false;
    }
  }
  function inIframe() {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true;
    }
  }
  function confirmExit() {
    return "ReadX is still reading this page, are you sure you want to leave?";
  }
  var STRIP_CHARS = /[\s.'?"!\u201C\u201D\u2018\u2019\u200B]+/g;
  var GAP_CHARS = /[.?!'" \u2018\u2019\u201A\u201B\u2032\u2035\u201C\u201D\u201E\u201F\u2033\u2036]/;
  function trimmer(myTrim, override = false, extraAllowed) {
    if (myTrim == null) return "";
    if (/^\s+$/.test(myTrim)) return " ";
    const stripped = myTrim.replace(STRIP_CHARS, "");
    if (stripped.length === 0 && override == false && G.readMultipleNodes == true && G.mappingMultipleNodes == true && (GAP_CHARS.test(myTrim) || extraAllowed && myTrim.match(extraAllowed))) {
      return " ";
    }
    return stripped;
  }
  function autoPlayThisSite(t = true) {
    if (G.pressedOnBookmarkOrPlay == false) {
      let currentURL = window.location.href;
      for (const [key, value] of Object.entries(G.autoPlayList)) {
        const pattern = new RegExp(key);
        if (currentURL.match(pattern)) {
          return autoPlay(value, t);
        }
      }
    }
    return false;
  }
  function autoPlay(value, t = true) {
    if (t) {
      G.pressedOnBookmarkOrPlay = true;
    } else {
      return document.getElementsByClassName(value)[0] != null;
    }
    return [document.getElementsByClassName(value)[0]];
  }
  var fxMobilePromise;
  function isChromeorFirefoxMobile() {
    return fxMobilePromise ??= new Promise((resolve) => {
      if (navigator.userAgentData?.mobile) {
        return resolve(true);
      }
      const isFirefox = chrome.runtime.getURL("").startsWith("moz-extension://");
      if (!isFirefox) {
        return resolve(false);
      }
      if (/Android/i.test(navigator.userAgent)) {
        return resolve(true);
      }
      chrome.runtime.sendMessage({ type: "GET_PLATFORM" }, (res) => {
        resolve(!chrome.runtime.lastError && res?.os === "android");
      });
    });
  }

  // src/voices.js
  function langDetector(msgStr) {
    G.currentVoice = selectVoice(G.voiceName, 0);
    var currentDetectedLang = detectLanguage(msgStr);
    if (currentDetectedLang == null || currentDetectedLang < 0) {
      currentDetectedLang = 0;
    }
    return currentDetectedLang;
  }
  function shouldApplyVoiceChange(voiceChange, msgStr) {
    let findMe = "ApplyVoiceChange:x ";
    let findMe2 = "ApplyVoiceChange:o ";
    let f1 = msgStr.indexOf(findMe);
    let f2 = msgStr.indexOf(findMe2);
    let lpad;
    if (f1 >= 0) {
      lpad = f1;
    } else {
      lpad = f2;
    }
    if (f1 >= 0 || f2 >= 0) {
      pupulateEnglishVoices();
      let nextSpace = msgStr.substring(lpad + findMe.length).indexOf(" ...");
      let HashEnd = nextSpace;
      if (nextSpace == -1) {
        nextSpace = msgStr.substring(lpad + findMe.length).indexOf(" ");
        HashEnd = nextSpace;
        if (f2 >= 0) {
          nextSpace = msgStr.substring(lpad + findMe.length).length;
        }
      }
      if (nextSpace == -1) {
        nextSpace = msgStr.length - findMe.length - lpad;
      }
      var myHash = getHash(msgStr.substring(lpad + findMe.length, findMe.length + HashEnd));
      if (G.EngVoicesArr.length == 1) {
        voiceChange = G.EngVoicesArr[0];
        G.voiceName = regexEscape(voices[voiceChange].name);
      } else if (G.EngVoicesArr.length > 1) {
        voiceChange = G.EngVoicesArr[myHash % G.EngVoicesArr.length];
        G.voiceName = regexEscape(voices[voiceChange].name);
      }
      if (f1 >= 0) {
        msgStr = erase(regexEscape(msgStr.substring(lpad, findMe.length + lpad)), "g", msgStr);
      } else {
        msgStr = erase(regexEscape(msgStr.substring(lpad, nextSpace + findMe.length + lpad)), "g", msgStr);
      }
      msgStr = msgStr.replace(/\.\.\./, "   ");
      G.pitch = myHash;
    }
    return { msgStr, voiceChange };
  }
  function pupulateEnglishVoices() {
    if (G.EngVoicesArr.length > 0) {
      return;
    }
    for (let i = 1; i < voices.length; i++) {
      const LoVreg = new RegExp(G.listOfVoices, "ig");
      const LoLreg = new RegExp(G.listOfLocales, "ig");
      if (voices[i].name.match(LoVreg) && voices[i].name.match(LoLreg)) {
        G.EngVoicesArr.push(i);
      }
    }
  }
  function getHash(input) {
    var hash = 0, len = input.length;
    for (var i = 0; i < len; i++) {
      hash = (hash << 5) - hash + input.charCodeAt(i);
      hash++;
      hash |= 0;
    }
    return Math.abs(hash);
  }
  var autoDetected = -1;
  function detectLanguage(msgStr) {
    if (G.voiceName.match(/russian/gi) != null) {
      autoDetected = -1;
    }
    if (msgStr.match(/[а-я]+/gi) != null && msgStr.match(/[a-z]+/gi) == null && G.voiceName.match(/russian/gi) == null) {
      var sv = selectVoice(/русский|russian/gi, G.currentVoice);
      autoDetected = sv;
      return sv;
    }
    if (autoDetected >= 0) {
      if (msgStr.match(/[a-z]+/gi) == null) {
        return autoDetected;
      }
    }
    autoDetected = -1;
    return G.currentVoice;
  }
  function selectVoice(strMatch, current) {
    var i;
    for (i = 0; i < voices.length; i++) {
      if (voices[i].name.match(strMatch)) {
        return i;
      }
    }
    return current;
  }
  function updatevoices() {
    updatevoices.callCount = (updatevoices.callCount || 0) + 1;
    if (updatevoices.callCount > 20) {
      speechSynthesis.onvoiceschanged = null;
      return;
    }
    refreshVoices();
  }
  function isKokoroTTS() {
    if (!G.readWholeParagraphs) {
      return true;
    }
    return false;
  }
  function isItGoogle() {
    if (G.serverAddress?.trim() == "" && !G.hasGoogleOrMobileWordBoundaryData) {
      if (G.voiceName.match(/google/gi) != null) {
        return true;
      }
      if (navigator.userAgentData && navigator.userAgentData.mobile) {
        return true;
      }
    }
    return false;
  }
  var interval = setInterval(function() {
    if (refreshVoices().length) clearInterval(interval);
  }, 100);
  setTimeout(() => clearInterval(interval), 1e4);

  // src/presetparsers.js
  function checkDomain(eachLine, checkIt2) {
    let website = G._currentURL;
    if (checkIt2) {
      let options = eachLine.split("domain:");
      if (options.length == 2) {
        G.domain = options[1].trim();
      }
    }
    if (G.domain.match(/All/i) && G.domain.trim().toLowerCase() == "all") {
      getDomainVariables(eachLine);
      return false;
    }
    const pattern = new RegExp(G.domain);
    if (website.match(pattern, "i")) {
      getDomainVariables(eachLine);
      return false;
    }
    return true;
  }
  function caseInsensitiveSplit(str, delimiter) {
    str = str.trim();
    delimiter = delimiter.trim();
    const lowerStr = str.toLowerCase();
    const lowerDelimiter = delimiter.toLowerCase();
    if (lowerStr.startsWith(lowerDelimiter)) {
      return [delimiter, str.substring(delimiter.length).trim()];
    }
    return [str];
  }
  function getDomainVoiceSettings(lines) {
    const keys = ["voice", "serveraddress", "params", "authkey", "readwholeparagraphs"];
    const website = G._currentURL || window.location.href;
    const settings = {};
    let domain = "All";
    for (const line of lines) {
      if (line.startsWith("//")) continue;
      if (line.split("=>").length == 1) {
        const parts = line.split("domain:");
        if (parts.length == 2) domain = parts[1].trim();
      }
      if (domain.toLowerCase() !== "all" && !new RegExp(domain).test(website)) continue;
      for (const key of keys) {
        const parts = caseInsensitiveSplit(line, "#" + key + ":");
        if (parts.length == 2) settings[key] = parts[1].trim();
      }
    }
    return settings;
  }
  function findVoice(wanted, onnxVoiceList) {
    const name = wanted.toLowerCase();
    const pattern = new RegExp(regexEscape(wanted), "i");
    const exact = onnxVoiceList.find((v) => v.voiceName.toLowerCase() === name);
    if (exact) return { name: exact.voiceName };
    const index = voices.findIndex((v) => pattern.test(v.name));
    if (index >= 0) return { name: voices[index].name, index };
    const partial = onnxVoiceList.find((v) => pattern.test(v.voiceName));
    if (partial) return { name: partial.voiceName };
    if (voices.length == 0) return { name: wanted };
    return null;
  }
  function getDomainVariables(eachLine) {
    if (eachLine.indexOf("#") < 0 || eachLine.substring(0, 2) === "//") {
      return;
    }
    let options;
    options = caseInsensitiveSplit(eachLine, "#attributename:");
    if (options.length == 2) {
      G.attributeName = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#filter:");
    if (options.length == 2) {
      let data = options[1].toLowerCase().split("=");
      if (data && data[0] && data.length > 1) {
        G.filterValues.push({
          attributeName: data[0].trim(),
          attributeValue: data[1].trim().replace(/\s+/g, " ")
        });
      }
      return;
    }
    options = caseInsensitiveSplit(eachLine, "#querySelectOnly:");
    if (options.length == 2) {
      G.onlySelector = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#attributevalue:");
    if (options.length == 2) {
      G.attributeValue = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#removenicknames:");
    if (options.length == 2) {
      G.removeNickNames = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#dynamiccontent:");
    if (options.length == 2) {
      G.constantlyChangingContent = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#listofvoices:");
    if (options.length == 2) {
      G.listOfVoices = regexEscape(options[1].trim()).replace(/, ?/g, "|");
    }
    options = caseInsensitiveSplit(eachLine, "#listoflocales:");
    if (options.length == 2) {
      G.listOfLocales = regexEscape(options[1].trim()).replace(/, ?/g, "|");
    }
    options = caseInsensitiveSplit(eachLine, "#outputoriginaltext:");
    if (options.length == 2) {
      G.outputOriginalText = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#outputwhatisbeingread:");
    if (options.length == 2) {
      G.outputWhatIsBeingRead = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#lastparagraphshortcutkey:");
    if (options.length == 2) {
      G.lastParagraphShortcut = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#playpausetogglekey:");
    if (options.length == 2) {
      G.playPauseToggle = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#nextparagraphshortcutkey:");
    if (options.length == 2) {
      G.nextParagraphShortcut = options[1].trim();
    }
    options = caseInsensitiveSplit(eachLine, "#playpauseshortcutkey:");
    if (options.length == 2) {
      G.playPauseShortcutKey = options[1].trim();
      G.defaultKey = false;
    }
    options = caseInsensitiveSplit(eachLine, "#deepscan:");
    if (options.length == 2) {
      G.allowSVG = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#readariahidden:");
    if (options.length == 2) {
      G.readAriaHidden = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#treatspanasdiv:");
    if (options.length == 2) {
      G.treatSpanAsDiv = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#highlightsingleline:");
    if (options.length == 2) {
      G.highlightSingleLine = options[1].trim().toLowerCase() === "yes";
    }
    options = caseInsensitiveSplit(eachLine, "#usepopupserver:");
    if (options.length == 2) {
      G.popupDirectiveSet = true;
      G.usePopupServer = options[1].trim().toLowerCase() === "yes";
      G.useTabInsteadofPopup = !G.usePopupServer;
    }
    options = caseInsensitiveSplit(eachLine, "#playInPopup:");
    if (options.length == 2) {
      G.popupDirectiveSet = true;
      G.usePopupServer = options[1].trim().toLowerCase() === "yes";
      G.useTabInsteadofPopup = !G.usePopupServer;
    }
    options = caseInsensitiveSplit(eachLine, "#debugoutput:");
    if (options.length == 2) {
      const selection = options[1].trim().toLowerCase();
      const isEnabled = selection.includes("yes") || selection.includes("1");
      G.debugOutputVar = isEnabled;
      G.debugSelectionVar = isEnabled && /\d/.test(selection) ? parseInt(selection.match(/\d/)[0]) : 0;
    }
    options = caseInsensitiveSplit(eachLine, "#detectpagechanges:");
    if (options.length == 2) {
      const selection = options[1].trim().toLowerCase();
      const isEnabled = selection.includes("limited") || selection.includes("yes");
      G.emergencyRescanEnabled = isEnabled;
      G.trackChanges = isEnabled && selection.includes("yes");
    }
  }
  function debugOutput(source, string = "", color = "black") {
    if (G.debugOutputVar) {
      console.log(source);
      if (string !== "") {
        console.log(string);
      }
    }
  }
  function processLines(lines, type = -1) {
    for (var i = 0; i < lines.length; i++) {
      var eachLine = lines[i].split("=>");
      if ((lines[i] || "").startsWith("//")) {
        continue;
      } else if (type < 0 && checkDomain(lines[i], eachLine.length == 1)) {
        continue;
      }
      if (eachLine && eachLine[0] && eachLine.length > 1) {
        if (eachLine.length > 2 || type >= 0) {
          if (eachLine[0].match(/erase/i)) {
            addToEraseDictionary(eachLine[1], eachLine[2]);
          } else if (
            /*eachLine[0].match(/readx/i) || */
            type == 0
          ) {
            bestMatch(eachLine[0], eachLine[1]);
          } else if (
            /*eachLine[0].match(/autoclicktostart/i || */
            type == 1
          ) {
            bestMatch(eachLine[0], eachLine[1], eachLine[2]);
          } else {
            let key = eachLine[1];
            let value = eachLine[2];
            let params = "ig";
            if (eachLine.length > 3 && eachLine[3]?.trim().length > 0) {
              params = eachLine[3];
            }
            G.replaceDictionary[key] = { value: fx(value), params };
          }
        } else {
          let key = regexEscape(eachLine[0]);
          let value = eachLine[1];
          G.replaceDictionary[key] = fx(value);
        }
      }
    }
  }
  function addToEraseDictionary(wordToErase, parameters) {
    G.eraseDictionary[wordToErase] = parameters;
  }
  function fx(str) {
    return str;
  }
  function bestMatch(website, nt, text = "") {
    let currentURL = window.location.href;
    const pattern = new RegExp(website);
    if (!inIframe() && currentURL.match(pattern)) {
      if (G.urlDataArray.length > 0 && currentURL.match(pattern)[0].length > G.urlDataArray[0].urlLength) {
        G.urlDataArray = [];
      }
      G.urlDataArray.push({
        urlLength: currentURL.match(pattern)[0].length,
        website,
        nt,
        text
      });
    }
  }

  // src/numberreformat.js
  function wholeNumberToWords(input) {
    let numStr = input.replace(/,/g, "");
    if (!/^[+-]?\d+(\.\d+)?$/.test(numStr)) return input;
    let [intPart, decimalPart] = numStr.split(".");
    if (intPart.length <= 3) {
      return decimalPart ? intPart + "." + decimalPart : intPart;
    }
    const scales = [
      "",
      "thousand",
      "million",
      "billion",
      "trillion",
      "quadrillion",
      "quintillion",
      "sextillion",
      "septillion",
      "octillion",
      "nonillion",
      "decillion",
      "undecillion",
      "duodecillion",
      "tredecillion",
      "quattuordecillion",
      "quindecillion",
      "sexdecillion",
      "septendecillion",
      "octodecillion",
      "novemdecillion",
      "vigintillion",
      "unvigintillion",
      "duovigintillion",
      "trevigintillion",
      "quattuorvigintillion",
      "quinvigintillion",
      "sexvigintillion",
      "septenvigintillion",
      "octovigintillion",
      "novemvigintillion",
      "trigintillion",
      "untrigintillion",
      "duotrigintillion",
      "tretrigintillion",
      "quattuortrigintillion",
      "quintrigintillion",
      "sextrigintillion",
      "septentrigintillion",
      "octotrigintillion",
      "novemtrigintillion",
      "quadragintillion",
      "quinquagintillion",
      "sexagintillion",
      "septuagintillion",
      "octogintillion",
      "nonagintillion",
      "centillion"
    ];
    let groups = [];
    let str = intPart;
    while (str.length > 0) {
      groups.unshift(str.slice(-3));
      str = str.slice(0, -3);
    }
    let words = [];
    for (let i = 0; i < groups.length; i++) {
      let g = parseInt(groups[i], 10);
      let scale = scales[groups.length - 1 - i] || "";
      if (g === 0) continue;
      words.push(g + (scale ? " " + scale : ""));
    }
    let result = words.join(" ").trim();
    return decimalPart ? result + "." + decimalPart : result;
  }
  function replaceNumbers(input) {
    input = wholeNumberToWords(input) || input;
    function convertLessThanOneThousand(num) {
      const onesWithoutComma = [
        "",
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "ten",
        "eleven",
        "twelve",
        "thirteen",
        "fourteen",
        "fifteen",
        "sixteen",
        "seventeen",
        "eighteen",
        "nineteen"
      ];
      const tensWithoutComma = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
      const ones = onesWithoutComma.map((word) => word === "" ? "" : word + "");
      const tens = tensWithoutComma.map((word) => word === "" ? "" : word + "");
      if (num === 0) {
        return "";
      } else if (num < 20) {
        return ones[num];
      } else if (num < 100) {
        return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? "-" + ones[num % 10] : "");
      } else {
        return ones[Math.floor(num / 100)] + " hundred" + (num % 100 !== 0 ? " " + convertLessThanOneThousand(num % 100) : "");
      }
    }
    function getOrdinalWord(num) {
      const specialOrdinals = {
        1: "first",
        2: "second",
        3: "third",
        4: "fourth",
        5: "fifth",
        6: "sixth",
        7: "seventh",
        8: "eighth",
        9: "ninth",
        10: "tenth",
        11: "eleventh",
        12: "twelfth",
        13: "thirteenth",
        14: "fourteenth",
        15: "fifteenth",
        16: "sixteenth",
        17: "seventeenth",
        18: "eighteenth",
        19: "nineteenth",
        20: "twentieth",
        30: "thirtieth",
        40: "fortieth",
        50: "fiftieth",
        60: "sixtieth",
        70: "seventieth",
        80: "eightieth",
        90: "ninetieth"
      };
      if (specialOrdinals[num]) {
        return specialOrdinals[num];
      }
      let cardinalWords = convertToWords(num);
      if (num % 10 !== 0) {
        const lastNum = num % 10;
        const ordinalEnding = specialOrdinals[lastNum];
        cardinalWords = cardinalWords.replace(/one$/, "first").replace(/two$/, "second").replace(/three$/, "third").replace(/five$/, "fifth").replace(/eight$/, "eighth").replace(/nine$/, "ninth").replace(/(four|six|seven)$/, "$1th");
      } else {
        cardinalWords = cardinalWords.replace(/twenty$/, "twentieth").replace(/thirty$/, "thirtieth").replace(/forty$/, "fortieth").replace(/fifty$/, "fiftieth").replace(/sixty$/, "sixtieth").replace(/seventy$/, "seventieth").replace(/eighty$/, "eightieth").replace(/ninety$/, "ninetieth").replace(/hundred$/, "hundredth").replace(/thousand$/, "thousandth").replace(/million$/, "millionth").replace(/billion$/, "billionth").replace(/trillion$/, "trillionth").replace(/quadrillion$/, "quadrillionth").replace(/quintillion$/, "quintillionth");
      }
      return cardinalWords;
    }
    function convertNumberString(numStr) {
      const originalStr = numStr;
      numStr = numStr.replace(/,/g, "");
      if (/^0+$/.test(numStr)) {
        const zeroCount = numStr.length;
        const zeros = [];
        for (let i = 0; i < zeroCount; i++) {
          zeros.push("zero");
        }
        return zeros.join(" ");
      }
      const parts = numStr.split(".");
      let result = "";
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i === 0 && part !== "") {
          const mainNum = parseFloat(part);
          if (!isNaN(mainNum)) {
            result += convertToWords(mainNum);
          } else if (part !== "") {
            return originalStr;
          }
        } else if (part !== "" || i > 0 && i < parts.length - 1) {
          if (result !== "" || i > 0) {
            result += " point";
          } else {
            result += "point";
          }
          if (part !== "") {
            for (let j = 0; j < part.length; j++) {
              const char = part[j];
              if (/\d/.test(char)) {
                const digit = parseInt(char);
                result += " " + ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][digit];
              }
            }
          }
        }
      }
      return result.trim();
    }
    function convertToWords(num) {
      let originalNum = num;
      if (typeof num === "string") {
        num = num.replace(/,/g, "");
        num = parseFloat(num);
      }
      if (isNaN(num)) {
        return String(originalNum);
      }
      if (num === 0) {
        if (typeof originalNum === "string" && (originalNum.match(/0/g) || []).length > 1) {
          return originalNum;
        }
        return "zero,";
      }
      const isNegative = num < 0;
      num = Math.abs(num);
      let integerPart = Math.floor(num);
      const decimalPart = num - integerPart;
      let result = "";
      let hasPrevious = false;
      const scales = [
        { value: 1e18, name: "quintillion" },
        // 10^18
        { value: 1e15, name: "quadrillion" },
        // 10^15
        { value: 1e12, name: "trillion" },
        // 10^12
        { value: 1e9, name: "billion" },
        // 10^9
        { value: 1e6, name: "million" },
        // 10^6
        { value: 1e3, name: "thousand" }
        // 10^3
      ];
      for (const scale of scales) {
        const scaleAmount = Math.floor(integerPart / scale.value);
        if (scaleAmount > 0) {
          result += convertLessThanOneThousand(scaleAmount) + " " + scale.name + ", ";
          hasPrevious = true;
        }
        integerPart = integerPart % scale.value;
      }
      const remainder = integerPart;
      if (remainder > 0 || num < 1 && num > 0) {
        result += convertLessThanOneThousand(remainder);
      } else if (hasPrevious) {
        result = result.slice(0, -2);
      }
      if (decimalPart > 0) {
        let decimalStr;
        if (typeof originalNum === "string" && originalNum.includes(".")) {
          decimalStr = originalNum.split(".")[1];
        } else {
          const decimalDigits = decimalPart.toString().split(".")[1]?.length || 0;
          decimalStr = decimalPart.toFixed(decimalDigits).split(".")[1];
        }
        result += " point";
        for (let i = 0; i < decimalStr.length; i++) {
          const digit = parseInt(decimalStr[i]);
          result += " " + ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][digit];
        }
      }
      if (isNegative) {
        result = "negative " + result;
      }
      return result.replace(/,$/, "").trim();
    }
    if (typeof input === "string") {
      const trimmedInput = input.trim();
      const ordinalMatch = trimmedInput.match(/^(-?[\d,]+)(st|nd|rd|th)$/i);
      if (ordinalMatch) {
        const numPart = ordinalMatch[1];
        const num = parseFloat(numPart.replace(/,/g, ""));
        if (!isNaN(num)) {
          return getOrdinalWord(num);
        }
      }
      if (/^-?[\d,\.]+$/.test(trimmedInput) && /\d/.test(trimmedInput)) {
        return convertNumberString(trimmedInput);
      }
      if (/\d/.test(trimmedInput)) {
        const segments = trimmedInput.split(/([\d,\.]+[a-zA-Z]*)/);
        return segments.map((segment) => {
          if (!segment) return "";
          const match = segment.match(/^([\d,\.]+)([a-zA-Z]*)$/);
          if (match) {
            const numberPart = match[1];
            const suffix = match[2] || "";
            const word = convertNumberString(numberPart);
            if (suffix === "s") return word + "s";
            return suffix ? word + " " + suffix : word;
          }
          return segment;
        }).filter((segment) => segment !== "").join(" ").replace(/\s+/g, " ").trim();
      }
    }
    if (typeof input === "number") {
      return convertToWords(input);
    }
    return input;
  }
  function romanToInt(roman) {
    const romanMap = {
      "I": 1,
      "V": 5,
      "X": 10,
      "L": 50,
      "C": 100,
      "D": 500,
      "M": 1e3
    };
    let total = 0;
    let prevValue = 0;
    for (let i = roman.length - 1; i >= 0; i--) {
      const currentValue = romanMap[roman[i]];
      if (currentValue < prevValue) {
        total -= currentValue;
      } else {
        total += currentValue;
      }
      prevValue = currentValue;
    }
    if (total == 0) {
      return "";
    }
    return total;
  }

  // src/delimiterallignment.js
  function isSimilarWord(word1, word2, threshold = 0.7) {
    let text1 = isItAWord(word1, "Multilingual");
    let text2 = isItAWord(word2, "Multilingual");
    if (text1.length > 0 && text2.length > 0 && text1 == text2) {
      return true;
    }
    if (word1.length <= 5 || word2.length <= 5) {
      return false;
    }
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
            compute(i - 1, j),
            // deletion
            compute(i, j - 1),
            // insertion
            compute(i - 1, j - 1)
            // substitution
          );
          memo[key] = cost;
        }
        return memo[key];
      }
      return compute(s1.length, s2.length);
    }
    const maxLength = Math.max(word1.length, word2.length);
    const distance = levenshteinDistance(word1, word2);
    const similarityRatio = 1 - distance / maxLength;
    return similarityRatio >= threshold;
  }
  function normalizeTimestampedText(input) {
    const lines = input.trim().split("\n");
    const processedItems = [];
    const timeWordRegex = /(\d+(?:\.\d+)?)\s+(.*)/;
    function splitCompoundTerm(timestamp, term) {
      if (term.length === 1) {
        if (!(term === "." || term === "-" || term === ",")) {
          return [{
            timestamp,
            word: term
          }];
        }
        return [];
      }
      const words = term.split(/(?=[.])|(?<=[.])/);
      return words.map((word) => word.trim()).filter((word) => word && !(word === "." || word === "-" || word === ",")).map((word) => ({
        timestamp,
        word: word.replace(/[""]/g, "").replace(/[;]/g, "").trim()
      })).filter((item) => item.word.length > 0);
    }
    for (const line of lines) {
      const match = line.match(timeWordRegex);
      if (match) {
        const [, timestamp, word] = match;
        const cleanWord = word.replace(/[""]/g, "").trim();
        if (cleanWord) {
          const items = splitCompoundTerm(parseFloat(timestamp), cleanWord);
          if (items.length > 0) {
            processedItems.push(...items);
          }
        }
      }
    }
    return processedItems.filter((item) => item && item.word && item.word.trim().length > 0).map((item) => `${item.timestamp.toFixed(3)} ${item.word}`).join("\n");
  }
  var scoreWord = (a, b) => a && b && isSimilarWord(a.toLowerCase(), b.toLowerCase()) ? 1 : 0;
  var alignWordsSimple = (linesArray, text, maxLookahead) => {
    let result = [];
    let inputIndex = 0;
    let lastValidTime = linesArray?.[0]?.time ?? 0.03;
    let canupdateTime = true;
    const actualWords = (text.match(
      /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g
    ) ?? []).filter(
      (word) => word !== "." && word !== "-" && word !== "," && isItAWord(word, "Multilingual").length !== 0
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
      const remainingActualWords = actualWords.slice(result.length, result.length + maxLookahead).map((w) => w.toLowerCase());
      const skipPenalty = 0.7;
      const maxSkipScore = remainingActualWords.length * skipPenalty;
      let best = { idx: -1, score: 0 };
      for (let i = 0; i < remainingActualWords.length; i++) {
        const base = scoreWord(inputWord, remainingActualWords[i]);
        if (!base) continue;
        const skipped = i;
        let neighbor = 0;
        if (i > 0) {
          neighbor += scoreWord(
            linesArray[inputIndex - 1]?.words?.toLowerCase() ?? "",
            remainingActualWords[i - 1]
          ) * 0.4;
        }
        if (i + 1 < remainingActualWords.length) {
          neighbor += scoreWord(
            linesArray[inputIndex + 1]?.words?.toLowerCase() ?? "",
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
      } else {
        canupdateTime = true;
      }
      for (let i = 0; i < matchIndex; i++) {
        result.push(`${lastValidTime} ${actualWords[result.length]}`);
      }
      if (result.length < actualWords.length) {
        totalConfidence += Math.min(1, best.score);
        result.push(`${time} ${actualWords[result.length]}`);
      }
      if (inputIndex + 1 < linesArray.length) {
        lastValidTime = linesArray[inputIndex + 1].time;
      }
      inputIndex++;
    }
    while (result.length < actualWords.length) {
      result.push(`${lastValidTime} ${actualWords[result.length]}`);
    }
    return {
      result: result.join("\n"),
      linesArray,
      matchRate: totalConfidence / matchResults.totalAttempts
    };
  };
  function findBestLookahead(linesArray, text) {
    const lookaheadOptions = [1, 2, 3, 4, 5, 6];
    let bestResult = null;
    const actualWords = (text.match(
      /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g
    ) ?? []).filter(
      (word) => word !== "." && word !== "-" && word !== "," && isItAWord(word, "Multilingual").length !== 0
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
  var makeWordsUnique = (actualWords, linesArray) => {
    const wordCounts = {};
    const seenWords = {};
    const voskWordCounts = {};
    actualWords.forEach((word) => {
      const lower = word.toLowerCase();
      wordCounts[lower] = (wordCounts[lower] || 0) + 1;
    });
    linesArray.forEach((line) => {
      const lower = line.words.toLowerCase();
      voskWordCounts[lower] = (voskWordCounts[lower] || 0) + 1;
    });
    return actualWords.map((word) => {
      const lower = word.toLowerCase();
      seenWords[lower] = (seenWords[lower] || 0) + 1;
      const actualCount = wordCounts[lower];
      const voskCount = voskWordCounts[lower] || 0;
      if (actualCount > voskCount && seenWords[lower] < actualCount) {
        if (seenWords[lower] === 1) {
          return word + "replacedduplicate";
        } else if (seenWords[lower] === 2) {
          return word + "replacedtriplicate";
        } else if (seenWords[lower] === 3) {
          return word + "replacedquadruplicate";
        } else {
          return word + "replaced" + replaceNumbers(seenWords[lower] + 1 + "").replace(/[\s-]/g, "") + "plicate";
        }
      }
      return word;
    }).join(" ");
  };
  function inputTexttoLinesArray(inputText) {
    const lines = inputText.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);
    let linesArray = [];
    for (let i = 0; i < lines.length; i++) {
      const [time, wordParts] = lines[i].split(" ");
      linesArray.push({
        time,
        words: wordParts
      });
    }
    return linesArray;
  }
  function mergeWordParts(linesArray) {
    return linesArray.map((line) => line.words).join(" ").trim();
  }
  function splitWordParts(linesArray, replacedWords) {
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
    if (value.trim().startsWith("{")) {
      return string;
    }
    let params = data?.params?.replace(/[^gmisuyd]/gi, "") || "ig";
    value = value.trim();
    if (!value || /\s|[.!,$"]/.test(value)) {
      return string;
    }
    return string.replace(new RegExp(key, params), value);
  }
  function replaceWordsInLinesArray(linesToReplace) {
    linesToReplace = replaceValuesInString(linesToReplace);
    return linesToReplace;
  }
  function parseKokoroData(inputText, text) {
    if (inputText.match(/WORD BOUNDARY DATA WITH INDEX/gm)) {
      let myResult = parseBoundaryIndexData(inputText, text);
      return myResult;
    }
    inputText = inputText.replace("WORD BOUNDARY DATA", "").trim();
    inputText = normalizeTimestampedText(inputText);
    let linesArray = inputTexttoLinesArray(inputText);
    let replacedWords = replaceWordsInLinesArray(mergeWordParts(linesArray));
    linesArray = splitWordParts(linesArray, replacedWords);
    const bestAlignment = findBestLookahead(linesArray, text);
    inputText = bestAlignment.result;
    const lines = inputText.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);
    let padding = text.match(/^ */)[0].length;
    text = text.trim();
    const result = [];
    const regex = /(?:(?<![^\s,.;!?"()\[\]\\{}])\d{1,}(?:[,.]\d{1,})*(?:[\.,]\d+)?(?![^\s,.;!?"()\[\]\\{}]))|(?:[^\s,.;!?"()\[\]\\{}]+)/g;
    let match;
    let wordIndex = 0;
    while ((match = regex.exec(text)) !== null) {
      const word = match[0];
      if (word === "." || word === "," || word === "-" || isItAWord(word, "Multilingual").length === 0) {
        continue;
      }
      if (wordIndex < lines.length) {
        const line = lines[wordIndex];
        const [timeIndex, phoneme] = line.split(" ");
        const synthesizedTimeIndex = parseFloat(timeIndex);
        result.push({
          charIndex: match.index + padding,
          charLength: word.length,
          word,
          synthesizedTimeIndex
        });
        wordIndex++;
      } else {
        break;
      }
    }
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i].synthesizedTimeIndex == result[i + 1].synthesizedTimeIndex) {
        result[i + 1].charLength = result[i + 1].charIndex - result[i].charIndex + result[i + 1].charLength;
        result[i + 1].charIndex = result[i].charIndex;
      }
    }
    return result;
  }
  function parseBoundaryIndexData(inputText, text) {
    const lines = inputText.split("\n").map((line) => line.trim()).filter((line) => line !== "");
    const parsedData = [];
    const leadingSpaces = text.match(/^\s*/);
    const spaceCount = leadingSpaces ? leadingSpaces[0].length : 0;
    for (const line of lines) {
      const parts = line.split(/\s+/);
      if (parts.length !== 3 || isItAWord(parts[1], "Multilingual").length == 0) {
        continue;
      }
      const startTime = parseFloat(parts[0]);
      const word = parts[1];
      const tokenIndex = parseInt(parts[2], 10);
      const charLength = word.length;
      parsedData.push({
        charIndex: tokenIndex + spaceCount,
        charLength,
        word,
        synthesizedTimeIndex: startTime
      });
    }
    return parsedData;
  }
  function parsePiperData(inputText, text) {
    if (inputText.match(/WORD BOUNDARY DATA WITH INDEX/gm)) {
      let result = parseBoundaryIndexData(inputText, text);
      return result;
    } else if (inputText.match(/KOKORO/gm) || inputText.match(/WORD BOUNDARY DATA/gm)) {
      let result = parseKokoroData(inputText, text);
      return result;
    }
    try {
      inputText = inputText.replace(/Converting (0) phoneme\(s\)/g, "");
      text = text.replace(/\.{2,}/g, (match2) => " " + " ".repeat(match2.length - 1)).trimEnd();
      const regex = /Converting (\d+) phoneme\(s\) to ids: (.*?)(.)\s*\[.*?\]\s*\[.*?\]\s*\[.*?\]\s*Synthesized (\d+\.\d+) second\(s\)/gs;
      var matches = [];
      var tmpMatch = [];
      let match;
      let cumulativeDuration = 0;
      let lastSubtracted = 0;
      while ((match = regex.exec(inputText)) !== null) {
        if (match[1] != null && match[1] != "0" && match[3].match(/[!?,.]/)) {
          matches.push({
            charIndex: -1,
            charLength: -1,
            phonemeCount: match[1],
            // This remains a string
            phonemeString: match[2],
            englishPhonemeString: PtoEConv(match[2]),
            lastCharacter: match[3],
            // This is the punctuation at the end as in . or a letter if it's the last sentence, at times.
            synthesizedTimeIndex: cumulativeDuration
            // Use the cumulative duration
          });
          cumulativeDuration += parseFloat(lastSubtracted);
          lastSubtracted = 0;
        } else {
          tmpMatch.push({
            charIndex: -1,
            charLength: -1,
            phonemeCount: match[1],
            // This remains a string
            phonemeString: match[2],
            englishPhonemeString: PtoEConv(match[2]),
            lastCharacter: match[3],
            // This is the punctuation at the end as in . or a letter if it's the last sentence, at times.
            synthesizedTimeIndex: cumulativeDuration
            // Use the cumulative duration
          });
          cumulativeDuration += parseFloat(lastSubtracted);
          lastSubtracted = 0;
          cumulativeDuration -= parseFloat(match[4]);
          lastSubtracted = parseFloat(match[4]);
        }
        cumulativeDuration += parseFloat(match[4]);
      }
      if (matches.length == 0) {
        matches = tmpMatch;
      }
      let currentIndex = 0;
      for (let i = 0; i < matches.length; i++) {
        const { lastCharacter } = matches[i];
        let padding = 0;
        let phonemeLength = matches[i].englishPhonemeString.length;
        if (phonemeLength > 6) {
          padding = phonemeLength / 2;
        }
        let charIndex = findNonNumericChar(text, lastCharacter, currentIndex + padding);
        if (lastCharacter === ",") {
          let commaCount = countCommas(matches[i].englishPhonemeString);
          for (let c = 0; c <= commaCount; c++) {
            charIndex = text.indexOf(lastCharacter, currentIndex + 1);
          }
        }
        if (charIndex > text.length) {
          charIndex = text.length;
        }
        if (lastCharacter.match(/[^!?,.]/)) {
          charIndex = text.length - 1;
        }
        if (charIndex == -1 && i > 0) {
          charIndex = text.length - 1;
        }
        if (i == matches.length - 1) {
          charIndex = charIndex < text.length - 2 ? text.length - 1 : charIndex;
        }
        if (matches.length == 1) {
          matches[i].charIndex = 0;
          matches[i].charLength = text.length;
          continue;
        } else if (matches.length != 1 && charIndex !== -1) {
          matches[i].charIndex = currentIndex === 0 ? 0 : matches[i - 1].charIndex + matches[i - 1].charLength + 1;
          matches[i].charLength = charIndex - matches[i].charIndex + 1;
          currentIndex = charIndex + 1;
        } else {
          matches[i].charIndex = 0;
          matches[i].charLength = 0;
        }
      }
      return matches;
    } catch (error) {
      console.error("Error:", error);
      return "";
    }
  }
  function findNonNumericChar(text, char, currentIndex) {
    currentIndex = Math.floor(currentIndex);
    const escapedChar = char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = char.match(/[.!?]/) ? new RegExp(`([.!?])(?!\\.*[.!?])(?!\\d)`) : new RegExp(`${escapedChar}(?!\\d)`);
    const match = text.slice(currentIndex).match(regex);
    return match ? currentIndex + match.index : -1;
  }
  function countCommas(text) {
    const matches = text.match(/,/g);
    return matches ? matches.length : 0;
  }
  var phonemeToEnglishMap = {
    // Vowels
    "\u0250": "a",
    "\xE6": "a",
    "\u0251": "a",
    "\u0259": "a",
    "\u028C": "u",
    "\u025B": "e",
    "\u026A": "i",
    "i": "ee",
    "i\u02D0": "ee",
    "\u0254": "o",
    "\u028A": "oo",
    "u": "u",
    "u\u02D0": "oo",
    "\u025C": "ur",
    // Diphthongs
    "e\u026A": "ay",
    "a\u026A": "i",
    "\u0254\u026A": "oy",
    "o\u028A": "o",
    "a\u028A": "ow",
    "\u026A\u0259": "ea",
    "\u025B\u0259": "air",
    "\u028A\u0259": "ure",
    // Consonants
    "b": "b",
    "d": "d",
    "\xF0": "th",
    "d\u0292": "j",
    "f": "f",
    "g": "g",
    "h": "h",
    "j": "y",
    "k": "k",
    "l": "l",
    "m": "m",
    "n": "n",
    "\u014B": "ng",
    "p": "p",
    "r": "r",
    "\u0279": "r",
    "s": "s",
    "\u0283": "sh",
    "t": "t",
    "\u03B8": "th",
    "v": "v",
    "w": "w",
    "z": "z",
    "\u0292": "zh",
    "\u027E": "t",
    "\u02D0\u0294": "te",
    "n\u0329": "n",
    // Common combinations
    "\u026A\u014B": "ing",
    "\u025A": "er",
    "\u025D": "ur",
    "ju": "u",
    "\u02C8\u026A\u0279": "ir",
    "\u02C8e\u026A": "ay",
    "\u02C8\u026A": "i",
    "\u02C8\u025B": "e",
    "\u02C8\xE6": "a",
    "\u02C8o\u028A": "o",
    "\u02C8u": "u",
    // Stress and other symbols
    "\u02CC": "",
    "\u1D7B": "i",
    ".": " ",
    " ": " "
  };
  function convertPhonemeTranscriptionToEnglish(transcription) {
    if (!transcription) return "";
    let result = transcription;
    const phonemePattern = Object.keys(phonemeToEnglishMap).sort((a, b) => b.length - a.length).map((phoneme) => phoneme.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const regex = new RegExp(phonemePattern, "g");
    result = result.replace(regex, (match) => phonemeToEnglishMap[match] || match);
    result = result.replace(/\s+/g, " ").trim();
    result = result.charAt(0).toUpperCase() + result.slice(1);
    result = result.replace(/[ˈˌː]/g, "");
    return result;
  }
  function PtoEConv(txt) {
    return convertPhonemeTranscriptionToEnglish(txt);
  }
  function isItAWord(msgStr, currentVoice) {
    if (G.serverAddress && G.serverAddress.trim().length > 0) {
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
      let regex = new RegExp("[" + extras + "a-z0-9\u0430-\u044F]", "gi");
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

  // src/estimatedprogress.js
  var afiLastHighligt = -1;
  function adjustforinflation(indx) {
    try {
      if (afiLastHighligt != G.lastHilight && G.lastReadstr) {
        G.totalReadStrLen += G.lastReadstr.length;
        afiLastHighligt = G.lastHilight;
        G.lastReadstr = "";
      }
      let lh = G.spanxLocations[G.lastHilight];
      G.readMultipleNodes && (lh = G.nodesToWords[lh]);
      let readStr = trimmer(G.originalHtml.substring(0, indx - lh));
      G.lastReadstr = readStr;
      if (G.NotOnboundary) {
        G.lastReadstr = G.originalHtml;
      }
      return readStr.length + G.totalReadStrLen;
    } catch (Ex) {
      console.log(Ex);
      return 0;
    }
  }
  function getEstimatedProgress() {
    try {
      var totalLength;
      var readingIndex;
      if (G._ultrafast) {
        totalLength = G._ultra_xLength;
        readingIndex = adjustforinflation(G.richCaretIndex) + G._ultra_xLengthRead;
      } else {
        totalLength = G.x.length;
        readingIndex = G.richCaretIndex;
      }
      if (G.startedReadingIndex == -1) {
        G.startedReadingIndex = readingIndex;
      }
      if (G.originalTitle == "") {
        G.originalTitle = document.title;
      }
      var elapsedTime = Date.now() - G.startTimer;
      var readSofar = readingIndex - G.startedReadingIndex;
      var remaining = totalLength - readingIndex;
      var timeLeft = elapsedTime / readSofar * remaining;
      if (timeLeft >= 0 && timeLeft != Infinity) {
        var readProgress = msToTime(timeLeft) + " " + (readingIndex / totalLength * 100).toFixed(2) + "% ";
        outputEsimatedProgress(readProgress);
      }
    } catch (Ex) {
      console.log(Ex);
    }
  }
  function outputEsimatedProgress(readProgress) {
    if (G.originalTitle != "") {
      if (G._ultrafast) {
        readProgress = readProgress + " " + G.originalTitle;
      } else {
        readProgress = readProgress + " " + G.originalTitle;
      }
      document.title = readProgress;
    }
  }
  function msToTime(ms) {
    let seconds = ms / 1e3;
    let minutes = ms / (1e3 * 60);
    let hours = ms / (1e3 * 60 * 60);
    let days = (ms / (1e3 * 60 * 60 * 24)).toFixed(1);
    if (seconds < 60) return seconds.toFixed(1) + " Sec";
    else if (minutes < 60) return minutes.toFixed(1) + " Min";
    else if (hours < 24) return hours.toFixed(1) + " Hrs";
    else return days + " Days";
  }

  // src/linkedlist.js
  var LinkNode = class {
    constructor(data, realIndex, extra = null, next = null, lastIndex = null) {
      this.data = data;
      this.extra = extra;
      this.realIndex = realIndex;
      this.lastIndex = lastIndex;
      this.next = next;
    }
  };
  var LinkedList = class {
    constructor() {
      this.next = null;
      this.size = 0;
      this.tail = null;
      this.resumeFrom = null;
      this.resumeNode = null;
    }
    /*Insert into the tail if nothing was deleted, would have to update tail otherwise*/
    insertToTail(data, realIndex, extra = null, next = null, lastIndex = null) {
      const node = new LinkNode(data, realIndex, extra, next, lastIndex);
      if (this.tail == null) {
        this.next = node;
        this.tail = node;
      } else {
        this.tail.next = node;
        this.tail = node;
      }
      this.size++;
    }
    /*insertToTail(data, realIndex) {
      const node = new LinkNode(data, realIndex);
      let tail = null;
      if (!this.next) {
        this.next = node;
      } else {
        tail = this.next;
        while (tail.next) {
          tail = tail.next;
        }
        tail.next = node;
      }
      this.size++;
    }*/
    giveMeTheString() {
      var current = this;
      var str = "";
      while (current.next != null) {
        str += current.next.data;
        current = current.next;
      }
      return str;
    }
    giveMeTheStringAndIndex() {
      var current = this;
      var str = "";
      while (current.next != null) {
        str += "|" + current.next.realIndex + "|";
        str += current.next.data;
        current = current.next;
      }
      return str;
    }
    removeAndReplaceFromIndex(myStart, myLength, newString) {
      var current = this;
      if (this.size < myStart + myLength) {
        return false;
      }
      var i = 0;
      if (this.resumeFrom && myStart > this.resumeFrom) {
        i = this.resumeFrom;
        current = this.resumeNode;
      }
      for (; current.next != null && i < myStart; i++) {
        current = current.next;
      }
      this.resumeFrom = i;
      this.resumeNode = current;
      if (current.next != null) {
        var firstIndex = current.next.realIndex;
        var extra = current.next.extra;
        var lastExtra = current.next.extra;
      } else {
        firstIndex = myLength * -1;
        extra = { nodeIndex: -1 };
        lastExtra = { nodeIndex: -1 };
      }
      var lastIndex = 0;
      if (myLength == 0) {
        if (current.next.lastIndex != null) {
          lastIndex = current.next.lastIndex;
        } else {
          lastIndex = current.next.realIndex;
        }
        lastExtra = current.next.extra;
      }
      for (i = 0; i < myLength; i++) {
        if (i + 1 == myLength) {
          if (current.next.lastIndex != null) {
            lastIndex = current.next.lastIndex;
          } else {
            lastIndex = current.next.realIndex;
          }
          lastExtra = current.next.extra;
        }
        current.next = current.next.next;
        this.size--;
      }
      var myStringArray = Array.from(newString);
      for (i = 0; i < myStringArray.length; i++) {
        const node = new LinkNode(myStringArray[i], firstIndex);
        if (myStringArray.length == 1) {
          node.realIndex = firstIndex;
        } else {
          if (i + 1 == myStringArray.length) {
            node.realIndex = lastIndex;
          }
        }
        if (i > 0) {
          if (lastExtra != extra) {
            node.realIndex = 0;
          }
          node.extra = lastExtra;
        } else {
          node.extra = extra;
        }
        node.lastIndex = lastIndex;
        node.next = current.next;
        current.next = node;
        current = current.next;
        this.size++;
      }
      return true;
    }
  };
  function insertListToTail(str, start = 0) {
    const extra = { nodeIndex: G._allDescendantsCounter };
    for (var i = 0; i < str.length; i++) {
      let index = start;
      if (start < 0) {
        index = 0;
      }
      G._globalLinkedList.insertToTail(str.substring(i, i + 1), index, extra);
      start++;
    }
  }
  function replaceValuesInList(linkedList) {
    var OriginalStr = linkedList.giveMeTheString();
    for (const [key, value] of Object.entries(G.replaceDictionary)) {
      try {
        const regex = new RegExp(G.spaceAlternative, "g");
        OriginalStr = OriginalStr.replace(regex, " ");
        OriginalStr = processKeyValuesForReplace(key, value, linkedList, OriginalStr);
      } catch (ex) {
        console.log(ex);
      }
    }
  }
  function processKeyValuesForReplace(key, data, linkedList, OriginalStr) {
    let value, params = "ig", my_tmpStr, groupFix, excludeList;
    if (data instanceof Object) {
      my_tmpStr = data.value;
      value = data.value;
      params = data.params.replace(/[^gmisuyd]/gi, "");
      if (!params) params = "ig";
    } else {
      my_tmpStr = data;
      value = data;
    }
    groupFix = my_tmpStr;
    if (groupFix.startsWith("{replaceRomanNumerals}")) {
      excludeList = key.trim() !== "" ? key : null;
      key = "(?<!\\S -)\\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\\b|\\s|-|$|[.,!?])";
    }
    const mykey = key;
    const reg = new RegExp(mykey, params);
    let result, possibleChange = false, replaceOffset = 0;
    const hasG = params.includes("g");
    while ((result = reg.exec(OriginalStr)) !== null) {
      possibleChange = true;
      if (result.index === reg.lastIndex && hasG) {
        reg.lastIndex++;
      }
      if (groupFix.startsWith("{Lcase}")) {
        my_tmpStr = result[0].toLowerCase();
      }
      if (groupFix.startsWith("{replaceRomanNumerals}")) {
        my_tmpStr = replaceRomanNumerals(result[0], excludeList);
      }
      if (groupFix.startsWith("{replaceNumbers}")) {
        my_tmpStr = replaceNumbers(result[0], excludeList);
      }
      if (value.match(/\$\d/gi)) {
        for (let i = 1; i < result.length; i++) {
          const tmpResult = result[i];
          if (typeof tmpResult !== "undefined") {
            const myExp = new RegExp("\\$" + i, "ig");
            my_tmpStr = my_tmpStr.replace(myExp, tmpResult);
          }
        }
      }
      let newstr;
      let success;
      if (mykey === "\\s+" || mykey === "\\s{2,}") {
        const word_regexp = /\n/;
        newstr = result[0].match(word_regexp) ? "\n" : my_tmpStr;
        success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, newstr);
      } else {
        success = linkedList.removeAndReplaceFromIndex(result.index + replaceOffset, result[0].length, my_tmpStr);
      }
      if (success) {
        replaceOffset += Array.from(my_tmpStr).length - result[0].length;
      }
      my_tmpStr = groupFix;
      if (reg.lastIndex === 0) break;
    }
    return possibleChange ? linkedList.giveMeTheString() : OriginalStr;
  }
  function replaceRomanNumerals(input, excludeList = null) {
    const defaultExcludedPatterns = [
      "I",
      "IV",
      "V",
      "XL",
      "MC",
      "CD",
      "DC",
      "X",
      "C",
      "L",
      "D",
      "M",
      "VI",
      "XI",
      "IX",
      "CI",
      "DI",
      "LI",
      "MI",
      "CLI",
      "MCI",
      "CIV",
      "DIV",
      "LIV",
      "MIX",
      "VIC",
      "MDI",
      "CV",
      "DM",
      "LC",
      "LI",
      "MC",
      "MD",
      "VI",
      "IM",
      "MM",
      "MX",
      "IC",
      "XI",
      "IX",
      "CX",
      "DX",
      "LX",
      "MV",
      "CM",
      "DM",
      "LM",
      "MM",
      "VM",
      "CC",
      "ML"
    ];
    const excludedPatterns = excludeList ? excludeList.split(",").map((pattern) => pattern.trim()) : defaultExcludedPatterns;
    return input.replace(
      /(?<!\S \-)\b(?=[MDCLXVI])(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(?=\b|\s|\-|$|[.,!?])/g,
      (match) => {
        if (excludedPatterns.includes(match)) {
          return match;
        }
        return romanToInt(match);
      }
    );
  }

  // src/storage.js
  function bookmarkPauseLocation() {
    let passvalue = G.childsNodeValue;
    if (G.serverAddress?.trim() != "" && (passvalue == null || passvalue == "" || passvalue == void 0)) {
      passvalue = G.lastDoc?.firstChild?.nodeValue;
    }
    if (G.lastDoc) {
      saveBookmarkToStorage(window.location.href, passvalue);
    }
  }
  function bookmarkKey(url) {
    const hashAt = url.indexOf("#");
    const dashAt = url.lastIndexOf("---");
    if (hashAt === -1 || dashAt < hashAt) return url;
    try {
      const ownHost = new URL(chrome.runtime.getURL("")).host;
      if (new URL(url).host === ownHost) return url.slice(0, dashAt);
    } catch {
    }
    return url;
  }
  function saveBookmarkToStorage(key, value) {
    key = bookmarkKey(key);
    if (trimmer(key).length > 2500 || trimmer(value).length > 2500) {
      return;
    }
    chrome.storage.local.get(
      {
        storedUrlArray: {},
        indexedArray: []
      },
      function(data) {
        let urlArray = data.storedUrlArray;
        let indexedArray = data.indexedArray;
        indexedArray = pushKey(indexedArray, key, urlArray);
        urlArray[key] = value;
        chrome.storage.local.set({
          storedUrlArray: urlArray,
          indexedArray
        });
      }
    );
  }
  function pushKey(indexedArray, key, urlArray) {
    var newArray = [];
    var j = 0;
    for (let i = 0; indexedArray != null && i < indexedArray.length; i++) {
      if (indexedArray[i] == key) {
      } else {
        newArray[j] = indexedArray[i];
        j++;
      }
    }
    newArray.push(key);
    if (newArray.length > 250) {
      const firstElement = newArray.shift();
      delete urlArray[firstElement];
    }
    return newArray;
  }
  function getBookmarkFromStorage(key) {
    chrome.storage.local.get(
      {
        storedUrlArray: {}
      },
      function(data) {
        let urlArray = data.storedUrlArray;
        G.bookmarkString = urlArray[key];
        changeSpeechCircleColor();
      }
    );
  }

  // src/dragula.js
  var DragElement = class {
    constructor({ hasSelection: hasSelection2, showOCRreader: showOCRreader2, sendClick: sendClick2, togglePlayButton: togglePlayButton2 }) {
      this.wasDragged = false;
      this.isTouchInput = false;
      this.hasSelection = hasSelection2;
      this.showOCRreader = showOCRreader2;
      this.sendClick = sendClick2;
      this.togglePlayButton = togglePlayButton2;
      this.onDragElementContextMenu = this.onDragElementContextMenu.bind(this);
    }
    updateDragged(bln) {
      this.wasDragged = bln;
    }
    onDragElementContextMenu(e) {
      e.preventDefault();
      if (this.isTouchInput) return;
      if (!inIframe()) {
        this.showOCRreader();
      }
    }
    dragElement(elmnt) {
      this.elmnt = elmnt;
      const self = this;
      elmnt.removeEventListener("contextmenu", this.onDragElementContextMenu);
      elmnt.addEventListener("contextmenu", this.onDragElementContextMenu);
      function is_touch_device() {
        try {
          document.createEvent("TouchEvent");
          return true;
        } catch (e) {
          return false;
        }
      }
      var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
      var currentTarget = [];
      var clickXpos;
      var clickYpos;
      var startPosX, startPosY;
      G.touch_capable = is_touch_device();
      var wasPressed = false;
      elmnt.ontouchstart = dragMouseDown;
      elmnt.onmousedown = dragMouseDown;
      function dragMouseDown(e) {
        const isTouch = e.touches && e.touches.length > 0;
        self.isTouchInput = isTouch;
        if (!isTouch && e.button !== 0) {
          document.onmouseup = null;
          document.onmousemove = null;
          return;
        }
        wasPressed = true;
        elmnt.style.transition = null;
        e.preventDefault();
        const clientX = isTouch ? e.touches[0].pageX : e.clientX;
        const clientY = isTouch ? e.touches[0].pageY : e.clientY;
        pos3 = clientX;
        pos4 = clientY;
        startPosX = clientX;
        startPosY = clientY;
        document.ontouchend = closeDragElement;
        document.addEventListener("touchmove", elementDrag, { passive: false });
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
      }
      function elementDrag(e) {
        e.preventDefault();
        const isTouch = e.touches && e.touches.length > 0;
        const clientX = isTouch ? e.touches[0].pageX : e.clientX;
        const clientY = isTouch ? e.touches[0].pageY : e.clientY;
        pos1 = pos3 - clientX;
        pos2 = pos4 - clientY;
        pos3 = clientX;
        pos4 = clientY;
        if (elmnt.style.left && elmnt.style.top) {
          clickXpos = parseInt(elmnt.style.left) - 3;
          clickYpos = parseInt(elmnt.style.top);
        }
        elmnt.style.top = elmnt.offsetTop - pos2 + "px";
        elmnt.style.left = elmnt.offsetLeft - pos1 + "px";
      }
      function closeDragElement() {
        document.ontouchend = null;
        document.removeEventListener("touchmove", elementDrag, {
          passive: false
        });
        document.onmouseup = null;
        document.onmousemove = null;
        elmnt.style.bottom = G.circlebottom;
        elmnt.style.right = G.circleright;
        elmnt.style.left = G.circleleft;
        elmnt.style.top = G.circletop;
        if (clickXpos == void 0 || clickYpos == void 0) {
          clickXpos = pos3;
          clickYpos = pos4;
        }
        temporarilyHideSpeechCircle();
        if (self.hasSelection() && wasDragged(startPosX, pos3, startPosY, pos4) == false || G.canceled == false && wasDragged(startPosX, pos3, startPosY, pos4) == false) {
          clickXpos = pos3;
          clickYpos = pos4;
          trigger(true);
        } else if (clickXpos && clickYpos && wasPressed) {
          wasPressed = false;
          currentTarget = [];
          var elms = document.elementFromPoint(
            clickXpos + G.dragsizeValue / 2,
            clickYpos + G.dragsizeValue / 2
          );
          if (elms) {
            currentTarget.push(elms);
          }
          elms = document.elementsFromPoint(
            clickXpos + G.dragsizeValue / 2,
            clickYpos + G.dragsizeValue / 2
          );
          if (elms && elms.length > 1) {
            currentTarget.push(
              document.elementsFromPoint(
                clickXpos + G.dragsizeValue / 2,
                clickYpos + G.dragsizeValue / 2
              )[1]
            );
          }
          if (wasDragged(startPosX, pos3, startPosY, pos4) == false) {
            if (G._ultrafast && G.pressedOnBookmarkOrPlay == false && trimmer(G.bookmarkString).length > 0) {
              if (autoPlayThisSite(false)) {
                G.autoReadContainer = autoPlayThisSite();
              }
              G.pressedOnBookmarkOrPlay = true;
              currentTarget = [];
              currentTarget.push("bookmark");
              trigger(false);
              return;
            }
            trigger(true);
            return;
          }
          G.px = clickXpos + G.dragsizeValue / 2;
          G.py = clickYpos + G.dragsizeValue / 2;
          if (currentTarget && currentTarget.length > 0) {
            trigger();
          }
        }
      }
      function wasDragged(x1, x2, y1, y2) {
        if (x1 && x2 && y1 && y2 && Math.abs(x1 - x2) < 10 && Math.abs(y1 - y2) < 10) {
          self.updateDragged(false);
          return false;
        }
        self.updateDragged(true);
        return true;
      }
      function trigger(toggle = false) {
        if (G.canceled == false) {
          if (toggle) {
            self.togglePlayButton();
          } else {
            G.allowEditableScan = false;
            self.sendClick(null, currentTarget);
            G.allowEditableScan = true;
          }
        } else {
          chrome.storage.local.get(
            {
              onOff: "on",
              isPlaying: "off"
            },
            function(data) {
              if (data.onOff !== "off" && data.isPlaying == "off") {
                if (toggle) {
                  if (self.hasSelection()) {
                    G.allowEditableScan = false;
                    self.sendClick(null, window.getSelection().anchorNode.parentNode);
                    G.allowEditableScan = true;
                  } else {
                    if (G.x == null) {
                      sendMessageToBackground("play-selection");
                    }
                    self.togglePlayButton();
                  }
                } else {
                  G.allowEditableScan = false;
                  self.sendClick(null, currentTarget);
                  G.allowEditableScan = true;
                }
              }
            }
          );
        }
      }
      function temporarilyHideSpeechCircle() {
        if ((G.circletop == "10px" || G.x == null) && self.hasSelection() == false && wasDragged(startPosX, pos3, startPosY, pos4) == false && G.canceled == true && (trimmer(G.bookmarkString).length == 0 || G.pressedOnBookmarkOrPlay == true)) {
          G.oncePerPage = false;
          moveCircle(null, "100px");
          unhideAfterDelay();
        }
      }
      function unhideAfterDelay() {
        var interval2 = setInterval(function() {
          moveCircle(null, "10px");
          clearInterval(interval2);
        }, 2e3);
      }
      function moveCircle(left, right) {
        let speechCircle = self.elmnt;
        if (speechCircle && speechCircle.style) {
          speechCircle.style.transition = "all .5s ease-in-out";
          speechCircle.style.left = left;
          speechCircle.style.right = right;
        }
      }
    }
  };

  // src/domutils.js
  function isItHidden(x, deepscan = true) {
    try {
      if (x.nodeName === "BR") return false;
      if (x.nodeType === Node.COMMENT_NODE) return true;
      if (!(x instanceof HTMLElement)) return false;
      if (G.readAriaHidden === false && x.getAttribute("aria-hidden") === "true") {
        return true;
      }
      if (deepscan) {
        const style = window.getComputedStyle(x);
        return style.display === "none" || style.visibility === "hidden";
      }
    } catch (E) {
    }
    return false;
  }
  var prohibitedWithoutSVG = /* @__PURE__ */ new Set(["select", "noscript", "script", "option", "input", "title"]);
  var prohibitedWithSVG = /* @__PURE__ */ new Set(["select", "noscript", "script", "option", "input", "title", "svg"]);
  function checker(value) {
    return !(G.allowSVG ? prohibitedWithSVG : prohibitedWithoutSVG).has(value);
  }
  function checkAllParents(el2) {
    if (G.allowSVG) {
      let isSVG = traverseTagName(el2.parentNode, /\bsvg\b/gi);
      if (isSVG && el2.parentNode.tagName.match(/\bstyle\b/gi)) {
        return true;
      }
    }
    while (el2 != null) {
      if (el2 instanceof ShadowRoot) {
        el2 = el2.host;
        continue;
      }
      if (isItHidden(el2) === true || el2.tagName && checker(el2.tagName.toLowerCase()) === false) {
        return true;
      }
      el2 = el2.parentNode;
    }
    return false;
  }
  function outsideOnly(node) {
    if (!G.onlySelector) return false;
    const el2 = node.nodeType === 1 ? node : node.parentElement;
    return !el2?.closest(G.onlySelector);
  }
  function filterByAttributeNameAndValue(el2) {
    if (!G.filterValues || !G.filterValues.length) {
      return false;
    }
    let currentEl = el2;
    while (currentEl) {
      for (let i = 0; currentEl instanceof HTMLElement && i < G.filterValues.length; i++) {
        const filter = G.filterValues[i];
        if (currentEl.hasAttribute(filter.attributeName)) {
          const elValue = currentEl.getAttribute(filter.attributeName);
          const filterValueParts = filter.attributeValue.split(" ");
          const elValueParts = elValue.toLowerCase().split(" ");
          let allValuesMatch = true;
          for (let j = 0; j < filterValueParts.length; j++) {
            if (!elValueParts.includes(filterValueParts[j])) {
              allValuesMatch = false;
              break;
            }
          }
          if (allValuesMatch) {
            return true;
          }
        }
      }
      currentEl = currentEl.parentElement;
    }
    return false;
  }
  function traverseTagName(node, regxMatch) {
    while (node != null && node != void 0) {
      if (node.tagName && node.tagName.match(regxMatch)) {
        return true;
      }
      node = node?.parentNode;
    }
    return false;
  }
  var BLOCK_CONTAINERS = /* @__PURE__ */ new Set([
    "DIV",
    "P",
    "ARTICLE",
    "SECTION",
    "MAIN",
    "HEADER",
    "FOOTER",
    "ASIDE",
    "NAV",
    "BLOCKQUOTE",
    "PRE",
    "FIGURE",
    "UL",
    "LI",
    "OL",
    "DL",
    "TABLE",
    "FORM",
    "FIELDSET",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "HR",
    "ADDRESS",
    "DETAILS",
    "SUMMARY",
    "DIALOG",
    "CANVAS",
    "VIDEO",
    "AUDIO",
    "TD",
    "TH",
    "CAPTION"
  ]);
  function findNearestBlockContainer(element) {
    let current = element;
    while (current && current.parentElement) {
      if (BLOCK_CONTAINERS.has(current.parentElement.tagName)) {
        return current.parentElement;
      }
      current = current.parentElement;
    }
    return null;
  }
  var isDescendant = function(parent, child) {
    if (!parent || !child) return true;
    if (!child.isConnected) return true;
    return parent.contains(child);
  };
  function insideCur(red, cur) {
    let p = 0;
    while (red !== null && p < 200) {
      if (red === cur) {
        return true;
      }
      p++;
      red = red.parentNode;
    }
    return false;
  }
  var pointInRect = (x1, y1, x2, y2, x, y) => x > x1 && x < x2 && y > y1 && y < y2;
  function theSame(rectA, rectB) {
    if (rectA.top == rectB.top) {
      return true;
    }
    if (rectA.top < rectB.top) {
      return checkIt(rectA, rectB);
    } else {
      return checkIt(rectB, rectA);
    }
  }
  function checkIt(rectA, rectB) {
    if (rectA.top < 0 || rectB.top < 0) {
      return false;
    }
    return rectA.top + rectA.height / 2 >= rectB.top;
  }
  function hasWhiteSpaceStyle(my_node) {
    return false;
    try {
      const WSMatch = /\bpre\b|\bpre-wrap\b|\bpre-line\b|\break-spaces\b/gi;
      let whiteSpace = window.getComputedStyle(my_node.parentNode).whiteSpace;
      if (whiteSpace.match(WSMatch)) {
        return true;
      } else {
        return false;
      }
    } catch (Ex) {
    }
    return false;
  }
  function wrap(el2, wrapper) {
    try {
      el2.parentNode.insertBefore(wrapper, el2);
      wrapper.appendChild(el2);
    } catch (Ex) {
      G.lastDoc = null;
      G.doc = null;
      console.log(Ex);
    }
  }
  function insertAfter(referenceNode, newNode) {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
  }
  function createSpan(spanid) {
    var wrapper = document.createElement("customreadxspan");
    wrapper.setAttribute("id", "ttsh" + G.spanid);
    setInheritColor(wrapper);
    return wrapper;
  }
  function setInheritColor(e) {
    try {
      e.style.color = "inherit";
    } catch (E) {
    }
  }
  function partialNode(wrapper, myString, spanid, alldescendants) {
    let wrapper2 = createSpan(spanid);
    var cn = alldescendants.cloneNode(false);
    cn.nodeValue = myString;
    wrapper2.appendChild(cn);
    insertAfter(wrapper, wrapper2);
    return wrapper2;
  }
  function isEditable(element) {
    if (!element || !element.nodeType || element.nodeType !== Node.ELEMENT_NODE) {
      return false;
    }
    const tag = element.tagName.toUpperCase();
    if (isCursorInEditableField()) {
      return true;
    }
    if (tag === "INPUT") {
      const type = (element.getAttribute("type") || "").toLowerCase();
      const nonEditableTypes = [
        "button",
        "checkbox",
        "file",
        "hidden",
        "image",
        "radio",
        "reset",
        "submit",
        "range"
      ];
      return !nonEditableTypes.includes(type) && !element.disabled && !element.readOnly;
    }
    if (tag === "TEXTAREA" || tag === "SELECT") {
      return !element.disabled && !element.readOnly;
    }
    if (element.isContentEditable || element.getAttribute("contenteditable") === "true" || element.getAttribute("contenteditable") === "") {
      return true;
    }
    const editableRoles = ["textbox", "searchbox", "combobox", "spinbutton"];
    const role = element.getAttribute("role");
    const ariaReadonly = element.getAttribute("aria-readonly");
    if (role && editableRoles.includes(role.toLowerCase()) && ariaReadonly !== "true") {
      return true;
    }
    if (element.ownerDocument && element.ownerDocument.designMode === "on") {
      return true;
    }
    if (tag === "IFRAME") {
      try {
        if (element.contentDocument && element.contentDocument.designMode === "on") {
          return true;
        }
      } catch (e) {
      }
    }
    try {
      const style = window.getComputedStyle(element);
      const hasEditableStyle = style.cursor === "text" || style.userModify === "read-write" || style.webkitUserModify === "read-write";
      if (hasEditableStyle) {
        const editorIndicators = [
          { type: "class", value: "ProseMirror" },
          // ProseMirror
          { type: "class", value: "ql-editor" },
          // Quill
          { type: "class", value: "CodeMirror-line" },
          // CodeMirror
          { type: "class", value: "ace_content" },
          // Ace Editor
          { type: "class", value: "jodit-wysiwyg" },
          // Jodit
          { type: "class", value: "cke_editable" },
          // CKEditor
          { type: "class", value: "mce-content-body" },
          // TinyMCE
          { type: "attr", name: "data-gramm" },
          // Grammarly
          { type: "attr", name: "data-medium-editor-element" },
          // Medium Editor
          { type: "attr", name: "role", value: "textbox" }
          // Generic role
        ];
        for (const indicator of editorIndicators) {
          if (indicator.type === "class" && element.classList.contains(indicator.value)) {
            return true;
          } else if (indicator.type === "attr" && indicator.value) {
            if (element.getAttribute(indicator.name) === indicator.value) {
              return true;
            }
          } else if (indicator.type === "attr" && element.hasAttribute(indicator.name)) {
            return true;
          }
        }
        let parent = element.parentElement;
        while (parent) {
          if (parent.isContentEditable) {
            return true;
          }
          parent = parent.parentElement;
        }
      }
    } catch (e) {
    }
    return false;
  }
  function isCursorInEditableField(el2 = document.activeElement) {
    if (!el2) return false;
    while (el2.shadowRoot?.activeElement) {
      el2 = el2.shadowRoot.activeElement;
    }
    const tag = el2.tagName?.toUpperCase();
    if (tag === "INPUT") {
      const type = (el2.getAttribute("type") || "text").toLowerCase();
      const nonEditableTypes = ["button", "checkbox", "file", "hidden", "image", "radio", "reset", "submit", "range"];
      return !nonEditableTypes.includes(type) && !el2.disabled && !el2.readOnly;
    }
    if (tag === "TEXTAREA") return !el2.disabled && !el2.readOnly;
    if (el2.isContentEditable) return true;
    return false;
  }
  function traverseIsEditable(curNode) {
    var loopCount = 0;
    while (curNode) {
      var tag = curNode.tagName;
      var lcTag = "";
      tag && (lcTag = tag.toLowerCase());
      loopCount++;
      if (loopCount >= 10 || lcTag === "body" || lcTag === "html") {
        break;
      }
      if (isEditable(curNode)) {
        return true;
      }
      if (curNode) curNode = curNode.parentNode;
    }
    return false;
  }

  // src/emergencyscan.js
  var mySetTargetBufferVariables;
  var myFilterByAttributeNameAndValue;
  var myRemoveMultipleNodeHilights;
  var myMapIndexForHighlight;
  var myGetLocationByIndex;
  var myHighlight;
  var MyResetZerothDescendantLastPos;
  function setObserverCallback(_setTargetBufferVariables, _filterByAttributeNameAndValue, _removeMultipleNodeHilights, _mapIndexForHighlight, _getLocationByIndex, _highlight, _ResetZerothDescendantLastPos) {
    mySetTargetBufferVariables = _setTargetBufferVariables;
    myFilterByAttributeNameAndValue = _filterByAttributeNameAndValue;
    myRemoveMultipleNodeHilights = _removeMultipleNodeHilights;
    myMapIndexForHighlight = _mapIndexForHighlight;
    myGetLocationByIndex = _getLocationByIndex;
    myHighlight = _highlight;
    MyResetZerothDescendantLastPos = _ResetZerothDescendantLastPos;
  }
  var emergency_rescan_count = 0;
  function getEmergency_rescan_count() {
    return emergency_rescan_count;
  }
  function setEmergency_rescan_count(value) {
    emergency_rescan_count = value;
  }
  var emergency_rescan;
  var emergency_rescan_contents;
  function setEmergency_rescan_contents(str) {
    emergency_rescan_contents = str;
    emergency_rescan = emergency_rescan_contents.replace(/[\s.]/g, "");
  }
  var emergencyRescanBackup = null;
  var scannedOriginalText = false;
  function setScannedOriginalText(bln) {
    scannedOriginalText = bln;
  }
  var emergency_rescan_obj = { richCaretIndex: 0, lastValue: 0, index: 0 };
  var holdOffOnScanning = false;
  function resetEmergencyRescanState() {
    emergency_rescan_obj.richCaretIndex = 0;
    emergency_rescan_obj.lastValue = 0;
  }
  function updateEmergency_rescan_obj(tmpCharIndex) {
    emergency_rescan_obj.lastTmpCharIndex = emergency_rescan_obj.tmpCharIndex;
    emergency_rescan_obj.tmpCharIndex = tmpCharIndex;
  }
  var contentObserver = new MutationObserver((mutations) => {
    var subtractor;
    var canRunThisTrun;
    const contentChanges = mutations.filter((mutation) => {
      if (mutation.target.nodeType !== Node.ELEMENT_NODE) {
        if (mutation.target.parentElement) {
          return !mutation.target.parentElement.closest(".overlay, .tooltip, .modal");
        }
        return true;
      }
      return !mutation.target.closest(".overlay, .tooltip, .modal");
    });
    if (contentChanges.length > 0) {
      subtractor = 1;
      canRunThisTrun = true;
      for (const mutation of contentChanges) {
        let lookingFor = mutation?.target?.parentNode;
        let readxid = mutation?.target?.id;
        if (readxid && readxid.trim().length > 0 && (readxid.includes("ttsh") || readxid.includes("readx"))) {
          continue;
        } else if (mutation.target.nodeType === Node.TEXT_NODE) {
          let id = mutation?.target?.parentNode?.id;
          if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
            continue;
          } else {
            canRunThisTrun && somethingChanged(mutation);
            subtractor = 0;
            canRunThisTrun = false;
          }
        } else if (lookingFor?.nodeName === "LI") {
          let txt = lookingFor?.innerText ?? "";
          let id = lookingFor?.parentNode?.id;
          if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
            continue;
          }
          if (txt.trim() != "") {
            canRunThisTrun && somethingChanged(mutation);
            subtractor = 0;
            canRunThisTrun = false;
          }
        } else if (mutation?.target?.nodeName === "P") {
          let lookingFor2 = mutation?.target;
          let txt = lookingFor2?.innerText ?? "";
          let id = lookingFor2?.id;
          if (id && id.trim().length > 0 && (id.includes("ttsh") || id.includes("readx"))) {
            continue;
          }
          if (txt.trim() != "") {
            canRunThisTrun && somethingChanged(mutation);
            subtractor = 0;
            canRunThisTrun = false;
          }
        } else {
        }
      }
    }
    function somethingChanged(mutation) {
      if (G.ignorechanges > 0) {
        G.ignorechanges -= subtractor;
      } else {
        debugOutput("somethingChanged", "**** CHANGES *****");
        G.somethingHasChanged = true;
      }
    }
  });
  function scanOnChange() {
    debugOutput("scanOnChange()", "SCANNING");
    if (G.somethingHasChanged == true && holdOffOnScanning == false) {
      G.somethingHasChanged = false;
      emergency_rescan_count = 0;
      debugOutput("scanOnChange()", "SOMETHING HAS CHANGED");
      emergencyRescan();
    }
  }
  function runDelayedEmergencyRescan() {
    let backup = backupGlobalVariables();
    G.alldescendants = [];
    myRemoveMultipleNodeHilights();
    mySetTargetBufferVariables();
    G._ultra_index = 0;
    let val = findTargetForEmergencyRescan();
    if (val.istrue) {
      MyResetZerothDescendantLastPos();
      let tmp_lastValue = emergency_rescan_obj.lastValue;
      let tmp = emergency_rescan_obj.richCaretIndex;
      myMapIndexForHighlight();
      emergency_rescan_obj.lastValue = tmp_lastValue;
      emergency_rescan_obj.richCaretIndex = tmp;
      let local_beforelastoffset = G.offsetsArray?.[0]?.beforelastoffset ?? G.beforelastoffset;
      let myObj = emergency_rescan_obj;
      let adjust = 0;
      let start = myObj.start;
      let end = myObj.end;
      val.index = emergency_rescan_obj.index;
      if (isKokoroTTS()) {
        start = myObj.interVal;
        end = myObj.end + start;
      }
      if (myObj.richCaretIndex > 0 || val.index > 0) {
        adjust = myObj.richCaretIndex + val.index;
      }
      let midString = 0;
      let searchLocation = local_beforelastoffset + adjust + 1;
      if (isKokoroTTS()) {
        searchLocation = 0;
      } else {
        midString = myObj.tmpCharIndex;
      }
      G.LinkListArray = [];
      let myRes = myGetLocationByIndex(0, searchLocation);
      if (myRes.i == 0) {
        recreateArray(start + adjust + midString, end + adjust + midString, G.LinkListArray, myRes);
      } else {
        recreateArray(start + midString, end + midString, G.LinkListArray, myRes);
      }
      debugOutput("LinkListArray", G.LinkListArray);
      debugOutput("LinkListArray Highlight", end + local_beforelastoffset + val.index + " " + start + local_beforelastoffset + val.index + " " + local_beforelastoffset + val.index);
      if (!G.serverAddress || G.serverAddress.trim().length == 0) {
        myHighlight(G.autoscroll, end + local_beforelastoffset + val.index + midString, start + local_beforelastoffset + val.index + midString, local_beforelastoffset + val.index);
      }
      if (G.serverAddress && G.serverAddress.trim().length > 0) {
        let adjust2 = 0;
        let start2 = myObj.start;
        let end2 = myObj.interVal;
        val.index = emergency_rescan_obj.index;
        if (isKokoroTTS()) {
          start2 = myObj.lastValue;
        }
        if (myObj.richCaretIndex > 0 || val.index > 0) {
          adjust2 = myObj.richCaretIndex + val.index;
        }
        let midString2 = 0;
        let searchLocation2 = myObj.lastValue + adjust2 + 1;
        if (isKokoroTTS()) {
          searchLocation2 = 0;
        } else {
          midString2 = myObj.lastTmpCharIndex;
        }
        G.LastLinkListArray = [];
        let local_start;
        let local_end;
        let myRes2 = myGetLocationByIndex(0, searchLocation2);
        if (myRes2.i == 0) {
          recreateArray(start2 + adjust2 + midString2, end2 + adjust2 + midString2, G.LastLinkListArray, myRes2);
          local_start = start2 + adjust2 + midString2;
          local_end = end2 + adjust2 + midString2;
        } else {
          recreateArray(start2 + midString2, myObj.interVal - myObj.lastValue + midString2, G.LastLinkListArray, myRes2);
          local_start = myObj.lastValue + adjust2 + 1 + midString2;
          local_end = myObj.interVal + midString2;
        }
        debugOutput("LastLinkListArray", G.LastLinkListArray);
        debugOutput("LastLinkList Highlight", local_end + " " + local_start + " " + myObj.lastValue + val.index);
        if (G.debugOutputVar) {
          let clone = { ...myObj };
          debugOutput("myObj", clone);
        }
        let end22 = myObj.interVal - myObj.lastValue;
        myHighlight(G.autoscroll, local_end, local_start, myObj.lastValue + val.index);
      }
      return true;
    }
    G.somethingHasChanged = true;
    restoreGlobalVariables(backup);
    return false;
  }
  function emergencyRescan(delay = 400) {
    if (emergency_rescan_count > 0) {
      return;
    }
    emergency_rescan_count++;
    setTimeout(() => {
      let result = runDelayedEmergencyRescan();
      if (result == false) {
      }
    }, delay);
  }
  function recreateArray(start, end, myArray, myRes) {
    let startLoc = start;
    var current = G._globalLinkedListChildren[myRes.i];
    if (current == null || current == void 0) {
      console.log(G._globalLinkedListChildren);
      console.log(myRes.i);
      return;
    }
    for (let i = 0; i < startLoc; i++) {
      if (!current || !current.next) {
        break;
      }
      current = current.next;
    }
    if (current != null && current.data == "\n") {
      current = current.next;
    }
    while (current != null && start < end) {
      myArray.push(current);
      current = current.next;
      start++;
    }
  }
  function findTargetForEmergencyRescan() {
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    };
    if (emergency_rescan.length > 0) {
      emergency_rescan = emergency_rescan.substring(0, emergency_rescan.length - emergency_rescan.length / 3);
    }
    let escapedSearchText = escapeRegExp(emergency_rescan);
    let reg = new RegExp(escapedSearchText, "ig");
    let concatenatedText = "";
    let nodePositions = [];
    for (let i = 0; i < G._ultra_descendants.length; i++) {
      if (G._ultra_descendants[i].nodeValue != null && !myFilterByAttributeNameAndValue(G._ultra_descendants[i])) {
        let textNodes = {
          index: i,
          text: G._ultra_descendants[i].nodeValue.replace(/[\s.]/g, ""),
          originalText: G._ultra_descendants[i].nodeValue
        };
        nodePositions.push({
          originalIndex: textNodes.index,
          startPos: concatenatedText.length,
          originalText: textNodes.originalText
        });
        concatenatedText += textNodes.text;
      }
    }
    let matches = [];
    let match;
    while ((match = reg.exec(concatenatedText)) !== null) {
      matches.push(match);
      if (matches.length >= 2) {
        debugOutput("Duplicate matches found.");
        return { istrue: false };
      }
    }
    if (matches.length === 1) {
      match = matches[0];
      let matchIndex = match.index;
      for (let i = 0; i < nodePositions.length; i++) {
        let currentStart = nodePositions[i].startPos;
        let nextStart = i < nodePositions.length - 1 ? nodePositions[i + 1].startPos : concatenatedText.length;
        if (matchIndex >= currentStart && matchIndex < nextStart) {
          let originalNodeIndex = nodePositions[i].originalIndex;
          G._curentTarget = G._ultra_descendants[originalNodeIndex];
          let substring = emergency_rescan_contents.substring(0, 10);
          debugOutput("SUBSTR:" + emergency_rescan_contents.substring(0, 10), nodePositions[i].originalText);
          let original = nodePositions[i].originalText.replace(/\s{2,}/, " ");
          let index = original.indexOf(substring);
          if (index >= 0) {
            G.lastoffset = G.lastoffset + index;
            if (G.offsetsArray && G.offsetsArray.length > 0) {
              G.offsetsArray[0].lastoffset += index;
              G.offsetsArray[0].beforelastoffset += index;
              G.offsetsArray[0].offset += index;
            }
            if (index > 0 || G.sendClickCalled == 0) {
              emergency_rescan_obj.index = index;
            }
          } else {
            index = 0;
          }
          debugOutput(`Match starts in node ${originalNodeIndex} at G.offset ${matchIndex - currentStart} with an adjusted alignment of ${index} index`);
          return { istrue: true, index };
        }
      }
    } else {
      debugOutput("No match found for the given text.");
      return { istrue: false };
    }
    return { istrue: false };
  }
  function backupGlobalVariables() {
    const backup = {
      alldescendants: [...G.alldescendants],
      _ultra_descendants: [...G._ultra_descendants],
      _ultra_index: G._ultra_index,
      _ultra_xLength: G._ultra_xLength,
      _ultra_xLengthRead: G._ultra_xLengthRead,
      _mapping_xLength: G._mapping_xLength,
      _ultra_xLengthBuffer: G._ultra_xLengthBuffer,
      _ultra_lastRect: G._ultra_lastRect,
      _ultra_lastRectNode: G._ultra_lastRectNode,
      totalReadStrLen: G.totalReadStrLen,
      lastReadstr: G.lastReadstr,
      fromEnd: G.fromEnd,
      nodesToWords: [...G.nodesToWords],
      wordsToNodes: [...G.wordsToNodes],
      _ultra_Xstr: G._ultra_Xstr,
      _globalLinkedListChildren: [...G._globalLinkedListChildren],
      _allDescendantsCounter: G._allDescendantsCounter,
      // Store a reference to the current linked list's first node
      _savedLinkedListFirstNode: G._globalLinkedList.next,
      _savedLinkedListSize: G._globalLinkedList.size,
      _savedLinkedListTail: G._globalLinkedList.tail,
      _savedLinkedListResumeFrom: G._globalLinkedList.resumeFrom,
      _savedLinkedListResumeNode: G._globalLinkedList.resumeNode
    };
    return backup;
  }
  function restoreGlobalVariables(backup) {
    G.alldescendants = [...backup.alldescendants];
    G._ultra_descendants = [...backup._ultra_descendants];
    G._ultra_index = backup._ultra_index;
    G._ultra_xLength = backup._ultra_xLength;
    G._ultra_xLengthRead = backup._ultra_xLengthRead;
    G._mapping_xLength = backup._mapping_xLength;
    G._ultra_xLengthBuffer = backup._ultra_xLengthBuffer;
    G._ultra_lastRect = backup._ultra_lastRect;
    G._ultra_lastRectNode = backup._ultra_lastRectNode;
    G.totalReadStrLen = backup.totalReadStrLen;
    G.lastReadstr = backup.lastReadstr;
    G.fromEnd = backup.fromEnd;
    G.nodesToWords = [...backup.nodesToWords];
    G.wordsToNodes = [...backup.wordsToNodes];
    G._ultra_Xstr = backup._ultra_Xstr;
    G._globalLinkedListChildren = [...backup._globalLinkedListChildren];
    G._allDescendantsCounter = backup._allDescendantsCounter;
    G._globalLinkedList = new LinkedList();
    G._globalLinkedList.next = backup._savedLinkedListFirstNode;
    G._globalLinkedList.size = backup._savedLinkedListSize;
    G._globalLinkedList.tail = backup._savedLinkedListTail;
    G._globalLinkedList.resumeFrom = backup._savedLinkedListResumeFrom;
    G._globalLinkedList.resumeNode = backup._savedLinkedListResumeNode;
  }
  function backupEmergencyRescan() {
    emergencyRescanBackup = {
      start: emergency_rescan_obj.start,
      lastValue: emergency_rescan_obj.lastValue,
      interVal: emergency_rescan_obj.interVal,
      end: emergency_rescan_obj.end,
      sendClickCalled: G.sendClickCalled,
      lastTmpCharIndex: emergency_rescan_obj.lastTmpCharIndex,
      tmpCharIndex: emergency_rescan_obj.tmpCharIndex
    };
    return emergencyRescanBackup;
  }
  function restoreEmergencyRescan() {
    emergency_rescan_obj.start = emergencyRescanBackup.start;
    emergency_rescan_obj.lastValue = emergencyRescanBackup.lastValue;
    emergency_rescan_obj.interVal = emergencyRescanBackup.interVal;
    emergency_rescan_obj.end = emergencyRescanBackup.end;
    emergency_rescan_obj.tmpCharIndex = emergencyRescanBackup.tmpCharIndex;
    emergency_rescan_obj.lastTmpCharIndex = emergencyRescanBackup.lastTmpCharIndex;
    G.sendClickCalled = emergencyRescanBackup.sendClickCalled;
  }
  function resetObjValues() {
    emergency_rescan_obj.richCaretIndex = 0;
    emergency_rescan_obj.lastValue = 0;
    emergency_rescan_obj.end = 0;
    emergency_rescan_obj.interVal = 0;
    emergency_rescan_obj.index = 0;
    emergency_rescan_obj.tmpCharIndex = 0;
    emergency_rescan_obj.lastTmpCharIndex = 0;
  }
  function updateObjData() {
    G.debugSelectionVar === 1 && (G.somethingHasChanged = true);
    holdOffOnScanning = false;
    if (scannedOriginalText) {
      emergency_rescan_obj.richCaretIndex = 0;
      emergency_rescan_obj.lastValue = 0;
      emergency_rescan_obj.end = 0;
      emergency_rescan_obj.interVal = 0;
      holdOffOnScanning = true;
      scannedOriginalText = false;
      if (!G.serverAddress || G.serverAddress.trim().length == 0) {
        G.sendClickCalled = 1;
        emergencyRescanBackup.sendClickCalled = 1;
      } else {
        G.sendClickCalled = 2;
        emergencyRescanBackup.sendClickCalled = 2;
      }
    }
    if (G.FirstSentenceSendClickCalled > 0) {
      if (G.FirstSentenceSendClickCalled == 2) {
        emergency_rescan_obj.richCaretIndex = 0;
      }
      G.FirstSentenceSendClickCalled--;
    } else {
      emergency_rescan_obj.richCaretIndex = 0;
    }
    if (G.sendClickCalled > 0) {
      holdOffOnScanning = true;
      G.sendClickCalled--;
    }
    emergency_rescan_obj.start = 0;
    emergency_rescan_obj.lastValue = emergency_rescan_obj.interVal;
    emergency_rescan_obj.interVal = G.lastoffset;
    emergency_rescan_obj.end = G.offset - G.lastoffset;
  }

  // src/scan.js
  function MapForReplace(OriginalStr) {
    const linkedList = new LinkedList();
    for (var i = 0; i < OriginalStr.length; i++) {
      linkedList.insertToTail(OriginalStr.substring(i, i + 1), i);
    }
    replaceValuesInList(linkedList);
    return linkedList;
  }
  function replaceGlobally(original, searchTxt, replaceTxt) {
    const regex = new RegExp(searchTxt, "gi");
    return original.replace(regex, replaceTxt);
  }
  function addXLength(tmpLength) {
    if (G._mapping_xLength) {
      G._ultra_xLength += tmpLength;
    }
  }
  function recurseAndAdd(el2, descendants, fromshadow = false, findshadow = false) {
    var children = el2.childNodes;
    var tmpLength = 0;
    if (children == null || children.length == 0) {
      if (!findshadow && (st.allowBR && (el2.nodeName === "BR" || el2.nodeName === "P") || el2.nodeValue != null && (tmpLength = trimmer(el2.nodeValue).length) > 0)) {
        addXLength(tmpLength);
        !findshadow && descendants.push(el2);
      }
    } else {
      if (isItHidden(el2) == false) {
        for (let i = 0; i < children.length; i++) {
          if (children[i].shadowRoot) {
            recurseAndAdd(children[i].shadowRoot, descendants, true, findshadow);
            findshadow && descendants.push(children[i]);
          }
          recurseAndAdd(children[i], descendants, fromshadow, findshadow);
        }
      }
    }
  }
  function findShadowChild(el2, selection) {
    let recursed = false;
    if (G.shadow_descendants.length == 0) {
      recurseAndAdd(el2, G.shadow_descendants, false, true);
      recursed = true;
    }
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < G.shadow_descendants.length; i++) {
        if (G.shadow_descendants[i].shadowRoot) {
          let sel = G.shadow_descendants[i].shadowRoot.getSelection();
          if (sel?.anchorNode?.nodeValue != null) {
            return sel;
          }
        }
      }
      if (recursed) {
        break;
      }
      G.shadow_descendants = [];
      recurseAndAdd(el2, G.shadow_descendants, false, true);
      recursed = true;
    }
    return selection;
  }
  function mapNodesFromRootVal(t, descendants) {
    if (document && document.body && document.body.children) {
      for (let i = 0; i < t.length; i++) {
        var tmpNode;
        if (t[i].shadowRoot) {
          tmpNode = t[i].shadowRoot;
          recurseAndAdd(tmpNode, descendants, true);
        }
        tmpNode = t[i];
        if (isItHidden(tmpNode, false) == false && checker(tmpNode.tagName.toLowerCase())) {
          recurseAndAdd(tmpNode, descendants);
        }
      }
    }
  }
  function getNextTarget(_curentTarget) {
    let i = G._ultra_index;
    if (G.resumeFromTarget > 0) {
      i = G.resumeFromTarget;
      G.resumeFromTarget = 0;
    }
    for (; i < G._ultra_descendants.length; i++) {
      var targetIndex = -1;
      if (G._ultra_index == 0) {
        if (_curentTarget == G._ultra_descendants[i].parentNode || _curentTarget == G._ultra_descendants[i] || isBookMark(G._ultra_descendants[i])) {
          targetIndex = i;
        } else {
          G._ultra_xLengthRead += trimmer(G._ultra_descendants[i].nodeValue).length;
        }
      } else {
        targetIndex = G._ultra_index;
      }
      if (targetIndex >= 0) {
        let values = traverseTargets(targetIndex);
        if (values[1] != null) {
          G._ultra_index = values[1];
        }
        return values;
      }
    }
    return null;
  }
  function traverseTargets(targetIndex, commit = true) {
    var ultraNode = G._ultra_descendants;
    for (var j = targetIndex; j < ultraNode.length; j++) {
      if (checkAllParents(ultraNode[j]) || filterByAttributeNameAndValue(ultraNode[j]) || outsideOnly(ultraNode[j])) {
        continue;
      }
      try {
        if (ultraNode[j].nodeName.match(/\bp\b/gi)) {
          let tmpBR = "\n";
          if (commit) {
            G.constantlyChangingContent && (G._ultra_Xstr += tmpBR);
            insertListToTail(tmpBR);
          }
          return [ultraNode[j], j + 1, tmpBR];
        } else if (ultraNode[j].nodeName.match(/\bbr\b/gi)) {
          let tmpBR = "\n";
          const style = window.getComputedStyle(ultraNode[j]);
          if (style.display === "none" || style.visibility === "hidden") {
            tmpBR = "";
          }
          if (commit) {
            G.constantlyChangingContent && (G._ultra_Xstr += tmpBR);
            insertListToTail(tmpBR);
          }
          return [ultraNode[j], j + 1, tmpBR];
        } else if (ultraNode[j] && ultraNode[j].nodeValue) {
          var tmpStr = ultraNode[j].nodeValue;
          var voiceChange = "";
          commit && (voiceChange = nodeReplace(tmpStr, ultraNode[j]).added);
          if (!hasWhiteSpaceStyle(ultraNode[j])) {
            tmpStr = replaceGlobally(tmpStr, "\n", " ");
          }
          if (trimmer(tmpStr).length > 0) {
            var NewLineOrSpaceOrNothing = "";
            if (tmpStr != " " && (trimmer(tmpStr, true).length > 0 || areThereDelimiters(tmpStr))) {
              if (tmpStr.replace(/\s{2,}/, " ") != " ") {
                NewLineOrSpaceOrNothing = newlineSpaceOrNothign(ultraNode[j], commit);
              }
              if (commit) {
                G.constantlyChangingContent && (G._ultra_Xstr += callReplace(NewLineOrSpaceOrNothing + tmpStr));
                if (NewLineOrSpaceOrNothing.length > 0) {
                  insertListToTail(NewLineOrSpaceOrNothing);
                }
                if (G.attributeName && G.attributeValue && voiceChange.length > 0) {
                  insertListToTail(voiceChange + tmpStr + " ...", voiceChange.length * -1);
                } else {
                  insertListToTail(tmpStr);
                }
              }
            } else {
              if (commit) {
                G.constantlyChangingContent && (G._ultra_Xstr += tmpStr);
                insertListToTail(tmpStr);
              }
            }
            if (commit) {
              addBuffer(trimmer(ultraNode[j].nodeValue).length);
            }
            tmpStr = callReplace(tmpStr);
            commit && (tmpStr = nodeReplace(tmpStr, ultraNode[j]).tmpStr);
            return [ultraNode[j], j + 1, NewLineOrSpaceOrNothing, tmpStr];
          }
        }
      } catch (Ex) {
      }
    }
    return [null, null, null];
  }
  function newlineSpaceOrNothign(el2, commit) {
    let str;
    const regxMatch = /\btext\b|\bbdi\b|\bspan\b|\bfont\b|\bbasefont\b|\bstrong\b|\bem\b|\bsup\b|\bi\b|\bcode\b|\ba\b|\bb\b|\btime\b|\bkbd\b|\bmark\b|\bsamp\b|\bsub\b|\bu\b|\bwbr\b|\bvar\b|\bli\b/gi;
    if (el2.parentNode.tagName.match(regxMatch)) {
      var parent = findNearestBlockContainer(el2) ?? findTopParent(el2, regxMatch);
      str = whatToAdd(parent, commit);
      if (el2.parentNode.tagName.match(/\ba\b/gi)) {
        str += " ";
      }
      if (G.treatSpanAsDiv == true && str != "\n" && el2.parentNode.tagName.match(/\bspan\b/gi)) {
        str += " ";
      }
    } else {
      str = whatToAdd(el2, commit);
    }
    return str;
  }
  function checkID(id, value) {
    if (id && id.length > 0 && id.startsWith(value)) {
      return true;
    }
    return false;
  }
  function checkElementAttributes(element) {
    let el2 = element.parentNode;
    while (el2 instanceof HTMLElement && (checkID(el2.getAttribute("id"), "ttsh") || checkID(el2.getAttribute("id"), "mycustomreadxhspan"))) {
      el2 = el2.parentNode;
    }
    if (el2 instanceof HTMLElement) {
      if (G.attributeValue && G.attributeName && G.attributeValue.trim().length > 0 && el2.getAttribute(G.attributeName)) {
        if (el2.getAttribute(G.attributeName).toLowerCase().indexOf(G.attributeValue) >= 0) {
          return true;
        }
      }
    }
    return false;
  }
  function nodeReplace(tmpStr, element) {
    if (checkElementAttributes(element) == true) {
      let css_before = window.getComputedStyle(element.parentNode, ":before").content;
      let remove = "x";
      if (G.removeNickNames) {
        remove = "o";
      }
      let before = "";
      if (css_before && css_before.match(/@/g)) {
        return { tmpStr, added: "" };
      }
      tmpStr = "ApplyVoiceChange:" + remove + " " + before + tmpStr + " ...";
      let str = "ApplyVoiceChange:" + remove + " ";
      return { tmpStr, added: str };
    }
    return { tmpStr, added: "" };
  }
  function findTopParent(node, regxMatch) {
    while (node.parentNode.tagName.match(regxMatch)) {
      node = node.parentNode;
    }
    return node;
  }
  function addBuffer(BLength) {
    G._ultra_xLengthBuffer += BLength;
  }
  function isCurrentItemFollowedByANewLine() {
    if (G._ultra_index > 0) {
      var values = traverseTargets(G._ultra_index, false);
      if (values && values[2] != null) {
        return values[2] == "\n";
      } else {
        return true;
      }
    }
    return false;
  }
  function areThereMoreElements() {
    if (G._ultra_index > 0) {
      var values = traverseTargets(G._ultra_index, false);
      if (values && values[2] != null) {
        return { hasMore: true, values };
      } else {
        return { hasMore: false, values: null };
      }
    }
    return { hasMore: true, values: null };
  }
  function whatToAdd(node, commit = true) {
    var addition = "";
    var target = node.nodeType === 3 ? node.parentNode : node;
    var rect = target.getBoundingClientRect();
    if (G._ultra_lastRect != null) {
      if (G._ultra_lastRect == rect) {
        addition = "";
      } else if (pointInRect(G._ultra_lastRect.left, G._ultra_lastRect.top, G._ultra_lastRect.right, G._ultra_lastRect.bottom, rect.left, rect.top)) {
        addition = "";
      } else if (G._ultra_lastRect.bottom == rect.bottom && pointInRect(rect.left, rect.top, rect.right, rect.bottom, G._ultra_lastRect.left, G._ultra_lastRect.top)) {
        addition = "";
      } else if (!theSame(G._ultra_lastRect, rect)) {
        addition = "\n";
      } else if (G._ultra_lastRect.left == rect.left && G._ultra_lastRect.top == rect.top) {
        addition = "";
      } else {
        addition = " ";
      }
      if (addition == "" && target !== G._ultra_lastRectNode) {
        addition = " ";
      }
    }
    if (commit) {
      G._ultra_lastRect = rect;
      G._ultra_lastRectNode = target;
    }
    return addition;
  }
  function mapIndexForHighlight(shouldAwait = false) {
    if (G.readMultipleNodes == true) {
      G.mappingMultipleNodes = true;
      st.allowBR = true;
    }
    G._ultrafast = true;
    if (document && document.body && document.body.children) {
      if (G.doc != null) {
        if (G.serverAddress && G.serverAddress.trim().length > 0) {
          if (st.lastPos == -1 || shouldIHighlight(st.SIH_offset)) {
          }
        } else {
          removeMyHighlight();
        }
      }
      setTargetBufferVariables();
      getTargetBuffer();
      processKeyValuesForReplace("\\s{2,}", { value: " ", params: "ig" }, G._globalLinkedList, G._globalLinkedList.giveMeTheString());
      if (G.emergencyRescanEnabled) {
        setEmergency_rescan_contents(
          G._globalLinkedList.giveMeTheString().replace(/ApplyVoiceChange:.|\.\.\./gm, "")
        );
        resetEmergencyRescanState();
        setScannedOriginalText(true);
      }
      replaceValuesInList(G._globalLinkedList);
      G.x = G._globalLinkedList.giveMeTheString();
      G.x = removeEmoji(G.x);
      mapSpanX();
      if (G.outputOriginalText) {
        console.log("ORIGINAL TEXT:");
        console.log(G.x);
      }
      G.x = eraseWords(G.x);
      return;
    } else {
      return;
    }
  }
  function setTargetBufferVariables() {
    if (G.alldescendants.length == 0) {
      G._ultra_descendants = [];
      G._ultra_index = 0;
      G._ultra_xLength = 0;
      G._ultra_xLengthRead = 0;
      var t = document.body.children;
      G._mapping_xLength = true;
      mapNodesFromRootVal(t, G._ultra_descendants);
      G._mapping_xLength = false;
    } else {
      G._ultra_xLengthRead += G._ultra_xLengthBuffer;
    }
    G._ultra_xLengthBuffer = 0;
    G._ultra_lastRect = null;
    G.totalReadStrLen = 0;
    G.lastReadstr = "";
    G.fromEnd = false;
    G.alldescendants = [];
    G.nodesToWords = [];
    G.wordsToNodes = [];
    G._ultra_Xstr = "";
    G._globalLinkedList = new LinkedList();
    G._globalLinkedListChildren = [];
    G._allDescendantsCounter = 0;
  }
  function getTargetBuffer() {
    var i;
    var nextTarget;
    for (i = 0; G._curentTarget && (nextTarget = getNextTarget(G._curentTarget)) != null; i++) {
      if (nextTarget && nextTarget[0]) {
        if (!nextTarget[0].nodeName.match(/\bbr\b|\bp\b/gi)) {
          G.alldescendants.push(nextTarget[0]);
          G._allDescendantsCounter++;
        }
      } else {
        break;
      }
      G._ultra_Loops = i;
      var readTargetsValues = traverseTargets(G._ultra_index, false);
      var readTargets = readTargetsValues[0];
      if (readTargets && (G.richCaretIndex == 0 || !insideCur(readTargets, G._curentTarget)) && readTargets.parentNode !== nextTarget[0].parentNode) {
        if (G.constantlyChangingContent) {
          if (nextTarget && nextTarget.length == 4 && readTargets && nextTarget[0].nodeValue !== void 0) {
            if (isCurrentItemFollowedByANewLine() && isNotEmpty(G._ultra_Xstr)) {
              break;
            }
          }
        } else if ((G._ultra_xLengthBuffer > 600 || G._ultra_xLengthBuffer > 400 && i > 30) && isCurrentItemFollowedByANewLine()) {
          break;
        } else if ((G._ultra_xLengthBuffer > 2500 || G._ultra_xLengthBuffer > 1500 && i > 40) && isCurrentItemFollowedByANewLine()) {
          break;
        }
      }
    }
    G._curentTarget = nextTarget;
    G._ultra_Loops = i;
  }
  function mapSpanX() {
    var curLength = 0;
    G.spanxLocations = [];
    G.spanidOfAlldescendants = Array(G.alldescendants.length).fill(-1);
    G.alldescendantsToSpanid = Array(G.alldescendants.length).fill(-1);
    G.wordsToNodes = [];
    G.nodesToWords = [];
    var current = G._globalLinkedList?.next;
    var nodeIndex = -1;
    let mapIndexOffset = 0;
    while (current != null) {
      G.nodesToWords[curLength] = curLength;
      G.wordsToNodes[curLength] = curLength;
      if (current?.extra?.nodeIndex != nodeIndex) {
        G.spanxLocations.push(curLength);
        let nu = mapIndexOffset;
        mapIndexOffset++;
        G._globalLinkedListChildren[nu] = current;
        G.spanidOfAlldescendants[nu] = current?.extra?.nodeIndex;
        G.alldescendantsToSpanid[current?.extra?.nodeIndex] = nu;
      }
      nodeIndex = current?.extra?.nodeIndex;
      current = current.next;
      curLength++;
    }
    G.nodesToWords[curLength] = curLength;
    G.wordsToNodes[curLength] = curLength;
    G.spanxLocations.push(curLength);
  }
  function isNotEmpty(str) {
    return trimmer(isItAWord(eraseWords(str), voices[G.currentVoice].name)).length > 0;
  }
  function callReplace(tmpStr) {
    tmpStr = MapForReplace(tmpStr).giveMeTheString();
    var reg = new RegExp(G.unified_emoji_ranges.join("|"), "g");
    if (G.readMultipleNodes == true) {
      tmpStr = tmpStr.replace(reg, G.spaceAlternative);
    } else {
      tmpStr = tmpStr.replace(reg, " ");
    }
    return tmpStr;
  }
  function removeEmoji(tmpStr) {
    var reg = new RegExp(G.unified_emoji_ranges.join("|"), "g");
    if (G.readMultipleNodes == true) {
      tmpStr = tmpStr.replace(reg, G.spaceAlternative);
    } else {
      tmpStr = tmpStr.replace(reg, " ");
    }
    return tmpStr;
  }
  function areThereDelimiters(myTrim) {
    var word_regexp = /[\.\?\!'"]|[\u2018\u2019\u201A\u201B\u2032\u2035]|[\u201C\u201D\u201E\u201F\u2033\u2036]/;
    if (myTrim.match(word_regexp)) {
      return true;
    }
    return false;
  }
  function isBookMark(ultraNode) {
    if (G._ultrafast && trimmer(ultraNode.nodeValue).length > 0 && trimmer(G.bookmarkString).length > 0) {
      if (ultraNode.nodeValue == G.bookmarkString) {
        G.bookmarkString = "";
        return true;
      }
    }
    return false;
  }
  function update() {
    if (G.doc != null) {
      removeMyHighlight();
    }
    if (G.resumeFromTarget == 0) {
      G.alldescendants = [];
      G.nodesToWords = [];
      G.wordsToNodes = [];
    }
    mapIndexForHighlight();
    if (!hasSelection() && G.canceled == false) {
      highlight();
    } else if (!hasSelection() && G.lastDoc != null && G.supressHighlight == false) {
      highlight(false);
    }
  }
  function updateIndexes(ms = 2e3, shouldUpdate = false) {
    update();
  }

  // src/sentencesplit.js
  var SENTENCE_BREAK = /(?<![A-Z][a-z]{1,2})(?:! [^a-z0-9]|\? [^a-z0-9]|\. [^a-z0-9.])|(?:\."|\?|!|\n)/;
  var ENDS_SENTENCE_BEFORE_NEWLINE = /[!?.](?:[^0-9a-z])?\n/i;
  function getIndex(str, start) {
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
  function capLength(str, index, start) {
    const max = G._maximumChars;
    if (!(index > max)) {
      return index + start + 1;
    }
    const chunk = str.substring(start, start + max);
    const lastSentenceEnd = [...chunk.matchAll(/[.!?] |\.!?$/gm)].pop();
    if (lastSentenceEnd && lastSentenceEnd.index > 1) {
      return start + lastSentenceEnd.index + 1;
    }
    let cutOff = Math.max(...[", ", ". ", "! ", "? "].map((mark) => chunk.lastIndexOf(mark)));
    if (cutOff == -1) {
      cutOff = chunk.lastIndexOf(" ");
      if (cutOff > 0) cutOff--;
    }
    return cutOff == -1 ? start + max : start + cutOff + 1;
  }
  function breakAt(str, index, start) {
    return adjustForTrailingChar(str, capLength(str, index, start));
  }
  function adjustForTrailingChar(str, end) {
    if (end > 0 && str.charAt(end - 1) == "\n") {
      return end - 1;
    }
    const next = str.charAt(end);
    const afterNext = str.charAt(end + 1);
    if (next != " " && /[ \n]/.test(afterNext) && !/[0-9]/.test(next)) {
      return end + 1;
    }
    return end;
  }
  function cloudVoiceBreak(str, start) {
    const text = str.substring(start).replace(/^\n/, " ");
    let chosen = null;
    for (const match of text.matchAll(new RegExp(SENTENCE_BREAK, "g"))) {
      if (chosen && match[0] === "\n") break;
      chosen = match;
      if (match.index > 5) break;
    }
    return breakAt(str, chosen ? chosen.index : str.length - start, start);
  }
  function lineBreak(str, start) {
    const text = str.substring(start).replace(/^\n/, " ");
    const newline = text.indexOf("\n");
    if (newline == -1) {
      return breakAt(str, str.length - start, start);
    }
    const nextParent = nextParentsElement(start - 1, text);
    const endsSentence = ENDS_SENTENCE_BEFORE_NEWLINE.test(text.substring(0, newline + 3));
    const extend = nextParent && newline + 1 < nextParent && !endsSentence;
    return breakAt(str, extend ? nextParent : newline, start);
  }
  function spanBreak(str, start) {
    const multiple = G.readMultipleNodes;
    const mapped = multiple && G.nodesToWords;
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
      const skip = mapped && position < 0 || start > position;
      if (!skip) {
        if (mapped && sentenceEnd < 0) {
          sentenceEnd = breakAt(str, str.length - start, start);
        }
        spanEnd = capLength(str, position - start - 1, start);
        break;
      }
      if (i == spans.length - 1) {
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
  function nextParentsElement(indx, text) {
    const spans = G.spanxLocations;
    if (spans.length == 0) return null;
    const offsetOf = (i) => G.nodesToWords[spans[i]] - indx - 2;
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
    const rest = G.x.length - indx - 1;
    G.outputWhatIsBeingRead && console.log(rest);
    return rest;
  }
  function getNodeByIndx(indx) {
    G.mappingMultipleNodes = true;
    const id = G.spanidOfAlldescendants[indx];
    const node = G.alldescendants[id];
    if (G.lastDoc?.firstChild && G.lastDoc.firstChild === node) {
      return node.parentNode;
    }
    const hasText = id >= 0 && node && trimmer(node.nodeValue).length > 0 && node.nodeValue.trim().length > 0;
    G.mappingMultipleNodes = false;
    return hasText ? node : null;
  }
  function hasWords() {
    const chunk = G.x.substring(G.lastoffset, G.offset).replace(new RegExp(G.spaceAlternative, "g"), "");
    const voiceName = voices[langDetector(chunk)]?.name;
    return trimmer(isItAWord(chunk, voiceName)).length > 0;
  }
  function getNextIndexThatIsNotEmpty() {
    let attempts = 0;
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
    } while (!found && !(found = hasWords()) && attempts < 200);
    return found;
  }
  function findSentence(startChar) {
    if (startChar == null) return null;
    const text = G.x;
    const isEndPunct = (c) => /[.!?…]/.test(c);
    let start = startChar;
    while (start > 0 && text[start - 1] !== "\n" && !isEndPunct(text[start - 1])) {
      start--;
    }
    let end = startChar;
    while (end < text.length && text[end] !== "\n") {
      if (isEndPunct(text[end++])) break;
    }
    return { start, end, sentence: text.slice(start, end) };
  }

  // src/utils.js
  function randomNumber() {
    return Math.floor(Math.random() * 999) + 1e3;
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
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

  // src/reading.js
  function finishPlayback() {
    G.finalClipPlaying = false;
    G.lastItemOnPage = G.currentAudio;
    G.currentAudio = -2;
    G.canceled = true;
    outputEsimatedProgress("0.0 Sec 100% ");
    G.serverAddress?.trim() == "" && clickorendHighlightReset();
    sendMessageToBackground("paused");
    saveBookmarkToStorage(window.location.href, "");
  }
  function readText(resume) {
    resetAudio();
    if (G.x == null) {
      return;
    }
    G.hasGoogleOrMobileWordBoundaryData = false;
    resetCanQuitFlags();
    G.blnFromPlay = true;
    G.canceled = false;
    G.startedReadingIndex = -1;
    G.startTimer = Date.now();
    if (speechSynthesis.paused && resume) {
      speechSynthesis.resume();
      return;
    }
    if (G.richCaretIndex == void 0) {
      G.richCaretIndex = 0;
    }
    G.playToggleCharIndex = 0;
    G.playToggleCharIndexNoToggle = 0;
    if (G.richCaretIndex > 0) {
      if (!G.x.charAt(G.richCaretIndex).match(/\s+/) && !G.x.charAt(G.richCaretIndex - 1).match(/\s+/)) {
        G.richCaretIndex--;
      }
    }
    G.lastoffset = G.richCaretIndex;
    if (G.x.charAt(G.lastoffset) == "\n" || G.x.charAt(G.lastoffset) == " ") {
      G.lastoffset++;
    }
    if (G.lastoffset == G.x.length) {
      G.lastoffset = 0;
      G.richCaretIndex = 0;
    }
    G.beforelastoffset = G.lastoffset;
    if (G.x.charAt(G.beforelastoffset) == "\n") {
      G.beforelastoffset++;
    }
    removeMultipleNodeHilights();
    if (getNextIndexThatIsNotEmpty() == false) {
      G.outputWhatIsBeingRead && console.log("No words there..");
      G.serverAddress?.trim() != "" && stopOrPauseSynthesis();
      if (G.readingFromOCR) {
        if (!G.serverAddress || G.serverAddress.trim().length == 0) {
          highlightOCRSubstring();
        }
      }
      G.lastParagraphs = [];
      G.canceled = true;
      console.log("404");
      return 404;
    }
    if (G.offset < 0) {
      G.offset = G.x.length;
    }
    G.somethingHasChanged = false;
    G.sendClickCalled = 2;
    G.FirstSentenceSendClickCalled = 2;
    resetObjValues();
    let spoke = speakMessage();
    sendMessageToBackground("reading");
    window.onbeforeunload = confirmExit;
    outputEsimatedProgress("");
    st.lastPos = -1;
    st.SIH_offset = null;
    if (spoke) {
      highlight();
      startSlightFlicker();
    }
    G.audioArray = [];
    G.offsetsArray = [];
    G.LastLinkListArray = [];
    st.highLightedInx = -1;
    G.delayedClickPressed = false;
    G.lastoffset = G.offset;
    G.currentAudio = -1;
    st.repeatOffender = -1;
    G.pitch = 1;
    !G.delayedClickPressed && spoke && SynthesisSpeakMessage(SpeechSynthesisMessage, true);
    setEmergency_rescan_count(0);
    if (G.trackChanges && G.emergencyRescanEnabled) {
      G.ignorechanges = 0;
      contentObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
      setObserverCallback(setTargetBufferVariables, filterByAttributeNameAndValue, removeMultipleNodeHilights, mapIndexForHighlight, getLocationByIndex, highlight, ResetZerothDescendantLastPos);
    }
  }
  function speakMessage() {
    if (G.emergencyRescanEnabled) {
      backupEmergencyRescan();
      updateObjData();
    }
    if (G.LastLinkListArray.length > 0 && G.LinkListArray.length > 0 && G.LastLinkListArray[0] == G.LinkListArray[0]) {
    } else if (G.serverAddress && G.serverAddress.trim().length > 0) {
      G.LastLinkListArray = G.LinkListArray.slice();
    }
    syncPlayingNodeList();
    G.LinkListArray = [];
    G.pressedOnBookmarkOrPlay = true;
    changeSpeechCircleColor();
    var addOne = 0;
    if (G.x.charAt(G.lastoffset + addOne) == "\n" && G.beforelastoffset != 0) {
      addOne++;
    }
    var msgStr = G.x.substring(G.lastoffset + addOne, G.offset);
    if (G.readingFromOCR) {
      if (!G.serverAddress || G.serverAddress.trim().length == 0) {
        G.ocr.OCRdataBundle = [];
        G.ocr.OCRdataBundle.push({
          lastoffset: G.lastoffset,
          offset: G.offset,
          beforelastoffset: G.beforelastoffset
        });
        !G.ocrHasBoundaryData && highlightOCRSubstring(G.ocr.OCRx, G.ocr.OCRdata, G.lastoffset + addOne, G.offset, G.ocr.OCRrect);
      } else {
        G.ocr.OCRdataBundle.push({
          OCRdata: G.ocr.OCRdata,
          lastoffset: G.lastoffset + addOne,
          offset: G.offset,
          OCRrect: G.ocr.OCRrect
        });
      }
    }
    var myRes;
    myRes = getLocationByIndex(0);
    var current = G._globalLinkedListChildren[myRes.i];
    var iter = 0;
    var StartedReadingAt = G.spanxLocations[myRes.i];
    if (G.serverAddress && G.serverAddress.trim().length > 0) {
      G.lastHilight = myRes.i;
    } else {
      let ot = whatIsTheCurrentNode(null, false, {
        i: myRes.i,
        set: true
      });
    }
    var tmpCharIndex = computeCharIndexAndLength(0, 0, false);
    updateEmergency_rescan_obj(tmpCharIndex);
    for (let i = 0; i < tmpCharIndex; i++) {
      current = current.next;
    }
    while (current != null && iter < G.offset - G.lastoffset) {
      G.LinkListArray.push(current);
      current = current.next;
      iter++;
    }
    try {
      msgStr = msgStr.replace(/[\u2018\u2019]/g, "'");
      msgStr = msgStr.replace(/\u00A0/g, " ");
      if (G.readMultipleNodes) {
        let regex = new RegExp(G.spaceAlternative, "g");
        msgStr = msgStr.replace(regex, " ");
        regex = new RegExp(/\n/, "gm");
        msgStr = msgStr.replace(regex, " ");
      }
    } catch (Ex) {
      console.log(Ex);
    }
    SpeechSynthesisMessage.volume = 1;
    SpeechSynthesisMessage.rate = G.speechRate;
    let currentDetectedLang = langDetector(msgStr);
    let values = shouldApplyVoiceChange(currentDetectedLang, msgStr);
    currentDetectedLang = values.voiceChange;
    msgStr = values.msgStr;
    if (msgStr.replace("...", " ").trim().length == 0) {
      G.LinkListArray = G.LastLinkListArray;
      G.lastoffset = G.offset;
      if (G.emergencyRescanEnabled) {
        restoreEmergencyRescan();
      }
      if (G.serverAddress?.trim() == "") {
        st.zerothDescendant = -1;
        st.lastPos = -1;
      }
      myOnEnd(null, true);
      return false;
    }
    SpeechSynthesisMessage.pitch = 1;
    SpeechSynthesisMessage.text = msgStr;
    var selectedVoice = voices[currentDetectedLang];
    if (selectedVoice) {
      SpeechSynthesisMessage.voice = voices[currentDetectedLang];
      SpeechSynthesisMessage.voiceURI = selectedVoice.voiceURI;
      SpeechSynthesisMessage.lang = selectedVoice.lang;
    }
    if (G.outputWhatIsBeingRead) {
      console.log("READING:");
      console.log(msgStr);
    }
    if (G.trackChanges) {
      scanOnChange();
      setEmergency_rescan_count(0);
    }
    return true;
  }
  async function myOnEnd(event, empty = false) {
    G.lastBeforeLastoffset = G.beforelastoffset;
    await sleep(1);
    if (G.canceled == true) {
      return;
    }
    if (G.x == null) return;
    var moreElements = true;
    if (G._ultrafast && G.lastoffset >= G.x.length) {
      G.lastoffset = 0;
      G.beforelastoffset = 0;
      G.richCaretIndex = 0;
      let values = areThereMoreElements();
      moreElements = values.hasMore;
      if (empty == false && G.constantlyChangingContent && values.hasMore && values.values) {
        G.alldescendants = [];
        G.nodesToWords = [];
        G.wordsToNodes = [];
        G.fromEnd = true;
        let curentTarget = values.values[0];
        G._curentTarget = curentTarget;
        Array.isArray(curentTarget) && (G._curentTarget = curentTarget[0].parent);
      }
      mapIndexForHighlight();
    }
    if (G.lastoffset < G.x.length && !G._ultrafast || G._ultrafast && moreElements) {
      G.beforelastoffset = G.lastoffset;
      if (G.x.charAt(G.beforelastoffset) == "\n") {
        G.beforelastoffset++;
      }
      if (getNextIndexThatIsNotEmpty() == false) {
        if (G._ultrafast) {
          G.lastoffset = 0;
          G.beforelastoffset = 0;
          G.richCaretIndex = 0;
          mapIndexForHighlight();
          if (getNextIndexThatIsNotEmpty() == false) {
            G.outputWhatIsBeingRead && console.log("No G._ultrafast words there.");
            if (G.serverAddress?.trim() && !G.usePopupServer) {
              G.finalClipPlaying = true;
              G.tailRemapped = true;
            } else {
              G.lastItemOnPage = G.currentAudio;
              G.currentAudio = -2;
              G.canceled = true;
              sendMessageToBackground("paused");
              G.lastParagraphs = [];
              if (!G.serverAddress || G.serverAddress.trim().length == 0) {
                clickorendHighlightReset();
                togglePlayButton();
              }
              saveBookmarkToStorage(window.location.href, "");
            }
            if (G.queueTheHighlight != "") {
              highlightFromPlayAudio(G.queueTheHighlight, true);
              G.queueTheHighlight = "";
            }
            return;
          }
        } else {
          G.lastItemOnPage = G.currentAudio;
          G.currentAudio = -2;
          G.canceled = true;
          sendMessageToBackground("paused");
          G.outputWhatIsBeingRead && console.log("No words there.");
          if (G.serverAddress?.trim() && !G.usePopupServer) {
            G.finalClipPlaying = true;
          } else {
            G.lastItemOnPage = G.currentAudio;
            G.currentAudio = -2;
            G.canceled = true;
            sendMessageToBackground("paused");
            G.lastParagraphs = [];
          }
          if (G.queueTheHighlight != "") {
            highlightFromPlayAudio(G.queueTheHighlight);
            G.queueTheHighlight = "";
          }
          return;
        }
      }
      if (G.offset < 0) {
        G.offset = G.x.length;
      }
      let spoke = speakMessage();
      sendMessageToBackground("reading");
      if (empty == true) {
        G.offsetsArray.shift();
      }
      if (G.serverAddress?.trim() != "" && G.spanidOfAlldescendants) {
        G.offsetsArray.push({
          offset: G.offset,
          lastoffset: G.lastoffset,
          beforelastoffset: G.beforelastoffset
        });
        let localTmpDoc = G.alldescendants[G.spanidOfAlldescendants[getLocationByIndex(0).i]];
        if (G.oncePerPage && G.autoReadContainer != null && G.nextTrigger.trim().length > 0) {
          let outOfBounds = !isDescendant(G.autoReadContainer[0], localTmpDoc);
          if (G.blnFromPlay && outOfBounds) {
            G.oncePerPage = false;
          } else if (outOfBounds) {
            if (G.usePopupServer) {
              sendMessageToBackground("readx should pause fromContent");
            }
          }
          G.blnFromPlay = false;
        }
      }
      if (needsHighlighting() || isItGoogle()) {
        if (G.serverAddress && G.serverAddress.trim().length > 0) {
        } else {
          spoke && highlight();
        }
      } else {
        G.oldBoundIndex = -5;
      }
      getEstimatedProgress();
      if (!isKokoroTTS()) {
        G.richCaretIndex = G.lastoffset;
      }
      G.lastoffset = G.offset;
      !G.delayedClickPressed && spoke && SynthesisSpeakMessage(SpeechSynthesisMessage);
      G.delayedClickPressed = false;
    } else if (G.serverAddress?.trim() && !G.usePopupServer) {
      G.finalClipPlaying = true;
    } else {
      finishPlayback();
    }
    if (G.queueTheHighlight != "") {
      highlightFromPlayAudio(G.queueTheHighlight);
      G.queueTheHighlight = "";
    }
  }
  function playAfterOptionsUpdate() {
    G.whereDidweResume = G.lastParagraphcharIndex;
    let myRCI = G.richCaretIndex - G.whereDidweResume;
    pause();
    removeMultipleNodeHilights();
    if (G.lastParagraphs?.length > 0) {
      G._curentTarget = G.lastParagraphs[G.lastParagraphs.length - 1];
      updateIndexes(10, true);
      if (!G.serverAddress || G.serverAddress.trim().length == 0) {
        G.richCaretIndex = myRCI;
      }
      if (readText() == 404) {
        G.richCaretIndex = 0;
        readText();
      }
    }
  }
  function reloadBookmark() {
    G.canceled = true;
    if (G.readingFromOCR) resetOCR();
    stopOrPauseSynthesis();
    resetAudio();
    contentObserver.disconnect();
    sendMessageToBackground("paused");
    st.pendingText = null;
    clickorendHighlightReset();
    removeOverflowElments();
    if (G.originalTitle && document.title.endsWith(G.originalTitle)) {
      document.title = G.originalTitle;
    }
    Object.assign(G, {
      bookmarkString: "",
      pressedOnBookmarkOrPlay: false,
      oncePerPage: false,
      autoReadContainer: null,
      x: void 0,
      alldescendants: [],
      _ultra_descendants: [],
      _ultra_index: 0,
      _ultra_xLength: 0,
      _ultra_xLengthRead: 0,
      _ultra_xLengthBuffer: 0,
      _ultra_lastRect: null,
      _ultra_lastRectNode: null,
      _curentTarget: void 0,
      resumeFromTarget: 0,
      richCaretIndex: 0,
      offset: 2,
      lastoffset: 0,
      beforelastoffset: 0,
      lastBeforeLastoffset: 0,
      playToggleCharIndex: 0,
      playToggleCharIndexNoToggle: 0,
      lastParagraphs: [],
      lastParagraphcharIndex: 0,
      lastDoc: void 0,
      docsFirstChild: void 0,
      childsNodeValue: void 0,
      myHilightSpan: void 0,
      spanxLocations: [],
      LinkListArray: [],
      LastLinkListArray: [],
      offsetsArray: [],
      originalTitle: "",
      currentAudio: -1,
      lastItemOnPage: -2
    });
    st.allEventNodes = [];
    st.lastPos = -1;
    st.drag?.updateDragged(false);
    if (st.speechCircle) {
      st.speechCircle.style.transition = "none";
      st.speechCircle.style.backgroundColor = "#2196F3";
    }
    getBookmarkFromStorage(window.location.href);
  }

  // src/ocrgate.js
  var isAllowedHost = null;
  function checkIfShouldLoadOCR() {
    if (!G.ocr) {
      if (isAllowedHost == null) {
        const allowedHosts = [
          "read.amazon.com",
          "read.amazon.co.uk",
          "lesen.amazon.de",
          "read.amazon.de",
          "lire.amazon.fr",
          "read.amazon.fr",
          "leggi.amazon.it",
          "read.amazon.it",
          "read.amazon.es",
          "leer.amazon.es",
          "read.amazon.in",
          "read.amazon.ca",
          "lezen.amazon.nl",
          "read.amazon.nl",
          "leer.amazon.com.mx",
          "read.amazon.com.mx",
          "read.amazon.com.au",
          "ler.amazon.com.br",
          "read.amazon.com.br",
          "read.amazon.co.jp"
        ];
        isAllowedHost = allowedHosts.includes(location.hostname);
      }
      const isBookPage = location.pathname === "/" && location.search.length > 0;
      if (isAllowedHost && isBookPage) {
        chrome.storage.local.get({ ocrAutoOpen: true }).then(({ ocrAutoOpen }) => {
          if (ocrAutoOpen) {
            showOCRreader();
          }
        });
      }
    }
  }
  function getIsAllowedHost() {
    return isAllowedHost;
  }
  function showOCRreader(fromMobile = false) {
    if (inIframe()) {
      return;
    }
    if (isAllowedHost) {
      chrome.storage.local.set({ ocrAutoOpen: true });
    }
    if (!G.ocr) G.ocr = new OCRSelector({ readText, playPauseAudioToggle, clearAlldescendants, getIsAllowedHost });
    G.ocr.toggle(fromMobile);
  }

  // src/shortcuts.js
  function checkShortcutKey(keyToCheck, e) {
    const parts = keyToCheck?.split("+");
    if (!parts || parts.length === 0) return false;
    const checkForAlt = keyToCheck.toLowerCase().indexOf("alt") >= 0;
    const checkForCtrl = keyToCheck.toLowerCase().indexOf("ctrl") >= 0;
    const key = parts[parts.length - 1]?.trim();
    if (keyToCheck && key?.length >= 1 && checkForAlt === e.altKey && checkForCtrl === e.ctrlKey && (e.key === key || e.code.toLowerCase() == key.toLowerCase())) {
      return true;
    }
    return false;
  }
  function validatePlayPause(keyToCheck) {
    const parts = keyToCheck?.split("+");
    if (!parts || parts.length === 0) return false;
    const checkForAlt = keyToCheck.toLowerCase().indexOf("alt") >= 0;
    const checkForCtrl = keyToCheck.toLowerCase().indexOf("ctrl") >= 0;
    const key = parts[parts.length - 1]?.trim();
    if (checkForAlt || checkForCtrl) {
      return true;
    }
  }
  var MODIFIERS = ["Ctrl", "Shift", "Alt", "Meta"];
  function normalizeKey(code) {
    if (code === "ControlLeft" || code === "ControlRight") return "Ctrl";
    if (code === "ShiftLeft" || code === "ShiftRight") return "Shift";
    if (code === "AltLeft" || code === "AltRight") return "Alt";
    if (code === "MetaLeft" || code === "MetaRight") return "Meta";
    return (code || "").replace("Key", "").replace("Digit", "");
  }
  function parseShortcut(shortcutString) {
    const cleanKey = shortcutString.slice(0, -1);
    const parts = cleanKey.split(" + ").map((p) => p.trim());
    const ctrl = parts.includes("Ctrl") || parts.includes("Meta");
    const shift = parts.includes("Shift");
    const alt = parts.includes("Alt");
    const mainKey = parts.find((p) => !MODIFIERS.includes(p));
    return { ctrl, shift, alt, mainKey, hasModifier: ctrl || shift || alt };
  }
  function matchesShortcut(parsed, e) {
    const hasCtrl = e.ctrlKey || e.metaKey;
    return hasCtrl === parsed.ctrl && e.shiftKey === parsed.shift && e.altKey === parsed.alt && parsed.mainKey === normalizeKey(e.code);
  }

  // src/keyboard.js
  function logKey(e) {
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      st.isShiftKeyDown = e.type === "keydown";
      return;
    }
    if (e.type === "keyup") {
      return;
    }
    if (G.spacebarValue == false) {
      return;
    } else {
      if (G.playPauseShortcutKey == "") {
        G.playPauseShortcutKey = "Space";
      }
    }
    if (G.playPauseShortcutKey && G.playPauseShortcutKey.endsWith("\u200B")) {
      const sc = parseShortcut(G.playPauseShortcutKey);
      if (isEditable(e.target) && (G.playPauseShortcutKey == "Space\u200B" || sc.hasModifier == false)) {
        return;
      }
      if (matchesShortcut(sc, e)) {
        if (G.canceled == false) {
          e.preventDefault();
          togglePlayButton();
        } else {
          if (st.extentionIsOn) {
            if (hasSelection() || G.lastoffset != 0 || autoPlayThisSite(false)) {
              e.preventDefault();
            }
          }
          spaceBarWasPressed();
        }
        return;
      }
    } else {
      if ((G.defaultKey == false && validatePlayPause(G.playPauseShortcutKey) || !isEditable(e.target)) && checkShortcutKey(G.playPauseShortcutKey, e)) {
        if (G.canceled == false) {
          e.preventDefault();
          togglePlayButton();
        } else {
          if (st.extentionIsOn) {
            if (hasSelection() || G.lastoffset != 0 || autoPlayThisSite(false)) {
              e.preventDefault();
            }
          }
          spaceBarWasPressed();
        }
      }
    }
    if (checkShortcutKey(G.nextParagraphShortcut, e)) {
      if (G.playingInPopup) {
        sendMessageToBackground("fastforward-to-end");
        return;
      }
      if (G.canceled == false && (G.currentAudio < 0 || st.audioFetchStatus == 1)) {
        if (st.audioFetchStatus == 1) {
          st.audioFetchStatus = -1;
        }
        st.supressDialog = true;
        let tmp_currentAudio = G.currentAudio;
        if (tmp_currentAudio < 0) {
          if (G.readingFromOCR) {
            if (getNextIndexThatIsNotEmpty()) {
              st.supressDialog = false;
              window.speechSynthesis.cancel();
              G.canceled = true;
              setTimeout(() => {
                G.canceled = false;
                G.beforelastoffset = G.lastoffset;
                if (G.x.charAt(G.beforelastoffset) == "\n") {
                  G.beforelastoffset++;
                }
                speakMessage();
                G.lastoffset = G.offset;
                SynthesisSpeakMessage(SpeechSynthesisMessage, true);
              }, 250);
              return;
            }
          }
          togglePlayButton();
        } else {
          G.currentlyPlayingAudio?.audio?.pause();
        }
        setTimeout(() => {
          resetCanQuitFlags();
          G.canceled = false;
          if (tmp_currentAudio >= 0) {
            G.currentAudio = tmp_currentAudio;
            G.currentlyPlayingAudio.audio.onended();
          } else {
            myOnEnd(null);
          }
          st.supressDialog = false;
        }, 250);
      }
    }
    if (checkShortcutKey(G.lastParagraphShortcut, e)) {
      const PreveousPress = () => {
        if (G.lastParagraphs.length > 1) {
          G.supressHighlight = true;
          togglePlayButton();
          updateIndexes(10, true);
          let currentTarget = [];
          G.lastParagraphs.pop();
          currentTarget.push(G.lastParagraphs.pop());
          sendClick(null, currentTarget);
          G.supressHighlight = false;
        }
      };
      if (G.playingInPopup && !G.canceled && G.currentAudio < 0) {
        if (!st.prevLock) {
          st.prevLock = true;
          PreveousPress();
          setTimeout(() => st.prevLock = false, 500);
        }
      } else if (G.canceled == false && (!G.serverAddress || G.serverAddress.trim().length == 0 || st.audioFetchStatus == 1)) {
        if (st.audioFetchStatus == 1) {
          st.audioFetchStatus = -1;
        }
        PreveousPress();
      }
    }
    if (checkShortcutKey(G.playPauseToggle, e) && G.serverAddress?.trim()) {
      playPauseAudioToggle();
    }
  }
  function resetShiftKeyState() {
    st.isShiftKeyDown = false;
  }

  // src/presets.js
  function loadDelayedPresets() {
    var delay = 1e3;
    if (inIframe()) {
      delay = 3e3;
    }
    var interval2 = setInterval(function() {
      if (G.ranAtLeastOnce == false) {
        st.firstCallFromLoaded = true;
        loadPresets();
      }
      clearInterval(interval2);
    }, delay);
  }
  function loadPresets() {
    if (st.firstCallFromLoaded == false) {
      return;
    }
    G.ranAtLeastOnce = true;
    var tmpVoiceHolder = "Microsoft Aria Online";
    if (!G.isEdge) {
      tmpVoiceHolder = "Google US";
    }
    chrome.storage.local.get(
      {
        voiceIndex: "10",
        voiceName: tmpVoiceHolder,
        voiceSeed: 100,
        replaceStr: "",
        blacklist: "",
        spacetoplay: "",
        autoplay: "",
        divhilight: false,
        yhighlightonly: true,
        highlightColor: "yellow",
        myBackgroundColor: "#AECBFA",
        clickValue: true,
        slideValue: true,
        audoHideOnMobile: false,
        dragsizeValue: "30",
        continousValue: true,
        spacebarValue: true,
        autoscrollValue: true,
        useDoubleClick: true,
        rescan: false,
        listenForShiftKey: false,
        playPauseShortcutKey: "",
        onnxVoiceList: [
          {
            voiceName: "Onnx - Af heart WASM (beta)",
            onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx",
            jsonPath: "https://github.com/Dave1475/2cent-tts/releases/download/Voices/af_heart.onnx.json",
            region: "en-us",
            readtype: "readsentences",
            needsDownload: true,
            dontRemoveFromList: true
          },
          {
            voiceName: "Onnx - GlaDOS WASM (beta)",
            onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx",
            jsonPath: "https://github.com/Dave1475/2cent-tts/releases/download/Voices/glados.onnx.json",
            region: "en-us",
            readtype: "readsentences",
            needsDownload: true,
            dontRemoveFromList: true
          },
          {
            voiceName: "Onnx - Kokoro WebGPU (beta)",
            onnxPath: "https://huggingface.co/onnx-community/Kokoro-82M-ONNX/resolve/main/onnx/model.onnx",
            jsonPath: `{"voice":"af_heart", "chunkSize":140}`,
            region: "en-us",
            readtype: "readsentences",
            needsDownload: true,
            dontRemoveFromList: true,
            oneOfAKind: true
          },
          {
            voiceName: "Onnx - Reader Kokoro 8M US English (CPU)",
            onnxPath: "https://github.com/Dave1475/2cent-tts/releases/download/Teacher-in-the-loop-durations/til_af_heart_durations.onnx",
            // not read by tts-worker, but popup.js needs an http...json value to route it correctly
            jsonPath: "None:TIL",
            region: "en-us",
            readtype: "readsentences",
            needsDownload: true,
            // tts-worker downloads and caches it on first use
            dontRemoveFromList: true
          }
        ]
      },
      function(items) {
        processPresetList(items);
      }
    );
  }
  function processPresetList(items) {
    G.hasGoogleOrMobileWordBoundaryData = false;
    var replace = "";
    var spacetoplay = "";
    var autoplay = "";
    let blacklist = items.blacklist;
    let blackListedVar = false;
    if (isBlacklisted(blacklist.split(/\r?\n/))) {
      if (G.canceled != true) {
        pause();
        removeMultipleNodeHilights();
      }
      items.replaceStr = "";
      items.spacetoplay = "";
      items.autoplay = "";
      items.clickValue = false;
      items.slideValue = false;
      items.spacebarValue = false;
      blackListedVar = true;
    }
    G.canClick = items.clickValue;
    G.useDoubleClick = items.useDoubleClick;
    G.hasspeechCircle = items.slideValue;
    G.rescan = items.rescan;
    G.listenForShiftKey = items.listenForShiftKey;
    items.continousValue = true;
    if (G.readMultipleNodes != items.continousValue) {
      if (G.nodesToWords) {
        removeMultipleNodeHilights();
      }
      G.nodesToWords = [];
      G.wordsToNodes = [];
      G.alldescendants = [];
      if (G.x && G.x.length > 0 && G.canceled == false) {
        G.x = "";
        pause();
      }
      removeMyHighlight();
      clickorendHighlightReset();
    }
    G.readMultipleNodes = items.continousValue;
    G.autoscroll = items.autoscrollValue;
    if (!inIframe() && !blackListedVar) {
      checkIfShouldLoadOCR();
    }
    initSpeecCircle(G.hasspeechCircle, items);
    G.audoHideOnMobile = items.audoHideOnMobile === true;
    if (G.audoHideOnMobile && isPhoneOrTablet()) {
      if (!G.mobileScrollHider) {
        G.mobileScrollHider = new MobileScrollHider(3e3);
      }
      G.mobileScrollHider.start();
    } else {
      G.mobileScrollHider?.stop();
    }
    if (G.touch_capable == false) {
      if (G.hasspeechCircle) {
        if (!G.autoHideIndicator) {
          G.autoHideIndicator = new AutoHideIndicator(".speech-circle", 3e3);
        }
        if (G.hasspeechCircle) {
          G.autoHideIndicator.start();
        } else {
          G.autoHideIndicator.stop();
        }
      }
    }
    G.currentVoice = items.voiceIndex;
    G.voiceName = items.voiceName;
    replace = items.replaceStr;
    const domainSettings = getDomainVoiceSettings(replace.split(/\r?\n/));
    G.speechRate = items.voiceSeed / 100;
    G.highlightColor = items.highlightColor;
    G.myBackgroundColor = items.myBackgroundColor;
    spacetoplay = items.spacetoplay;
    autoplay = items.autoplay;
    G.NotOnboundary = items.divhilight;
    G.yellowHighlightOnly = items.yhighlightonly;
    let onnxVoiceList = items.onnxVoiceList;
    let serverAddressWasSet = false;
    let lastServerAddress = G.serverAddress;
    if (domainSettings.voice) {
      const found = findVoice(domainSettings.voice, onnxVoiceList);
      if (found) {
        G.voiceName = regexEscape(found.name);
        if (found.index !== void 0) G.currentVoice = found.index;
      }
    }
    let fixedVoiceName = G.voiceName.replace(/\\/g, "").trim();
    let lowerVoiceName = fixedVoiceName.toLowerCase();
    let voiceEntry = onnxVoiceList.find((v) => v.voiceName === fixedVoiceName);
    let shouldUpdateDictonary = false;
    if (lowerVoiceName.startsWith("remote -") && voiceEntry) {
      G.serverAddress = voiceEntry.aiserver;
      G.speakerId = voiceEntry.aiparams;
      G.authKey = voiceEntry.aikey;
      G.readWholeParagraphs = voiceEntry.readtype === "paragraphs";
      serverAddressWasSet = true;
    }
    if (!replace.includes(G.numberWordRegex.source)) {
      delete G.replaceDictionary[G.numberWordRegex.source];
    }
    if (lowerVoiceName.startsWith("onnx")) {
      G.serverAddress = "piper";
      updateReplaceDictionary(G.serverAddress, voiceEntry, replace);
      shouldUpdateDictonary = true;
      st.maxAttempts = 50;
      if (voiceEntry) {
        G.readWholeParagraphs = voiceEntry.readtype === "paragraphs";
      }
      serverAddressWasSet = true;
    }
    if (serverAddressWasSet == false) {
      st.maxAttempts = 25;
      G.serverAddress = "";
      G.readWholeParagraphs = true;
    }
    if (domainSettings.serveraddress !== void 0) {
      G.serverAddress = domainSettings.serveraddress;
      G.speakerId = "";
      G.authKey = "";
      G.readWholeParagraphs = true;
      serverAddressWasSet = true;
    }
    if (domainSettings.params !== void 0) G.speakerId = domainSettings.params;
    if (domainSettings.authkey !== void 0) G.authKey = domainSettings.authkey;
    if (domainSettings.readwholeparagraphs !== void 0) {
      G.readWholeParagraphs = domainSettings.readwholeparagraphs.toLowerCase() === "yes";
    }
    if (G.serverAddress.trim() == "" != (lastServerAddress.trim() == "") && G.canceled == false) {
      let temporary = G.serverAddress;
      G.serverAddress = lastServerAddress;
      pause();
      G.serverAddress = temporary;
      if (G.readingFromOCR) {
        resetOCR2();
      }
    }
    if (st.replaceLen == null || st.replaceLen != replace) {
      G.replaceDictionary = {
        "[\u0300-\u036F]": "",
        "[\u201C\u201D]": '"'
      };
      G.eraseDictionary = {};
      G.autoPlayList = {};
      G.domain = "All";
      G.attributeName = null;
      G.attributeValue = null;
      G.removeNickNames = null;
      G.listOfVoices = "united states|new zealand|canda|united kingdom|australia|south africa";
      G.listOfLocales = "english";
      G.EngVoicesArr = [];
      shouldUpdateDictonary = true;
      if (serverAddressWasSet == false) {
        G.serverAddress = "";
        G.speakerId = domainSettings.params ?? "";
        G.authKey = domainSettings.authkey ?? "";
      }
      G.filterValues = [];
      G.onlySelector = "";
      G.outputOriginalText = false;
      G.outputWhatIsBeingRead = false;
      G.defaultKey = true;
      G.playPauseShortcutKey = "";
      if (G.playTarget === "offscreen") {
        chrome.runtime.sendMessage({ greeting: "readx offscreen stop" });
      }
      G.popupDirectiveSet = false;
      G.usePopupServer = false;
      G.useTabInsteadofPopup = false;
      G.playTarget = "popup";
      processLines(replace.split(/\r?\n/));
      st.directiveShortcutKey = G.playPauseShortcutKey;
      G.urlDataArray = [];
      processLines(spacetoplay.split(/\r?\n/), 0);
      if (G.urlDataArray.length > 0) {
        addToAutoPlay(G.urlDataArray[0].website, G.urlDataArray[0].nt);
      }
      if (st.replaceLen == null) {
        G.urlDataArray = [];
        processLines(autoplay.split(/\r?\n/), 1);
        if (G.urlDataArray.length > 0) {
          autoClickToStart(G.urlDataArray[0].website, G.urlDataArray[0].nt, G.urlDataArray[0].text);
        }
      }
      if (shouldUpdateDictonary) {
        updateReplaceDictionary(G.serverAddress, voiceEntry, replace);
      }
      G.replaceDictionary["\\s{2,}"] = " ";
      if (G.lastReplaceDictionaryStr != objToString(G.replaceDictionary) || G.lastEraseDictionary != objToString(G.eraseDictionary)) {
        G.alldescendants = [];
        G._ultra_Xstr = "";
        G.x = null;
        if (!G.canceled && G._ultra_index != 0 && G.docsFirstChild) {
          playAfterOptionsUpdate();
        }
      }
    }
    G.playPauseShortcutKey = st.directiveShortcutKey || items.playPauseShortcutKey;
    G.lastReplaceDictionaryStr = objToString(G.replaceDictionary);
    G.lastEraseDictionary = objToString(G.eraseDictionary);
    st.replaceLen = replace;
    if (items.spacebarValue || items.listenForShiftKey) {
      document.addEventListener("keydown", logKey);
      if (items.listenForShiftKey) {
        document.addEventListener("keyup", logKey);
        window.addEventListener("focus", resetShiftKeyState);
      }
    } else {
      document.removeEventListener("keydown", logKey);
      document.removeEventListener("keyup", logKey);
      window.removeEventListener("focus", resetShiftKeyState);
    }
    G.spacebarValue = items.spacebarValue;
  }
  function updateReplaceDictionary(serverAddress, voiceEntry, replace) {
    if (serverAddress === "piper" && voiceEntry && voiceEntry?.jsonPath?.startsWith("{")) {
      G.replaceDictionary[G.numberWordRegex.source] ??= {
        value: "{replaceNumbers}",
        params: "igmu"
      };
    } else {
      if (!replace.includes(G.numberWordRegex.source)) {
        delete G.replaceDictionary[G.numberWordRegex.source];
      }
    }
  }
  function isBlacklisted(lines) {
    if (G._currentURL == null) {
      G._currentURL = window.location.href;
    }
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].trim().length > 4) {
        const pattern = new RegExp(regexEscape(lines[i]));
        if (G._currentURL.match(pattern)) {
          return true;
        }
      }
    }
    return false;
  }
  function addToAutoPlay(website, classname) {
    G.autoPlayList[website] = classname;
  }
  function autoClickToStart(website, nt, text) {
    let currentURL = window.location.href;
    const pattern = new RegExp(website);
    if (!inIframe() && currentURL.match(pattern) && G.oncePerPage == false && G.pressedOnBookmarkOrPlay == false) {
      G.oncePerPage = true;
      G.nextTrigger = nt;
      G.nextTriggerText = text;
      let interval2 = 3e3;
      setTimeout(function() {
        if (G.oncePerPage && !inIframe() && !trimmer(G.bookmarkString).length > 0 && G.canceled == true && autoPlayThisSite(false)) {
          G.autoReadContainer = autoPlayThisSite();
          G.pressedOnBookmarkOrPlay = false;
          clearSelection();
          spaceBarWasPressed();
        } else {
        }
      }, interval2);
    }
  }
  function justLoaded() {
    chrome.storage.local.get(
      {
        onOff: "on"
      },
      function(data) {
        if (data.onOff === "off" && G.canceled == true) {
          st.extentionIsOn = false;
        } else {
          st.extentionIsOn = true;
          loadDelayedPresets();
        }
      }
    );
  }

  // src/click.js
  function delayedClick(btn) {
    setTimeout(function() {
      if (G.nodesToWords) {
        removeMultipleNodeHilights();
      }
    }, 500);
    setTimeout(function() {
      st.siteBeforeClick = window.location.href;
      btn.click();
      readFromUnchangingPage();
    }, 1e3);
  }
  function readFromUnchangingPage() {
    console.log("auto read");
    setTimeout(function() {
      if (st.siteBeforeClick != window.location.href) {
        G.pressedOnBookmarkOrPlay = false;
        autoClickToStart(G.urlDataArray[0].website, G.urlDataArray[0].nt, G.urlDataArray[0].text);
      }
    }, 3e3);
  }
  function IsLink(curNode, isDoubleClick = false) {
    if (G.canceled == false) {
      return false;
    }
    var loopCount = 0;
    while (curNode) {
      var tag = curNode.tagName;
      var lcTag = "";
      tag && (lcTag = tag.toLowerCase());
      loopCount++;
      if (loopCount >= 10 || lcTag === "body" || lcTag === "html") {
        break;
      }
      if ("textarea" === lcTag || "button" === lcTag || "input" === lcTag || lcTag == "a" || isDoubleClick == false && curNode.nodeType < 3 && curNode.hasAttribute("onclick")) {
        return true;
      } else {
        if (curNode) curNode = curNode.parentNode;
      }
    }
    return false;
  }
  function clickHandler(evnt) {
    if (G.canClick == false || evnt.target == st.speechCircle) {
      return;
    }
    if (Math.abs(evnt.pageX - st.xloc) > 10 || Math.abs(evnt.pageY - st.yloc) > 10) {
      return;
    }
    try {
      if (G.canceled == false) {
        if (G.listenForShiftKey && !st.isShiftKeyDown) {
          return;
        }
        if (!G.readingFromOCR) {
          sendClick(evnt);
        }
      } else {
        chrome.storage.local.get(
          {
            onOff: "on",
            isPlaying: "off"
          },
          function(data) {
            if (data.onOff !== "off" && data.isPlaying == "off") {
              st.drag?.updateDragged(false);
              if (G.listenForShiftKey && !st.isShiftKeyDown) {
                return;
              }
              if (evnt.type == "dblclick") {
                G.allowEditableScan = false;
                if (IsLink(evnt.target, true) == false) {
                  if (hasSelection() && getWordClicked() != null) {
                    sendClick(null, window.getSelection().anchorNode.parentNode);
                  } else {
                    sendClick(evnt);
                  }
                }
                G.allowEditableScan = false;
              } else {
                if (G.useDoubleClick == false) {
                  sendClick(evnt);
                }
              }
            }
          }
        );
      }
    } catch (Ex) {
      console.log(Ex);
    }
  }
  function fillEventNodes(evnt) {
    st.allEventNodes = [];
    var elms = document.elementFromPoint(evnt.x, evnt.y);
    if (elms) {
      recurseAndAdd(elms, st.allEventNodes);
    }
    elms = document.elementsFromPoint(evnt.x, evnt.y);
    if (elms && elms.length > 1) {
      recurseAndAdd(elms[1], st.allEventNodes);
    }
    for (var i = 0; i < evnt.target.childNodes.length; i++) {
      recurseAndAdd(evnt.target.childNodes[i], st.allEventNodes);
    }
  }
  function findTrigger(searchThrough = G.alldescendants) {
    var trigger = -1;
    if (searchThrough == null || !G.alldescendantsToSpanid) {
      return trigger;
    }
    loop1: for (var i = 0, max = searchThrough.length; i < max; i++) {
      for (var j = 0, maxyy = st.allEventNodes.length; j < maxyy; j++) {
        if (st.allEventNodes[j] === searchThrough[i] && G.alldescendantsToSpanid[i] != -1) {
          G.alldescendantsToSpanid[i] && (trigger = G.alldescendantsToSpanid[i]);
          !G.alldescendantsToSpanid[i] && (trigger = i);
          break loop1;
        }
      }
    }
    return trigger;
  }
  function shouldDeepScan() {
    if (G._ultrafast == true && findTrigger(G._ultra_descendants) != -1) {
      G._ultra_index = 0;
      G._ultra_xLengthRead = 0;
      G._ultra_xLengthBuffer = 0;
      G._ultra_lastRect = null;
      return false;
    }
    return true;
  }
  function hasSelection() {
    if (G.readingFromOCR == true) {
      resetOCR2();
      return false;
    }
    if (st.drag?.wasDragged == true) {
      return false;
    }
    let selection = window.getSelection();
    if (selection && selection.rangeCount > 0 || selection.focusNode != null && selection.anchorNode != null && selection.getRangeAt(0).startOffset == 0 && selection.getRangeAt(0).endOffset == 0) {
      if (selection.anchorNode != null && Math.abs(selection.getRangeAt(0).startOffset - selection.getRangeAt(0).endOffset) == 0 && selection.anchorNode.nodeValue == null) {
        if (selection.anchorNode.nodeValue == null) {
          selection = findShadowChild(selection.anchorNode, selection);
        }
        if (!G.myHilightSpan) {
          return true;
        }
      }
      var range = selection.getRangeAt(0);
      if (Math.abs(range.endOffset - range.startOffset) > 0) {
        return true;
      }
    }
    return false;
  }
  function compareSelectionPosition(selection) {
    let position = selection.anchorNode.compareDocumentPosition(selection.focusNode);
    if (position == 2) {
      return 1;
    }
    return 0;
  }
  function getWordClicked() {
    let selection = window.getSelection();
    if (selection && selection.rangeCount > 0 || selection.anchorNode != null && selection.getRangeAt(0).startOffset == 0 && selection.getRangeAt(0).endOffset == 0) {
      if (selection.anchorNode.nodeValue == null) {
        selection = findShadowChild(selection.anchorNode, selection);
      }
      var range = selection.getRangeAt(0);
      var tmpNodex = [selection.anchorNode, selection.focusNode];
      var node = tmpNodex[compareSelectionPosition(selection)];
      var startOffset = range.startOffset;
      st.allEventNodes = [];
      st.allEventNodes.push(node);
      if (G.doc != null && isHilightSpan(node) || isHilightSpan(selection.focusNode)) {
        st.allEventNodes = [];
        st.allEventNodes.push(G.doc.firstChild);
        startOffset = 0;
      }
      if (node && node.textContent && node.textContent.length > 0) {
        var totalStr = node.textContent.substring(0, startOffset);
        var L1 = totalStr.length;
        totalStr = callReplace(totalStr);
        var L2 = totalStr.length;
        startOffset = startOffset - (L1 - L2);
      }
      var word_regexp = /\s+/;
      let trigger = findTrigger();
      if (node.textContent == "" && trigger < 0) {
        return null;
      }
      if (trigger >= 0 && startOffset > 0) {
        while (trigger >= 0 && startOffset > 0 && !totalStr.charAt(startOffset).match(word_regexp)) {
          startOffset--;
        }
        if (totalStr.charAt(startOffset).match(word_regexp)) {
          startOffset++;
        }
      }
      G.richCaretIndex = G.spanxLocations[trigger] + startOffset;
      if (G.readMultipleNodes && G.nodesToWords) {
        G.richCaretIndex = G.nodesToWords[G.richCaretIndex];
      }
      return node;
    }
    return null;
  }
  function findElementByYCoordinateInsideEventNode(my_py) {
    try {
      for (var i = 0; i < st.allEventNodes.length; i++) {
        var textNode = st.allEventNodes[i];
        var range = document.createRange();
        range.selectNodeContents(textNode);
        var domRect = range.getClientRects();
        if (domRect.length > 0) {
          if (domRect[0].bottom > my_py) {
            var tmp = st.allEventNodes[i];
            let evntRect = st.allEventNodes[0].parentNode.getBoundingClientRect();
            if (evntRect.height != 0 && evntRect.bottom < domRect[0].bottom && st.allEventNodes[0].nodeValue.replace(/\s{2,}/, " ") != " ") {
              tmp = st.allEventNodes[0];
            }
            if (!isItHidden(tmp)) {
              st.allEventNodes = [];
              st.allEventNodes.push(tmp);
              return tmp;
            }
          }
        }
      }
    } catch (e) {
      return void 0;
    }
  }
  function sendClick(evnt, curentTarget = null, attempts = 0) {
    if (attempts == 0) {
      if (evnt != null) {
        if (G.allowEditableScan && traverseIsEditable(evnt.target)) {
          return;
        }
        if (evnt.type != "dblclick" && IsLink(evnt.target)) {
          return;
        }
        fillEventNodes(evnt);
        curentTarget = findElementByYCoordinateInsideEventNode(evnt.y);
        if (curentTarget != void 0) {
          evnt = null;
          clearSelection();
        }
      } else if (curentTarget != null && curentTarget[0] != "bookmark") {
        if (G.allowEditableScan && traverseIsEditable(curentTarget)) {
          return;
        }
        st.allEventNodes = [];
        for (var i = 0; i < curentTarget.length; i++) {
          recurseAndAdd(curentTarget[i], st.allEventNodes);
        }
        let tmpTarget = findElementByYCoordinateInsideEventNode(G.py);
        if (tmpTarget == void 0) {
          curentTarget = st.allEventNodes[0];
        } else {
          curentTarget = tmpTarget;
        }
      }
      if (Array.isArray(curentTarget) && curentTarget[0] == "bookmark") {
        curentTarget = curentTarget[0];
      }
    }
    if (hasSelection()) {
      let tar = getWordClicked();
      tar && (curentTarget = tar);
    }
    let trigger = findTrigger();
    if (curentTarget == "bookmark" && G._ultra_descendants && G._ultra_descendants[0] != null) {
      trigger = 0;
    }
    if (curentTarget != "bookmark") {
      G.bookmarkString = "";
    }
    if (!curentTarget && evnt != null) {
      curentTarget = evnt.target;
    }
    var match = isHilightSpan(curentTarget);
    if (G.rescan && attempts == 0 && st.dialogIsOpen == false && G.canceled == true && match == false) {
      trigger = -1;
    }
    if (st.dialogIsOpen == false && trigger == -1 && G.canceled == true && match == false) {
      if (attempts == 0 && (curentTarget != null || G.x == null)) {
        G._curentTarget = curentTarget;
        Array.isArray(curentTarget) && (G._curentTarget = curentTarget[0]);
        if (G.rescan || shouldDeepScan()) {
          updateIndexes(10, true);
        } else {
          removeMyHighlight();
          mapIndexForHighlight();
        }
        sendClick(evnt, curentTarget, 1);
        return;
      }
    }
    if (evnt && curentTarget.id.indexOf("ttsh") >= 0 || match) {
      togglePlayButton();
    } else {
      if (G.canceled == true && !evnt && hasSelection() && getWordClicked()) {
        togglePlayButton();
        return;
      }
      if (G.canceled == true && trigger >= 0) {
        stopOrPauseSynthesis();
        clickorendHighlightReset();
        G.richCaretIndex = G.spanxLocations[trigger];
        if (G.readMultipleNodes && G.nodesToWords) {
          G.richCaretIndex = G.nodesToWords[G.richCaretIndex];
        }
        readText();
        clearSelection();
      } else if (G.canceled == false) {
        G.canceled = true;
        unHilight();
        stopOrPauseSynthesis();
        sendMessageToBackground("paused");
        clickorendHighlightReset();
        clearSelection();
        if (G.playingInPopup) {
          sendMessageToBackground("paused from pause");
        }
      }
    }
  }
  function clearSelection() {
    window.getSelection().removeAllRanges();
  }
  function isHilightSpan(curentTarget) {
    if (G.myHilightSpan && curentTarget && curentTarget.parentNode) {
      if (curentTarget === G.myHilightSpan || curentTarget.parentNode === G.myHilightSpan || curentTarget.parentNode && curentTarget.parentNode.parentNode === G.myHilightSpan) {
        return true;
      }
    }
    return false;
  }
  function spaceBarWasPressed() {
    chrome.storage.local.get({ onOff: "on", isPlaying: "off" }, function(data) {
      st.drag?.updateDragged(false);
      if (data.onOff !== "off" && data.isPlaying == "off") {
        if (hasSelection()) {
          if (G.playPauseShortcutKey.trim().toLowerCase() !== "space") {
            G.allowEditableScan = false;
          }
          sendClick(null, window.getSelection().anchorNode.parentNode);
          G.allowEditableScan = true;
        } else if (autoPlayThisSite(false)) {
          G.allowEditableScan = false;
          sendClick(null, autoPlayThisSite());
          G.allowEditableScan = true;
        } else {
          togglePlayButton();
        }
      }
    });
  }
  function processClickEventFromMessage(i, toggle) {
    if (G.canceled == false || toggle && G.lastDoc != null) {
      togglePlayButton();
    } else {
      let target = [];
      target.push(G._ultra_descendants[i].parentNode);
      sendClick(null, target);
    }
  }

  // src/circle.js
  function changeSpeechCircleColor() {
    try {
      if (st.speechCircle && st.speechCircle.style) {
        if (st.speechCircle.style.backgroundColor == "rgb(27, 73, 228)" || !G.readMultipleNodes) {
          st.speechCircle.style.backgroundColor = "#2196F3";
        } else if (G.pressedOnBookmarkOrPlay == false && trimmer(G.bookmarkString).length > 0) {
          st.speechCircle.style.backgroundColor = "#1B49E4";
        }
      }
      if (!inIframe() && G.oncePerPage && G.pressedOnBookmarkOrPlay == false && !trimmer(G.bookmarkString).length > 0) {
        st.speechCircle.style.backgroundColor = "green";
        setTimeout(function() {
          animateCountdown(3e3 / 1e3 - 0.15);
        }, 150);
      }
    } catch (Ex) {
      console.log(Ex);
    }
  }
  function addDialogToNode(node) {
    if (st.supressDialog || !(node instanceof HTMLElement)) {
      return;
    }
    try {
      const settingsButton = document.createElement("button");
      settingsButton.type = "button";
      settingsButton.textContent = "...";
      let dialog = null;
      settingsButton.addEventListener("click", (event) => {
        try {
          if (!dialog?.isConnected) {
            dialog = createDialog();
            node.appendChild(dialog);
          }
          G.Mydialog = dialog;
          openDialog(event);
        } catch (ex) {
          console.log(ex);
        }
      });
      node.appendChild(settingsButton);
    } catch (ex) {
      console.log(ex);
    }
  }
  function createDialog() {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("style", "font-size:initial;transform:translate(0, -50%);top:50%;margin:0 auto;");
    const form = document.createElement("form");
    form.method = "dialog";
    const selectList = document.createElement("select");
    const speedInput = document.createElement("input");
    speedInput.type = "range";
    speedInput.min = "50";
    speedInput.max = "200";
    speedInput.step = "10";
    speedInput.value = G.speechRate * 100;
    const speedLabel = document.createElement("span");
    speedLabel.textContent = G.speechRate;
    speedInput.addEventListener("input", () => {
      speedLabel.textContent = speedInput.value / 100;
    });
    const okButton = document.createElement("button");
    okButton.textContent = "OK";
    okButton.value = "ok";
    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";
    cancelButton.value = "cancel";
    const menu = document.createElement("menu");
    menu.style.textAlign = "right";
    menu.append(okButton, " ", cancelButton);
    form.append(
      "Change Voice",
      document.createElement("p"),
      selectList,
      document.createElement("p"),
      speedInput,
      speedLabel,
      menu
    );
    dialog.appendChild(form);
    dialog.addEventListener("close", () => {
      st.dialogIsOpen = false;
      dialog.remove();
      if (dialog.returnValue !== "ok") return;
      G.speechRate = speedInput.value / 100;
      const update2 = { voiceSeed: Number(speedInput.value) };
      const option = selectList.selectedOptions[0];
      if (option) {
        update2.voiceName = regexEscape(option.text);
        update2.voiceIndex = option.value;
        chrome.runtime.sendMessage({
          type: "setCondition",
          value: option.text.includes("WebGPU") || option.text.startsWith("Remote")
        });
      }
      chrome.storage.local.set(update2, loadPresets);
    });
    populateVoices(selectList);
    return dialog;
  }
  function populateVoices(selectList) {
    chrome.storage.local.get({ onnxVoiceList: [] }, async ({ onnxVoiceList }) => {
      const heartCached = await chrome.runtime.sendMessage({ type: "isHeartCached" }).catch(() => false);
      const current = G.voiceName.replace(/\\/g, "").trim();
      const names = [
        ...onnxVoiceList.map((v) => v.voiceName),
        ...refreshVoices().map((v) => v.name)
      ];
      let selected = names.indexOf(current);
      if (selected < 0) selected = names.findIndex((n) => n.includes(current));
      const voicelen = onnxVoiceList.length;
      names.forEach((name, i) => {
        if (i < voicelen && !name.startsWith("Remote -") && onnxVoiceList[i].needsDownload && !(heartCached && name === "Onnx - Af heart WASM (beta)")) return;
        selectList.add(new Option(name, i, false, i === selected));
      });
    });
  }
  function openDialog(e) {
    e.preventDefault();
    if (G.Mydialog != null) {
      st.dialogIsOpen = true;
      e.target.blur();
      G.Mydialog.showModal();
    }
  }
  function showElement(element) {
    if (element && element.style) {
      element.style.visibility = "visible";
      document.body.append(element);
      newDrag();
      st.drag?.dragElement(st.speechCircle);
    }
  }
  function showOCRElement() {
    if (!inIframe() && G.ocr && G.ocr.visible == false && G.ocr.wasHidden) {
      G.ocr.toggle();
    }
  }
  function hideElement(element) {
    if (element && element.style) {
      element.style.visibility = "hidden";
      if (document.body.contains(element)) {
        document.body.removeChild(element);
      }
    }
  }
  function hideOCRElement() {
    if (!inIframe() && G.ocr && G.ocr.visible == true) {
      G.ocr.hide();
    }
  }
  var AutoHideIndicator = class {
    constructor(selector, timeout = 3e3) {
      this.speechCircle = st.speechCircle;
      this.timeout = timeout;
      this.timeoutId = null;
      this.isHidden = false;
      this.isInIframe = inIframe();
      this.peaked = false;
      this.speechCircleMoved = false;
      this.buffer = 50;
      this.lastCheckTime = 0;
      this.throttleInterval = 250;
      this.handleMouseMove = this.handleMouseMove.bind(this);
    }
    hideIndicator() {
      if (this.speechCircle && !this.isHidden) {
        this.fadeOut(this.speechCircle, 0.5, "0");
        this.speechCircle.style.pointerEvents = "none";
        this.isHidden = true;
      }
    }
    checkIfOn() {
      chrome.storage.local.get({ onOff: "on" }, (data) => {
        if (data.onOff === "on") {
          if (st.speechCircle) {
            this.showIndicator();
          }
        }
      });
    }
    fadeOut(element, duration, opacity) {
      element.style.transition = "opacity " + duration + "s ease-in-out";
      element.style.opacity = opacity;
      setTimeout(() => {
        element.style.transition = "";
        this.speechCircle.style.opacity = "0";
        this.isHidden = true;
      }, 600);
    }
    fadeIn(element, duration, opacity) {
      element.style.transition = "opacity " + duration + "s ease-in-out";
      element.style.opacity = opacity;
    }
    showIndicator() {
      if (this.speechCircle) {
        if (this.isHidden) {
          if (this.isInIframe) {
            this.fadeIn(this.speechCircle, 0.5, "0.1");
          } else {
            this.fadeIn(this.speechCircle, 0.5, "0.5");
          }
          this.speechCircle.style.pointerEvents = "auto";
          this.isHidden = false;
        }
        this.resetTimer();
      }
    }
    resetTimer() {
      clearTimeout(this.timeoutId);
      this.timeoutId = setTimeout(() => this.hideIndicator(), this.timeout);
    }
    handleMouseMove(event) {
      const now = performance.now();
      if (now - this.lastCheckTime < this.throttleInterval) {
        return;
      }
      this.lastCheckTime = now;
      if (this.isInIframe && (this.peaked == false || this.speechCircleMoved == true)) {
        this.peaked = true;
        this.showIndicator();
        return;
      }
      const rect = this.speechCircle.getBoundingClientRect();
      const { clientX: mouseX, clientY: mouseY } = event;
      if (mouseX >= rect.left - this.buffer && mouseX <= rect.right + this.buffer && mouseY >= rect.top - this.buffer && mouseY <= rect.bottom + this.buffer) {
        this.showIndicator();
      }
    }
    start() {
      this.checkIfOn();
      document.addEventListener("mousemove", this.handleMouseMove, { passive: true });
      this.resetTimer();
    }
    stop() {
      document.removeEventListener("mousemove", this.handleMouseMove);
      clearTimeout(this.timeoutId);
    }
  };
  function isPhoneOrTablet() {
    const ua = navigator.userAgent;
    return /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  }
  var MobileScrollHider = class {
    constructor(timeout = 3e3) {
      this.timeout = timeout;
      this.timeoutId = null;
      this.started = false;
      this.atTop = true;
      this.touching = false;
      this.threshold = 5;
      this.lastPositions = /* @__PURE__ */ new WeakMap();
      this.handleScroll = this.handleScroll.bind(this);
      this.handleTouchStart = this.handleTouchStart.bind(this);
      this.handleTouchEnd = this.handleTouchEnd.bind(this);
    }
    start() {
      if (this.started) return;
      this.started = true;
      const page = document.scrollingElement || document.documentElement;
      const top = window.scrollY || page.scrollTop || 0;
      this.lastPositions.set(page, top);
      this.atTop = top <= this.threshold;
      document.addEventListener("scroll", this.handleScroll, { capture: true, passive: true });
      document.addEventListener("touchstart", this.handleTouchStart, { capture: true, passive: true });
      document.addEventListener("touchend", this.handleTouchEnd, { capture: true, passive: true });
      document.addEventListener("touchcancel", this.handleTouchEnd, { capture: true, passive: true });
      if (!this.atTop) this.scheduleHide();
    }
    stop() {
      if (!this.started) return;
      this.started = false;
      this.clearTimer();
      document.removeEventListener("scroll", this.handleScroll, { capture: true });
      document.removeEventListener("touchstart", this.handleTouchStart, { capture: true });
      document.removeEventListener("touchend", this.handleTouchEnd, { capture: true });
      document.removeEventListener("touchcancel", this.handleTouchEnd, { capture: true });
      this.show();
    }
    handleScroll(event) {
      const page = document.scrollingElement || document.documentElement;
      const target = event.target === document ? page : event.target;
      if (!target || typeof target.scrollTop !== "number") return;
      if (target !== page && target.clientHeight < window.innerHeight / 2) return;
      const max = Math.max(0, target.scrollHeight - target.clientHeight);
      const top = Math.min(Math.max(target.scrollTop, 0), max);
      const last = this.lastPositions.get(target) ?? 0;
      const atTop = top <= this.threshold;
      if (!atTop && Math.abs(top - last) < this.threshold) return;
      this.lastPositions.set(target, top);
      this.atTop = atTop;
      if (atTop) {
        this.clearTimer();
        this.show();
      } else if (top < last) {
        this.show();
        this.scheduleHide();
      } else if (!this.timeoutId) {
        this.scheduleHide();
      }
    }
    handleTouchStart(event) {
      if (st.speechCircle && event.target && st.speechCircle.contains(event.target)) {
        this.touching = true;
        this.clearTimer();
      }
    }
    handleTouchEnd() {
      if (!this.touching) return;
      this.touching = false;
      if (!this.atTop) this.scheduleHide();
    }
    clearTimer() {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    scheduleHide() {
      this.clearTimer();
      this.timeoutId = setTimeout(() => {
        this.timeoutId = null;
        this.hide();
      }, this.timeout);
    }
    hide() {
      if (this.touching) return;
      this.setVisible(false);
    }
    show() {
      this.setVisible(true);
    }
    setVisible(visible) {
      const circle = st.speechCircle;
      if (!circle || !circle.style) return;
      circle.style.transition = "opacity .3s ease-in-out";
      circle.style.opacity = visible ? inIframe() ? "0.1" : "0.5" : "0";
      circle.style.pointerEvents = visible ? "auto" : "none";
    }
  };
  function getIframeSize() {
    try {
      if (!inIframe()) return null;
      return {
        width: window.innerWidth || 0,
        height: window.innerHeight || 0
      };
    } catch {
      return null;
    }
  }
  function initSpeecCircle(hasspeechCircle, items) {
    G.hasspeechCircle = hasspeechCircle;
    if (!items) {
      items = st.local_items;
      items.slideValue = hasspeechCircle;
    } else {
      st.local_items = items;
    }
    if (st.speechCircle && hasspeechCircle && st.speechCircle.style) {
      st.speechCircle.style.visibility = "visible";
      st.speechCircle.style.lineHeight = items.dragsizeValue + "px";
      st.speechCircle.style.height = items.dragsizeValue + "px";
      st.speechCircle.style.width = items.dragsizeValue + "px";
      G.dragsizeValue = parseInt(items.dragsizeValue);
      if (!inIframe() || inIframe() && document.body && document.body.children.length > 1) {
        document.body.appendChild(st.speechCircle);
      }
    }
    if (st.speechCircle && G.loaded) {
      !hasspeechCircle && hideElement(st.speechCircle, !hasspeechCircle);
      hasspeechCircle && checkIfOn();
    }
    if (!G.loaded && items.slideValue == true) {
      G.loaded = true;
      st.speechCircle = createSpeechCircle(items);
      if (!inIframe()) {
        document.body.appendChild(st.speechCircle);
      } else if (inIframe() && document.body && document.body.children.length > 1) {
        const size = getIframeSize();
        if (size && size.width > G.miniFrameWidth || size.height > G.miniFrameHeight) {
          document.body.appendChild(st.speechCircle);
        }
      }
      getBookmarkFromStorage(window.location.href);
      newDrag();
      st.drag?.dragElement(st.speechCircle);
      checkIfOn();
    }
  }
  function newDrag() {
    if (st.drag == null) {
      st.drag = new DragElement({ hasSelection, showOCRreader, sendClick, togglePlayButton });
    }
  }
  function setImportantStyles(element, styles) {
    for (const [prop, value] of Object.entries(styles)) {
      if (value !== null && value !== void 0) {
        element.style.setProperty(prop, value, "important");
      }
    }
  }
  function createSpeechCircle(items) {
    const speechCircle = document.createElement("div");
    G.circletop = null;
    G.circlebottom = null;
    G.circleleft = null;
    G.circleright = null;
    if (inIframe()) {
      G.circletop = "10px";
      G.circlebottom = null;
      G.circleleft = null;
      G.circleright = "10px";
      speechCircle.style.opacity = "0.1";
    } else {
      G.circlebottom = "10px";
      G.circleright = "10px";
      G.circletop = null;
      G.circleleft = null;
      speechCircle.style.opacity = "0.5";
    }
    speechCircle.innerText = " ";
    setImportantStyles(speechCircle, {
      position: "fixed",
      "z-index": "1000000",
      "background-color": "#2196F3",
      "text-align": "center",
      border: "1px solid #d3d3d3",
      bottom: G.circlebottom,
      right: G.circleright,
      left: G.circleleft,
      top: G.circletop,
      "line-height": items.dragsizeValue + "px",
      height: items.dragsizeValue + "px",
      width: items.dragsizeValue + "px",
      "border-radius": "25%",
      display: "inline-block",
      cursor: "default",
      padding: "initial"
    });
    G.dragsizeValue = parseInt(items.dragsizeValue);
    const centerPoint = document.createElement("div");
    setImportantStyles(centerPoint, {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "4px",
      height: "4px",
      "border-radius": "50%",
      "background-color": "white"
    });
    centerPoint.id = "mytexttospeechdivinner";
    speechCircle.appendChild(centerPoint);
    speechCircle.id = "mytexttospeechdiv";
    return speechCircle;
  }
  function animateCountdown(interval2) {
    if (st.speechCircle && st.speechCircle.style) {
      st.speechCircle.style.transition = "all " + interval2 + "s ease-in-out";
      st.speechCircle.style.backgroundColor = "#2196F3";
    }
  }
  function checkIfOn() {
    chrome.storage.local.get({ onOff: "on" }, function(data) {
      if (data.onOff === "off" && G.canceled == true) {
        if (st.speechCircle) {
          hideElement(st.speechCircle);
        }
        hideOCRElement();
      }
    });
  }
  function hideCircleBriefly(ms = 1e3) {
    const circle = st.speechCircle;
    if (!circle || circle.style.visibility === "hidden") return;
    const oldTransition = circle.style.transition;
    circle.style.transition = "none";
    circle.style.visibility = "hidden";
    setTimeout(() => {
      circle.style.visibility = "visible";
      circle.offsetHeight;
      circle.style.transition = oldTransition;
    }, ms);
  }

  // src/ocr.js
  var startScrollX = 0;
  var startScrollY = 0;
  var OCRSelector = class {
    constructor({ readText: readText2, playPauseAudioToggle: playPauseAudioToggle2, clearAlldescendants: clearAlldescendants2, getIsAllowedHost: getIsAllowedHost2 }) {
      this.OCRdataBundle = [];
      this.OCRdata;
      this.OCRrect;
      this.OCRx;
      this.getIsAllowedHost = getIsAllowedHost2;
      this.clearAlldescendants = clearAlldescendants2;
      this.playPauseAudioToggle = playPauseAudioToggle2;
      this.readText = readText2;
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
          this.hasSeparator = false;
        }
      };
      this.fadeTimer = null;
      this.isRightDragging = false;
      this.hasSeparator = false;
      this.separator = null;
      this.rightStartX = 0;
      this.rightStartY = 0;
      this.boxStartLeft = 0;
      this.boxStartTop = 0;
      this.draggedTooFar = false;
      this.onGlobalMouseDown = this.onGlobalMouseDown.bind(this);
      this.onGlobalMouseMove = this.onGlobalMouseMove.bind(this);
      this.onGlobalMouseUp = this.onGlobalMouseUp.bind(this);
      this.onGlobalContextMenu = this.onGlobalContextMenu.bind(this);
      this.resetFadeTimer = this.resetFadeTimer.bind(this);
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
      const visible = [...document.querySelectorAll("img")].filter((img) => {
        if (img.naturalWidth < 100 || img.naturalHeight < 100) return false;
        const r = img.getBoundingClientRect();
        return r.top < window.innerHeight && r.bottom > 0 && r.width > 0;
      });
      if (!visible.length) return;
      const backdrop = document.createElement("div");
      backdrop.id = "ocr-mobile-gallery";
      this.setStyles(backdrop, {
        position: "fixed",
        inset: "0",
        background: "rgba(0,0,0,0.75)",
        zIndex: "2147483647",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        backdropFilter: "blur(4px)"
      });
      const sheet = document.createElement("div");
      this.setStyles(sheet, {
        width: "100%",
        maxHeight: "60vh",
        background: "rgba(8,12,24,0.95)",
        borderRadius: "16px 16px 0 0",
        border: "1px solid rgba(99,140,255,0.25)",
        padding: "12px",
        boxSizing: "border-box",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "10px"
      });
      const header = document.createElement("div");
      this.setStyles(header, {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "4px"
      });
      const label = document.createElement("span");
      label.innerHTML = "Tap&nbsp;= G.OCR &nbsp;\xB7&nbsp; Hold&nbsp;= Edit regions";
      this.setStyles(label, {
        color: "rgba(180,195,255,0.85)",
        fontSize: "12px",
        fontFamily: "monospace",
        letterSpacing: "0.05em"
      });
      const closeBtn = document.createElement("button");
      closeBtn.textContent = "\u2715";
      this.setStyles(closeBtn, {
        background: "rgba(200,60,60,0.2)",
        color: "rgba(255,120,120,0.9)",
        border: "1px solid rgba(200,60,60,0.3)",
        borderRadius: "6px",
        padding: "4px 10px",
        cursor: "pointer",
        fontFamily: "monospace",
        fontSize: "13px"
      });
      closeBtn.onclick = () => backdrop.remove();
      header.appendChild(label);
      header.appendChild(closeBtn);
      sheet.appendChild(header);
      const langSelect = document.createElement("select");
      langSelect.id = "ocr-langSelect";
      this.setStyles(langSelect, {
        background: "rgba(8,12,24,0.7)",
        color: "rgba(180,195,255,0.85)",
        border: "1px solid rgba(99,140,255,0.25)",
        borderRadius: "6px",
        padding: "3px 5px",
        fontSize: "14px",
        fontFamily: "monospace",
        cursor: "pointer",
        outline: "none"
      });
      const languages = [
        { code: "eng", label: "English" },
        { code: "ara", label: "Arabic" },
        { code: "ben", label: "Bengali" },
        { code: "chi_sim", label: "Chinese (Sim)" },
        { code: "chi_tra", label: "Chinese (Trad)" },
        { code: "nld", label: "Dutch" },
        { code: "fra", label: "French" },
        { code: "deu", label: "German" },
        { code: "guj", label: "Gujarati" },
        { code: "heb", label: "Hebrew" },
        { code: "hin", label: "Hindi" },
        { code: "ita", label: "Italian" },
        { code: "jpn", label: "Japanese" },
        { code: "kor", label: "Korean" },
        { code: "mar", label: "Marathi" },
        { code: "fas", label: "Persian" },
        { code: "por", label: "Portuguese" },
        { code: "rus", label: "Russian" },
        { code: "spa", label: "Spanish" },
        { code: "tam", label: "Tamil" },
        { code: "tel", label: "Telugu" },
        { code: "tha", label: "Thai" },
        { code: "tur", label: "Turkish" },
        { code: "vie", label: "Vietnamese" }
      ];
      languages.forEach((lang) => {
        const opt = document.createElement("option");
        opt.value = lang.code;
        opt.textContent = lang.label;
        if (lang.code === this.selectedLang) opt.selected = true;
        langSelect.appendChild(opt);
      });
      langSelect.onchange = () => {
        this.selectedLang = langSelect.value;
        try {
          chrome.storage.local.set({ "ocr-lang": this.selectedLang });
        } catch (e) {
        }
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
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        try {
          canvas.getContext("2d").drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          fetch(img.currentSrc || img.src).then((r) => r.blob()).then((blob) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
          }).catch(() => resolve(null));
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
          width: "100%",
          aspectRatio: "1",
          objectFit: "cover",
          borderRadius: "8px",
          border: "2px solid rgba(99,140,255,0.2)",
          cursor: "pointer",
          display: "block",
          userSelect: "none"
        });
        const hint = document.createElement("div");
        hint.textContent = "\u270E";
        this.setStyles(hint, {
          position: "absolute",
          bottom: "4px",
          right: "4px",
          background: "rgba(8,12,24,0.75)",
          color: "rgba(120,160,255,0.8)",
          fontSize: "14px",
          borderRadius: "4px",
          padding: "1px 5px",
          fontFamily: "monospace",
          pointerEvents: "none"
        });
        wrapper.appendChild(thumb);
        wrapper.appendChild(hint);
        let pressTimer = null;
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
            shouldSupressContext && suppressNextContextMenu();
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
        thumb.addEventListener("contextmenu", (e) => {
          e.preventDefault();
        });
        this.setStyles(thumb, {
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
          userSelect: "none",
          WebkitUserDrag: "none"
        });
        thumb.addEventListener("touchstart", startPress, { passive: true });
        thumb.addEventListener("touchend", cancelPress);
        thumb.addEventListener("touchmove", cancelPress, { passive: true });
        thumb.addEventListener("mousedown", (e) => {
          if (e.button !== 0) return;
          shouldSupressContext = false;
          startPress();
          const cancel = () => cancelPress();
          window.addEventListener("mouseup", cancel, { once: true });
          thumb.addEventListener("mouseleave", cancel, { once: true });
        });
        thumb.onclick = () => {
          if (didLongPress) return;
          backdrop.remove();
          chrome.runtime.sendMessage({
            type: "OCR_FROM_URL",
            src,
            rect: { left: 0, top: 0, width: 99999, height: 99999 },
            lang: this.selectedLang || "eng"
          });
        };
        grid.appendChild(wrapper);
      }
      sheet.appendChild(grid);
      backdrop.appendChild(sheet);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.remove();
      });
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
          if (e.cancelable) {
            e.preventDefault();
          }
          handled = true;
          e.stopPropagation();
          callback(e);
          setTimeout(() => {
            handled = false;
          }, 400);
        }
      });
      element.addEventListener("click", (e) => {
        if (handled) {
          handled = false;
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
    showMobileOCREditor(srcData, lang, startInDrawMode = false) {
      document.getElementById("ocr-region-editor")?.remove();
      let naturalW = 0, naturalH = 0;
      const root = document.createElement("div");
      root.id = "ocr-region-editor";
      this.setStyles(root, {
        position: "fixed",
        inset: "0",
        zIndex: "2147483647",
        background: "rgba(6,10,20,0.97)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "monospace"
      });
      const toolbar = document.createElement("div");
      this.setStyles(toolbar, {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 12px",
        flexShrink: "0",
        borderBottom: "1px solid rgba(99,140,255,0.18)",
        background: "rgba(8,12,24,0.98)"
      });
      const makeSVG = (path, vb = "0 0 14 14") => {
        const svg2 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg2.setAttribute("viewBox", vb);
        setImportantStyles(svg2, {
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
          "pointer-events": "none"
        });
        svg2.innerHTML = path;
        requestAnimationFrame(() => {
          for (const el2 of svg2.querySelectorAll("*")) {
            const stroke = el2.getAttribute("stroke");
            const fill = el2.getAttribute("fill");
            if (stroke) setImportantStyles(el2, { stroke });
            if (fill) setImportantStyles(el2, { fill });
          }
        });
        return svg2;
      };
      const makeBtn = (svgPath, label, bg, fg, border, svgVb) => {
        const b = document.createElement("button");
        this.setStyles(b, {
          background: bg,
          color: fg,
          border: `1px solid ${border}`,
          borderRadius: "8px",
          padding: "8px 14px",
          fontFamily: "monospace",
          fontSize: "13px",
          cursor: "pointer",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
          flexShrink: "0",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px"
        });
        if (svgPath) b.appendChild(makeSVG(svgPath, svgVb));
        if (label) b.appendChild(Object.assign(document.createTextNode(label)));
        return b;
      };
      const addRectBtn = makeBtn(
        `<rect x="1" y="1" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.5 2"/>`,
        "Select",
        "rgba(25,60,45,0.7)",
        "rgba(90,220,130,0.95)",
        "rgba(60,180,90,0.45)"
      );
      const clearBtn = makeBtn(
        `<path d="M5.5 6L2 9.5l1.5 1.5 7-7L9 2.5 5.5 6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
     <line x1="9" y1="10" x2="13" y2="10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
        "Erase all",
        "rgba(70,50,10,0.7)",
        "rgba(255,210,80,0.95)",
        "rgba(200,160,30,0.5)",
        "0 0 14 13"
      );
      const doneBtn = makeBtn(
        `<path d="M1.5 5.5L5 9 11.5 1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
        "Done",
        "rgba(20,55,120,0.7)",
        "rgba(120,180,255,0.95)",
        "rgba(70,130,220,0.5)",
        "0 0 13 11"
      );
      const closeBtn = makeBtn(
        `<path d="M1 11L11 1M1 1l10 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        null,
        "rgba(60,30,30,0.5)",
        "rgba(220,120,120,0.85)",
        "rgba(160,60,60,0.4)",
        "0 0 12 12"
      );
      closeBtn.title = "Close editor";
      const countBadge = document.createElement("span");
      this.setStyles(countBadge, {
        background: "rgba(99,140,255,0.15)",
        color: "rgba(150,175,255,0.8)",
        border: "1px solid rgba(99,140,255,0.25)",
        borderRadius: "10px",
        padding: "3px 9px",
        fontSize: "11px",
        marginLeft: "auto"
      });
      const scrollWrap = document.createElement("div");
      this.setStyles(scrollWrap, {
        display: "flex",
        gap: "8px",
        overflowX: "auto",
        flexGrow: "1",
        scrollbarWidth: "thin",
        // for Firefox
        WebkitOverflowScrolling: "touch"
        // smooth scroll on iOS
      });
      scrollWrap.append(addRectBtn, clearBtn, doneBtn, countBadge);
      toolbar.append(scrollWrap, closeBtn);
      scrollWrap.style.msOverflowStyle = "none";
      scrollWrap.style.scrollbarWidth = "none";
      scrollWrap.style.overflow = "-moz-scrollbars-none";
      scrollWrap.style.overflowX = "auto";
      scrollWrap.style.overflowY = "hidden";
      root.appendChild(toolbar);
      const canvasWrap = document.createElement("div");
      this.setStyles(canvasWrap, {
        flex: "1",
        overflow: "auto",
        position: "relative",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        background: "repeating-conic-gradient(rgba(30,35,60,0.55) 0% 25%, transparent 0% 50%) 0 0 / 16px 16px",
        userSelect: "none",
        WebkitUserSelect: "none"
      });
      const imgEl = document.createElement("img");
      imgEl.src = srcData;
      imgEl.draggable = false;
      this.setStyles(imgEl, {
        display: "block",
        maxWidth: "100%",
        userSelect: "none",
        WebkitUserSelect: "none"
        /*pointerEvents: "none"*/
      });
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.setStyles(svg, {
        position: "absolute",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        overflow: "visible",
        pointerEvents: "none"
      });
      const imgWrap = document.createElement("div");
      this.setStyles(imgWrap, {
        position: "relative",
        display: "inline-block",
        lineHeight: "0"
      });
      imgWrap.appendChild(imgEl);
      imgWrap.appendChild(svg);
      canvasWrap.appendChild(imgWrap);
      root.appendChild(canvasWrap);
      const committedRects = [];
      let pendingRect = null;
      let drawMode = false;
      let isDragging = false;
      const COLORS = [
        "rgba(99,210,255,0.9)",
        "rgba(110,235,110,0.9)",
        "rgba(255,185,70,0.9)",
        "rgba(215,100,255,0.9)",
        "rgba(255,100,130,0.9)",
        "rgba(70,235,205,0.9)"
      ];
      const colorOf = (i) => COLORS[i % COLORS.length];
      const updateBadge = () => {
        const n = committedRects.length + (pendingRect ? 1 : 0);
        countBadge.textContent = `${n} region${n !== 1 ? "s" : ""}`;
      };
      updateBadge();
      const getPoint = (e) => {
        const src = e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : e.touches && e.touches.length ? e.touches[0] : e;
        const bnd = imgEl.getBoundingClientRect();
        return {
          x: Math.max(0, Math.min(1, (src.clientX - bnd.left) / bnd.width)),
          y: Math.max(0, Math.min(1, (src.clientY - bnd.top) / bnd.height))
        };
      };
      const imgRendered = () => imgEl.getBoundingClientRect();
      const toSvgPx = (nx, ny, nw, nh) => {
        const b = imgRendered();
        return { x: nx * b.width, y: ny * b.height, w: nw * b.width, h: nh * b.height };
      };
      const setSvgRect = (el2, { x, y, w, h }) => {
        el2.setAttribute("x", x);
        el2.setAttribute("y", y);
        el2.setAttribute("width", Math.max(0, w));
        el2.setAttribute("height", Math.max(0, h));
      };
      const refreshCommitted = () => {
        committedRects.forEach((r) => {
          G.px = toSvgPx(r.x, r.y, r.w, r.h);
          setSvgRect(r.svgRect, G.px);
          r.svgLabel.setAttribute("x", G.px.x + 5);
          r.svgLabel.setAttribute("y", G.px.y + 5);
        });
      };
      const refreshPending = () => {
        if (!pendingRect) return;
        setSvgRect(pendingRect.svgRect, toSvgPx(
          pendingRect.x,
          pendingRect.y,
          pendingRect.w,
          pendingRect.h
        ));
      };
      new ResizeObserver(() => {
        refreshCommitted();
        refreshPending();
      }).observe(imgEl);
      const ensurePendingSvgRect = () => {
        if (pendingRect) return;
        const col = colorOf(committedRects.length);
        const svgR = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        svgR.setAttribute("fill", col.replace("0.9)", "0.08)"));
        svgR.setAttribute("stroke", col);
        svgR.setAttribute("stroke-width", "2");
        svgR.setAttribute("vector-effect", "non-scaling-stroke");
        svg.appendChild(svgR);
        pendingRect = { x: 0, y: 0, w: 0, h: 0, svgRect: svgR };
      };
      let dragStart = null;
      const onDown = (e) => {
        if (!drawMode) return;
        if (!imgWrap.contains(e.target) && e.target !== imgWrap) return;
        e.preventDefault();
        ensurePendingSvgRect();
        dragStart = getPoint(e);
        isDragging = true;
        pendingRect.x = dragStart.x;
        pendingRect.y = dragStart.y;
        pendingRect.w = 0;
        pendingRect.h = 0;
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
          if (pendingRect.w < 0.02 || pendingRect.h < 0.02) {
            pendingRect.svgRect.remove();
            pendingRect = null;
          } else {
            refreshPending();
          }
        }
        updateBadge();
      };
      canvasWrap.addEventListener("mousedown", onDown);
      canvasWrap.addEventListener("mousemove", onMove);
      canvasWrap.addEventListener("mouseup", onUp);
      canvasWrap.addEventListener("touchstart", onDown, { passive: false });
      canvasWrap.addEventListener("touchmove", onMove, { passive: false });
      canvasWrap.addEventListener("touchend", onUp, { passive: false });
      const commitPending = () => {
        if (!pendingRect || pendingRect.w < 0.02 || pendingRect.h < 0.02) return;
        const idx = committedRects.length;
        const col = colorOf(idx);
        pendingRect.svgRect.setAttribute("stroke", col);
        pendingRect.svgRect.setAttribute("fill", col.replace("0.9)", "0.08)"));
        const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txt.textContent = String(idx + 1);
        txt.setAttribute("fill", col);
        txt.setAttribute("font-size", "15");
        txt.setAttribute("font-family", "monospace");
        txt.setAttribute("font-weight", "bold");
        txt.setAttribute("dominant-baseline", "hanging");
        txt.setAttribute("paint-order", "stroke");
        txt.setAttribute("stroke", "rgba(6,10,20,0.85)");
        txt.setAttribute("stroke-width", "3");
        const px = toSvgPx(pendingRect.x, pendingRect.y, pendingRect.w, pendingRect.h);
        txt.setAttribute("x", px.x + 5);
        txt.setAttribute("y", px.y + 5);
        svg.appendChild(txt);
        committedRects.push({
          x: pendingRect.x,
          y: pendingRect.y,
          w: pendingRect.w,
          h: pendingRect.h,
          svgRect: pendingRect.svgRect,
          svgLabel: txt
        });
        pendingRect = null;
        updateBadge();
      };
      const setDrawMode = (on) => {
        drawMode = on;
        if (on) {
          this.setStyles(addRectBtn, {
            background: "rgba(40,140,70,0.65)",
            border: "1px solid rgba(80,220,110,0.85)",
            boxShadow: "0 0 10px rgba(50,200,90,0.3)"
          });
          canvasWrap.style.overflow = "hidden";
          canvasWrap.style.touchAction = "none";
        } else {
          this.setStyles(addRectBtn, {
            background: "rgba(25,60,45,0.7)",
            border: "1px solid rgba(60,180,90,0.45)",
            boxShadow: ""
          });
          canvasWrap.style.overflow = "auto";
          canvasWrap.style.touchAction = "auto";
        }
      };
      const onAddRect = (e) => {
        e.stopPropagation();
        if (!drawMode) {
          setDrawMode(true);
        } else if (pendingRect && pendingRect.w >= 0.02 && pendingRect.h >= 0.02) {
          commitPending();
          ensurePendingSvgRect();
        } else {
          if (pendingRect) {
            pendingRect.svgRect.remove();
            pendingRect = null;
          }
          setDrawMode(false);
          updateBadge();
        }
      };
      this.addTapOrClickListener(addRectBtn, onAddRect);
      const onClear = (e) => {
        e.stopPropagation();
        committedRects.forEach((r) => {
          r.svgRect.remove();
          r.svgLabel.remove();
        });
        committedRects.length = 0;
        if (pendingRect) {
          pendingRect.svgRect.remove();
          pendingRect = null;
        }
        setDrawMode(false);
        updateBadge();
      };
      this.addTapOrClickListener(clearBtn, onClear);
      const onClose = (e) => {
        e.stopPropagation();
        root.remove();
      };
      this.addTapOrClickListener(closeBtn, onClose);
      const runDone = async () => {
        if (pendingRect && pendingRect.w >= 0.02 && pendingRect.h >= 0.02) {
          commitPending();
        }
        if (!committedRects.length) {
          root.remove();
          return;
        }
        if (!naturalW || !naturalH) {
          root.remove();
          return;
        }
        [addRectBtn, clearBtn, doneBtn, closeBtn].forEach((b) => {
          b.disabled = true;
          b.style.opacity = "0.4";
        });
        setDrawMode(false);
        let bmp = null;
        try {
          const res = await fetch(srcData);
          const blob = await res.blob();
          bmp = await createImageBitmap(blob);
        } catch {
          bmp = imgEl;
        }
        for (let i = 0; i < committedRects.length; i++) {
          doneBtn.textContent = `Sending ${i + 1} / ${committedRects.length}\u2026`;
          const r = committedRects[i];
          const px = Math.round(r.x * naturalW);
          const py = Math.round(r.y * naturalH);
          const pw = Math.max(1, Math.round(r.w * naturalW));
          const ph = Math.max(1, Math.round(r.h * naturalH));
          const canvas = document.createElement("canvas");
          canvas.width = pw;
          canvas.height = ph;
          canvas.getContext("2d").drawImage(bmp, px, py, pw, ph, 0, 0, pw, ph);
          const croppedSrc = canvas.toDataURL("image/png");
          chrome.runtime.sendMessage({
            type: "OCR_FROM_URL",
            src: croppedSrc,
            rect: { left: 0, top: 0, width: 99999, height: 99999 },
            lang,
            index: i
          });
          canvas.width = 0;
          canvas.height = 0;
          await new Promise((r2) => setTimeout(r2, 1500));
        }
        if (bmp && typeof bmp.close === "function") bmp.close();
        bmp = null;
        srcData = null;
        root.remove();
      };
      this.addTapOrClickListener(doneBtn, (e) => {
        e.stopPropagation();
        runDone();
      });
      imgEl.onload = () => {
        naturalW = imgEl.naturalWidth;
        naturalH = imgEl.naturalHeight;
      };
      if (imgEl.complete) {
        naturalW = imgEl.naturalWidth;
        naturalH = imgEl.naturalHeight;
      }
      document.body.appendChild(root);
      if (startInDrawMode) {
        setDrawMode(true);
        ensurePendingSvgRect();
      }
    }
    // ---------- Public ----------
    async toggle(fromMobile = false) {
      if (
        /*this.isMobile() ||*/
        fromMobile
      ) {
        await this.loadLang();
        this.showMobileGallery();
        return;
      }
      this.wasHidden = false;
      if (!this.visible) {
        await this.loadLang();
        await this.loadSeparator();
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
      const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopPropagation();
        document.body.style.userSelect = "none";
        this.isRightDragging = true;
        this.rightStartX = e.clientX;
        this.rightStartY = e.clientY;
        this.boxStartLeft = rect.left;
        this.boxStartTop = rect.top;
        this.draggedTooFar = false;
        this.selector.style.pointerEvents = "auto";
      }
    }
    onGlobalMouseMove(e) {
      if (!this.isRightDragging) return;
      e.preventDefault();
      e.stopPropagation();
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
      this.selector.style.pointerEvents = "none";
      e.preventDefault();
      e.stopPropagation();
      const dx = e.clientX - this.rightStartX;
      const dy = e.clientY - this.rightStartY;
      const moved = Math.abs(dx) > 5 || Math.abs(dy) > 5;
      if (!moved) {
        this.hasSeparator = !this.hasSeparator;
        if (this.separator) {
          this.separator.style.display = this.hasSeparator ? "block" : "none";
          this.separator.style.opacity = "1";
        }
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
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    resetFadeTimer() {
      if (!this.allowResettingFadeTimer) return;
      if (this.fadeTimer) clearTimeout(this.fadeTimer);
      if (this.selector) {
        this.selector.style.background = "rgba(26,10,191,0.05)";
        const buttons = this.selector.querySelectorAll("button, select");
        buttons.forEach((btn) => btn.style.opacity = "1");
        this.selector.style.borderWidth = "2.0px";
        const toolbar = document.getElementById("ocr-toolbar");
        if (toolbar) {
          toolbar.style.opacity = "1";
          toolbar.style.pointerEvents = "auto";
        }
      }
      if (this.hasSeparator && this.separator) {
        this.separator.style.opacity = "1";
      }
      this.fadeTimer = setTimeout(() => {
        if (!this.selector) return;
        const select = this.selector.querySelector("select:focus");
        if (select) {
          this.resetFadeTimer();
          return;
        }
        this.selector.style.background = "rgba(0,0,0,0)";
        this.selector.style.borderWidth = "1.5px";
        const buttons = this.selector.querySelectorAll("button, select");
        buttons.forEach((btn) => btn.style.opacity = "0");
        const toolbar = document.getElementById("ocr-toolbar");
        if (toolbar) toolbar.style.opacity = "0";
        if (this.hasSeparator && this.separator) {
          this.separator.style.opacity = "1";
        }
      }, 5e3);
    }
    // ─── !important style helper (extension-safe) ─────────────
    // Object.assign(el.style, {...}) cannot apply !important.
    // setProperty with "important" priority overrides any page CSS.
    setStyles = (el2, styles) => {
      for (const [prop, value] of Object.entries(styles)) {
        const kebab = prop.replace(/([A-Z])/g, (m) => "-" + m.toLowerCase());
        el2.style.setProperty(kebab, value, "important");
      }
      return el2;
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
      this.allowResettingFadeTimer = true;
      this.autoAdvance = this.autoAdvance ?? false;
      this.autoFlow = this.autoFlow ?? false;
      const getMode = () => !this.autoAdvance ? "off" : !this.autoFlow ? "auto" : "flow";
      const setMode = (mode) => {
        this.autoAdvance = mode !== "off";
        this.autoFlow = mode === "flow";
      };
      const setStyles = this.setStyles.bind(this);
      const css = (el2, styles) => {
        setStyles(el2, styles);
        return el2;
      };
      const box = document.createElement("div");
      this.selector = box;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = this.lastRect;
      const defaultRect = {
        left: vw * 0.065,
        top: vh * 0.06,
        width: vw * 0.87,
        height: vh * 0.85
      };
      const rawLeft = rect?.left ?? defaultRect.left;
      const rawTop = rect?.top ?? defaultRect.top;
      const rawWidth = rect?.width ?? defaultRect.width;
      const rawHeight = rect?.height ?? defaultRect.height;
      const maxWidth = vw * 0.95;
      const maxHeight = vh * 0.95;
      const safeRect = {
        left: Math.max(0, rawLeft),
        top: Math.max(0, rawTop),
        width: Math.min(rawWidth, vw - Math.max(0, rawLeft), maxWidth),
        height: Math.min(rawHeight, vh - Math.max(0, rawTop), maxHeight)
      };
      setStyles(box, {
        position: "fixed",
        left: safeRect.left + "px",
        top: safeRect.top + "px",
        width: safeRect.width + "px",
        height: safeRect.height + "px",
        border: "2.0px solid rgba(99,140,255,0.55)",
        borderRadius: "6px",
        background: "rgba(10,14,28,0.06)",
        zIndex: "2147483647",
        boxSizing: "border-box",
        pointerEvents: "none",
        backdropFilter: "none",
        boxShadow: "0 0 0 1px rgba(99,140,255,0.12), inset 0 0 30px rgba(99,140,255,0.03)",
        transition: "background 0.5s ease, border-color 0.3s ease"
      });
      this.separator = document.createElement("div");
      setStyles(this.separator, {
        position: "absolute",
        left: "50%",
        top: "0",
        bottom: "0",
        width: "1.5px",
        background: "rgba(99,140,255,0.5)",
        display: this.hasSeparator ? "block" : "none",
        opacity: "1",
        transition: "opacity 0.5s ease",
        pointerEvents: "none"
      });
      box.appendChild(this.separator);
      const tl = this.tl = this.createHandle("nwse-resize");
      setStyles(tl, { left: "-5px", top: "-5px", pointerEvents: "auto" });
      const br = this.br = this.createHandle("nwse-resize");
      setStyles(br, { right: "-5px", bottom: "-5px", pointerEvents: "auto" });
      box.appendChild(tl);
      box.appendChild(br);
      const dragBar = document.createElement("div");
      setStyles(dragBar, {
        position: "absolute",
        top: "-1px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "48px",
        height: "4px",
        background: "rgba(99,140,255,0.45)",
        borderRadius: "0 0 4px 4px",
        cursor: "move",
        pointerEvents: "auto",
        transition: "background 0.2s"
      });
      dragBar.onmouseenter = () => dragBar.style.setProperty("background", "rgba(99,140,255,0.9)", "important");
      dragBar.onmouseleave = () => dragBar.style.setProperty("background", "rgba(99,140,255,0.45)", "important");
      box.appendChild(dragBar);
      this.dragBar = dragBar;
      if (this.fxMobile) this.enableTouchControls(box, tl, br, dragBar);
      const toolbar = document.createElement("div");
      toolbar.id = "ocr-toolbar";
      setStyles(toolbar, {
        position: "absolute",
        bottom: "18px",
        left: "8px",
        display: "flex",
        alignItems: "center",
        gap: "5px",
        pointerEvents: "auto",
        background: "rgba(8,12,24,0.82)",
        border: "1px solid rgba(99,140,255,0.25)",
        borderRadius: "10px",
        padding: "5px 8px",
        backdropFilter: "blur(12px)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,140,255,0.08)",
        transform: "scale(1.3)",
        transformOrigin: "top left",
        transition: "opacity 0.3s ease"
      });
      const SVG = {
        play: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`,
        pause: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><rect x="2" y="1" width="2" height="8" style="fill:white!important"/><rect x="6" y="1" width="2" height="8" style="fill:white!important"/></svg>`,
        camera: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
        append: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8"/><path d="M12 3v4"/></svg>`,
        close: `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2.5!important;stroke-linecap:round!important"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        advance: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="fill:none!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;stroke-width:2.5!important;stroke-linecap:round!important;stroke-linejoin:round!important"><polyline points="13,17 18,12 13,7"/><polyline points="6,17 11,12 6,7"/></svg>`
      };
      const makeBtn = ({ icon, title, round = false, size = 28, color = "rgba(99,140,255,0.15)", hoverColor = "rgba(99,140,255,0.3)" } = {}) => {
        const btn = document.createElement("button");
        btn.title = title || "";
        setStyles(btn, {
          width: size + "px",
          height: size + "px",
          padding: "0",
          background: color,
          color: "rgba(200,210,255,0.85)",
          border: "1px solid rgba(99,140,255,0.2)",
          borderRadius: round ? "50%" : "6px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          lineHeight: "0",
          transition: "background 0.15s, border-color 0.15s, transform 0.1s",
          flexShrink: "0",
          outline: "none",
          margin: "0",
          fontFamily: "inherit",
          fontSize: "inherit",
          boxSizing: "border-box",
          appearance: "none",
          webkitAppearance: "none"
        });
        if (icon) {
          btn.innerHTML = icon;
          const svg = btn.querySelector("svg");
          if (svg) {
            const w = svg.getAttribute("width") || "100%";
            const h = svg.getAttribute("height") || "100%";
            setStyles(svg, {
              width: w,
              height: h,
              display: "block",
              flexShrink: "0",
              maxWidth: "none",
              maxHeight: "none",
              overflow: "visible",
              pointerEvents: "none"
            });
          }
        }
        btn.onmouseenter = () => {
          btn.style.setProperty("background", hoverColor, "important");
          btn.style.setProperty("border-color", "rgba(99,140,255,0.55)", "important");
          btn.style.setProperty("transform", "scale(1.05)", "important");
        };
        btn.onmouseleave = () => {
          btn.style.setProperty("background", color, "important");
          btn.style.setProperty("border-color", "rgba(99,140,255,0.2)", "important");
          btn.style.setProperty("transform", "scale(1)", "important");
        };
        btn.onmousedown = () => btn.style.setProperty("transform", "scale(0.94)", "important");
        btn.onmouseup = () => btn.style.setProperty("transform", "scale(1.05)", "important");
        return btn;
      };
      const divider = () => {
        const d = document.createElement("div");
        setStyles(d, { width: "1px", height: "16px", background: "rgba(99,140,255,0.15)", flexShrink: "0" });
        return d;
      };
      const playBtn = makeBtn({ icon: !G.x || G.x === "" || G.canceled ? SVG.play : SVG.pause, title: "Play / Pause", round: true, size: 30, color: "rgba(60,100,255,0.7)", hoverColor: "rgba(80,120,255,0.9)" });
      playBtn.id = "ocr-playBtn";
      setStyles(playBtn, { boxShadow: "0 2px 8px rgba(60,100,255,0.35)" });
      const advanceWrap = this.advanceWrap = document.createElement("div");
      advanceWrap.title = "OFF: manual  \xB7  AUTO: auto-advance  \xB7  FLOW: speak unfinished sentence from page end on next page";
      setStyles(advanceWrap, {
        display: "flex",
        alignItems: "center",
        gap: "0",
        borderRadius: "8px",
        cursor: "pointer",
        border: "1px solid transparent",
        padding: "0 8px 0 6px",
        height: "28px",
        userSelect: "none",
        boxSizing: "border-box",
        transition: "background 0.2s, border-color 0.2s, box-shadow 0.2s"
      });
      const trackEl = document.createElement("div");
      setStyles(trackEl, {
        width: "40px",
        height: "13px",
        borderRadius: "7px",
        position: "relative",
        flexShrink: "0",
        cursor: "pointer",
        marginRight: "7px",
        transition: "background 0.25s ease",
        boxSizing: "border-box"
      });
      const knob = document.createElement("div");
      setStyles(knob, {
        position: "absolute",
        top: "1.5px",
        width: "10px",
        height: "10px",
        background: "#fff",
        borderRadius: "50%",
        boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
        transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)",
        pointerEvents: "none"
      });
      trackEl.appendChild(knob);
      const makeSegLabel = (text) => {
        const s = document.createElement("span");
        s.textContent = text;
        setStyles(s, {
          fontSize: "8.5px",
          letterSpacing: "0.1em",
          fontWeight: "700",
          fontFamily: "monospace",
          cursor: "pointer",
          padding: "4px 3px",
          borderRadius: "4px",
          transition: "color 0.18s",
          whiteSpace: "nowrap"
        });
        return s;
      };
      const segOff = makeSegLabel("OFF");
      const segDot1 = makeSegLabel("\xB7");
      const segAuto = makeSegLabel("AUTO");
      const segDot2 = makeSegLabel("\xB7");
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
        const trackBg = mode === "off" ? "rgba(255,255,255,0.07)" : mode === "auto" ? "linear-gradient(90deg, rgba(60,100,255,0.65), rgba(99,140,255,0.8))" : "linear-gradient(90deg, rgba(60,100,255,0.8), rgba(130,170,255,0.95))";
        trackEl.style.setProperty("background", trackBg, "important");
        const knobLeft = mode === "off" ? "1.5px" : mode === "auto" ? "calc(50% - 5px)" : "calc(100% - 11.5px)";
        knob.style.setProperty("left", knobLeft, "important");
        const wrapBg = mode === "off" ? "transparent" : mode === "auto" ? "rgba(80,120,255,0.1)" : "rgba(80,120,255,0.16)";
        const wrapBorder = mode === "off" ? "transparent" : mode === "auto" ? "rgba(99,140,255,0.28)" : "rgba(99,140,255,0.45)";
        advanceWrap.style.setProperty("background", wrapBg, "important");
        advanceWrap.style.setProperty("border-color", wrapBorder, "important");
        segOff.style.setProperty("color", mode === "off" ? "rgba(180,200,255,0.7)" : "rgba(99,140,255,0.25)", "important");
        segAuto.style.setProperty("color", mode !== "off" ? "rgba(140,170,255,0.9)" : "rgba(99,140,255,0.25)", "important");
        segFlow.style.setProperty("color", mode === "flow" ? "rgba(160,190,255,0.95)" : "rgba(99,140,255,0.18)", "important");
        segDot1.style.setProperty("color", "rgba(99,140,255,0.2)", "important");
        segDot2.style.setProperty("color", mode === "flow" ? "rgba(99,140,255,0.5)" : "rgba(99,140,255,0.2)", "important");
      };
      const states = ["off", "auto", "flow"];
      trackEl.onclick = (e) => {
        e.stopPropagation();
        const next = states[(states.indexOf(getMode()) + 1) % states.length];
        setMode(next);
        updateAdvanceUI();
        try {
          chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow });
        } catch (e2) {
        }
      };
      segOff.onclick = (e) => {
        e.stopPropagation();
        setMode("off");
        updateAdvanceUI();
        try {
          chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow });
        } catch (e2) {
        }
      };
      segAuto.onclick = (e) => {
        e.stopPropagation();
        setMode("auto");
        updateAdvanceUI();
        try {
          chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow });
        } catch (e2) {
        }
      };
      segFlow.onclick = (e) => {
        e.stopPropagation();
        setMode("flow");
        updateAdvanceUI();
        try {
          chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance, "ocr-auto-flow": this.autoFlow });
        } catch (e2) {
        }
      };
      updateAdvanceUI();
      advanceWrap.onclick = () => {
        this.autoAdvance = !this.autoAdvance;
        updateAdvanceUI();
        try {
          chrome.storage.local.set({ "ocr-auto-advance": this.autoAdvance });
        } catch (e) {
        }
      };
      const shot = makeBtn({ icon: SVG.camera, title: "Screenshot" });
      shot.id = "ocr-shot";
      const append = makeBtn({ icon: SVG.append, title: "Append" });
      append.id = "ocr-append";
      const langSelect = document.createElement("select");
      langSelect.id = "ocr-langSelect";
      setStyles(langSelect, {
        background: "rgba(8,12,24,0.7)",
        color: "rgba(180,195,255,0.85)",
        border: "1px solid rgba(99,140,255,0.25)",
        borderRadius: "6px",
        padding: "3px 5px",
        fontSize: "16px",
        fontFamily: "monospace",
        cursor: "pointer",
        outline: "none",
        maxWidth: "110px",
        boxSizing: "border-box",
        appearance: "none",
        webkitAppearance: "none",
        margin: "0"
      });
      const languages = [
        { code: "eng", label: "English" },
        { code: "ara", label: "Arabic" },
        { code: "ben", label: "Bengali" },
        { code: "chi_sim", label: "Chinese (Sim)" },
        { code: "chi_tra", label: "Chinese (Trad)" },
        { code: "nld", label: "Dutch" },
        { code: "fra", label: "French" },
        { code: "deu", label: "German" },
        { code: "guj", label: "Gujarati" },
        { code: "heb", label: "Hebrew" },
        { code: "hin", label: "Hindi" },
        { code: "ita", label: "Italian" },
        { code: "jpn", label: "Japanese" },
        { code: "kor", label: "Korean" },
        { code: "mar", label: "Marathi" },
        { code: "fas", label: "Persian" },
        { code: "por", label: "Portuguese" },
        { code: "rus", label: "Russian" },
        { code: "spa", label: "Spanish" },
        { code: "tam", label: "Tamil" },
        { code: "tel", label: "Telugu" },
        { code: "tha", label: "Thai" },
        { code: "tur", label: "Turkish" },
        { code: "vie", label: "Vietnamese" }
      ];
      const sorted = [languages.find((l) => l.code === "eng"), ...languages.filter((l) => l.code !== "eng").sort((a, b) => a.label.localeCompare(b.label))];
      sorted.forEach((lang) => {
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
      const closeBtn = makeBtn({ icon: SVG.close, title: "Stop and Close", color: "rgba(200,60,60,0.15)", hoverColor: "rgba(220,60,60,0.35)" });
      closeBtn.id = "ocr-closeBtn";
      setStyles(closeBtn, { borderColor: "rgba(200,60,60,0.2)" });
      closeBtn.onmouseenter = () => {
        closeBtn.style.setProperty("background", "rgba(220,60,60,0.35)", "important");
        closeBtn.style.setProperty("border-color", "rgba(220,60,60,0.55)", "important");
      };
      closeBtn.onmouseleave = () => {
        closeBtn.style.setProperty("background", "rgba(200,60,60,0.15)", "important");
        closeBtn.style.setProperty("border-color", "rgba(200,60,60,0.2)", "important");
      };
      closeBtn.onclick = () => {
        if (currentHighlights == null || currentHighlights.length <= 0) {
          this.toggle();
          this.getIsAllowedHost() && chrome.storage.local.set({ ocrAutoOpen: false });
        }
        sendMessageToBackground("paused");
        resetOCR2(this);
        this.OCRx = "";
        this.clearAlldescendants();
        this.setSVGBtnIcon(playBtn, SVG.play);
      };
      const allBtns = () => [playBtn, langSelect, closeBtn, shot, append];
      const hideButtonsThenCapture = async (doAppend, popup = 1) => {
        this.allowResettingFadeTimer = false;
        if (!this.selector) return;
        this.selector.style.setProperty("transition", "none", "important");
        this.selector.style.setProperty("background", "rgba(0,0,0,0)", "important");
        tl.style.setProperty("visibility", "hidden", "important");
        br.style.setProperty("visibility", "hidden", "important");
        this.dragBar?.style.setProperty("visibility", "hidden", "important");
        allBtns().forEach((el2) => el2.style.setProperty("visibility", "hidden", "important"));
        advanceWrap.style.setProperty("visibility", "hidden", "important");
        const toolbar2 = document.getElementById("ocr-toolbar");
        if (toolbar2) toolbar2.style.setProperty("visibility", "hidden", "important");
        hideCircleBriefly();
        await new Promise((r) => setTimeout(r, 500));
        this.createProcessingIndicator(this.selector.getBoundingClientRect());
        await this.capture(doAppend, popup);
        this.clearProcessingIndicator();
        if (!this.selector) {
          this.allowResettingFadeTimer = true;
          return;
        }
        this.selector.style.setProperty("transition", "background 0.5s ease, border-color 0.3s ease", "important");
        if (toolbar2) toolbar2.style.setProperty("transition", "none", "important");
        allBtns().forEach((el2) => el2.style.setProperty("transition", "none", "important"));
        tl.style.setProperty("visibility", "visible", "important");
        br.style.setProperty("visibility", "visible", "important");
        this.dragBar?.style.setProperty("visibility", "visible", "important");
        advanceWrap.style.setProperty("visibility", "visible", "important");
        allBtns().forEach((el2) => {
          el2.style.setProperty("visibility", "visible", "important");
          el2.style.setProperty("opacity", "0", "important");
        });
        if (toolbar2) {
          toolbar2.style.setProperty("visibility", "visible", "important");
          toolbar2.style.setProperty("opacity", "0", "important");
        }
        void this.selector.offsetHeight;
        if (toolbar2) {
          toolbar2.style.setProperty("transition", "opacity 0.3s ease", "important");
        }
        allBtns().forEach((el2) => {
          if (el2.tagName === "BUTTON") {
            el2.style.setProperty("transition", "background 0.15s, border-color 0.15s, transform 0.1s", "important");
          } else {
            el2.style.removeProperty("transition");
          }
        });
        if (popup !== 0) {
          this.selector.style.setProperty("background", "rgba(10,14,28,0.06)", "important");
          this.allowResettingFadeTimer = true;
          this.resetFadeTimer();
        } else {
          this.selector.style.setProperty("background", "rgba(0,0,0,0)", "important");
          this.allowResettingFadeTimer = true;
        }
      };
      this._hideButtonsThenCapture = hideButtonsThenCapture;
      shot.onclick = () => hideButtonsThenCapture(false);
      append.onclick = () => hideButtonsThenCapture(true);
      playBtn.onclick = () => {
        const fromUser = !playBtn.dataset.fromScript;
        if (G.readingFromOCR && fromUser && G.serverAddress?.trim().length > 0 && G.x == "" && G.canceled == true && currentHighlights.length > 0 && (G._audio?.[0]?.audio != null || G._audio?.[1]?.audio != null)) {
          let state = this.playPauseAudioToggle();
          if (state.isPlaying) {
            this.setSVGBtnIcon(playBtn, SVG.pause);
          } else {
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
        } else if (G.readingFromOCR && G.x && G.x !== "") {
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
          if (fromUser) {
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
      let row1 = toolbar;
      let row2 = toolbar;
      if (this.fxMobile) {
        setStyles(toolbar, {
          flexDirection: "column",
          alignItems: "flex-start",
          transformOrigin: "bottom left"
          // grow upward so row 2 stays inside the box
        });
        const rowStyle = {
          display: "flex",
          alignItems: "center",
          gap: "5px"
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
        toolbar.appendChild(divider());
      }
      row2.appendChild(shot);
      row2.appendChild(append);
      row2.appendChild(divider());
      row2.appendChild(langSelect);
      row2.appendChild(divider());
      row2.appendChild(closeBtn);
      box.appendChild(toolbar);
      root.appendChild(box);
      document.addEventListener("mousedown", this.onGlobalMouseDown);
      document.addEventListener("mousemove", this.onGlobalMouseMove);
      document.addEventListener("mouseup", this.onGlobalMouseUp);
      document.addEventListener("contextmenu", this.onGlobalContextMenu);
      this.selector.addEventListener("mousemove", this.resetFadeTimer, { passive: true });
      this.selector.addEventListener("mousedown", this.resetFadeTimer, { passive: true });
      this.selector.addEventListener("mouseenter", this.resetFadeTimer, { passive: true });
      this.resetFadeTimer();
      this.enableResize(box, tl, br, dragBar);
      this.updateCloseBtn();
      try {
        chrome.storage.local.get(["ocr-auto-advance", "ocr-auto-flow"], (res) => {
          if (res["ocr-auto-advance"] !== void 0) this.autoAdvance = res["ocr-auto-advance"];
          if (res["ocr-auto-flow"] !== void 0) this.autoFlow = res["ocr-auto-flow"];
          updateAdvanceUI();
        });
      } catch (e) {
      }
    }
    showButtonsAfterCApture() {
      const closeBtn = document.getElementById("ocr-closeBtn");
      const langSelect = document.getElementById("ocr-langSelect");
      const shot = document.getElementById("ocr-shot");
      const append = document.getElementById("ocr-append");
      const playBtn = document.getElementById("ocr-playBtn");
      if (!closeBtn || !langSelect || !shot || !append) return;
      closeBtn.style.visibility = playBtn.style.visibility = langSelect.style.visibility = shot.style.visibility = append.style.visibility = "visible";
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
      const scale = 1.35;
      const minWidth = toolbar ? toolbar.offsetWidth * scale : 100;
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
      box.onmousedown = (e) => {
        if (e.target === box) start(e, "move");
      };
      document.addEventListener("mousemove", (e) => {
        if (!mode) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startRect.width;
        let newHeight = startRect.height;
        let newLeft = startRect.left;
        let newTop = startRect.top;
        if (mode === "br") {
          newWidth = Math.max(startRect.width + dx, minWidth);
          newHeight = Math.max(startRect.height + dy, minHeight);
        }
        if (mode === "tl") {
          newLeft = startRect.left + dx;
          newTop = startRect.top + dy;
          newWidth = Math.max(startRect.width - dx, minWidth);
          newHeight = Math.max(startRect.height - dy, minHeight);
        }
        if (mode === "move") {
          newLeft = startRect.left + dx;
          newTop = startRect.top + dy;
        }
        Object.assign(box.style, {
          width: newWidth + "px",
          height: newHeight + "px",
          left: newLeft + "px",
          top: newTop + "px"
        });
      });
      document.addEventListener("mouseup", () => mode = null);
    }
    // ---------- Worker ----------
    async getWorker() {
      if (this.worker) return this.worker;
      const TesseractModule = await import(chrome.runtime.getURL("ocr/tesseract.esm.min.js"));
      this.worker = await TesseractModule.default.createWorker(this.selectedLang || "eng", 1, {
        workerPath: chrome.runtime.getURL("ocr/worker.min.js"),
        corePath: chrome.runtime.getURL("ocr/tesseract-core-simd-lstm.wasm.js"),
        langPath: "https://tessdata.projectnaptha.com/4.0.0"
      });
      return this.worker;
    }
    transitionGreen() {
      if (!this.selector) return;
      const el2 = this.selector;
      const originalTransition = el2.style.transition;
      el2.style.transition = "none";
      el2.style.borderColor = "rgba(0,255,0,0.8)";
      void el2.offsetHeight;
      el2.style.transition = "border-color 2.5s ease";
      el2.style.borderColor = "rgba(99,140,255,0.55)";
      setTimeout(() => {
        el2.style.transition = originalTransition;
      }, 3e3);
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
        close: `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        reset: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>`,
        play: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`,
        pause: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><rect x="2" y="1" width="2" height="8" style="fill:white!important"/><rect x="6" y="1" width="2" height="8" style="fill:white!important"/></svg>`
      };
      const closeBtn = document.getElementById("ocr-closeBtn");
      const playBtn = document.getElementById("ocr-playBtn");
      if (!closeBtn) return;
      if (currentHighlights.length > 0) {
        this.setSVGBtnIcon(closeBtn, SVG.reset);
        this.setSVGBtnIcon(playBtn, SVG.pause);
        closeBtn.title = "Reset (remove highlights)";
        closeBtn.style.background = "rgba(255,160,40,0.12)";
        closeBtn.style.borderColor = "rgba(255,160,40,0.22)";
        closeBtn.style.color = "rgba(255,195,100,0.85)";
      } else {
        this.setSVGBtnIcon(closeBtn, SVG.close);
        this.setSVGBtnIcon(playBtn, SVG.play);
        closeBtn.title = "Close";
        closeBtn.style.background = "rgba(200,60,60,0.15)";
        closeBtn.style.borderColor = "rgba(200,60,60,0.2)";
        closeBtn.style.color = "";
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
        left: vw * 0.065,
        top: vh * 0.06,
        width: vw * 0.87,
        height: vh * 0.85
      };
      const safeRect = {
        left: rect?.left ?? defaultRect.left,
        top: rect?.top ?? defaultRect.top,
        width: rect?.width ?? Math.min(defaultRect.width, vw - (rect?.left ?? defaultRect.left)),
        height: rect?.height ?? Math.min(defaultRect.height, vh - (rect?.top ?? defaultRect.top))
      };
      const setStyles = this.setStyles.bind(this);
      const ghost = document.createElement("div");
      setStyles(ghost, {
        position: "fixed",
        left: safeRect.left + "px",
        top: safeRect.top + "px",
        width: safeRect.width + "px",
        height: safeRect.height + "px",
        border: "2.0px solid rgba(99,140,255,0.55)",
        borderRadius: "6px",
        background: "rgba(0,0,0,0)",
        zIndex: "2147483647",
        boxSizing: "border-box",
        pointerEvents: "none",
        boxShadow: "0 0 0 1px rgba(99,140,255,0.12)"
      });
      if (this.hasSeparator) {
        const sep = document.createElement("div");
        Object.assign(sep.style, {
          position: "absolute",
          left: "50%",
          top: "0",
          bottom: "0",
          width: "1.5px",
          background: "rgba(99,140,255,0.5)",
          pointerEvents: "none"
        });
        ghost.appendChild(sep);
      }
      root.appendChild(ghost);
      hideCircleBriefly();
      await new Promise((r) => setTimeout(r, 150));
      startScrollX = window.scrollX ?? 0;
      startScrollY = window.scrollY ?? 0;
      const captureRect = ghost.getBoundingClientRect();
      this.createProcessingIndicator(captureRect);
      await new Promise((resolve) => {
        sendCaptureAndOCR({
          type: "CAPTURE_AND_OCR",
          rect: {
            left: captureRect.left,
            top: captureRect.top,
            width: captureRect.width,
            height: captureRect.height
          },
          hasSeparator: this.hasSeparator,
          selectedLang: this.selectedLang || "eng",
          dpr: window.devicePixelRatio || 1
        }, (response) => {
          ghost.parentNode?.removeChild(ghost);
          this.clearProcessingIndicator();
          if (!response?.data) {
            resolve();
            return;
          }
          resetOCR2(this);
          readOCRText(response.text, response.data, captureRect, this);
          resolve();
        });
      });
    }
    createProcessingIndicator(rect, timeout = 15e3) {
      const indicator = document.createElement("div");
      indicator.id = "ocr-processing";
      this.setStyles(indicator, {
        position: "fixed",
        left: rect.left + "px",
        top: rect.bottom + 6 + "px",
        color: "rgba(99,140,255,1.0)",
        fontSize: "11px",
        fontFamily: "monospace",
        letterSpacing: "0.05em",
        zIndex: "2147483647",
        pointerEvents: "none",
        userSelect: "none"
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
        resetOCR2(this);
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
            if (popup == 1) {
              chrome.runtime.sendMessage({
                type: "OCR_RESULT_INTERNAL",
                text,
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
      set(tl, { width: "36px", height: "36px", left: "-17px", top: "-17px", borderRadius: "8px", zIndex: "2", opacity: "0.45" });
      set(br, { width: "36px", height: "36px", right: "-17px", bottom: "-17px", borderRadius: "8px", zIndex: "2", opacity: "0.45" });
      set(dragBar, { width: "72px", height: "24px", top: "-12px", borderRadius: "8px", zIndex: "2" });
      const bind = (el2, type) => {
        set(el2, { touchAction: "none", userSelect: "none" });
        el2.addEventListener("contextmenu", (e) => e.preventDefault());
        let s = null;
        el2.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" || !e.isPrimary) return;
          e.preventDefault();
          e.stopPropagation();
          el2.setPointerCapture(e.pointerId);
          s = { x: e.clientX, y: e.clientY, r: box.getBoundingClientRect(), moved: false };
          this.resetFadeTimer();
        });
        el2.addEventListener("pointermove", (e) => {
          if (!s) return;
          e.preventDefault();
          const dx = e.clientX - s.x, dy = e.clientY - s.y;
          if (!s.moved && Math.hypot(dx, dy) < 10) return;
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
            left = s.r.right - width;
            top = s.r.bottom - height;
          } else {
            left = Math.min(Math.max(left + dx, 40 - width), window.innerWidth - 40);
            top = Math.min(Math.max(top + dy, 12), window.innerHeight - 40);
          }
          set(box, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
          this.resetFadeTimer();
        });
        el2.addEventListener("pointerup", () => {
          if (s && !s.moved && type !== "move") this.toggleSeparator();
          s = null;
        });
        el2.addEventListener("pointercancel", () => {
          s = null;
        });
      };
      bind(tl, "tl");
      bind(br, "br");
      bind(dragBar, "move");
    }
  };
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
    const pageRect = {
      x: r.left + window.scrollX,
      y: r.top + window.scrollY,
      width: r.width,
      height: r.height
    };
    chrome.runtime.sendMessage({ ...message, rect, pageRect }, (response) => {
      response?.data?.words?.forEach(({ bbox }) => {
        for (const k of ["x0", "y0", "x1", "y1"]) bbox[k] /= s;
      });
      callback(response);
    });
  }
  function determineRemainder(x, limit = 300) {
    if (!G.x) return;
    const text = G.x;
    const offset = Math.max(0, text.length - limit);
    const truncated = text.slice(offset).trimEnd();
    ;
    let lastMatch = null;
    for (const match of truncated.matchAll(/([,.!?…]+[”"’')\]]*(?=\s|$)|[\n])/g)) {
      lastMatch = match;
    }
    if (!lastMatch || /[,.!?'“”’")\]…]\s*$/.test(text)) {
      OCRremainder = "";
      return G.x;
    }
    const splitIndex = offset + lastMatch.index + lastMatch[0].length;
    const newX = text.slice(0, splitIndex).trimEnd();
    const raw = text.slice(splitIndex).trim();
    OCRremainder = raw.endsWith("-") ? raw : raw + " ";
    return newX;
  }
  var originalOCRText;
  var OCRLinkListArray = [];
  var OCRremainder = "";
  function readOCRText(text, data, rect, objPointer) {
    if (text.trim() == "") {
      return;
    }
    if (data) {
    }
    objPointer.OCRdata = data;
    objPointer.OCRrect = rect;
    G.spanidOfAlldescendants = null;
    G.richCaretIndex = 0;
    G.spanxLocations = [];
    objPointer.OCRdataBundle = [];
    text = text.replace(/\n(?!\n)/g, " ");
    text = text.replace(/\n\n/g, "\n");
    originalOCRText = text;
    G._globalLinkedList = new LinkedList();
    insertListToTail(OCRremainder, OCRremainder.length * -1);
    OCRremainder = "";
    insertListToTail(text);
    replaceValuesInList(G._globalLinkedList);
    G.x = G._globalLinkedList.giveMeTheString();
    G.x = eraseWords(G.x);
    if (G.ocr.autoFlow) {
      G.x = determineRemainder(G.x);
    }
    var current = G._globalLinkedList?.next;
    OCRLinkListArray = [];
    while (current != null) {
      OCRLinkListArray.push(current);
      current = current.next;
    }
    if (objPointer.OCRx != "" && (objPointer.OCRx ?? "").trim() === (G.x ?? "").trim()) {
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
    if (!G.ocr.autoAdvance) return;
    const rtlLangs = /* @__PURE__ */ new Set(["ara", "heb", "fas"]);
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
  var currentHighlights = [];
  function resetOCR2(objPointer) {
    if (G.x && G.x != "") {
      const SVG = {
        play: `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="white" style="fill:white!important;max-width:none!important;overflow:visible!important;pointer-events:none!important"><polygon points="3,1 9,5 3,9" style="fill:white!important"/></svg>`
      };
      const playBtn = document.getElementById("ocr-playBtn");
      if (playBtn) {
        G.ocr.setSVGBtnIcon(playBtn, SVG.play);
      }
    }
    window.onbeforeunload = null;
    currentHighlights.forEach((h) => h.remove());
    currentHighlights = [];
    G.ocr?.updateCloseBtn();
    G._globalLinkedList = null;
    G.spanidOfAlldescendants = null;
    G.richCaretIndex = 0;
    G.spanxLocations = [];
    if (objPointer) {
      objPointer.OCRdataBundle = [];
    }
    G.x = "";
    stopOrPauseSynthesis();
    G.readingFromOCR = false;
  }
  function highlightOCRSubstring(text, data, startOffset, endOffset, rect) {
    if (!G.readingFromOCR) {
      return;
    }
    currentHighlights.forEach((h) => h.remove());
    currentHighlights = [];
    if (!text) {
      G.ocr?.updateCloseBtn();
      try {
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
        if (!document.body.hasAttribute("tabindex")) {
          document.body.tabIndex = -1;
        }
        document.body.focus({ preventScroll: true });
      } catch (error) {
        console.error("Error:", error);
      }
      afterCapture();
      return;
    }
    text = originalOCRText;
    startOffset = OCRLinkListArray[startOffset]?.realIndex;
    if (endOffset >= OCRLinkListArray.length) {
      endOffset = OCRLinkListArray[OCRLinkListArray.length - 1]?.realIndex;
    } else {
      endOffset = OCRLinkListArray[endOffset]?.lastIndex ?? OCRLinkListArray[endOffset]?.realIndex;
    }
    while (text[startOffset] === "\n") startOffset++;
    while (endOffset > startOffset && text[endOffset - 1] === "\n") endOffset--;
    if (startOffset >= endOffset) return;
    const substring = text.substring(startOffset, endOffset).trim();
    if (!substring) return;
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
    const TOLERANCE = 4;
    const lines = [];
    wordsInRange.forEach((w) => {
      const existingLine = lines.find((l) => Math.abs(l.y0 - w.bbox.y0) <= TOLERANCE);
      if (existingLine) {
        existingLine.words.push(w);
      } else {
        lines.push({ y0: w.bbox.y0, words: [w] });
      }
    });
    const lineBoxes = lines.map((line) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      line.words.forEach((w) => {
        x0 = Math.min(x0, w.bbox.x0);
        y0 = Math.min(y0, w.bbox.y0);
        x1 = Math.max(x1, w.bbox.x1);
        y1 = Math.max(y1, w.bbox.y1);
      });
      return { x0, y0, x1, y1 };
    });
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    lineBoxes.forEach((box) => {
      minX = Math.min(minX, box.x0);
      minY = Math.min(minY, box.y0);
      maxX = Math.max(maxX, box.x1);
      maxY = Math.max(maxY, box.y1);
    });
    if (maxX <= minX || maxY <= minY) return currentHighlights;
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
    let pathData = "";
    lineBoxes.forEach((box) => {
      const lx0 = box.x0 - minX;
      const ly0 = box.y0 - minY;
      const lx1 = box.x1 - minX;
      const ly1 = box.y1 - minY;
      pathData += `M ${lx0} ${ly0} L ${lx1} ${ly0} L ${lx1} ${ly1} L ${lx0} ${ly1} Z `;
    });
    const path = document.createElementNS(svgns, "path");
    path.setAttribute("d", pathData.trim());
    path.style.setProperty("fill", normalizeHighlightColor(G.highlightColor), "important");
    path.style.setProperty("fill-opacity", "1", "important");
    path.style.setProperty("opacity", "1", "important");
    path.setAttribute("fill-rule", "nonzero");
    svg.appendChild(path);
    document.body.appendChild(svg);
    currentHighlights.push(svg);
    G.ocr?.updateCloseBtn();
    return currentHighlights;
  }
  function normalizeHighlightColor(color, alpha = 0.3) {
    const ctx2 = document.createElement("canvas").getContext("2d");
    ctx2.fillStyle = "#ffff00";
    ctx2.fillStyle = color;
    const c = ctx2.fillStyle;
    if (!c.startsWith("#")) return c;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // src/colors.js
  var colorCache = /* @__PURE__ */ new Map();
  var ctx;
  function getCtx() {
    if (ctx) return ctx;
    const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1) : document.createElement("canvas");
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
  function getOtteranceColor(otterranceColor, local_lastDoc) {
    let backgroundColor = G.myBackgroundColor;
    if (G.myBackgroundColor == "#AECBFA") {
      backgroundColor = "green";
    }
    if (G.yellowHighlightOnly) {
      let elemBackground;
      let color;
      try {
        elemBackground = getEffectiveBackgroundColor(local_lastDoc);
        color = window.getComputedStyle(local_lastDoc).getPropertyValue("color");
        color = splitColor(color);
      } catch (error) {
        if (getEmergency_rescan_count() == 0) {
          console.log("Error:", error);
        }
        if (G.emergencyRescanEnabled == true) {
          emergencyRescan();
        }
        return G.highlightColor;
      }
      const valid = color != null && elemBackground != null;
      if (valid) {
        let hfc = splitColor(G.highlightColor);
        let hbc = splitColor(backgroundColor);
        hfc.color = G.highlightColor;
        hbc.color = backgroundColor;
        otterranceColor = pickHighlightColor(color, hbc, hfc, elemBackground);
      } else {
        otterranceColor = G.highlightColor;
      }
    }
    return otterranceColor;
  }
  function getEffectiveBackgroundColor(el2) {
    while (el2) {
      const bg = window.getComputedStyle(el2).getPropertyValue("background-color");
      const colorObj = splitColor(bg);
      if (colorObj.alpha > 0) return colorObj;
      el2 = el2.parentElement || el2.getRootNode && el2.getRootNode().host;
    }
    return splitColor("#ffffff");
  }
  function splitColor(color) {
    const format = color.slice(0, color.indexOf("(")).toLowerCase();
    const raw = color.slice(color.indexOf("(") + 1, -1).trim();
    let [main, alphaPart] = raw.split("/");
    let alpha = parseAlpha(alphaPart);
    let values;
    if (format === "rgb" || format === "rgba") {
      const parts = main.includes(",") ? main.split(",").map((s) => s.trim()) : main.trim().split(/\s+/);
      values = parts.slice(0, 3).map((v) => {
        if (v === "none") return 0;
        return v.endsWith("%") ? parseFloat(v) / 100 * 255 : parseFloat(v);
      });
      if (parts[3] && alphaPart === void 0) {
        alpha = parseAlpha(parts[3]);
      }
    } else if (format === "oklab") {
      const parts = main.trim().split(/\s+/).filter(Boolean).map(parseOrZero);
      values = oklabToRGB(parts[0], parts[1], parts[2]);
    } else if (format === "oklch") {
      const parts = main.trim().split(/\s+/).filter(Boolean).map(parseOrZero);
      values = oklchToRGB(parts[0], parts[1], parts[2]);
    } else {
      if (color.length > 1024) {
        throw new Error(`Color input too large: length=${color.length}`);
      }
      return toCanvasColor(color);
    }
    return {
      rgb: values.map((v) => Math.round(clamp(v, 0, 255))),
      alpha
    };
  }
  function oklchToRGB(L, C, h) {
    const hRad = h * Math.PI / 180;
    const a = C * Math.cos(hRad);
    const b = C * Math.sin(hRad);
    return oklabToRGB(L, a, b);
  }
  function oklabToRGB(L, a, b) {
    const l = L + 0.3963377774 * a + 0.2158037573 * b;
    const m = L - 0.1055613458 * a - 0.0638541728 * b;
    const s = L - 0.0894841775 * a - 1.291485548 * b;
    const l_ = l ** 3;
    const m_ = m ** 3;
    const s_ = s ** 3;
    let r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
    let g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
    let b_ = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
    return [
      linearToSRGB(r) * 255,
      linearToSRGB(g) * 255,
      linearToSRGB(b_) * 255
    ];
  }
  function linearToSRGB(c) {
    c = clamp(c, 0, 1);
    return c <= 31308e-7 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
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
    const n = t.endsWith("%") ? parseFloat(t) / 100 : parseFloat(t);
    return isNaN(n) ? 1 : clamp(n, 0, 1);
  }
  function pickHighlightColor(textColor, backgroundColor, highlightColor, elemBackground) {
    const getLuminance = ([r, g, b]) => {
      const srgb = [r, g, b].map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
    };
    const contrast = (l1, l2) => {
      const [a, b] = l1 > l2 ? [l1, l2] : [l2, l1];
      return (a + 0.05) / (b + 0.05);
    };
    const lText = getLuminance(textColor.rgb);
    const lBg = getLuminance(elemBackground.rgb);
    const cA = contrast(lText, getLuminance(highlightColor.rgb));
    const cB = contrast(lText, getLuminance(backgroundColor.rgb));
    const MIN = 3;
    const isLightText = lText > lBg;
    const preferred = isLightText ? backgroundColor : highlightColor;
    const fallback = isLightText ? highlightColor : backgroundColor;
    const cPreferred = isLightText ? cB : cA;
    const cFallback = isLightText ? cA : cB;
    const preferredOK = cPreferred >= MIN;
    const fallbackOK = cFallback >= MIN;
    if (preferredOK) {
      return preferred.color;
    }
    if (fallbackOK) {
      return fallback.color;
    }
    return cPreferred >= cFallback ? preferred.color : fallback.color;
  }
  function calculateTotalHeight(items) {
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
      if (rectA.top == rectB.top) {
        return Math.max(rectA.height, rectB.height);
      }
      return rectB.top - rectA.top + rectB.height;
    } catch (ex) {
    }
  }

  // src/highlight.js
  function ResetZerothDescendantLastPos() {
    st.zerothDescendant = -1;
    st.lastPos = -1;
  }
  function chosenNodeList() {
    const playingSess = getPlayingSession();
    if (playingSess && playingSess.nodeList && playingSess.nodeList.length > 0) return playingSess.nodeList;
    if (G.serverAddress && G.serverAddress.trim().length > 0 && G.LastLinkListArray.length > 0) return G.LastLinkListArray;
    return G.LinkListArray;
  }
  function highlightCurrentText(charIndex, charLength) {
    const localListArray = chosenNodeList();
    let adjustedIndex = charIndex;
    let adjustedLength = charLength;
    const currentChar = localListArray[adjustedIndex]?.data;
    if ((currentChar === "\n" || currentChar === " ") && adjustedIndex + 1 < localListArray.length && localListArray[adjustedIndex].extra?.nodeIndex !== localListArray[adjustedIndex + 1]?.extra?.nodeIndex) {
      adjustedIndex++;
      adjustedLength--;
    }
    removeOverflowElments();
    const firstNodeIndex = localListArray[adjustedIndex]?.extra?.nodeIndex;
    findNode(firstNodeIndex, 0, false);
    yellowHighlight("yellow", adjustedIndex, adjustedLength, G.lastDoc);
    getEstimatedProgress();
  }
  function lookForDoc() {
    if (!G.lastDoc) return false;
    return st.allSelectedNodes.some((node) => node.dom.firstChild === G.lastDoc.firstChild);
  }
  function updateDocBasedOnIndex(myIndx, itterator = 0) {
    let docNodeIndex = 0;
    if (myIndx != null) {
      docNodeIndex = chosenNodeList()[myIndx].extra?.nodeIndex;
    }
    for (var i = 0; i < G.docInecies.length; i++) {
      let lookingfor = docNodeIndex + itterator;
      if (G.docInecies[i].id == lookingfor) {
        G.lastDoc = st.allSelectedNodes[i].dom;
        return lookingfor;
      }
    }
    return -1;
  }
  function contactServerHighlight() {
    var firstOffsets = G.offsetsArray.shift();
    st.SIH_offset = firstOffsets;
    if (st.SIH_offset == void 0) {
      return;
    }
    try {
      st.highLightedInx = -1;
      if (st.lastPos == -1 || shouldIHighlight(st.SIH_offset)) {
        highlight(G.autoscroll, firstOffsets.offset, firstOffsets.lastoffset, firstOffsets.beforelastoffset);
      } else {
        console.log("NO need to highlight");
      }
    } catch (error) {
      console.log("Error:", error);
    }
  }
  function shouldIHighlight(arry) {
    if (!arry) {
      return true;
    }
    return needsHighlightTest(arry.offset, arry.lastoffset, arry.beforelastoffset) != st.lastPos || st.zerothDescendant !== G.alldescendants[0];
  }
  function highlightFromPlayAudio(text, override = false) {
    if (G.readingFromOCR) {
      if (G.ocr.OCRdataBundle.length >= 1) {
        const item = G.ocr.OCRdataBundle.shift();
        highlightOCRSubstring(G.ocr.OCRx, item.OCRdata, item.lastoffset, item.offset, item.OCRrect);
      }
      return false;
    }
    if (st.popUpHasBoundryData) {
      if (override || G.canceled == true) {
        let localListArray = G.LinkListArray;
        localListArray = G.LinkListArray;
        G.LastLinkListArray = localListArray;
        syncPlayingNodeList();
      }
    }
    st.IHasBoundryData = false;
    if (G._audio?.[G.currentAudio]?.piperData?.length > 0) {
      st.IHasBoundryData = true;
      return false;
    }
    if (st.popUpHasBoundryData) {
      return false;
    }
    if (isKokoroTTS()) {
      let myIndx = 0;
      let myLength = text.trimEnd().length;
      let localListArray = G.LinkListArray;
      if (G.LastLinkListArray.length === 0) {
        G.LastLinkListArray = localListArray;
        syncPlayingNodeList();
      } else {
        localListArray = G.LastLinkListArray;
      }
      if (override || G.canceled == true) {
        localListArray = G.LinkListArray;
        G.LastLinkListArray = localListArray;
        syncPlayingNodeList();
      }
      if (localListArray[0]?.data == "\n" || localListArray[0]?.data == " ") {
        myIndx++;
        myLength--;
      }
      removeOverflowElments();
      let firstNodeIndex = localListArray[myIndx].extra?.nodeIndex;
      findNode(firstNodeIndex, 0, false);
      try {
        yellowHighlight("yellow", myIndx, myLength, G.lastDoc);
        getEstimatedProgress();
      } catch (error) {
        console.error("Error:", error);
      }
    }
  }
  function startSlightFlicker() {
    try {
      if (G.yellowHighlightOnly && st.allSelectedNodes && st.allSelectedNodes.length > 0) {
        var oldStyle = [];
        for (let i = 0; i < st.allSelectedNodes.length && i < 100; i++) {
          if (st.allSelectedNodes[i].dom instanceof HTMLElement) {
            oldStyle.push(st.allSelectedNodes[i].dom.style.boxShadow);
            st.allSelectedNodes[i].dom.style.boxShadow = "0px 3px 8px rgba(174,203,250, 0.54)";
            st.allSelectedNodes[i].dom.style.transition = "0.3s ease-in-out";
          }
        }
        setTimeout(function() {
          for (let i = 0; i < st.allSelectedNodes.length && i < 100; i++) {
            if (st.allSelectedNodes[i].dom instanceof HTMLElement) {
              st.allSelectedNodes[i].dom.style.boxShadow = oldStyle[i];
              st.allSelectedNodes[i].dom.style.transition = "0.3s ease-in-out";
            }
          }
        }, 600);
      }
    } catch (ex) {
      console.log(ex);
    }
  }
  function delayedScroll(y) {
    G.scrollLocation = y;
    const scrollY = window.scrollY || window.pageYOffset;
    if (Math.abs(scrollY - y) > 1) {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }
  function unHilight() {
    try {
      if (G.lastDoc != null) {
        G.lastDoc.removeAttribute("style");
        setInheritColor(G.lastDoc);
      }
    } catch (E) {
      console.log(E);
    }
    G.whereDidweResume = -1;
  }
  function clickorendHighlightReset() {
    try {
      if (G.doc != null) {
        removeMyHighlight();
      }
      if (G.nodesToWords) {
        removeMultipleNodeHilights();
      }
      if (G.lastDoc != null) {
        G.lastDoc.removeAttribute("style");
        setInheritColor(G.lastDoc);
      }
      G.lastHilight = -1;
      G.originalHtml = "";
      G.originalOffset = 0;
      G.doc = null;
    } catch (E) {
      console.log(E);
    }
  }
  function removeMultipleFillerNodeHilights() {
    try {
      for (var j = 0; j < st.allSelectedFillerNodes.length; j++) {
        var tmpDoc = st.allSelectedFillerNodes[j];
        if (tmpDoc && tmpDoc instanceof HTMLElement) {
          tmpDoc.removeAttribute("style");
          setInheritColor(tmpDoc);
          if (tmpDoc?.firstChild != null) {
            try {
              if (tmpDoc?.parentNode != null) {
                tmpDoc.parentNode.insertBefore(tmpDoc.firstChild, tmpDoc);
              }
            } catch (ex) {
              console.log(ex);
            }
          }
          if (tmpDoc) {
            tmpDoc.remove();
            tmpDoc = null;
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
    st.allSelectedFillerNodes = [];
  }
  function removeMultipleNodeHilights() {
    if (st.allSelectedNodes.length > 0) {
      G.ignorechanges = 1;
    }
    removeMultipleFillerNodeHilights();
    try {
      for (var j = 0; j < st.allSelectedNodes.length; j++) {
        var tmpDoc = st.allSelectedNodes[j].dom;
        if (tmpDoc && tmpDoc instanceof HTMLElement) {
          tmpDoc.removeAttribute("style");
          setInheritColor(tmpDoc);
          if (tmpDoc?.firstChild != null) {
            try {
              if (G.myHilightSpan != null) {
                st.highlightRemoved = true;
                G.myHilightSpan.remove();
                G.myHilightSpan = null;
                G.docsFirstChild.nodeValue = G.childsNodeValue;
                removeOverflowElments();
              }
              if (tmpDoc?.parentNode != null) {
                tmpDoc.parentNode.insertBefore(tmpDoc.firstChild, tmpDoc);
              }
            } catch (ex) {
              console.log(ex);
            }
          }
          if (tmpDoc) {
            tmpDoc.remove();
            tmpDoc = null;
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
    G.lastHilight = -1;
    st.allSelectedNodes = [];
    G.docInecies = [];
  }
  function findNewLine(offset, lastoffset, beforelastoffset) {
    if (G.x == null) {
      return -1;
    }
    try {
      let position = 0;
      var ff = 0;
      if (!G.NotOnboundary) {
        if (G.x.charAt(lastoffset) == "\n") {
          lastoffset++;
        }
        for (let i = 0; i < G.spanxLocations.length; i++) {
          position = G.nodesToWords[G.spanxLocations[i]];
          if (position - 1 >= lastoffset || lastoffset == 0) {
            break;
          }
          if (position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n")) {
            ff = G.x.charAt(position - 1) == "\n" ? position : position + 1;
          }
        }
      } else {
        return lastoffset;
      }
      return ff;
    } catch (error) {
      console.error("Error:", error);
      return -1;
    }
  }
  function setLastHighlightPosition(p) {
    st.lastPos = p;
    st.zerothDescendant = G.alldescendants[0];
  }
  function needsHighlighting() {
    return needsHighlightTest() != st.lastPos || st.zerothDescendant !== G.alldescendants[0];
  }
  function highlight(scroll = G.autoscroll, offset, lastoffset, beforelastoffset) {
    offset = offset ?? G.offset;
    lastoffset = lastoffset ?? G.lastoffset;
    beforelastoffset = beforelastoffset ?? G.beforelastoffset;
    debugOutput("highlight() ", offset + " : " + lastoffset + " : " + beforelastoffset);
    var set = false;
    var i = 0;
    G.scrollLocation = null;
    resetNodeSelectionIDs();
    if (G.readMultipleNodes && G.nodesToWords) {
      st.bussyHilighting = true;
      removeMultipleNodeHilights();
      let ff = findNewLine(offset, lastoffset, beforelastoffset);
      if (ff == -1 || G.x == null) {
        return;
      }
      for (i = 0; i < G.spanxLocations.length - 1; i++) {
        if (G.spanxLocations[i + 1] <= G.wordsToNodes[ff]) {
        } else {
          G.mappingMultipleNodes = true;
          var id = G.spanidOfAlldescendants[i];
          if (id >= 0 && G.alldescendants[id] && (trimmer(G.alldescendants[id].nodeValue).length > 0 && G.alldescendants[id].nodeValue.trim().length > 0 || G.alldescendants[id].nodeValue.length == 1 && G.alldescendants[id].nodeValue == " ")) {
            pushNodeSelection(i, id);
            pushDocInecies({ id: G.spanidOfAlldescendants[i], i });
            if (st.allSelectedNodes.length == 1) {
              if (G.lastParagraphs.length == 0 || G.lastParagraphs.length > 0 && G.lastParagraphs[G.lastParagraphs.length - 1] != G.alldescendants[id]) {
                G.lastParagraphs.push(G.alldescendants[id]);
                G.lastParagraphcharIndex = G.spanxLocations[i];
                if (G.lastParagraphs.length > 200) {
                  G.lastParagraphs.shift();
                }
              }
            }
          }
          G.mappingMultipleNodes = false;
          var tmpOffset = G.offset;
          if (G.wordsToNodes[G.offset] == null) {
            tmpOffset--;
          }
          setLastHighlightPosition(G.nodesToWords[G.spanxLocations[i + 1]]);
          if (G.nodesToWords[G.spanxLocations[i + 1]] == G.x.length - 1) {
            setLastHighlightPosition(G.nodesToWords[G.spanxLocations[i + 1]] + 2);
            break;
          }
          if (G.nodesToWords[G.spanxLocations[i + 1]] >= tmpOffset) {
            if (G.NotOnboundary) {
              break;
            }
            let position = G.nodesToWords[G.spanxLocations[i + 1]];
            if (i + 1 == G.spanxLocations.length || position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n")) {
              break;
            }
          }
        }
      }
      var otterrance = G.x.substring(G.beforelastoffset, G.offset);
      tmpOffset = 0;
      if (otterrance.charAt(0) == "\n" || otterrance.charAt(0) == " ") {
        tmpOffset++;
      }
      var j = whatIsTheCurrentNode(tmpOffset) + 1;
      if (st.allSelectedNodes && st.allSelectedNodes[0]?.dom && st.allSelectedNodes[0].dom instanceof HTMLElement) {
        const myRect = st.allSelectedNodes[0].dom.getBoundingClientRect();
        const totalHeight = calculateTotalHeight(st.allSelectedNodes);
        const scrollY = window.scrollY || window.pageYOffset;
        const y = myRect.top + scrollY - window.innerHeight / 2 + totalHeight / 2;
        G.tooBig = totalHeight > window.innerHeight;
        if (!(G.serverAddress && G.serverAddress.trim().length > 0) && (G.NotOnboundary || isItGoogle())) {
          for (; j > 0 && j < st.allSelectedNodes.length; j++) {
            styleNodes(st.allSelectedNodes[j].dom);
          }
          if (G.lastDoc != null) {
            yellowHighlight(G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
          }
        }
        if (totalHeight != 0 && !inIframe()) {
          if (G.lastDoc != null && hasWhiteSpaceStyle(G.lastDoc.firstChild) && G.lastDoc.firstChild.nodeValue.match(/\n/g)) {
            yellowHighlight(G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
          } else {
            highlightSelectedNodes();
            scroll && !G.tooBig && delayedScroll(y);
          }
        } else {
          highlightSelectedNodes();
        }
      }
      st.bussyHilighting = false;
    } else {
      for (i = 0; i < G.spanxLocations.length; i++) {
        if (G.spanxLocations[i] >= G.lastoffset) {
          if (i > 0 && G.spanxLocations[i] + 1 > G.offset) {
            i--;
          }
          if (i + 1 < G.spanxLocations.length && G.offset > G.spanxLocations[i + 1] + 1) {
            i++;
          }
          set = true;
          break;
        }
      }
    }
    if (set) {
      if (G.lastDoc != null) {
        G.lastDoc.removeAttribute("style");
        setInheritColor(G.lastDoc);
        G.doc = G.lastDoc;
        removeMyHighlight();
      }
      var id = G.spanidOfAlldescendants[i];
      if (id >= 0 && G.alldescendants[id] && trimmer(G.alldescendants[id].nodeValue).length > 0) {
        G.lastDoc = createSpan(i);
        wrap(G.alldescendants[id], G.lastDoc);
      }
      if (G.lastDoc != null) {
        if (!G.NotOnboundary && G.lastDoc && G.lastDoc.style) {
          styleNodes(G.lastDoc);
        }
        if (scroll) G.lastDoc.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      console.log("last highlight set to " + i);
      G.lastHilight = i;
      if ((G.NotOnboundary || isItGoogle()) && G.lastDoc != null) {
        var otterrance = G.x.substring(G.beforelastoffset, G.offset);
        yellowHighlight(G.myBackgroundColor, 0, otterrance.trimEnd().length, G.lastDoc);
      }
    }
    if (G.oncePerPage && G.autoReadContainer != null && G.nextTrigger.trim().length > 0) {
      let outOfBounds = !isDescendant(G.autoReadContainer[0], G.lastDoc);
      if (G.blnFromPlay && outOfBounds) {
        G.oncePerPage = false;
      } else if (outOfBounds) {
        pause();
        G.delayedClickPressed = true;
        let btnArr = [];
        try {
          btnArr = document.querySelectorAll(G.nextTrigger);
        } catch (e) {
          const targetClasses = G.nextTrigger.replace(/^\./, "").split(".");
          btnArr = Array.from(document.querySelectorAll("a, button")).filter(
            (el2) => targetClasses.every((cls) => el2.classList.contains(cls))
          );
        }
        G.oncePerPage = false;
        for (let i2 = 0; i2 < btnArr.length; i2++) {
          let btnText = btnArr[i2].innerText.trim().replace(/\s+/g, " ");
          if (G.nextTriggerText.trim().length == 0 && btnText.length == 0 || G.nextTriggerText.trim().length > 0 && btnText.indexOf(G.nextTriggerText.trim()) >= 0) {
            delayedClick(btnArr[i2]);
            break;
          }
        }
      }
      G.blnFromPlay = false;
    }
  }
  function needsHighlightTest(offset, lastoffset, beforelastoffset) {
    offset = offset ?? G.offset;
    lastoffset = lastoffset ?? G.lastoffset;
    beforelastoffset = beforelastoffset ?? G.beforelastoffset;
    if (G.x == null) {
      return;
    }
    let NHP = -1;
    try {
      let ff = findNewLine(offset, lastoffset, beforelastoffset);
      let spanLen = G.spanxLocations?.length ?? 0;
      for (let i = 0; i < spanLen - 1; i++) {
        if (G.spanxLocations[i + 1] <= G.wordsToNodes[ff]) {
        } else {
          var tmpOffset = offset;
          if (G.wordsToNodes[offset] == null) {
            tmpOffset--;
          }
          NHP = G.nodesToWords[G.spanxLocations[i + 1]];
          if (G.nodesToWords[G.spanxLocations[i + 1]] == G.x.length - 1) {
            NHP = G.nodesToWords[G.spanxLocations[i + 1]] + 2;
            break;
          }
          if (G.nodesToWords[G.spanxLocations[i + 1]] >= tmpOffset) {
            if (G.NotOnboundary) {
              break;
            }
            let position = G.nodesToWords[G.spanxLocations[i + 1]];
            if (i + 1 == G.spanxLocations.length || position && (G.x.charAt(position - 1) == "\n" || G.x.charAt(position) == "\n")) {
              break;
            }
          }
        }
      }
    } catch (error) {
      console.error("Error:", error);
      NHP = -1;
    }
    return NHP;
  }
  function pushDocInecies(indicies) {
    G.docInecies.push(indicies);
  }
  function resetNodeSelectionIDs() {
    st.lastID = null;
  }
  function trackSkipped(id) {
    if (st.lastID !== null && id > st.lastID + 1) {
      for (let j = st.lastID + 1; j < id; j++) {
        if (G.alldescendants[j].nodeValue.trim().length > 0 || /^[ ]+$/.test(G.alldescendants[j].nodeValue)) {
          G.lastDoc = createSpan(j + "filler");
          wrap(G.alldescendants[j], G.lastDoc);
          styleNodes(G.lastDoc);
          st.allSelectedFillerNodes.push(G.lastDoc);
        }
      }
    }
    st.lastID = id;
  }
  function pushNodeSelection(i, id) {
    trackSkipped(id);
    let node;
    const isSVG = traverseTagName(G.alldescendants[id].parentNode, /\bsvg\b/gi);
    if (isSVG) {
      node = G.alldescendants[id];
    } else {
      G.lastDoc = createSpan(i);
      wrap(G.alldescendants[id], G.lastDoc);
      node = G.lastDoc;
    }
    if (node) {
      st.allSelectedNodes.push({
        dom: node,
        id
        // store node index directly for O(1) lookup
      });
    }
  }
  function highlightSelectedNodes() {
    for (let i = 0; i < st.allSelectedNodes.length; i++) {
      if (!G.NotOnboundary && st.allSelectedNodes[i].dom && st.allSelectedNodes[i].dom.style) {
        styleNodes(st.allSelectedNodes[i].dom);
      }
    }
  }
  function styleNodes(selectedNode) {
    if (!G.yellowHighlightOnly) {
      selectedNode.style.backgroundColor = G.myBackgroundColor;
      selectedNode.style.color = "black";
    }
  }
  function styleNodesString2() {
    if (!G.yellowHighlightOnly || G.highlightSingleLine) {
      return "background-color:" + G.myBackgroundColor + " !important; color:black !important;";
    }
    return "";
  }
  function styleNodesStringAfter2(otterranceColor, local_lastDoc) {
    if (!G.yellowHighlightOnly) {
      return "background-color:" + otterranceColor + " !important; color:black !important;";
    }
    otterranceColor = getOtteranceColor(otterranceColor, local_lastDoc);
    return "background-color:" + otterranceColor + " !important";
  }
  function removeMyHighlight() {
    st.highlightRemoved = true;
    try {
      if (G.myHilightSpan != null) {
        G.myHilightSpan.remove();
        G.myHilightSpan = null;
        G.docsFirstChild.nodeValue = G.childsNodeValue;
        removeOverflowElments();
        if (G.doc != null && G.doc.parentNode != null) {
          G.doc.parentNode.insertBefore(G.docsFirstChild, G.doc);
          G.doc.remove();
        }
      } else {
        if (G.doc != null && G.doc instanceof HTMLElement && G.doc.parentNode != null) {
          if (G.doc.firstChild != null) {
            G.doc.parentNode.insertBefore(G.doc.firstChild, G.doc);
          }
          G.doc.remove();
          G.doc = null;
        }
      }
    } catch (ex) {
      console.log(ex);
    }
  }
  var readingFromOCRlastBoundary = { start: null, end: null };
  function isSameHighlight(start, end) {
    return readingFromOCRlastBoundary.start === start && readingFromOCRlastBoundary.end === end;
  }
  function myOnBoundary(event) {
    if (SpeechSynthesisMessage?.voice?.name != null && voices?.[G.currentVoice]?.name != null && SpeechSynthesisMessage.voice?.name === voices[G.currentVoice].name) {
      G.hasGoogleOrMobileWordBoundaryData = true;
    }
    if (G.readingFromOCR) {
      G.ocrHasBoundaryData = true;
      let startPos = G.beforelastoffset + event.charIndex;
      try {
        const positions = findSentence(G.beforelastoffset + event.charIndex);
        if (isSameHighlight(positions.start, positions.end)) return;
        highlightOCRSubstring(G.ocr.OCRx, G.ocr.OCRdata, positions.start, positions.end, G.ocr.OCRrect);
        readingFromOCRlastBoundary.start = positions.start;
        readingFromOCRlastBoundary.end = positions.end;
      } catch (E) {
        console.log(E);
      }
      return;
    }
    var ev_CharIndex = event.charIndex;
    var ev_CharLength = event.charLength;
    if (G.readMultipleNodes) {
      if (st.bussyHilighting == false) {
        removeOverflowElments();
        whatIsTheCurrentNode(ev_CharIndex);
        yellowHighlight("yellow", ev_CharIndex, ev_CharLength, G.lastDoc);
      }
    } else {
      yellowHighlight("yellow", ev_CharIndex, ev_CharLength, G.lastDoc);
    }
    getEstimatedProgress();
  }
  function removeOverflowElments() {
    for (let i = 0; st.overflowElements && i < st.overflowElements.length; i++) {
      var values = st.overflowElements[i];
      values.myHilightSpan.remove();
      values.myHilightSpan = null;
      values.docsFirstChild.nodeValue = values.childsNodeValue;
    }
    st.overflowElements = [];
  }
  function getLocationByIndex(ev_CharIndex, customOffset = null) {
    var i = 0;
    var set = false;
    if (customOffset == null) {
      customOffset = G.beforelastoffset;
    }
    for (; i < G.spanxLocations.length - 1; i++) {
      if (G.nodesToWords[G.spanxLocations[i + 1]] == null && i + 2 == G.spanxLocations.length || G.nodesToWords[G.spanxLocations[i + 1]] > customOffset + ev_CharIndex) {
        set = true;
        break;
      }
    }
    return { i, set };
  }
  function whatIsTheCurrentNode(ev_CharIndexOrNode, outOfBounds = false, result = null) {
    if (G.readingFromOCR) {
      return -1;
    }
    let i, set;
    if (ev_CharIndexOrNode?.id != null) {
      const nodeExtraIndex = ev_CharIndexOrNode.id;
      i = G.alldescendantsToSpanid[nodeExtraIndex] ?? -1;
      if (i === -1) return -1;
      set = result?.set ?? true;
    } else {
      let myRes = result ?? getLocationByIndex(ev_CharIndexOrNode);
      i = myRes.i;
      set = myRes.set;
    }
    while (G.nodesToWords[G.spanxLocations[i]] == -1 && i > 0) i--;
    if (G.lastHilight !== -1 && G.lastHilight !== i) {
      if (G.lastDoc?.firstChild != null && G.myHilightSpan != null) {
        st.highlightRemoved = true;
        if (outOfBounds) {
          st.overflowElements.push({
            myHilightSpan: G.myHilightSpan,
            docsFirstChild: G.docsFirstChild,
            childsNodeValue: G.childsNodeValue
          });
        } else {
          removeOverflowElments();
          G.myHilightSpan.remove();
          G.myHilightSpan = null;
          G.docsFirstChild.nodeValue = G.childsNodeValue;
        }
      }
    }
    if (set) {
      const id = G.spanidOfAlldescendants[i];
      if (G.lastHilight !== i) G.lastDoc = null;
      for (let j = 0; j < st.allSelectedNodes.length && G.lastHilight !== i; j++) {
        const lookingFor = st.allSelectedNodes[j]?.dom?.firstChild;
        if (lookingFor === G.alldescendants[id]) {
          G.lastDoc = st.allSelectedNodes[j]?.dom ?? st.allSelectedNodes[j];
          G.lastHilight = i;
          return j;
        }
      }
      G.lastHilight = i;
      return -1;
    }
    return -1;
  }
  function initHighlightSpan(local_lastDoc, ev_CharIndex, fromOverflow) {
    if (G.lastHilight >= 0 && local_lastDoc != null) {
      if (st.highlightRemoved == true) {
        st.highlightRemoved = false;
        G.doc = local_lastDoc.dom ?? local_lastDoc;
        if (G.doc == null || G.doc.firstChild == null && G.allowSVG == false) {
          return;
        }
        G.childsNodeValue = G.doc?.firstChild?.nodeValue;
        G.docsFirstChild = G.doc?.firstChild;
        G.rerender = true;
        G.renderStart = 0;
        G.renderEnd = -1;
        if (G.doc.firstChild != null) {
          G.myHilightSpan = partialNode(G.doc.firstChild, "", "myHighlight" + G.lastHilight, G.doc.firstChild);
          G.innerElements = [];
          for (let i = 0; i < 5; i++) {
            let el2 = document.createElement("customreadxhspan");
            G.innerElements.push(el2);
            G.myHilightSpan.appendChild(el2);
          }
          if (G.myHilightSpan != null) {
            if (inIframe() && st.speechCircle && st.speechCircle.style) {
              st.speechCircle.style.transition = "all .5s ease-in-out";
              const rect = G.myHilightSpan.getBoundingClientRect();
              G.circletop = rect.top + "px";
              st.speechCircle.style.top = G.circletop;
              G.autoHideIndicator && (G.autoHideIndicator.speechCircleMoved = true);
            }
          }
        } else {
          let fakeDiv = document.createElement("div");
          G.myHilightSpan = fakeDiv;
          G.childsNodeValue = G.doc?.nodeValue;
        }
        G.originalHtml = G.childsNodeValue;
        if (G.MylinkedList != null) {
          G.MylinkedList = null;
        }
        var otterrance = G.x.substring(G.beforelastoffset, G.offset);
        var tmpOffset = 0;
        if (otterrance.charAt(0) == "\n" || otterrance.charAt(0) == " ") {
          tmpOffset++;
        }
        G.lastCurrent = null;
        G.lastCurrentIndex = 0;
        G.whereDidweResume = -1;
        G.substringLocation = 0;
        G.oldBoundIndex = -5;
      }
    }
  }
  function computeCharIndexAndLength(ev_CharIndex, ev_CharLength, updateIndex) {
    if (G.whereDidweResume < 0) {
      G.whereDidweResume = G.beforelastoffset - G.spanxLocations[G.lastHilight];
      if (G.whereDidweResume < 0) {
        G.whereDidweResume = 0;
      }
      G.substringLocation = G.whereDidweResume;
    }
    var tmpCharIndex;
    if (G.readMultipleNodes && G.nodesToWords) {
      tmpCharIndex = ev_CharIndex + G.beforelastoffset - G.nodesToWords[G.spanxLocations[G.lastHilight]];
    } else {
      tmpCharIndex = ev_CharIndex + G.substringLocation;
    }
    if (updateIndex) {
      G.richCaretIndex = G.spanxLocations[G.lastHilight] + tmpCharIndex;
      if (G.readMultipleNodes && G.nodesToWords) {
        if (G.nodesToWords[G.spanxLocations[G.lastHilight]] == -1) {
          G.lastHilight = G.lastHilight - 1;
        }
        G.richCaretIndex = G.nodesToWords[G.spanxLocations[G.lastHilight]] + tmpCharIndex + G.spaceBuffer;
      }
    }
    return tmpCharIndex;
  }
  function validate_location(localListArray, ev_CharIndex, ev_CharLength) {
    if (localListArray[ev_CharIndex + ev_CharLength - 1] == void 0) {
      return false;
    }
    return true;
  }
  function yellowHighlight(otterranceColor, ev_CharIndex, ev_CharLength, local_lastDoc, fromOverflow = 0) {
    if (G.highlightColor != "yellow") {
      otterranceColor = G.highlightColor;
    }
    let localListArray = chosenNodeList();
    const usingFrozenList = localListArray !== G.LinkListArray;
    if (usingFrozenList) {
      if (!validate_location(localListArray, ev_CharIndex, ev_CharLength)) {
        return;
      }
      G.lastRealIndex = localListArray[ev_CharIndex].realIndex;
      if (lookForDoc() == false) {
        G.richCaretIndex = 0;
      }
      G.richCaretIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex;
      if (!st.IHasBoundryData && !st.popUpHasBoundryData && isKokoroTTS()) {
        G.richCaretIndex = ev_CharIndex + G.beforelastoffset - G.lastParagraphcharIndex;
      }
      if (!st.IHasBoundryData && !st.popUpHasBoundryData && isKokoroTTS() && G.fromPopUp) {
        G.richCaretIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex;
        G.fromPopUp = false;
      }
    } else {
      computeCharIndexAndLength(ev_CharIndex, ev_CharLength, true);
    }
    debugOutput("0th ev_CharIndex: " + ev_CharIndex + " G.beforelastoffset: " + G.beforelastoffset + " PTC" + G.playToggleCharIndex + " G.lastBeforeLastoffset: " + G.lastBeforeLastoffset + " G.lastParagraphcharIndex: " + G.lastParagraphcharIndex);
    if (G.beforelastoffset < G.lastBeforeLastoffset) {
      G.lastBeforeLastoffset = 0;
      G.lastParagraphcharIndex = 0;
    }
    G.playToggleCharIndex = ev_CharIndex + G.lastBeforeLastoffset - G.lastParagraphcharIndex;
    G.playToggleCharIndexNoToggle = ev_CharIndex;
    if (!validate_location(localListArray, ev_CharIndex, ev_CharLength)) {
      return;
    }
    var pass_ev_CharIndex = localListArray[ev_CharIndex]?.realIndex;
    if (!localListArray[ev_CharIndex]) {
      return;
    }
    var pass_ev_lastIndex = localListArray[ev_CharIndex + ev_CharLength - 1].lastIndex;
    var pass_ev_CharLength = localListArray[ev_CharIndex + ev_CharLength - 1].realIndex + 1;
    let firstNodeIndex = localListArray[ev_CharIndex].extra?.nodeIndex;
    let LastNodeIndex = localListArray[ev_CharIndex + ev_CharLength - 1].extra?.nodeIndex;
    if (lookForDoc() == false || G.highlightSingleLine) {
      updateDocBasedOnIndex(null, firstNodeIndex);
      if (G.myHilightSpan != null) {
        st.highlightRemoved = true;
        removeOverflowElments();
        G.myHilightSpan.remove();
        G.myHilightSpan = null;
        G.docsFirstChild.nodeValue = G.childsNodeValue;
      }
    }
    let itterator = 0;
    initHighlightSpan(G.lastDoc);
    if (G.myHilightSpan == null) {
      st.highlightRemoved = true;
      return;
    }
    if (firstNodeIndex < LastNodeIndex) {
      let len = G.originalHtml.length;
      if (pass_ev_CharIndex > len) {
        pass_ev_CharIndex = 0;
      }
      highLigtIndividualElements(otterranceColor, pass_ev_CharIndex, len - pass_ev_CharIndex, G.lastDoc, 0, len);
      var tmp_adder = LastNodeIndex - firstNodeIndex;
      itterator++;
      while (tmp_adder > 0 && itterator < tmp_adder) {
        if (findNode(firstNodeIndex, itterator) > 0) {
          initHighlightSpan(G.lastDoc);
          len = G.originalHtml.length;
          highLigtIndividualElements(otterranceColor, 0, len, G.lastDoc, itterator, len);
        }
        itterator++;
      }
      if (findNode(firstNodeIndex, itterator) > 0) {
        initHighlightSpan(G.lastDoc);
        len = G.originalHtml.length;
        if (pass_ev_lastIndex != null) {
          pass_ev_CharLength = pass_ev_lastIndex + 1;
        }
        highLigtIndividualElements(otterranceColor, 0, pass_ev_CharLength, G.lastDoc, itterator, pass_ev_CharLength);
      }
    } else {
      if (pass_ev_lastIndex != null) {
        pass_ev_CharLength = pass_ev_lastIndex + 1;
      }
      highLigtIndividualElements(otterranceColor, pass_ev_CharIndex, pass_ev_CharLength - pass_ev_CharIndex, G.lastDoc, 0, pass_ev_CharLength);
    }
    if (G.highlightSingleLine) {
      let lineTop = st.globlTopRect.top;
      let lineBottom = st.globlTopRect.bottom;
      G.rerender = true;
      let localDoc = G.lastDoc;
      let itterator2 = 0;
      let myfirstNodeIndex = localListArray[0].extra?.nodeIndex;
      while (itterator2 < st.allSelectedNodes.length) {
        const nodeExtraIndex = st.allSelectedNodes[itterator2]?.id;
        if (nodeExtraIndex == null) {
          itterator2++;
          continue;
        }
        if (findNode(nodeExtraIndex, 0) >= 0) {
          if (nodeExtraIndex < firstNodeIndex || nodeExtraIndex > LastNodeIndex) {
            initHighlightSpan(G.lastDoc);
            let nodeRect = G.lastDoc.getBoundingClientRect();
            if (nodeRect.bottom <= lineTop || nodeRect.top >= lineBottom) {
              itterator2++;
              continue;
            }
            if (nodeExtraIndex > LastNodeIndex) {
              highLigtIndividualElements(otterranceColor, 0, 0, G.lastDoc, 0, 0);
            } else {
              highLigtIndividualElements(otterranceColor, G.originalHtml.length - 1, 0, G.lastDoc, 0, G.originalHtml.length - 1);
            }
          }
        }
        itterator2++;
      }
      G.lastDoc = localDoc;
      G.lastHilight = -10;
    }
  }
  function findNode(firstNodeIndex, itterator, outOfBounds = true) {
    if (G.serverAddress?.trim().length) {
      let ret = updateDocBasedOnIndex(null, firstNodeIndex + itterator);
      if (ret === -1) return ret;
      if (!lookForDoc()) {
        ret = itterator + ret;
      }
      if (G.lastHilight === ret) {
        G.lastHilight = -1;
        if (findNode?.lastRet !== ret) G.lastHilight = ret - 1;
      }
      findNode.lastRet = ret;
      whatIsTheCurrentNode(null, outOfBounds, { i: ret, set: false });
      G.lastHilight = ret;
      return ret;
    }
    return whatIsTheCurrentNode(
      null,
      outOfBounds,
      { i: G.alldescendantsToSpanid[firstNodeIndex + itterator], set: true }
    );
  }
  function highLigtIndividualElements(otterranceColor, ev_CharIndex, ev_CharLength, local_lastDoc, fromOverflow = 0, pass_ev_CharLength) {
    if (ev_CharLength > 0 || G.highlightSingleLine) {
      if (ev_CharIndex != G.oldBoundIndex || G.oldBoundIndex == 0) {
        let tmpOverflow = 0;
        let tmpCharIndex = ev_CharIndex;
        let realCharLength = ev_CharLength;
        var spanBefore = "";
        try {
          let start = 0;
          let end = G.originalHtml.length;
          let hasWhiteSpace = false;
          if (hasWhiteSpaceStyle(G.docsFirstChild) && G.childsNodeValue.match(/\n/g)) {
            hasWhiteSpace = true;
            local_lastDoc.removeAttribute("style");
            setInheritColor(local_lastDoc);
            spanBefore = styleNodesString2();
            start = G.originalHtml.substring(0, tmpCharIndex).lastIndexOf("\n") + 1;
            let tmPend = G.originalHtml.substring(tmpCharIndex + ev_CharLength).indexOf("\n");
            end = tmPend < 0 ? end : tmPend + tmpCharIndex + ev_CharLength;
          } else if (inIframe() || G.tooBig || G.highlightSingleLine) {
            if (G.rerender == false && G.renderStart < tmpCharIndex && G.renderEnd > tmpCharIndex + ev_CharLength && G.renderEnd != G.originalHtml.length) {
              start = G.renderStart;
              end = G.renderEnd;
            } else {
              hasWhiteSpace = true;
              if (!G.NotOnboundary && (fromOverflow == 0 || G.highlightSingleLine)) {
                spanBefore = styleNodesString2();
                let firstPart = G.originalHtml.substring(0, tmpCharIndex);
                let HilighlitedWordIsAt = firstPart.split(" ").length;
                let values = measureChild(G.docsFirstChild, G.myHilightSpan, HilighlitedWordIsAt - 1);
                start = values[0];
                if (start > tmpCharIndex) {
                  start = tmpCharIndex;
                }
                let tmPend = values[1];
                end = tmPend < 0 ? end : tmPend;
                if (end < tmpCharIndex + ev_CharLength) {
                  end = G.originalHtml.length;
                }
              } else if (fromOverflow > 0) {
                measureChild(G.docsFirstChild, G.myHilightSpan, 0);
              }
            }
          }
          let id = "mycustomreadxhspan101";
          if (fromOverflow != 0) {
            id = "mycustomreadxhspanof " + fromOverflow;
          }
          if (G.docsFirstChild != null) {
            G.docsFirstChild.nodeValue = "";
            G.innerElements[1].textContent = G.originalHtml.substring(start, tmpCharIndex);
            G.innerElements[2].textContent = G.originalHtml.substring(tmpCharIndex, pass_ev_CharLength);
            G.innerElements[3].textContent = G.originalHtml.substring(pass_ev_CharLength, end);
            rerenderStartAndEnd(start, end);
            G.innerElements[2].setAttribute("id", id);
            G.innerElements[2].setAttribute("style", styleNodesStringAfter2(otterranceColor, local_lastDoc));
            if (spanBefore != "") {
              G.innerElements[1].setAttribute("style", spanBefore);
              G.innerElements[3].setAttribute("style", spanBefore);
            }
          } else {
            G.autoscroll && local_lastDoc?.parentNode.scrollIntoView({
              behavior: "smooth",
              block: "center"
            });
          }
          if (hasWhiteSpace && fromOverflow == 0) {
            let firstPart = start <= tmpCharIndex && start + 5 >= tmpCharIndex || (isItGoogle() || G.serverAddress.trim().length > 0);
            if ((firstPart || fromServer() && !st.IHasBoundryData) && (inIframe() || G.tooBig)) {
              try {
                var sd;
                var myChildNodes = G.myHilightSpan.parentNode.childNodes;
                loop1: for (let i = 0; myChildNodes && i < myChildNodes.length; i++) {
                  var subChild = myChildNodes[i].childNodes;
                  for (let j = 0; subChild && j < subChild.length; j++) {
                    if (subChild[j].id == id) {
                      sd = subChild[j];
                      break loop1;
                    }
                  }
                }
                sd && G.autoscroll && sd.scrollIntoView({ behavior: "smooth", block: "center" });
              } catch (Ex) {
                console.log(Ex);
              }
            }
          }
        } catch (Ex) {
          console.log(Ex);
        }
      }
    }
  }
  function fromServer() {
    return G.serverAddress && G.serverAddress.trim().length > 0;
  }
  function rerenderStartAndEnd(start, end) {
    if (G.rerender == true || G.renderStart != start || G.renderEnd != end) {
      if (G.renderStart != start) {
        G.innerElements[0].textContent = G.originalHtml.substring(0, start);
      }
      if (G.renderEnd != end) {
        G.innerElements[4].textContent = G.originalHtml.substring(end);
      }
      G.rerender = false;
    }
    G.renderStart = start;
    G.renderEnd = end;
  }
  function measureChild(c1, n1, wordAt) {
    try {
      if (c1.nodeValue != "") {
        st.allRects = [];
        st.words = c1.nodeValue;
        st.words = st.words.split(" ");
        let startLoc = 0;
        let endLoc = 0;
        let range = document.createRange();
        for (let i = 0; i < st.words.length; i++) {
          endLoc += st.words[i].length;
          range.setStart(c1, startLoc);
          range.setEnd(c1, endLoc);
          endLoc++;
          let domRect = range.getClientRects();
          if (domRect.length > 0) {
            st.allRects.push(domRect[0]);
          } else {
            st.allRects.push(null);
          }
          startLoc = endLoc;
        }
      }
      let rect = st.allRects[wordAt];
      if (!rect) {
        return [0, -1];
      }
      st.globlTopRect = rect;
      let startIndex = wordAt - 1;
      for (; startIndex >= 0; startIndex--) {
        let rect2 = st.allRects[startIndex];
        if (!rect2) continue;
        if (rect.top != rect2.top) {
          break;
        }
      }
      let endIndex = wordAt + 1;
      for (; endIndex < st.allRects.length; endIndex++) {
        let rect2 = st.allRects[endIndex];
        if (!rect2) continue;
        if (rect.top != rect2.top) {
          break;
        }
      }
      let start = 0;
      let end = -1;
      let txt = "";
      for (let i = 0; i < st.words.length; i++) {
        txt += st.words[i] + " ";
        if (startIndex == i) {
          start = txt.length;
        }
        if (endIndex - 1 == i) {
          end = txt.length;
        }
      }
      return [start, end];
    } catch (Ex) {
      console.log(Ex);
    }
    return [0, -1];
  }

  // src/audio.js
  var AudioSession = class {
    constructor(slot) {
      this.slot = slot;
      this.id = 0;
      this.state = "idle";
      this.ended = false;
      this.text = "";
      this.audio = null;
      this.audioUrl = null;
      this.piperData = null;
      this.tracker = null;
      this.played = false;
      this.canQuit = false;
      this.loopId = 0;
      this.highlightWordIndex = -1;
      this.hasBoundaryData = false;
      this.popUpHasBoundryData = false;
      this.IHasBoundryData = false;
      this.nodeList = null;
    }
  };
  var sessions = [new AudioSession(0), new AudioSession(1)];
  var currentSession = null;
  var lastPlayedSession = null;
  var sessionCounter = 0;
  function sessionForSlot(slot) {
    return sessions[slot] || sessions[0];
  }
  function getPlayingSession() {
    return currentSession;
  }
  function resetCanQuitFlags() {
    sessions.forEach((s) => {
      s.canQuit = false;
    });
  }
  function beginSession(slot, payload) {
    const sess = sessionForSlot(slot);
    sess.id = ++sessionCounter;
    sess.state = "buffered";
    sess.ended = false;
    sess.text = payload.text || "";
    sess.audio = payload.audio || null;
    sess.audioUrl = payload.audioUrl || null;
    sess.piperData = payload.piperData || null;
    sess.tracker = payload.tracker || null;
    sess.played = !!payload.played;
    sess.canQuit = false;
    sess.loopId = 0;
    sess.highlightWordIndex = -1;
    sess.nodeList = null;
    return sess;
  }
  function markPlaying(sess) {
    if (!sess) return;
    sess.state = "playing";
    sess.ended = false;
    currentSession = sess;
  }
  function markPaused(sess) {
    if (!sess) return;
    sess.state = "paused";
    if (currentSession === sess) currentSession = null;
  }
  function markEnded(sess) {
    if (!sess) return;
    sess.state = "ended";
    sess.ended = true;
    lastPlayedSession = sess;
    if (currentSession === sess) currentSession = null;
  }
  function syncPlayingNodeList() {
    const p = getPlayingSession();
    if (p) p.nodeList = G.LastLinkListArray.slice();
  }
  function resetAudio() {
    G.tailRemapped = false;
    G.finalClipPlaying = false;
    G.audioTracker++;
    for (var i = 0; i < G._audio.length; i++) {
      G._audio[i] = null;
    }
    sessions.forEach((s) => {
      s.state = "idle";
      s.ended = false;
    });
    currentSession = null;
  }
  function SynthesisSpeakMessage(SpeechSynthesisMessage2, fromPlay = false) {
    if (G.serverAddress && G.serverAddress.trim().length > 0) {
      if (G.usePopupServer) {
        let msg = "readx continue playaudiofromserver";
        if (fromPlay) {
          msg = "readx playaudiofromserver";
        }
        let text = SpeechSynthesisMessage2.text;
        G.playingInPopup = true;
        sendMessageToBackground({ msg, playTarget: G.playTarget, useTabInsteadofPopup: G.useTabInsteadofPopup, speakerId: G.speakerId, serverAddress: G.serverAddress, text, originalText: SpeechSynthesisMessage2.text, authKey: G.authKey, voiceHash: G.pitch, myID: G.readx_identification });
      } else {
        G.playingInPopup = false;
        contactServer(SpeechSynthesisMessage2.text).then(() => {
        }).catch((error) => {
          console.error("Error in contactServer:", error);
        });
      }
    } else {
      G.playingInPopup = false;
      if (G.backgroundTts) {
        chrome.runtime.sendMessage({
          type: "BG_SPEAK",
          text: SpeechSynthesisMessage2.text,
          voiceName: SpeechSynthesisMessage2.voice?.name,
          lang: SpeechSynthesisMessage2.lang,
          rate: SpeechSynthesisMessage2.rate
        });
      } else {
        speechSynthesis.speak(SpeechSynthesisMessage2);
      }
    }
  }
  function updateCurrentAudioState() {
    if (G.currentAudio === -1 || G.currentAudio === -2) return;
    G.currentAudio = G.currentAudio === 0 ? 1 : 0;
  }
  function updateNextAudioToPlay() {
    st.nextAudioToPlay = (st.nextAudioToPlay + 1) % 2;
  }
  async function fetchAudioData(text, speakerId, serverAddress, authKey, pitch) {
    const audioData = await requestAudio(text, speakerId, serverAddress, authKey, pitch);
    audioData?.elapsedTime !== void 0 && debugOutput(audioData.elapsedTime + "| CPU: " + audioData?.coresUsed + " cores used | attempts: " + audioData?.attempts, "", "blue");
    if (audioData.audioBytes) {
      console.log("Received audio bytes:", audioData.audioBytes.length, "bytes");
      const uint8Array = new Uint8Array(audioData.audioBytes);
      const blob = new Blob([uint8Array], {
        type: audioData.audioContentType || "audio/mpeg"
      });
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      return {
        audio,
        audioUrl,
        piperData: parsePiperData(audioData.textdata || "", text),
        hasTextData: Boolean(audioData.textdata?.trim())
      };
    }
    return {
      audio: new Audio(audioData.audio),
      piperData: parsePiperData(audioData.textdata || "", text),
      hasTextData: Boolean(audioData.textdata?.trim())
    };
  }
  function handleTimeUpdate(audio, localCurrentAudio) {
    const sess = sessionForSlot(localCurrentAudio);
    const myLoopId = ++sess.loopId;
    if (sess.canQuit != 86) {
      sess.canQuit = false;
    }
    function updateTime() {
      if (myLoopId !== sess.loopId) {
        return;
      }
      if (G.readingFromOCR || sess.canQuit == 86 || sess.canQuit && audio.paused || audio.currentTime >= audio.duration) {
        return;
      }
      if (!audio.paused) {
        try {
          st.IHasBoundryData = true;
          const currentTime = audio.currentTime;
          const piperData = G._audio[localCurrentAudio].piperData;
          let highlightIndex = -1;
          let start = 0;
          if (st.highLightedInx !== -1) {
            const lastHighlightTime = piperData[st.highLightedInx].synthesizedTimeIndex;
            start = currentTime >= lastHighlightTime ? st.highLightedInx : 0;
          }
          for (let i = start; i < piperData.length; i++) {
            if (currentTime >= piperData[i].synthesizedTimeIndex) {
              highlightIndex = i;
            } else {
              break;
            }
          }
          if (st.highLightedInx !== highlightIndex && highlightIndex !== -1) {
            const { charIndex, charLength } = piperData[highlightIndex];
            highlightCurrentText(charIndex, charLength);
            st.highLightedInx = highlightIndex;
          }
        } catch (error) {
          console.log("Timeupdate Error:", error);
        }
        if (sess.canQuit != 86) {
          sess.canQuit = true;
        }
      }
      setTimeout(updateTime, 50);
    }
    updateTime();
  }
  function handleAudioEnd(localCurrentAudio, localNextAudioToPlay, tracker) {
    return () => {
      if (tracker != G.audioTracker) {
        return;
      }
      if (G.finalClipPlaying) {
        markEnded(sessionForSlot(localCurrentAudio));
        cleanupAudio(localCurrentAudio);
        finishPlayback();
        G.lastItemOnPage = -2;
        clickorendHighlightReset();
        highlightOCRSubstring();
        return;
      }
      if (G.currentAudio === -2 || st.repeatOffender === G.currentAudio) {
        clickorendHighlightReset();
        highlightOCRSubstring();
        return;
      }
      markEnded(sessionForSlot(localCurrentAudio));
      cleanupAudio(localCurrentAudio);
      G._audio[localCurrentAudio].audio = null;
      G._audio[localCurrentAudio].audioUrl = null;
      st.repeatOffender = G.currentAudio;
      contactServerHighlight();
      const prevLastList = G.LastLinkListArray.slice();
      if (G.serverAddress?.trim()) G.LastLinkListArray = G.LinkListArray.slice();
      sessionForSlot(localCurrentAudio).nodeList = prevLastList.slice();
      if (G._audio[localNextAudioToPlay]?.played === false) {
        G.fromPopUp = true;
        G.queueTheHighlight = G._audio[localNextAudioToPlay].text;
        playAudioFromServer(G._audio, localNextAudioToPlay);
      } else {
        retryPlayingAudio(localNextAudioToPlay);
      }
    };
  }
  async function handleInitialPlayback(audio, localCurrentAudio, text, piperData, tracker) {
    try {
      if (tracker != G.audioTracker) {
        return;
      }
      await audio.play();
      if (G.canceled == true) {
        audio.pause();
        return;
      }
      G.fromPopUp = true;
      G.queueTheHighlight = text;
      G._audio[localCurrentAudio] = { ...G._audio[localCurrentAudio], played: true };
      G.currentlyPlayingAudio = G._audio[localCurrentAudio];
      G.currentAudio = 1;
      markPlaying(sessionForSlot(localCurrentAudio));
      myOnEnd();
    } catch (error) {
      if (!G.usePopupServer && !G.canceled && tracker == G.audioTracker) {
        G.playTarget = G.popupDirectiveSet ? "popup" : "offscreen";
        G.usePopupServer = true;
        G.playingInPopup = true;
        st.pendingText = null;
        SynthesisSpeakMessage(SpeechSynthesisMessage, true);
      }
      throw error;
    }
  }
  async function contactServer(text) {
    if (st.audioFetchPromise) {
      st.pendingText = text;
      return;
    }
    const tracker = G.audioTracker;
    st.audioFetchStatus = -1;
    updateCurrentAudioState();
    const localCurrentAudio = st.nextAudioToPlay;
    updateNextAudioToPlay();
    const localNextAudioToPlay = st.nextAudioToPlay;
    try {
      G.richCaretIndexArray.push(G.richCaretIndex);
      if (tracker != G.audioTracker) {
        return;
      }
      st.audioFetchPromise = fetchAudioData(text, G.speakerId, G.serverAddress, G.authKey, G.pitch);
      const { audio, piperData, hasTextData } = await st.audioFetchPromise;
      if (tracker != G.audioTracker) {
        return;
      }
      G._audio[localCurrentAudio] = {
        audio,
        tracker,
        played: false,
        text,
        piperData
      };
      beginSession(localCurrentAudio, { audio, piperData, text, tracker, played: false });
      if (hasTextData && G.currentAudio != -1) {
        handleTimeUpdate(audio, localCurrentAudio);
      }
      audio.addEventListener("play", function() {
        if (sessionForSlot(localCurrentAudio).canQuit == true) {
          handleTimeUpdate(audio, localCurrentAudio);
        }
      });
      audio.onended = handleAudioEnd(localCurrentAudio, localNextAudioToPlay, tracker);
      if (G.currentAudio === -1) {
        try {
          await handleInitialPlayback(audio, localCurrentAudio, text, piperData, tracker);
          if (hasTextData) {
            handleTimeUpdate(audio, localCurrentAudio);
          }
        } catch {
          return;
        }
      } else {
        st.audioFetchStatus = 1;
      }
    } catch (error) {
      if (G.serverAddress && G.serverAddress.trim().toLowerCase() == "piper") {
        console.error("Piper Contact Error:", error);
      } else {
        if (G._audio && G._audio[0] && G._audio[0].audio) {
          G._audio[0].audio.onended = () => pause();
        }
        if (G._audio && G._audio[1] && G._audio[1].audio) {
          G._audio[1].audio.onended = () => pause();
        }
        console.error("Server Contact Error:", error);
      }
    } finally {
      st.audioFetchPromise = null;
      if (st.pendingText) {
        const next = st.pendingText;
        st.pendingText = null;
        contactServer(next);
      }
    }
  }
  async function requestAudio(text, speakerId, serverAddress, authKey, pitch) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: "fetchAudio", text, speakerId, serverAddress, authKey, pitch },
        (response) => {
          if (chrome.runtime.lastError) {
            return reject(new Error(chrome.runtime.lastError));
          }
          if (!response) {
            return reject(new Error("No response from background script"));
          }
          if (response.error) {
            return reject(new Error(response.error));
          }
          resolve(response);
        }
      );
    });
  }
  function retryPlayingAudio(localNextAudioToPlay) {
    const interval2 = setInterval(() => {
      if (getCurrentAudioState() != -2 && G._audio[localNextAudioToPlay] && G._audio[localNextAudioToPlay]?.played == false) {
        G.fromPopUp = true;
        highlightFromPlayAudio(G._audio[localNextAudioToPlay].text);
        playAudioFromServer(G._audio, localNextAudioToPlay, interval2);
        st.retryPlayingAttempts = 0;
        return;
      }
      st.retryPlayingAttempts++;
      if (st.retryPlayingAttempts >= st.maxAttempts || getCurrentAudioState() == -2) {
        clearInterval(interval2);
        clickorendHighlightReset();
        st.retryPlayingAttempts = 0;
        console.log("Max attempts reached.");
      }
    }, 500);
  }
  function getCurrentAudioState(modify = false) {
    if (G.lastItemOnPage > 0) {
      let tmp = G.lastItemOnPage;
      modify && (G.lastItemOnPage = -2);
      return tmp;
    }
    return G.currentAudio;
  }
  function playAudioFromServer(_audio, localNextAudioToPlay, interval2 = null) {
    if (getCurrentAudioState(true) !== -2) {
      _audio[localNextAudioToPlay].played = true;
      const audioObj = _audio[localNextAudioToPlay].audio;
      setTimeout(async () => {
        try {
          await audioObj.play();
          if (G.canceled == true) {
            audioObj.pause();
            return;
          }
          clearInterval(interval2);
          G.currentlyPlayingAudio = G._audio[localNextAudioToPlay];
          markPlaying(sessionForSlot(localNextAudioToPlay));
          G.richCaretIndexArray.shift();
          setTimeout(() => {
            myOnEnd();
          }, 10);
        } catch (err) {
          console.log("Audio failed to play:", err, audioObj.src);
        }
      }, 10);
    }
  }
  function pause() {
    let canceledCpy = G.canceled !== true;
    G.canceled = true;
    if (st.allSelectedNodes && st.allSelectedNodes.length > 0) {
      addDialogToNode(st.allSelectedNodes[st.allSelectedNodes.length - 1].dom);
    } else if (G.lastDoc != null) {
      addDialogToNode(G.lastDoc);
    }
    bookmarkPauseLocation();
    stopOrPauseSynthesis();
    markPaused(getPlayingSession());
    if (G.usePopupServer) {
      canceledCpy && updatePauseLogic() && sendMessageToBackground("paused from pause");
    } else {
      canceledCpy && updatePauseLogic() && sendMessageToBackground("paused");
    }
  }
  function clearAlldescendants() {
    G.alldescendants = [];
  }
  function updatePauseLogic() {
    G.lastItemOnPage == -2 && (sessions[0].canQuit = 86);
    G.lastItemOnPage == -2 && (sessions[1].canQuit = 86);
    window.onbeforeunload = null;
    if (G.trackChanges) {
      contentObserver.disconnect();
    }
    return true;
  }
  function togglePlayButton() {
    let _readingFromOCR = G.readingFromOCR;
    var selected = hasSelection();
    G.readingFromOCR = _readingFromOCR;
    clearSelection();
    if (G.canceled == true) {
      if (G.tailRemapped && !selected) {
        G.tailRemapped = false;
        G.richCaretIndex = G.playToggleCharIndex;
        playAfterOptionsUpdate();
        return;
      }
      if (!selected && G.serverAddress && G.serverAddress.trim().length > 0) {
        if (G.currentAudio == -2 && G.x?.trim() == "") {
          pause();
          removeMultipleNodeHilights();
          return;
        }
        if (!G.docsFirstChild) {
          G.richCaretIndex = 0;
        }
        let canJustToggle = false;
        for (var i = 0; i < G.alldescendants.length; i++) {
          if (G.lastParagraphs[G.lastParagraphs.length - 1] === G.alldescendants[i]) {
            canJustToggle = true;
          }
        }
        if (canJustToggle && G.x != null) {
          G.richCaretIndex = G.playToggleCharIndex + G.lastParagraphcharIndex;
          readText();
        } else {
          if (G.x != null) {
            G.richCaretIndex = G.playToggleCharIndexNoToggle;
            G.playToggleCharIndexNoToggle = 0;
            G.lastParagraphcharIndex = 0;
            G.playToggleCharIndex = 0;
            G.resumeFromTarget = G._ultra_index - 500 > 0 ? G._ultra_index - 500 : 0;
            G._ultra_index = 0;
            playAfterOptionsUpdate();
          } else {
            G.richCaretIndex = 0;
            G.playToggleCharIndexNoToggle = 0;
            G.lastParagraphcharIndex = 0;
            G.playToggleCharIndex = 0;
            playAfterOptionsUpdate();
          }
        }
      } else if (G.docsFirstChild && G.x == null && G._ultrafast && G._ultra_index != 0) {
        playAfterOptionsUpdate();
      } else {
        readText();
      }
    } else {
      pause();
    }
  }
  function playPauseAudioToggle() {
    const [first, second] = G._audio;
    let current = null;
    if (first?.audio != null && first?.played && !second?.played) {
      current = first.audio;
    } else if (second?.audio != null && !first?.played && second?.played) {
      current = second.audio;
    } else {
      if (first?.played && second?.played) {
        current = first?.audio == null ? second.audio : first.audio;
      } else {
        current = null;
      }
    }
    const isPlaying = current && current.paused;
    if (current?.src && current.readyState > 0) {
      current.paused ? current.play().catch(() => {
      }) : current.pause();
    }
    return { isPlaying: isPlaying && current };
  }

  // src/selectionmask.js
  function scrubClasses(classString) {
    if (!classString) return "";
    return classString.split(/\s+/).filter(
      (cls) => !cls.includes(":") && // remove all variant/pseudo/responsive classes
      cls.length > 0
      // ignore empty strings
    ).join(".");
  }
  function mouselistener(e) {
    if (e.type === "touchmove") {
      const touch = e.touches[0];
      applyMask(verifyTarget({ x: touch.clientX, y: touch.clientY }), touch.clientY);
    } else {
      applyMask(verifyTarget(e), e.y);
    }
  }
  function verifyTarget(e) {
    var tar1 = document.elementsFromPoint(e.x, e.y);
    var target = tar1[0];
    for (let i = 0; i < tar1.length; i++) {
      if (tar1[i].className != null && tar1[i].className != "highlight-wrap" && tar1[i].className != "") {
        target = tar1[i];
        break;
      }
    }
    return target;
  }
  function applyMask(target, y_cord) {
    if (!target || !(target instanceof Element)) return;
    let valid = true;
    if (document.getElementsByClassName("highlight-wrap").length > 0) {
      valid = resizeMask(target, y_cord);
    } else {
      createMask(target);
    }
    if (!valid) {
      return;
    }
    var hObj = document.getElementsByClassName("highlight-wrap")[0];
    let foundIt = document.getElementsByClassName(target.className)[0] == target;
    if (G.requestType == 0 && (target.className == "" || foundIt == false) || G.requestType == 1 && CheckHref(target).href == void 0) {
      hObj.style.backgroundColor = "#FF0000";
    } else {
      hObj.style.backgroundColor = "#205081";
    }
  }
  function resizeMask(target, y_cord) {
    if (target && target.getBoundingClientRect() !== void 0) {
      var rect = target.getBoundingClientRect();
      var hObj = document.getElementsByClassName("highlight-wrap")[0];
      hObj.style.top = rect.top + "px";
      hObj.style.width = rect.width + "px";
      hObj.style.height = rect.height + "px";
      hObj.style.left = rect.left + "px";
      let infoBox = document.getElementById("MaskInfoBox");
      if (target) {
        infoBox.style.left = rect.left + "px";
        let newTop = y_cord;
        if (newTop < rect.top) {
          newTop = rect.top;
        } else if (newTop + infoBox.offsetHeight > rect.top + rect.height) {
          newTop = rect.top + rect.height - infoBox.offsetHeight;
        }
        infoBox.style.top = newTop + "px";
        const className = target.getAttribute("class") || "no class";
        if (G.requestType == 0) {
          infoBox.textContent = `Class: ${className}`;
        } else {
          infoBox.textContent = `Class: ${className} Text: ${target.innerText && target.innerText.length > 20 ? target.innerText.substring(0, 20) + "..." : target.innerText}`;
        }
      }
      return true;
    }
    return false;
  }
  function createMask(target) {
    var rect = target.getBoundingClientRect();
    var hObj = document.createElement("div");
    hObj.className = "highlight-wrap";
    hObj.style.position = "fixed";
    hObj.style.top = rect.top + "px";
    hObj.style.width = rect.width + "px";
    hObj.style.height = rect.height + "px";
    hObj.style.left = rect.left + "px";
    hObj.style.backgroundColor = "#205081";
    hObj.style.opacity = "0.5";
    hObj.style.cursor = "default";
    hObj.style.zIndex = "9000000";
    document.body.appendChild(hObj);
    var infoBox = document.createElement("div");
    infoBox.id = "MaskInfoBox";
    infoBox.className = "highlight-wrap";
    infoBox.style.position = "fixed";
    infoBox.style.left = rect.left + "px";
    infoBox.style.top = rect.top + "px";
    infoBox.style.backgroundColor = "black";
    infoBox.style.opacity = "1.0";
    infoBox.style.color = "yellow";
    infoBox.style.padding = "5px";
    infoBox.style.fontSize = "14px";
    infoBox.style.maxWidth = "100%";
    infoBox.style.overflow = "hidden";
    infoBox.style.textOverflow = "ellipsis";
    infoBox.style.zIndex = "8000000";
    document.body.appendChild(infoBox);
    hObj.addEventListener("click", function(e) {
      var tar1 = verifyTarget(e);
      if (G.requestType == 0) {
        saveSpaceToPlayselection(tar1.getAttribute("class"));
      } else if (G.requestType == 1) {
        saveAutoPlayselection(tar1.getAttribute("class"), tar1.innerText, tar1);
      }
      window.removeEventListener("mousemove", mouselistener);
      window.removeEventListener("touchmove", mouselistener);
      clearMasks();
      return false;
    });
  }
  function saveSpaceToPlayselection(value) {
    chrome.storage.local.get(
      {
        spacetoplay: ""
      },
      function(data) {
        let str = window.location.href;
        let regex = /.*?\w+\//;
        let myUrl = str.match(regex);
        var regEx = new RegExp("\n?" + myUrl + "=>.*", "ig");
        let spacetoplay = data.spacetoplay;
        spacetoplay = spacetoplay.replace(regEx, "");
        spacetoplay += "\n" + myUrl + "=>" + value;
        spacetoplay = spacetoplay.trim();
        chrome.storage.local.set({
          spacetoplay
        });
      }
    );
  }
  function saveAutoPlayselection(value, v2, tar1) {
    if (v2 == void 0) {
      alert("The element\n" + value + "\nis not a valid choice");
      return;
    }
    v2 = v2.trim().replace(/\s+/g, " ");
    if (v2.length > 30) {
      v2 = v2.substring(0, 30);
    }
    let str = window.location.href;
    let totalHref = "";
    let myUrl = str;
    let additionalValue = "";
    let regex = /.*?\w+\//;
    let firstPartOfmyUrl = str.match(regex) + "";
    let btnArr = [];
    try {
      btnArr = document.querySelectorAll("." + value.replace(/ /g, "."));
    } catch (e) {
      let check = CheckHref(tar1.closest("a") || tar1);
      totalHref = check.href;
      additionalValue = check.value;
    }
    for (let i = 0; i < btnArr.length; i++) {
      let btnText = btnArr[i].innerText.trim().replace(/\s+/g, " ");
      if (v2 == void 0 || v2.trim().indexOf(btnText) >= 0) {
        let check = CheckHref(btnArr[i]);
        totalHref = check.href;
        additionalValue = check.value;
        break;
      }
    }
    if (totalHref != void 0 && totalHref.length > 0 && totalHref.indexOf(firstPartOfmyUrl) == 0) {
      let j = firstPartOfmyUrl.length;
      for (let i = firstPartOfmyUrl.length; i < str.length && i < totalHref.length; i++) {
        if (str[i] != totalHref[i]) {
          break;
        } else if (str[i] == "/") {
          j = i + 1;
        }
        myUrl = str.substring(0, j);
      }
    } else {
      myUrl = str;
      alert("URL not found in \n" + value);
      return;
    }
    if (myUrl == str) {
      alert("URL did not match current page url template\n\n" + totalHref);
      return;
    }
    chrome.storage.local.get(
      {
        autoplay: ""
      },
      function(data) {
        var regEx = new RegExp("\n?" + myUrl + "=>.*", "ig");
        let autoplay = data.autoplay;
        autoplay = autoplay.replace(regEx, "");
        autoplay += "\n" + myUrl + "=>." + scrubClasses(value) + additionalValue + "=>" + v2;
        autoplay = autoplay.trim();
        chrome.storage.local.set({
          autoplay
        });
      }
    );
  }
  function isString(value) {
    return typeof value === "string" || value instanceof String;
  }
  function CheckHref(el2) {
    if (el2.href != void 0 || el2.href != null) {
      if (isString(el2.href)) {
        return { value: "", href: el2.href };
      } else {
        return { value: "", href: void 0 };
      }
    }
    if (el2.href == void 0 && el2.children.length > 0) {
      for (let i = 0; i < el2.children.length; i++) {
        if (el2.children[i].href != void 0) {
          if (isString(el2.children[i].href)) {
            return {
              value: " :nth-child(" + (i + 1) + ")",
              href: el2.children[i].href
            };
          } else {
            return { value: " :nth-child(" + (i + 1) + ")", href: void 0 };
          }
        }
      }
    }
    return { value: "", href: "" };
  }
  function clearMasks() {
    var hwrappersLength = document.getElementsByClassName("highlight-wrap").length;
    var hwrappers = document.getElementsByClassName("highlight-wrap");
    if (hwrappersLength > 0) {
      for (var i = hwrappersLength - 1; i >= 0; i--) {
        hwrappers[i].remove();
      }
    }
  }

  // src/messaging.js
  function handleRuntimeMessage(request, sender, sendResponse) {
    if (request?.type == "CAPTURE_VISIBLE" || request?.type == "APPEND_TEXT" || request?.type == "OCR_RESULT_INTERNAL") {
      return;
    }
    if (request.action === "getSelection") {
      const selection = window.getSelection().toString();
      if (selection.trim() !== "") {
        sendResponse({ text: selection });
      }
      return true;
    }
    if (request?.action == "togglePlay") {
      if (hasSelection()) {
        initSpeecCircle(true);
        sendClick(null, window.getSelection().anchorNode.parentNode);
      }
      return;
    }
    if (request.toSay == "readx tts failed") {
      pause();
      return;
    }
    if (request.toSay == "readx popup closed") {
      if (G.playingInPopup) {
        pause();
      }
      return;
    }
    if (request.toSay == "readx clickorendHighlightReset") {
      clickorendHighlightReset();
      return;
    }
    if (request.toSay == "readx highlight") {
      contactServerHighlight();
      return;
    }
    if (request.toSay?.note == "highlightCurrentText") {
      let passedID = request.toSay?.data?.greeting?.myID;
      if (G.canceled == false || passedID && G.readx_identification == passedID) {
        st.popUpHasBoundryData = true;
        let data = request.toSay?.data.greeting;
        highlightCurrentText(data.charIndex, data.charLength);
      }
      return;
    }
    if (request.toSay?.note == "parseMyData") {
      if (G.canceled == false && G.x !== void 0 && G.x !== "") {
        let data = request.toSay?.data;
        let result = parsePiperData(data.errorData, data.text);
        setTimeout(() => {
          sendMessageToBackground({ msg: "myparsedData", result, localCurrentAudio: data.localCurrentAudio });
        }, 100);
      }
      return;
    }
    if (request.toSay?.note == "readx highlightFromPlayAudio") {
      let passedID = request.toSay?.text?.myID;
      if (passedID && G.readx_identification == passedID) {
        if (request.toSay?.text?.urgent == true) {
          G.fromPopUp = true;
          highlightFromPlayAudio(request.toSay?.text.value);
        } else {
          G.fromPopUp = true;
          G.queueTheHighlight = request.toSay?.text.value;
        }
      }
      return;
    }
    if (request.toSay == "on end") {
      myOnEnd();
      return;
    }
    if (request.onBoundary != null) {
      if (G.canceled == false) {
        let vars = request.onBoundary.split(" ");
        myOnBoundary({
          charIndex: parseInt(vars[0]),
          charLength: parseInt(vars[1])
        });
      }
      return;
    }
    let requestmsg = request?.greeting;
    if (typeof requestmsg !== "string") {
      return;
    }
    if (requestmsg && requestmsg.match(/\[url\]=>/gim)) {
      let tmp = request.greeting.split("[url]=>");
      requestmsg = tmp[0];
      G._currentURL = tmp[1];
    }
    if (requestmsg == "update") {
      if (updating == 0) {
        loadDelayedPresets();
      }
      sendResponse(true);
    } else if (requestmsg.match(/readx extramessage/gim)) {
      handleExtraMessage(requestmsg);
    } else if (requestmsg == "update readx") {
      loadPresets();
    } else if (requestmsg === "readx save update") {
      if (/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
        loadPresets();
      }
    } else if (requestmsg.match(/to content readx ocrtoggle/gim)) {
      const fromMobile = /mobile/i.test(requestmsg);
      console.log("from mob: " + fromMobile);
      if (!inIframe()) {
        showOCRreader(fromMobile);
      }
      return;
    } else if (requestmsg.match(/readx select/gim)) {
      if (!inIframe()) {
        if (/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
          return;
        }
        if (requestmsg.match(/spacetoplay/gim)) {
          G.requestType = 0;
        } else if (requestmsg.match(/autoplay/gim)) {
          G.requestType = 1;
        }
        if (requestmsg.match(/nothing/gim)) {
          window.removeEventListener("mousemove", mouselistener);
          window.removeEventListener("touchmove", mouselistener);
          clearMasks();
        } else {
          window.addEventListener("mousemove", mouselistener);
          window.addEventListener("touchmove", mouselistener);
        }
      }
    } else if (requestmsg == "play-selection") {
      if (hasSelection()) {
        sendClick(null, window.getSelection().anchorNode.parentNode);
      }
    } else if (requestmsg == "it's on") {
      if (st.firstCallFromLoaded == false) {
        st.firstCallFromLoaded = true;
      }
      loadPresets();
      st.extentionIsOn = true;
      st.addonisEnabled = true;
    } else if (requestmsg == "it's off") {
      st.extentionIsOn = false;
      hideElement(st.speechCircle);
      hideOCRElement();
    } else if (requestmsg == "off was pressed") {
      st.extentionIsOn = false;
      hideElement(st.speechCircle);
      hideOCRElement();
    } else if (requestmsg == "on was pressed") {
      chrome.storage.local.get({ slideValue: false }, function(items) {
        if (items.slideValue == true) {
          showElement(st.speechCircle);
        }
        showOCRElement();
      });
      if (inIframe()) {
        document.addEventListener("click", clickHandler);
        document.addEventListener("dblclick", clickHandler);
      }
      st.extentionIsOn = true;
    } else {
    }
  }
  function handleExtraMessage(requestmsg) {
    var id = /(?<=<id:>)\d+/;
    let passedValue = requestmsg.match(id);
    if (passedValue && passedValue[0] != G.myHandle) {
      return;
    }
    var resumeFrom = /(?<=<words:>).+/;
    let resumeStr = requestmsg.match(resumeFrom);
    var reg = null;
    if (resumeStr) {
      reg = new RegExp(resumeStr[0], "gmi");
    }
    if (G.canceled == true && (passedValue && reg || G._ultra_descendants.length == 0)) {
      removeMultipleNodeHilights();
      G.alldescendants = [];
      setTargetBufferVariables();
    }
    let wholeStr = "";
    for (let i = 0; i < G._ultra_descendants.length; i++) {
      if (checkAllParents(G._ultra_descendants[i])) {
        continue;
      }
      if (!passedValue) {
        let tmpStr = G._ultra_descendants[i].nodeValue;
        if (trimmer(tmpStr).length > 0) {
          wholeStr += tmpStr.trim() + " ";
          wholeStr = wholeStr.replace(/\s{2,}/g, " ");
          if (wholeStr.length > 300) {
            i = G._ultra_descendants.length + 1;
          }
        }
      }
      if (passedValue && passedValue[0] == G.myHandle) {
        if (resumeStr && reg) {
          if (G._ultra_descendants[i].nodeValue != null && G._ultra_descendants[i].nodeValue.match(reg)) {
            processClickEventFromMessage(i, false);
            return;
          }
        } else {
          processClickEventFromMessage(i, true);
          return;
        }
      }
    }
    if (resumeStr && reg && G.canceled == false) {
      processClickEventFromMessage(null, true);
    }
    wholeStr = wholeStr.replace(/\s{2,}/g, " ");
    if (!passedValue && wholeStr.trim().length > 40) {
      if (!/(G.ocr-index|readme|reformat)\.html([?#].*)?$/.test(window.location.href)) {
        if (G.myHandle == null) {
          G.myHandle = randomNumber();
        }
        let msg = "ID: " + G.myHandle + "\n" + wholeStr.trim();
        sendMessageToBackground("readx replytoextramessage" + msg + "\n");
      }
    }
  }

  // src/content.js
  if (/Edg/.test(navigator.userAgent)) {
    G._maximumChars = 700;
    G.isEdge = true;
  }
  SpeechSynthesisMessage.onend = function(event) {
    setTimeout(() => {
      myOnEnd(event);
    }, 10);
  };
  SpeechSynthesisMessage.onerror = (event) => {
    console.log(`Error: ${event.error}`);
    if (G.canceled || event.error === "canceled" || event.error === "interrupted") return;
    G.backgroundTts = true;
    SynthesisSpeakMessage(SpeechSynthesisMessage, true);
  };
  SpeechSynthesisMessage.onboundary = function(event) {
    if (event.name == "word") {
      myOnBoundary(event);
    }
  };
  document.addEventListener("click", clickHandler);
  document.addEventListener("dblclick", clickHandler);
  document.addEventListener("mousedown", (e) => {
    st.xloc = e.pageX;
    st.yloc = e.pageY;
  });
  speechSynthesis.onvoiceschanged = updatevoices;
  chrome.runtime.onMessage.addListener(handleRuntimeMessage);
  window.reloadBookmark = reloadBookmark;
  window.ReadXG = G;
  window.ReadXsendMessageToBackground = sendMessageToBackground;
  justLoaded();
})();
