import {
    G
} from './globalvars.js';

import {
    st,
    SpeechSynthesisMessage
} from './contentstate.js';

import {
    cleanupAudio,
    sendMessageToBackground,
    stopOrPauseSynthesis
} from './helpers.js';

import {
    debugOutput
} from './presetparsers.js';

import {
    parsePiperData
} from './delimiterallignment.js';

import {
    clickorendHighlightReset,
    contactServerHighlight,
    highlightCurrentText,
    highlightFromPlayAudio,
    removeMultipleNodeHilights
} from './highlight.js';

import {
    highlightOCRSubstring
} from './ocr.js';

import {
    myOnEnd,
    playAfterOptionsUpdate,
    readText
} from './reading.js';

import {
    addDialogToNode
} from './circle.js';

import {
    bookmarkPauseLocation
} from './storage.js';

import {
    contentObserver
} from './emergencyscan.js';

import {
    clearSelection,
    hasSelection
} from './click.js';

import{
   finishPlayback 
} from './reading.js'

export class AudioSession {
  constructor(slot) {
    this.slot = slot;
    this.id = 0;
    this.state = 'idle'; // idle | buffered | playing | paused | ended
    this.ended = false;
    this.text = '';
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
}

const sessions = [new AudioSession(0), new AudioSession(1)];
let currentSession = null;
let lastPlayedSession = null;
let sessionCounter = 0;

export function sessionForSlot(slot) {
  return sessions[slot] || sessions[0];
}

export function getPlayingSession() {
  return currentSession;
}

export function getLastPlayedSession() {
  return lastPlayedSession;
}

export function resetCanQuitFlags() {
  sessions.forEach(s => { s.canQuit = false; });
}

export function resetHighlightIndexes() {
  sessions.forEach(s => { s.highlightWordIndex = -1; });
}

export function beginSession(slot, payload) {
  const sess = sessionForSlot(slot);
  sess.id = ++sessionCounter;
  sess.state = 'buffered';
  sess.ended = false;
  sess.text = payload.text || '';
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

export function markPlaying(sess) {
  if (!sess) return;
  sess.state = 'playing';
  sess.ended = false;
  currentSession = sess;
}

export function markPaused(sess) {
  if (!sess) return;
  sess.state = 'paused';
  if (currentSession === sess) currentSession = null;
}

export function markEnded(sess) {
  if (!sess) return;
  sess.state = 'ended';
  sess.ended = true;
  lastPlayedSession = sess;
  if (currentSession === sess) currentSession = null;
}

export function syncPlayingNodeList() {
  const p = getPlayingSession();
  if (p) p.nodeList = G.LastLinkListArray.slice();
}

export function resetAudio() {
  G.tailRemapped = false;
  G.finalClipPlaying = false;
  G.audioTracker++;
  for (var i = 0; i < G._audio.length; i++) {
      G._audio[i] = null;
  }
  sessions.forEach(s => { s.state = 'idle'; s.ended = false; });
  currentSession = null;
}


//used by all speech calls

export function SynthesisSpeakMessage( SpeechSynthesisMessage, fromPlay=false ){

  if( G.serverAddress && G.serverAddress.trim().length > 0 ){
    if( G.usePopupServer){

      let msg = "readx continue playaudiofromserver";
      if( fromPlay ){
        msg = "readx playaudiofromserver";
      }
      let text = SpeechSynthesisMessage.text;
      G.playingInPopup = true;

      sendMessageToBackground( {msg:msg, playTarget: G.playTarget, useTabInsteadofPopup: G.useTabInsteadofPopup, speakerId:G.speakerId, serverAddress:G.serverAddress, text:text, originalText:SpeechSynthesisMessage.text, authKey:G.authKey, voiceHash:G.pitch, myID:G.readx_identification } );
    }else{
      G.playingInPopup = false;
       // Wrap contactServer() call inside a promise chain to handle async logic without async/await
       contactServer(SpeechSynthesisMessage.text).then(() => {
        // Optional callback logic after async call completes, if needed
      }).catch(error => {
        console.error('Error in contactServer:', error);
      });
    }
  }else{
    G.playingInPopup = false;
    if (G.backgroundTts) {
      chrome.runtime.sendMessage({ type: "BG_SPEAK", text: SpeechSynthesisMessage.text,
        voiceName: SpeechSynthesisMessage.voice?.name, lang: SpeechSynthesisMessage.lang, rate: SpeechSynthesisMessage.rate });
    } else {
      speechSynthesis.speak(SpeechSynthesisMessage);
    }
  }
}



export function updateCurrentAudioState() {
  if (G.currentAudio === -1 || G.currentAudio === -2) return;
  G.currentAudio = G.currentAudio === 0 ? 1 : 0;
}

export function updateNextAudioToPlay() {
  st.nextAudioToPlay = (st.nextAudioToPlay + 1) % 2;
}

export async function fetchAudioData(text, speakerId, serverAddress, authKey, pitch) {
  const audioData = await requestAudio(text, speakerId, serverAddress, authKey, pitch);

  audioData?.elapsedTime !== undefined && debugOutput(audioData.elapsedTime + "| CPU: " + audioData?.coresUsed + " cores used | attempts: " + audioData?.attempts, "", "blue");


  if (audioData.audioBytes) {
    console.log("Received audio bytes:", audioData.audioBytes.length, "bytes");
    
    // Convert array back to Uint8Array, then create Blob
    const uint8Array = new Uint8Array(audioData.audioBytes);
    const blob = new Blob([uint8Array], { 
      type: audioData.audioContentType || 'audio/mpeg' 
    });
    
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);

    return {
      audio: audio, 
      audioUrl: audioUrl,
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

export function handleTimeUpdate(audio, localCurrentAudio) {
  const sess = sessionForSlot(localCurrentAudio);
  const myLoopId = ++sess.loopId;

  if ( sess.canQuit != 86 ){
    sess.canQuit = false;
  }
  function updateTime() {

    if (myLoopId !== sess.loopId) {
      return;
    }

    if ( G.readingFromOCR || sess.canQuit == 86 || (sess.canQuit && audio.paused) || audio.currentTime >= audio.duration) {
      return;  // Stop the loop when audio ends or shouldQuit is true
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
        console.log('Timeupdate Error:', error);
      }

      if ( sess.canQuit != 86 ){
        sess.canQuit = true;
      }
    }

    setTimeout(updateTime, 50); // Limit updates to ~8 times per second
    
  }
  updateTime();  // Start the update cycle
}

export function handleAudioEnd(localCurrentAudio, localNextAudioToPlay, tracker) {
  return () => {

    if( tracker != G.audioTracker ){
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

    if (G.currentAudio === -2 || st.repeatOffender === G.currentAudio ) {
      clickorendHighlightReset();
      highlightOCRSubstring();
      return;
    }

    markEnded(sessionForSlot(localCurrentAudio));

    cleanupAudio( localCurrentAudio );

    G._audio[localCurrentAudio].audio = null; //testing to see if this will let me pause
    G._audio[localCurrentAudio].audioUrl = null;

    st.repeatOffender = G.currentAudio;
    contactServerHighlight();

    const prevLastList = G.LastLinkListArray.slice();
    if (G.serverAddress?.trim()) G.LastLinkListArray = G.LinkListArray.slice();
    sessionForSlot(localCurrentAudio).nodeList = prevLastList.slice();

    if (G._audio[localNextAudioToPlay]?.played === false) {
       //queue for highlighting
      G.fromPopUp = true;
      G.queueTheHighlight = G._audio[localNextAudioToPlay].text;

      playAudioFromServer(G._audio, localNextAudioToPlay);
    } else {
      retryPlayingAudio(localNextAudioToPlay);
    }

   
  };
}




export async function handleInitialPlayback(audio, localCurrentAudio, text, piperData, tracker) {
  try {

    if( tracker != G.audioTracker ){
      return;
    }
    await audio.play();

    if (G.canceled == true) {
      audio.pause();
      return;
    }

    //queue for highlighting
    G.fromPopUp = true;
    G.queueTheHighlight = text;

    G._audio[localCurrentAudio] = { ...G._audio[localCurrentAudio], played: true };
    G.currentlyPlayingAudio = G._audio[localCurrentAudio];
    G.currentAudio = 1;
    markPlaying(sessionForSlot(localCurrentAudio));
    myOnEnd();
  } catch (error) {
    if (!G.usePopupServer && !G.canceled && tracker == G.audioTracker) {
      // No directive in the config: offscreen player. "no": popup, as before.
      G.playTarget = G.popupDirectiveSet ? "popup" : "offscreen";
      G.usePopupServer = true;
      G.playingInPopup = true;
      st.pendingText = null;
      SynthesisSpeakMessage(SpeechSynthesisMessage, true);
    }
    throw error;
  }
}

export async function contactServer(text) {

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

    if( tracker != G.audioTracker){ 
      return; 
    }

    st.audioFetchPromise = fetchAudioData(text, G.speakerId, G.serverAddress, G.authKey, G.pitch);
    const { audio, piperData, hasTextData } = await st.audioFetchPromise;
    
    if( tracker != G.audioTracker){ 
      return; 
    }

    G._audio[localCurrentAudio] = {
      audio,
      tracker:tracker,
      played: false,
      text,
      piperData
    };

    beginSession(localCurrentAudio, { audio, piperData, text, tracker, played: false });

    if (hasTextData && G.currentAudio != -1) {
      handleTimeUpdate(audio, localCurrentAudio);
    }

    audio.addEventListener("play", function() {
      if( sessionForSlot(localCurrentAudio).canQuit == true ){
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
    }else{
      st.audioFetchStatus = 1;
    }
  } catch (error) {

    if( G.serverAddress && G.serverAddress.trim().toLowerCase() == "piper" ){
      console.error('Piper Contact Error:', error);
    }else{

      if (G._audio && G._audio[0] && G._audio[0].audio) {
        G._audio[0].audio.onended = () => pause();
      }
      if (G._audio && G._audio[1] && G._audio[1].audio) {
        G._audio[1].audio.onended = () => pause();
      }
        console.error('Server Contact Error:', error);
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

  

export async function requestAudio(text, speakerId, serverAddress, authKey, pitch) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { type: 'fetchAudio', text, speakerId, serverAddress, authKey, pitch },
      (response) => {
        if (chrome.runtime.lastError) {
          return reject(new Error(chrome.runtime.lastError));
        }
        if (!response) {
          return reject(new Error('No response from background script'));
        }
        if (response.error) {
          return reject(new Error(response.error));
        }
        resolve(response);
      }
    );
  });
}

export function retryPlayingAudio( localNextAudioToPlay ){

  const interval = setInterval(() => {
    if (getCurrentAudioState() != -2 && G._audio[localNextAudioToPlay] && G._audio[localNextAudioToPlay]?.played == false) {

      G.fromPopUp = true;
      highlightFromPlayAudio( G._audio[localNextAudioToPlay].text );
   
      playAudioFromServer(G._audio, localNextAudioToPlay, interval);
      //clearInterval(interval); // Stop the loop when successful
      st.retryPlayingAttempts = 0;
      return;
    }

    st.retryPlayingAttempts++;
    if (st.retryPlayingAttempts >= st.maxAttempts || getCurrentAudioState() == -2 ) {
      clearInterval(interval); // Stop after max attempts
      clickorendHighlightReset();
      st.retryPlayingAttempts = 0;
      console.log('Max attempts reached.');
    }
  }, 500); 
}

export function getCurrentAudioState( modify = false ){
  if( G.lastItemOnPage > 0  ){
    let tmp = G.lastItemOnPage;
    modify && (G.lastItemOnPage = -2);
    return tmp;
  }
  return G.currentAudio;
}

export function playAudioFromServer( _audio, localNextAudioToPlay, interval = null) {
  if (getCurrentAudioState(true) !== -2) {
    _audio[localNextAudioToPlay].played = true;
    const audioObj = _audio[localNextAudioToPlay].audio;

    setTimeout( async () => {
      try {
        await audioObj.play();
        if (G.canceled == true) {
          audioObj.pause();
          return;
        }
        clearInterval(interval);
        G.currentlyPlayingAudio = G._audio[localNextAudioToPlay];
        markPlaying(sessionForSlot(localNextAudioToPlay));
        G.richCaretIndexArray.shift();
        setTimeout(() => {
          myOnEnd();
        }, 10); // 0–10ms usually works well
      }catch(err){ console.log("Audio failed to play:", err, audioObj.src); }
    }, 10); // 0–10ms usually works well
  }
}




export function pause() { 
  
  let canceledCpy = (G.canceled !== true);
  G.canceled = true;
  
  if (st.allSelectedNodes && st.allSelectedNodes.length > 0) {
    addDialogToNode(st.allSelectedNodes[st.allSelectedNodes.length - 1].dom);
  } else if (G.lastDoc != null) {
    addDialogToNode(G.lastDoc);
  }

  bookmarkPauseLocation();

  stopOrPauseSynthesis();
  markPaused(getPlayingSession());

  if( G.usePopupServer ){
    canceledCpy && updatePauseLogic() && sendMessageToBackground("paused from pause");
    
  }else{
    canceledCpy && updatePauseLogic() && sendMessageToBackground("paused");
    
  }
}

export function clearAlldescendants(){
  G.alldescendants = [];
}

export function updatePauseLogic(){
  G.lastItemOnPage == -2 && (sessions[0].canQuit = 86);
  G.lastItemOnPage == -2 && (sessions[1].canQuit = 86);
  window.onbeforeunload = null;

  if( G.trackChanges ){
    contentObserver.disconnect();
  }

  return true; 
}

export function togglePlayButton() {
  //catch and restore G.readingFromOCR status
  let _readingFromOCR = G.readingFromOCR;
  var selected = hasSelection();
  G.readingFromOCR = _readingFromOCR;

  clearSelection(); //window.getSelection().removeAllRanges(); /* here to clear the selection on pause*/
  if (G.canceled == true) {

    if (G.tailRemapped && !selected) {
      G.tailRemapped = false;
      G.richCaretIndex = G.playToggleCharIndex;
      playAfterOptionsUpdate();
      return;
    }

    if( !selected && G.serverAddress && G.serverAddress.trim().length > 0 ){
      if(G.currentAudio == -2 && G.x?.trim() == "" ){
        pause();
        removeMultipleNodeHilights();
        return;
      }
      if( !G.docsFirstChild ){
        G.richCaretIndex = 0;
      }
      
      let canJustToggle = false;
      for( var i = 0; i < G.alldescendants.length; i++ ){
        if( G.lastParagraphs[G.lastParagraphs.length - 1]  === G.alldescendants[i] ){
          canJustToggle = true;
        }
      }

      if(canJustToggle && G.x != null ){ 
        //G.richCaretIndex+=G.lastParagraphcharIndex;
        G.richCaretIndex = G.playToggleCharIndex + G.lastParagraphcharIndex;
        readText();
      }else{ 
        if( G.x != null  ){
          G.richCaretIndex = G.playToggleCharIndexNoToggle;
          G.playToggleCharIndexNoToggle = 0;
          G.lastParagraphcharIndex = 0;
          G.playToggleCharIndex = 0;
          
          //speed up toggling, making sure update doesn't have to G.rescan everything
          G.resumeFromTarget = (G._ultra_index - 500) > 0 ?  (G._ultra_index - 500) : 0;
          G._ultra_index = 0;
          playAfterOptionsUpdate();
        }else{
          //in case G.x is null
          G.richCaretIndex = 0;
          G.playToggleCharIndexNoToggle = 0;
          G.lastParagraphcharIndex = 0;
          G.playToggleCharIndex = 0;
          playAfterOptionsUpdate();
        }
      }

    }else if (G.docsFirstChild && G.x == null && G._ultrafast && G._ultra_index != 0) {
      playAfterOptionsUpdate();
    } else {
      readText();
    }
  } else {
    pause();
  }
}

export function playPauseAudioToggle(){

  const [first, second] = G._audio;
  let current = null;

  if ( first?.audio != null && first?.played && !second?.played) {
    current = first.audio;
  } else if ( second?.audio != null && !first?.played && second?.played) {
    current = second.audio;
  } else {
    if (first?.played && second?.played) {
      current = first?.audio == null ? second.audio : first.audio;
    } else {
      current = null;
    }
  }

  const isPlaying = current && current.paused;

  if (current?.src && current.readyState > 0) { current.paused ? current.play().catch(() => {}) : current.pause();}

  return { isPlaying:(isPlaying&&current) }

}