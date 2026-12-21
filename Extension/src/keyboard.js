import {
    st,
    SpeechSynthesisMessage
} from './contentstate.js';

import {
    G
} from './globalvars.js';

import {
    checkShortcutKey,
    matchesShortcut,
    parseShortcut,
    validatePlayPause
} from './shortcuts.js';

import {
    isEditable
} from './domutils.js';

import {
    SynthesisSpeakMessage,
    pause,
    playPauseAudioToggle,
    resetCanQuitFlags,
    togglePlayButton
} from './audio.js';

import {
    hasSelection,
    sendClick,
    spaceBarWasPressed
} from './click.js';

import {
    autoPlayThisSite,
    sendMessageToBackground
} from './helpers.js';

import {
    getNextIndexThatIsNotEmpty
} from './sentencesplit.js';

import {
    myOnEnd,
    speakMessage
} from './reading.js';

import {
    updateIndexes
} from './scan.js';

export function logKey(e) {

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    st.isShiftKeyDown = e.type === 'keydown';
    return;
  }
  if(e.type === 'keyup'){
    return;
  }
  
  if (G.spacebarValue == false) {
    return;
  } else {
    if (G.playPauseShortcutKey == "" /*&& !inIframe() */ ) {
      G.playPauseShortcutKey = "Space";
    }
  }



  if( (G.playPauseShortcutKey && G.playPauseShortcutKey.endsWith('\u200B')) ){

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
  }else{

    if ( ( (G.defaultKey == false && validatePlayPause( G.playPauseShortcutKey)  ) || !isEditable( e.target ) ) && checkShortcutKey(G.playPauseShortcutKey, e) )  
    {
      if (G.canceled == false) {
        e.preventDefault();
        togglePlayButton();
      } else {
        if (st.extentionIsOn) {
          if (hasSelection() || G.lastoffset != 0 || autoPlayThisSite(false)) {
            e.preventDefault();
          }
          //e.preventDefault();
        }
        spaceBarWasPressed();
      }
    }
  }

  if (checkShortcutKey(G.nextParagraphShortcut, e)) {
    if(G.playingInPopup){
      sendMessageToBackground( "fastforward-to-end" );
      return;
    }

    if (G.canceled == false && (G.currentAudio < 0 || st.audioFetchStatus == 1) ) {
      if( st.audioFetchStatus == 1){
        st.audioFetchStatus = -1;
      }

      st.supressDialog = true;
      let tmp_currentAudio = G.currentAudio; //preserve currentAudio value
      if( tmp_currentAudio < 0 ){
        
        if( G.readingFromOCR ){
          if( getNextIndexThatIsNotEmpty() ){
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
              SynthesisSpeakMessage(SpeechSynthesisMessage, true );
              
            }, 250);
            return;
          }
        }

        
        togglePlayButton();
      }else{
        G.currentlyPlayingAudio?.audio?.pause(); // have to pause it instead of calling pause() because pause sets the current audio to -2, here we're just moving to the next one by calling onend
      }

      setTimeout(() => {
        resetCanQuitFlags();
        G.canceled = false;
        // currentAudio gets set to -2 on pause 
        if( tmp_currentAudio >= 0 ){
          G.currentAudio = tmp_currentAudio;
          G.currentlyPlayingAudio.audio.onended();
        }else{
          myOnEnd(null);
        }
        st.supressDialog = false;
      }, 250);
      /*let currentTarget = [];
      currentTarget.push(G._curentTarget[0].parentNode);
      sendClick( null, currentTarget );*/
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
        currentTarget.push(G.lastParagraphs.pop()); // handle backtracking, somehow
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
    } else if (G.canceled == false && ( !G.serverAddress || G.serverAddress.trim().length == 0 || st.audioFetchStatus == 1) ) {
      if( st.audioFetchStatus == 1 ){
        st.audioFetchStatus = -1;
      }
      PreveousPress();
    }
  }

  
  if (checkShortcutKey(G.playPauseToggle, e) && G.serverAddress?.trim()) {
    playPauseAudioToggle();
  }
  
}

export function resetShiftKeyState() {
  st.isShiftKeyDown = false;  // Reset when the tab regains focus
}
