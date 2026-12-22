export var SpeechSynthesisMessage = new SpeechSynthesisUtterance();

export var voices = speechSynthesis.getVoices();

export function refreshVoices() {
  voices = speechSynthesis.getVoices();
  return voices;
}

export var elements;

export var updating = 0;

export const st = {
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
  speechCircle: undefined,
  replaceLen: null,
  firstCallFromLoaded: false,
  drag: null
};
