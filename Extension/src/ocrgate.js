import {
    G
} from './globalvars.js';

import {
    inIframe
} from './helpers.js';

import {
    OCRSelector
} from './ocr.js';

import {
    readText
} from './reading.js';

import {
    clearAlldescendants,
    playPauseAudioToggle
} from './audio.js';

let isAllowedHost = null;

export function checkIfShouldLoadOCR(){
  //it's not G.loaded, check if should load.
  
  if (!G.ocr) {

    if( isAllowedHost == null ){
      const allowedHosts = [
          "read.amazon.com", "read.amazon.co.uk",
          "lesen.amazon.de", "read.amazon.de",
          "lire.amazon.fr", "read.amazon.fr",
          "leggi.amazon.it", "read.amazon.it",
          "read.amazon.es", "leer.amazon.es",
          "read.amazon.in", "read.amazon.ca",
          "lezen.amazon.nl", "read.amazon.nl",
          "leer.amazon.com.mx", "read.amazon.com.mx",
          "read.amazon.com.au",
          "ler.amazon.com.br", "read.amazon.com.br",
          "read.amazon.co.jp"
        ];
      
      isAllowedHost = allowedHosts.includes(location.hostname);
    }
  
    // Only allow root path with query string
    const isBookPage = location.pathname === "/" && location.search.length > 0;
  
    if (isAllowedHost && isBookPage) {
      chrome.storage.local
        .get({ ocrAutoOpen: true }) // default = true
        .then(({ ocrAutoOpen }) => {
          if (ocrAutoOpen) {
            showOCRreader();
          }
        });
    }
  }

}

export function getIsAllowedHost(){
  return isAllowedHost;
}

export function showOCRreader( fromMobile = false ){
  
  if( inIframe() ){
    return;
  }
  if( isAllowedHost ){
    chrome.storage.local.set({ ocrAutoOpen: true });
  }
  
  if (!G.ocr) G.ocr = new OCRSelector({ readText, playPauseAudioToggle, clearAlldescendants, getIsAllowedHost }); // lazy init 
  G.ocr.toggle( fromMobile ); // toggle G.OCR selector });
}