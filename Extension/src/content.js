import { SynthesisSpeakMessage } from "./audio.js";
import { st, SpeechSynthesisMessage } from './contentstate.js';
import { G } from './globalvars.js';
import { myOnEnd, reloadBookmark } from './reading.js';
import { togglePlayButton } from './audio.js';
import { myOnBoundary } from './highlight.js';
import { clickHandler } from './click.js';
import { updatevoices } from './voices.js';
import { justLoaded } from './presets.js';
import { handleRuntimeMessage } from './messaging.js';
import { sendMessageToBackground } from './helpers.js';


if (/Edg/.test(navigator.userAgent)) {
  //alert('Hello Microsoft Edge User!');
  G._maximumChars = 700; //1500; //310;
  G.isEdge = true;
}

SpeechSynthesisMessage.onend = function (event) {
  setTimeout(() => {
    myOnEnd(event);
  }, 10);
};

SpeechSynthesisMessage.onerror = (event) => {
  console.log(`Error: ${event.error}`);
  // these two come from our own cancel(), not from a failure
  if (G.canceled || event.error === "canceled" || event.error === "interrupted") return;
  G.backgroundTts = true;
  SynthesisSpeakMessage(SpeechSynthesisMessage, true);
};

SpeechSynthesisMessage.onboundary = function (event) {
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


// @ts-ignore
chrome.runtime.onMessage.addListener(handleRuntimeMessage);

window.reloadBookmark = reloadBookmark;
window.ReadXG = G; 
window.ReadXsendMessageToBackground = sendMessageToBackground;

justLoaded();