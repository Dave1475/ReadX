import { G } from './globalvars.js';

import {
 regexEscape, inIframe
} from './helpers.js';

import {
  selectVoice
} from './voices.js'

import { voices } from './contentstate.js';


function checkDomain(eachLine, checkIt) {
  let website = G._currentURL;

  if (checkIt) {
    let options = eachLine.split("domain:");
    if (options.length == 2) {
      G.domain = options[1].trim();
    }
  }

  if (G.domain.match(/All/i) && G.domain.trim().toLowerCase() == "all") {
    getDomainVariables(eachLine);
    return false;
  }

  const pattern = new RegExp(G.domain);
  if (website.match(pattern, "i")) {
    getDomainVariables(eachLine);
    return false;
  }

  return true;
}

function caseInsensitiveSplit(str, delimiter) {
  str = str.trim(); // Trim leading and trailing spaces from the string
  delimiter = delimiter.trim(); // Trim the delimiter as well
  
  const lowerStr = str.toLowerCase();
  const lowerDelimiter = delimiter.toLowerCase();

  // Check if the string starts with the delimiter
  if (lowerStr.startsWith(lowerDelimiter)) {
    return [delimiter, str.substring(delimiter.length).trim()]; // Return split parts
  }

  return [str]; // No match, return the original string
}

export function getDomainVoiceSettings(lines) {
  const keys = ["voice", "serveraddress", "params", "authkey", "readwholeparagraphs"];
  const website = G._currentURL || window.location.href;
  const settings = {};
  let domain = "All";
  for (const line of lines) {
    if (line.startsWith("//")) continue;
    if (line.split("=>").length == 1) {
      const parts = line.split("domain:");
      if (parts.length == 2) domain = parts[1].trim();
    }
    if (domain.toLowerCase() !== "all" && !new RegExp(domain).test(website)) continue;
    for (const key of keys) {
      const parts = caseInsensitiveSplit(line, "#" + key + ":");
      if (parts.length == 2) settings[key] = parts[1].trim();
    }
  }
  return settings;
}

export function findVoice(wanted, onnxVoiceList) {
  const name = wanted.toLowerCase();
  const pattern = new RegExp(regexEscape(wanted), "i");
  const exact = onnxVoiceList.find((v) => v.voiceName.toLowerCase() === name);
  if (exact) return { name: exact.voiceName };
  const index = voices.findIndex((v) => pattern.test(v.name));
  if (index >= 0) return { name: voices[index].name, index };
  const partial = onnxVoiceList.find((v) => pattern.test(v.voiceName));
  if (partial) return { name: partial.voiceName };
  if (voices.length == 0) return { name: wanted };
  return null;
}

function getDomainVariables(eachLine) {
  if (eachLine.indexOf("#") < 0 || eachLine.substring(0, 2) === "//" ) {
    return;
  }

  let options;

  options = caseInsensitiveSplit(eachLine, "#attributename:");
  if (options.length == 2) {
    G.attributeName = options[1].trim();
  }

  options = caseInsensitiveSplit(eachLine, "#filter:");
  if (options.length == 2) {
    let data = options[1].toLowerCase().split("=");
    if (data && data[0] && data.length > 1) {
      G.filterValues.push({
        attributeName: data[0].trim(),
        attributeValue: data[1].trim().replace(/\s+/g, " ")
      });
    }
    return;
  }
  
  options = caseInsensitiveSplit(eachLine, "#querySelectOnly:");
  if (options.length == 2) {
    G.onlySelector = options[1].trim();
  }

  options = caseInsensitiveSplit(eachLine, "#attributevalue:");
  if (options.length == 2) {
    G.attributeValue = options[1].trim();
  }

  options = caseInsensitiveSplit(eachLine, "#removenicknames:");
  if (options.length == 2) {
    G.removeNickNames = options[1].trim().toLowerCase() === "yes";
  }


  options = caseInsensitiveSplit(eachLine, "#dynamiccontent:");
  if (options.length == 2) {
    G.constantlyChangingContent = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#listofvoices:");
  if (options.length == 2) {
    G.listOfVoices = regexEscape(options[1].trim()).replace(/, ?/g, "|");
  }

  options = caseInsensitiveSplit(eachLine, "#listoflocales:");
  if (options.length == 2) {
    G.listOfLocales = regexEscape(options[1].trim()).replace(/, ?/g, "|");
  }

  options = caseInsensitiveSplit(eachLine, "#outputoriginaltext:");
  if (options.length == 2) {
    G.outputOriginalText = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#outputwhatisbeingread:");
  if (options.length == 2) {
    G.outputWhatIsBeingRead = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#lastparagraphshortcutkey:");
  if (options.length == 2) {
    G.lastParagraphShortcut = options[1].trim();
  }

  options = caseInsensitiveSplit(eachLine, "#playpausetogglekey:");
  if (options.length == 2) {
    G.playPauseToggle = options[1].trim();
  }
  
  options = caseInsensitiveSplit(eachLine, "#nextparagraphshortcutkey:");
  if (options.length == 2) {
    G.nextParagraphShortcut = options[1].trim();
  }

  options = caseInsensitiveSplit(eachLine, "#playpauseshortcutkey:");
  if (options.length == 2) {
    G.playPauseShortcutKey = options[1].trim();
    G.defaultKey = false;
  }

  options = caseInsensitiveSplit(eachLine, "#deepscan:");
  if (options.length == 2) {
    G.allowSVG = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#readariahidden:");
  if (options.length == 2) {
    G.readAriaHidden = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#treatspanasdiv:");
  if (options.length == 2) {
    G.treatSpanAsDiv = options[1].trim().toLowerCase() === "yes";
  }

  options = caseInsensitiveSplit(eachLine, "#highlightsingleline:");
  if (options.length == 2) {
    G.highlightSingleLine = options[1].trim().toLowerCase() === "yes";
  }  

  options = caseInsensitiveSplit(eachLine, "#usepopupserver:");
  if (options.length == 2) {
    G.popupDirectiveSet = true;
    G.usePopupServer = options[1].trim().toLowerCase() === "yes";
    G.useTabInsteadofPopup = !G.usePopupServer;
  }

  options = caseInsensitiveSplit(eachLine, "#playInPopup:");
  if (options.length == 2) {
    G.popupDirectiveSet = true;
    G.usePopupServer = options[1].trim().toLowerCase() === "yes";
    G.useTabInsteadofPopup = !G.usePopupServer;
  }


  options = caseInsensitiveSplit(eachLine, "#debugoutput:");
  if (options.length == 2) {
    const selection = options[1].trim().toLowerCase();
    const isEnabled = selection.includes("yes") || selection.includes("1");

    G.debugOutputVar = isEnabled;
    G.debugSelectionVar = isEnabled && /\d/.test(selection) ? parseInt(selection.match(/\d/)[0]) : 0;
    
  }



  //emergencyrescan is an experimental feature that only works for "yello highlight only" and attempts to G.rescan the page
  //based when elements change after being G.loaded by AI
  options = caseInsensitiveSplit(eachLine, "#detectpagechanges:");
  if (options.length == 2) {
    const selection = options[1].trim().toLowerCase();
    const isEnabled = selection.includes("limited") || selection.includes("yes");

    G.emergencyRescanEnabled = isEnabled;
    G.trackChanges = isEnabled && selection.includes("yes");
  }
  
}

export function debugOutput(source, string = "", color = "black") {
  if (G.debugOutputVar) {
    console.log( source );
    if (string !== "") {
      console.log( string );
    }
  }
}

export function processLines(lines, type = -1) {
  for (var i = 0; i < lines.length; i++) {
    var eachLine = lines[i].split("=>");

    if ((lines[i] || "").startsWith("//")) {
      continue;
    }else if (type < 0 && checkDomain(lines[i], eachLine.length == 1)) {
      continue;
    }

    if (eachLine && eachLine[0] && eachLine.length > 1) {
      if (eachLine.length > 2 || type >= 0) {
        if (eachLine[0].match(/erase/i)) {
          addToEraseDictionary(eachLine[1], eachLine[2]);
        } else if (/*eachLine[0].match(/readx/i) || */ type == 0) {
          bestMatch(eachLine[0], eachLine[1]);
        } else if (/*eachLine[0].match(/autoclicktostart/i || */ type == 1) {
          bestMatch(eachLine[0], eachLine[1], eachLine[2]);
        } else {
          let key = eachLine[1];
          let value = eachLine[2];
          let params = "ig";
          if (eachLine.length > 3 && eachLine[3]?.trim().length > 0) {
            params = eachLine[3];
          }
          G.replaceDictionary[key] = { value: fx(value), params: params };
          //AddSpaceAlternativeDict( key, value );
        }
      } else {
        let key = regexEscape(eachLine[0]);
        let value = eachLine[1];
        G.replaceDictionary[key] = fx(value);
        //AddSpaceAlternativeDict( key, value );
      }
    }
  }
}

function AddSpaceAlternativeDict(key, value) {
  if (G.readMultipleNodes && key.match(/ /g)) {
    key = key.replace(/ /g, G.spaceAlternative);
    G.replaceDictionary[key] = fx(value);
  }
}

function addToEraseDictionary(wordToErase, parameters) {
  G.eraseDictionary[wordToErase] = parameters;
}


function fx(str) {
  return str;
}

function bestMatch(website, nt, text = "") {
  let currentURL = window.location.href;
  const pattern = new RegExp(website);

  if (!inIframe() && currentURL.match(pattern)) {
    if (G.urlDataArray.length > 0 && currentURL.match(pattern)[0].length > G.urlDataArray[0].urlLength) {
      G.urlDataArray = [];
    }
    G.urlDataArray.push({
      urlLength: currentURL.match(pattern)[0].length,
      website: website,
      nt: nt,
      text: text,
    });
  }
}