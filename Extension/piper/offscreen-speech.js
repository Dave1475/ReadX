// speechSynthesis fallback. Chrome/Edge: loaded by offscreen.html.
// Firefox: imported into the background page.
(() => {
  let current = null, heartbeat = null; // holding the utterance also stops it being collected

  const emit = (req, event, extra) => {
    const message = { type: "SPEECH_EVENT", event, tabId: req.tabId, frameId: req.frameId, ...extra };
    if (globalThis.offscreenSpeechHost) globalThis.offscreenSpeechHost(message);
    else chrome.runtime.sendMessage(message).catch(() => {});
  };

  function stop() {
    clearInterval(heartbeat);
    current = null;
    speechSynthesis.cancel();
  }

  // the voice list loads asynchronously in a new document
  const loadVoices = () => new Promise((resolve) => {
    if (speechSynthesis.getVoices().length) return resolve(speechSynthesis.getVoices());
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });

  async function speak(req, useVoice = true) {
    stop();
    const u = new SpeechSynthesisUtterance(req.text);
    current = u;
    const voices = await loadVoices();
    if (current !== u) return; // stopped or replaced meanwhile
    const voice = useVoice && voices.find((v) => v.name === req.voiceName);
    if (voice) u.voice = voice;
    u.lang = req.lang || "";
    u.rate = req.rate || 1;
    const finish = (event) => {
      if (current !== u) return;
      clearInterval(heartbeat);
      current = null;
      emit(req, event);
    };
    u.onend = () => finish("end");
    u.onerror = (e) => {
      if (current !== u) return;
      console.warn("Offscreen speechSynthesis error:", e.error);
      if (voice && e.error !== "not-allowed") speak(req, false); // retry, default voice
      else finish("failed");
    };
    u.onboundary = (e) => {
      if (current === u && e.name === "word") {
        emit(req, "boundary", { charIndex: e.charIndex, charLength: e.charLength || 0 });
      }
    };
    emit(req, "alive");
    heartbeat = setInterval(() => emit(req, "alive"), 5000);
    speechSynthesis.speak(u);
  }

  const handle = (message) => (message.command === "speak" ? speak(message) : stop());
  globalThis.offscreenSpeech = { handle };

  if (!globalThis.offscreenSpeechHost) { // offscreen document only
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message?.type !== "OFFSCREEN_SPEECH") return false;
      handle(message);
      sendResponse({ ok: true });
      return false;
    });
  }
})();
