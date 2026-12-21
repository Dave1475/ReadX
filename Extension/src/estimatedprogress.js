import { G } from './globalvars.js';
import { trimmer } from "./helpers.js";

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
    console.log( Ex );
    return 0;
  }
}

export function getEstimatedProgress() {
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

    var timeLeft = (elapsedTime / readSofar) * remaining;
    if (timeLeft >= 0 && timeLeft != Infinity) {
      var readProgress = msToTime(timeLeft) + " " + ((readingIndex / totalLength) * 100).toFixed(2) + "% ";
      outputEsimatedProgress(readProgress);
    }
  } catch (Ex) { console.log( Ex ) }
}

export function outputEsimatedProgress(readProgress) {
  if (G.originalTitle != "") {
    if (G._ultrafast) {
      //readProgress = readProgress + " U:" + _ultra_xLengthBuffer + " L:" + _ultra_Loops + " " + originalTitle;
      readProgress = readProgress + " " + G.originalTitle;
    } else {
      readProgress = readProgress + " " + G.originalTitle;
    }
    document.title = readProgress;
  }
}

function msToTime(ms) {
  let seconds = ms / 1000;
  let minutes = ms / (1000 * 60);
  let hours = ms / (1000 * 60 * 60);
  let days = (ms / (1000 * 60 * 60 * 24)).toFixed(1);
  if (seconds < 60) return seconds.toFixed(1) + " Sec";
  else if (minutes < 60) return minutes.toFixed(1) + " Min";
  else if (hours < 24) return hours.toFixed(1) + " Hrs";
  else return days + " Days";
}