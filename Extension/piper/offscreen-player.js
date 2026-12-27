// Headless port of popup.js playback. Chrome/Edge: loaded by offscreen.html.
// Firefox: imported into the background page.
(() => {
  const send = (message) => typeof globalThis.offscreenPlayerHost === "function"
    ? globalThis.offscreenPlayerHost(message)
    : chrome.runtime.sendMessage(message);
  const tell = (greeting) => send({ greeting }).catch(() => {});

  let players, clips = [null, null];
  let started = false, canPlay = true, currentAudio = -1, repeatOffender = -1, nextSlot = 1;
  let myID = "", highlighted = -1, maxAttempts = 25, generation = 0;
  let fetching = false, pending = null, retryTimer = null, idleTimer = null, ffLock = false;
  let audible = false, heartbeat = null;

  const busy = () => fetching || retryTimer !== null || players.some((p) => !p.paused && !p.ended);

  function report(nowAudible) {
    if (!started) { clearInterval(heartbeat); heartbeat = null; return; }
    send({ type: "OFFSCREEN_PLAYER_STATE", busy: busy(), audible: nowAudible }).catch(() => {});
    if (busy() && !heartbeat) heartbeat = setInterval(() => report(), 5000);
    if (!busy() && heartbeat) { clearInterval(heartbeat); heartbeat = null; }
  }

  // Like tab.audible: "off" only after 2 s of silence, so gaps between clips don't count.
  function watchAudio() {
    clearTimeout(idleTimer);
    if (players.some((p) => !p.paused && !p.ended)) {
      if (!audible) { audible = true; report(true); }
    } else {
      idleTimer = setTimeout(() => {
        if (audible && !busy()) { audible = false; report(false); }
      }, 2000);
    }
  }

  function init() {
    if (players) return;
    players = [new Audio(), new Audio()];
    players.forEach((p, i) => {
      p.addEventListener("play", () => { watchAudio(); trackWords(i); });
      p.addEventListener("pause", watchAudio);
      p.addEventListener("ended", watchAudio);
    });
  }

  const reset = () => tell("readx clickorendHighlightReset");
  const highlightText = (value, urgent) =>
    tell({ note: "readx highlightFromPlayAudio from server", text: { value, urgent, myID } });
  const clearRetry = () => { clearInterval(retryTimer); retryTimer = null; };

  function trackWords(i) {
    const clip = clips[i];
    if (!clip || clip.tracking) return;
    clip.tracking = true;
    (function tick() {
      const audio = players[i];
      if (clips[i] !== clip || audio.paused || audio.ended) { clip.tracking = false; return; }
      const data = clip.piperData;
      if (data?.length) {
        let index = -1;
        for (let k = 0; k < data.length && audio.currentTime >= data[k].synthesizedTimeIndex; k++) index = k;
        if (index !== -1 && index !== highlighted) {
          highlighted = index;
          const { charIndex, charLength } = data[index];
          tell({ myID, note: "highlightCurrentText", charIndex, charLength });
        }
      }
      setTimeout(tick, 80);
    })();
  }

  async function playSlot(slot, sendEnd) {
    const clip = clips[slot];
    if (!clip || currentAudio === -2 || !canPlay) return;
    const mine = generation;
    try {
      await players[slot].play();
      if (mine !== generation) return;
      clearRetry();
      if (sendEnd) tell("readx sendend playaudiofromserver");
      highlighted = -1;
      clip.played = true;
    } catch (err) {
      if (mine !== generation || err.name === "AbortError") return;
      console.warn("Offscreen audio failed to play:", err);
      stop();
      send({ type: "OFFSCREEN_PLAYER_FAILED" }).catch(() => {});
    }
  }

  function retry(slot) {
    clearRetry();
    let attempts = 0;
    retryTimer = setInterval(() => {
      const clip = clips[slot];
      if (currentAudio !== -2 && clip && !clip.played) {
        clearRetry();
        highlightText(clip.text, true);
        playSlot(slot, true);
      } else if (++attempts >= maxAttempts) {
        clearRetry();
        reset();
        report();
        watchAudio();
      }
    }, 500);
  }

  function load(url, slot, nextUp, autoStart, text, errorData) {
    const audio = players[slot];
    audio.onended = null;
    audio.pause();
    if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
    audio.src = url;
    clips[slot] = { text, played: false, piperData: null, tracking: false };
    if (errorData) tell({ note: "parseMyData", errorData, text, localCurrentAudio: slot });

    audio.onended = () => {
      const next = clips[nextUp];
      if (next && !next.played) highlightText(next.text, false);
      if (currentAudio === -2 || (repeatOffender >= 0 && repeatOffender === currentAudio)) {
        reset();
        return;
      }
      repeatOffender = currentAudio;
      tell("readx highlight from server");
      if (next && !next.played) playSlot(nextUp, true);
      else retry(nextUp);
    };

    const startNow = () => {
      highlighted = -1;
      playSlot(slot);
      highlightText(text, false);
      tell("readx sendend playaudiofromserver");
    };
    if (autoStart) { startNow(); repeatOffender = -1; }
    if (currentAudio === -1) { currentAudio = 1; startNow(); }
  }

  async function fetchClip(data, autoStart) {
    if (fetching) { pending = { data, autoStart }; return; }
    fetching = true;
    const mine = generation;
    if (currentAudio >= 0) currentAudio = currentAudio === 0 ? 1 : 0;
    const slot = nextSlot;
    nextSlot = (nextSlot + 1) % 2;
    const nextUp = nextSlot;
    myID = data.myID;
    maxAttempts = data.serverAddress.trim().toLowerCase() === "piper" ? 50 : 25;
    report();
    try {
      // background handles Piper, Kokoro and remote servers (with retries)
      const response = await send({
        type: "fetchAudio", text: data.text, speakerId: data.speakerId,
        serverAddress: data.serverAddress, authKey: data.authKey, pitch: data.voiceHash,
      });
      if (!response || response.error) throw new Error(response?.error || "No audio response");
      if (mine !== generation) return;
      const url = response.audioBytes
        ? URL.createObjectURL(new Blob([new Uint8Array(response.audioBytes)],
            { type: response.audioContentType || "audio/mpeg" }))
        : response.audio;
      load(url, slot, nextUp, autoStart, data.originalText, response.textdata);
    } catch (err) {
      console.error("Offscreen fetch failed:", err);
    } finally {
      fetching = false;
      if (pending) {
        const next = pending;
        pending = null;
        fetchClip(next.data, next.autoStart);
      } else {
        report();
      }
    }
  }

  function halt() {
    generation++;
    pending = null;
    clearRetry();
    players.forEach((p) => p.pause());
    report();
  }

  function stop() {
    started = false;
    audible = false;
    halt();
    players.forEach((p) => { p.onended = null; p.removeAttribute("src"); p.load(); });
    clips = [null, null];
    currentAudio = -1;
  }

  function fastForward() {
    const i = players.findIndex((p) => !p.paused && !p.ended);
    if (ffLock || i < 0) return;
    const next = clips[i === 0 ? 1 : 0];
    const audio = players[i];
    if (!next || next.played || audio.readyState < 2 || audio.currentTime >= audio.duration - 0.1) return;
    ffLock = true;
    audio.currentTime = audio.duration;
    setTimeout(() => { ffLock = false; }, 300);
  }

  function handle(command, subject) {
    init();
    switch (command) {
      case "readx playaudiofromserver": {
        const wasStarted = started;
        clearRetry();
        pending = null;
        if (wasStarted) {
          clips.forEach((c) => c && (c.played = true));
        } else {
          clips = [null, null];
          currentAudio = -1;
          repeatOffender = -1;
        }
        canPlay = true;
        started = true;
        fetchClip(subject, wasStarted);
        break;
      }
      case "readx continue playaudiofromserver":
        fetchClip(subject, false);
        break;
      case "myparsedData": {
        const i = subject.localCurrentAudio;
        const clip = clips[i];
        if (!clip) return;
        setTimeout(() => {
          clip.piperData = subject.result;
          if (clips[i] === clip && clip.played) trackWords(i);
        }, 150);
        break;
      }
      case "paused from pause": halt(); break;
      case "fastforward-to-end": fastForward(); break;
      case "readx fwd should pause fromContent": canPlay = false; break;
      case "stop": stop(); break;
    }
  }

  globalThis.offscreenPlayer = { handle };

  // Offscreen document only: the background page on Firefox calls handle() directly.
  if (typeof globalThis.offscreenPlayerHost !== "function") {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message?.type !== "OFFSCREEN_PLAYER") return false;
      handle(message.command, message.subject);
      sendResponse({ ok: true });
      return false;
    });
  }
})();
