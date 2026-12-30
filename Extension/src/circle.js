import {
    st,
    refreshVoices,
} from './contentstate.js';

import {
    G
} from './globalvars.js';

import {
    inIframe,
    regexEscape,
    trimmer
} from './helpers.js';


import {
    getBookmarkFromStorage
} from './storage.js';

import {
    DragElement
} from './dragula.js';

import {
    hasSelection,
    sendClick
} from './click.js';

import {
    showOCRreader
} from './ocrgate.js';

import {
    togglePlayButton
} from './audio.js';

import {
    loadPresets
} from './presets.js';


export function changeSpeechCircleColor() {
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
      setTimeout(function () {
        animateCountdown(3000 / 1000 - 0.15);
      }, 150);
    }
  } catch (Ex) {
    console.log(Ex);
  }
}

export function addDialogToNode(node) {
  if (st.supressDialog || !(node instanceof HTMLElement)) {
    return;
  }

  try {
    const settingsButton = document.createElement("button");
    settingsButton.type = "button"; // don't submit a surrounding form
    settingsButton.textContent = "...";

    let dialog = null;
    settingsButton.addEventListener("click", event => {
      try {
        if (!dialog?.isConnected) {
          dialog = createDialog();
          node.appendChild(dialog);
        }
        G.Mydialog = dialog; // point at this node's dialog before opening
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

  form.append("Change Voice", document.createElement("p"), selectList,
    document.createElement("p"), speedInput, speedLabel, menu);
  dialog.appendChild(form);

  dialog.addEventListener("close", () => {
    st.dialogIsOpen = false;
    dialog.remove(); // rebuilt with current settings on the next click
    if (dialog.returnValue !== "ok") return;

    G.speechRate = speedInput.value / 100;
    const update = { voiceSeed: Number(speedInput.value) };

    const option = selectList.selectedOptions[0];
    if (option) {
      update.voiceName = regexEscape(option.text);
      update.voiceIndex = option.value;
      chrome.runtime.sendMessage({
        type: "setCondition",
        value: option.text.includes("WebGPU") || option.text.startsWith("Remote")
      });
    }

    // loadPresets sets serverAddress, speakerId, authKey and readWholeParagraphs
    chrome.storage.local.set(update, loadPresets);
  });

  populateVoices(selectList);
  return dialog;
}

// Remote and downloaded Piper voices first, then system voices.
// Option values use the same numbering as the popup.
function populateVoices(selectList) {
  chrome.storage.local.get({ onnxVoiceList: [] }, async ({ onnxVoiceList }) => {
    const heartCached = await chrome.runtime.sendMessage({ type: "isHeartCached" }).catch(() => false);

    const current = G.voiceName.replace(/\\/g, "").trim();
    const names = [
      ...onnxVoiceList.map(v => v.voiceName),
      ...refreshVoices().map(v => v.name)
    ];
    let selected = names.indexOf(current);
    if (selected < 0) selected = names.findIndex(n => n.includes(current));

    const voicelen = onnxVoiceList.length;
    names.forEach((name, i) => {
      if (i < voicelen &&
          !name.startsWith("Remote -") &&
          onnxVoiceList[i].needsDownload &&
          !(heartCached && name === "Onnx - Af heart WASM (beta)")) return;
      selectList.add(new Option(name, i, false, i === selected));
    });
  });
}

export function openDialog(e) {
  e.preventDefault();
  if (G.Mydialog != null) {
    st.dialogIsOpen = true;
    e.target.blur();
    G.Mydialog.showModal();
  }
}



export function showElement(element) {
  /*console.log( "show element ");*/
  if (element && element.style) {
    element.style.visibility = "visible";
    document.body.append(element);

    newDrag();
    st.drag?.dragElement(st.speechCircle)
  }
}

export function showOCRElement(){
  if( !inIframe() && G.ocr && G.ocr.visible == false && G.ocr.wasHidden ){
    G.ocr.toggle();
  }
}

export function hideElement(element ) {
  /*console.log( "hide element ");*/
  if (element && element.style) {
    element.style.visibility = "hidden";
    if (document.body.contains(element)) {
      document.body.removeChild(element);
    }
  }
}

export function hideOCRElement(){
  if( !inIframe() && G.ocr && G.ocr.visible == true ){
    G.ocr.hide();
  }
}

export class AutoHideIndicator {
  constructor(selector, timeout = 3000) {
    this.speechCircle = st.speechCircle;
    this.timeout = timeout;
    this.timeoutId = null;
    this.isHidden = false;
    this.isInIframe = inIframe();

    this.peaked = false;
    this.speechCircleMoved = false;

    this.buffer = 50;
    this.lastCheckTime = 0;
    this.throttleInterval = 250; // ~60fps

    this.handleMouseMove = this.handleMouseMove.bind(this);
  }

  hideIndicator() {
    if (this.speechCircle && !this.isHidden) {
      //this.speechCircle.style.opacity = '0';
      this.fadeOut(this.speechCircle, 0.5, "0" );
      this.speechCircle.style.pointerEvents = 'none';
      this.isHidden = true;
    }
  }

  checkIfOn() {
    chrome.storage.local.get({ onOff: "on" }, (data) => {
      if (data.onOff === "on") {
        if (st.speechCircle) {
          this.showIndicator();  // This should now reference the correct `this`
        }
      }
    });
  }

  fadeOut(element, duration, opacity) {
      // Set the transition dynamically
      element.style.transition = "opacity " + duration + "s ease-in-out";
      element.style.opacity = opacity; // Start the fade-out

      setTimeout(() => {
        element.style.transition = '';
        this.speechCircle.style.opacity = '0';
        this.isHidden = true;
    }, 600); // Small delay to allow the browser to process the change

  }

  fadeIn(element, duration, opacity) {
    // Set the transition dynamically
    element.style.transition = "opacity " + duration + "s ease-in-out";
    element.style.opacity = opacity; // Start the fade-out
  }

  showIndicator() {
    if (this.speechCircle) {
      if (this.isHidden) {
        if (this.isInIframe) {
          //this.speechCircle.style.opacity = '0.1';
          this.fadeIn(this.speechCircle, 0.5, "0.1"  );
        }else{
          //this.speechCircle.style.opacity = '0.5';
          this.fadeIn(this.speechCircle, 0.5, "0.5"  );
        }
        this.speechCircle.style.pointerEvents = 'auto';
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

    if (this.isInIframe && (this.peaked == false || this.speechCircleMoved == true) ) {
      this.peaked = true;
      this.showIndicator();
      return;
    }

    // Cache rectangle calculations
    const rect = this.speechCircle.getBoundingClientRect();
    const { clientX: mouseX, clientY: mouseY } = event;

    // Check boundaries with buffer
    if (mouseX >= rect.left - this.buffer &&
        mouseX <= rect.right + this.buffer &&
        mouseY >= rect.top - this.buffer &&
        mouseY <= rect.bottom + this.buffer) {
      this.showIndicator();
    }
  }


  start() {
    this.checkIfOn();
    document.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    this.resetTimer(); // Start the timer immediately
  }

  stop() {
    document.removeEventListener('mousemove', this.handleMouseMove);
    clearTimeout(this.timeoutId);
  }
}

export function isPhoneOrTablet() {
  const ua = navigator.userAgent;
  return /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
}

export class MobileScrollHider {
  constructor(timeout = 3e3) {
    this.timeout = timeout;
    this.timeoutId = null;
    this.started = false;
    this.atTop = true;
    this.touching = false;
    this.threshold = 5;
    this.lastPositions = new WeakMap();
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
    // ignore small inner scrollers such as text boxes, menus and carousels
    if (target !== page && target.clientHeight < window.innerHeight / 2) return;
    // clamp so the rubber-band bounce at either end is not read as a scroll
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
}

export function getIframeSize() {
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

export function initSpeecCircle( hasspeechCircle, items ){

  G.hasspeechCircle = hasspeechCircle;

  if( !items){
    items = st.local_items;
    items.slideValue = hasspeechCircle;
  }else{
    st.local_items = items; 
  }

  if (st.speechCircle && hasspeechCircle && st.speechCircle.style) {
    st.speechCircle.style.visibility = "visible";
    st.speechCircle.style.lineHeight = items.dragsizeValue + "px";
    st.speechCircle.style.height = items.dragsizeValue + "px";
    st.speechCircle.style.width = items.dragsizeValue + "px";
    G.dragsizeValue = parseInt(items.dragsizeValue);
    if (!inIframe() || (inIframe() && document.body && document.body.children.length > 1)) {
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
      }else if( (inIframe() && document.body && document.body.children.length > 1) ){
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

export function newDrag(){
    if( st.drag == null ){
      st.drag = new DragElement({hasSelection, showOCRreader, sendClick, togglePlayButton});
    }
}

export function setImportantStyles(element, styles) {
  for (const [prop, value] of Object.entries(styles)) {
      if (value !== null && value !== undefined) {
          element.style.setProperty(prop, value, "important");
      }
  }
}

export function createSpeechCircle(items) {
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

export function animateCountdown(interval) {
  if (st.speechCircle && st.speechCircle.style) {
    st.speechCircle.style.transition = "all " + interval + "s ease-in-out";
    st.speechCircle.style.backgroundColor = "#2196F3";
  }
}

export function checkIfOn() {
  /*console.log("check if on");*/
  chrome.storage.local.get({ onOff: "on" }, function (data) {
    if (data.onOff === "off" && G.canceled == true) {
      if (st.speechCircle) {
        hideElement(st.speechCircle);
      }
      hideOCRElement();
    }
  });
}

export function hideCircleBriefly(ms = 1000) {
  const circle = st.speechCircle;
  if (!circle || circle.style.visibility === "hidden") return;

  const oldTransition = circle.style.transition;
  circle.style.transition = "none";
  circle.style.visibility = "hidden";

  setTimeout(() => {
    circle.style.visibility = "visible";
    circle.offsetHeight; // apply before restoring the transition
    circle.style.transition = oldTransition;
  }, ms);
}