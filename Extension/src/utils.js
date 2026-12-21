import {
    G
} from './globalvars.js';



export function randomNumber() {
  return Math.floor(Math.random() * 999) + 1000;
}

export function debugIt(debutStr, deskcriptoin = "N/A") {
  if (G.debugging) {
    console.log(deskcriptoin);
    console.log(debutStr);
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function objToString(obj) {
  if (obj instanceof Object == false) {
    return obj;
  }
  let str = "";
  for (const [key, value] of Object.entries(obj)) {
    str += `${key} ${objToString(value)}`;
  }
  return str;
}