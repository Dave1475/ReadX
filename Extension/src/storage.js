import {
    G
} from './globalvars.js';

import {
    trimmer
} from './helpers.js';

import {
    changeSpeechCircleColor
} from './circle.js';

export function bookmarkPauseLocation() {
  let passvalue = G.childsNodeValue;
  if( G.serverAddress?.trim() !=  "" && (passvalue == null || passvalue == "" || passvalue == undefined) ){
    passvalue = G.lastDoc?.firstChild?.nodeValue;
  }
  
  if( G.lastDoc ){
    saveBookmarkToStorage(window.location.href, passvalue);
  }
}

function bookmarkKey(url) {
  const hashAt = url.indexOf("#");
  const dashAt = url.lastIndexOf("---");
  if (hashAt === -1 || dashAt < hashAt) return url;

  try {
    const ownHost = new URL(chrome.runtime.getURL("")).host;
    if (new URL(url).host === ownHost) return url.slice(0, dashAt);
  } catch {
    // not a valid URL
  }
  return url;
}

export function saveBookmarkToStorage(key, value) {
  
  key = bookmarkKey(key);
  if (trimmer(key).length > 2500 || trimmer(value).length > 2500) {
    return;
  }
  chrome.storage.local.get(
    {
      storedUrlArray: {},
      indexedArray: [],
    },
    function (data) {
      let urlArray = data.storedUrlArray;
      let indexedArray = data.indexedArray;
      indexedArray = pushKey(indexedArray, key, urlArray);
      urlArray[key] = value;
      chrome.storage.local.set({
        storedUrlArray: urlArray,
        indexedArray: indexedArray,
      });
    }
  );
}

export function pushKey(indexedArray, key, urlArray) {
  var newArray = [];
  var j = 0;
  for (let i = 0; indexedArray != null && i < indexedArray.length; i++) {
    if (indexedArray[i] == key) {
    } else {
      newArray[j] = indexedArray[i];
      j++;
    }
  }
  newArray.push(key);

  if (newArray.length > 250) {
    const firstElement = newArray.shift();
    delete urlArray[firstElement];
  }

  return newArray;
}

export function getBookmarkFromStorage(key) {
  chrome.storage.local.get(
    {
      storedUrlArray: {},
    },
    function (data) {
      let urlArray = data.storedUrlArray;
      G.bookmarkString = urlArray[key];
      changeSpeechCircleColor();
    }
  );
}