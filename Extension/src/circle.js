import {
    st,
    voices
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
    savePresets
} from './presets.js';

import {
    selectVoice
} from './voices.js';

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
    var MySettingsbutton = document.createElement("BUTTON");
    MySettingsbutton.innerHTML = "...";
    MySettingsbutton.addEventListener("click", openDialog);

    node.appendChild(MySettingsbutton);

    G.Mydialog = document.createElement("DIALOG");

    var form = document.createElement("form");
    var Mylabel = document.createTextNode("Change Voice");
    var para = document.createElement("P");
    var selectList = document.createElement("select");
    var myMenu = document.createElement("MENU");
    var MyOKbutton = document.createElement("BUTTON");
    var MyCancelbutton = document.createElement("BUTTON");
    var mySpeed = document.createElement("span");
    var myInput = document.createElement("input");

    form.setAttribute("method", "dialog");
    para.innerText = "";
    G.Mydialog.setAttribute("style", "font-size:initial;transform:translate(0, -50%);top:50%;margin:0 auto;");
    myMenu.setAttribute("style", "text-align: right");

    MyOKbutton.innerHTML = "OK";
    MyOKbutton.value = G.currentVoice;
    MyCancelbutton.innerHTML = "Cancel";
    MyCancelbutton.value = "cancel";

    mySpeed.innerText = G.speechRate;

    myInput.type = "range";
    myInput.min = "50";
    myInput.max = "200";
    myInput.value = G.speechRate * 100; /* current value */
    myInput.step = "10";

    G.Mydialog.appendChild(form);
    form.appendChild(Mylabel);
    form.appendChild(para);
    form.appendChild(selectList);
    form.appendChild(para.cloneNode());

    form.appendChild(myInput);
    form.appendChild(mySpeed);

    myMenu.appendChild(MyOKbutton);
    myMenu.appendChild(document.createTextNode(" "));
    myMenu.appendChild(MyCancelbutton);
    form.appendChild(myMenu);
    node.appendChild(G.Mydialog);

    myInput.addEventListener("input", function () {
      mySpeed.innerHTML = this.value / 100;
    });

    selectList.addEventListener("change", function onSelect(e) {
      MyOKbutton.value = selectList.value;
    });

    G.Mydialog.addEventListener("close", function onClose() {
      st.dialogIsOpen = false;
      if (G.Mydialog.returnValue != "cancel") {
        /* clear all variables and update the page data */

        G.speechRate = mySpeed.innerHTML;
        if (G.Mydialog.returnValue !== "") {
          G.currentVoice = G.Mydialog.returnValue;
          G.voiceName = regexEscape(voices[G.Mydialog.returnValue].name);
        }
        //message.voice = voices[G.Mydialog.returnValue];
        if( G.serverAddress == "piper" ){
          G.serverAddress = "";
        }

        chrome.runtime.sendMessage({ type: "setCondition", value: false });
        savePresets();
        
      }
    });

    for (var i = 0; i < voices.length; i++) {
      G.currentVoice = selectVoice(G.voiceName, 0);

      var option = document.createElement("option");
      option.setAttribute("value", i);
      option.text = voices[i].name;
      selectList.appendChild(option);

      if (i == G.currentVoice) {
        option.selected = "true";
      }
    }
  } catch (ex) {
    console.log(ex);
  }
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