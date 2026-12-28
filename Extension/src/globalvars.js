
export const G = {

    alldescendants:[],
    currentlyPlayingAudio:null,
    audioTracker:0,

    totalReadStrLen:0,
    lastReadstr:"",

    currentAudio:-1,

    bookmarkString:"",
    pressedOnBookmarkOrPlay:false,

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
    autoHideIndicator: undefined,
    debugging: false,
    x: undefined,
    spanx: undefined,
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
    doc: undefined,
    substringLocation: 0,
    whereDidweResume: undefined,
    lastHilight: -1,

    spanidOfAlldescendants: undefined,
    alldescendantsToSpanid: undefined,

    Mydialog: undefined,
    currentVoice: 2,
    voiceName: "Microsoft Aria Online",
    NotOnboundary: false,

    isEdge: false,
    _maximumChars: 250,

    px: undefined,
    py: undefined,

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
    spaceAlternative: "\u0002",
    NullSpaceAlternative: "",
    autoscroll: true,
    rescan: false,

    startTimer: undefined,
    startedReadingIndex: undefined,
    originalTitle: "",

    tooBig: false,
    scrollLocation: null,

    resumeFromTarget: 0,

    _curentTarget: undefined,
    _brandNew: true,
    _ultrafast: true,
    _ultra_Xstr: "",
    _ultra_descendants: [],
    _ultra_index: 0,
    _ultra_lastRect: null,
    _ultra_lastRectNode: null,
    _globalLinkedList: null,
    _globalLinkedListChildren: [],
    _allDescendantsCounter: undefined,

    _mapping_xLength: false,
    _ultra_xLength: 0,
    _ultra_xLengthBuffer: 0,
    _ultra_xLengthRead: 0,
    _ultra_Loops: 0,

    myHilightSpan: undefined,
    childsNodeValue: undefined,
    docsFirstChild: undefined,
    lastDoc: undefined,
    oldBoundIndex: undefined,
    MylinkedList: undefined,
    nullOtterance: "",
    applyVoiceOtterance: "",
    lastIndexOfNU: 0,
    lastCharIndexOfNU: 0,
    ultraFastOtterance: "",

    rightOffset: 0,

    lastCurrent: undefined,
    lastCurrentIndex: 0,

    yellowHighlightOnly: true,
    highlightColor: "yellow",
    myBackgroundColor: "#AECBFA",
    useDoubleClick: true,
    iframeDisabled: 0,
    _currentURL: undefined,

    outputOriginalText: false,
    outputWhatIsBeingRead: false,

    wordsToNodes: undefined,
    nodesToWords: undefined,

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

    blnFromPlay: undefined,

    LastLinkListArray: [],
    lastBeforeLastoffset: 0,
    lastRealIndex: 0,

    allowEditableScan: true,
    unified_emoji_ranges: ["[\ud800-\udbff]", "[\udc00-\udfff]"],

    replaceDictionary: {
        "[\u0300-\u036f]": "",
        "[\u201C\u201D]": '"'
    },

    lastReplaceDictionaryStr: "",
    lastEraseDictionary: "",

    eraseDictionary: {},
    autoPlayList: {},
    domain: undefined,

    oncePerPage: false,
    nextTrigger: "",
    nextTriggerText: "",
    autoReadContainer: null,

    overflowArray: [],

    requestType: 0,
    urlDataArray: [],

    EngVoicesArr: [],
    pitch: 1,

    attributeName: undefined,
    attributeValue: undefined,
    removeNickNames: undefined,

    listOfVoices: "united states|new zealand|canda|united kingdom|australia|south africa",
    listOfLocales: "english",

    constantlyChangingContent: false,
    fromEnd: false,

    innerElements: [],
    delayedClickPressed: false,

    rerender: undefined,
    renderStart: undefined,
    renderEnd: undefined,

    allowSVG: false,
    readAriaHidden: false,
    treatSpanAsDiv: false,

    myHandle: null,

    emergencyRescanEnabled: false,
    hasGoogleOrMobileWordBoundaryData: false,

    ocr: undefined,
    readingFromOCR: false,
    ocrHasBoundaryData: false,

    numberWordRegex: /\b[\p{L}\p{N}.,_-]*\p{N}[\p{L}\p{N}.,_-]*\b/gu
};
