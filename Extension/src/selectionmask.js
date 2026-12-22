import { G } from './globalvars.js';


function scrubClasses(classString) {
  if (!classString) return "";

  return classString
    .split(/\s+/)                   // split into individual classes
    .filter(cls => 
      !cls.includes(":") &&         // remove all variant/pseudo/responsive classes
      cls.length > 0                 // ignore empty strings
    )
    .join(".");
}

export function mouselistener(e) {
  if (e.type === "touchmove") {
    const touch = e.touches[0];
    applyMask(verifyTarget({ x: touch.clientX, y: touch.clientY }), touch.clientY);
  } else {
    applyMask(verifyTarget(e), e.y);
  }
}

function verifyTarget(e) {
  var tar1 = document.elementsFromPoint(e.x, e.y);
  var target = tar1[0];
  for (let i = 0; i < tar1.length; i++) {
    if (tar1[i].className != null && tar1[i].className != "highlight-wrap" && tar1[i].className != "") {
      target = tar1[i];
      break;
    }
  }
  return target;
}

function applyMask(target, y_cord) {

  if (!target || !(target instanceof Element)) return;

  let valid = true;
  if (document.getElementsByClassName("highlight-wrap").length > 0) {
    valid = resizeMask(target, y_cord);
  } else {
    createMask(target);
  }

  if (!valid) {
    return;
  }

  var hObj = document.getElementsByClassName("highlight-wrap")[0];
  let foundIt = document.getElementsByClassName(target.className)[0] == target;

  if ((G.requestType == 0 && (target.className == "" || foundIt == false)) || (G.requestType == 1 && CheckHref(target).href == undefined)) {
    hObj.style.backgroundColor = "#FF0000";
  } else {
    hObj.style.backgroundColor = "#205081";
  }
}

function resizeMask(target, y_cord) {
  if (target && target.getBoundingClientRect() !== undefined) {
    var rect = target.getBoundingClientRect();
    var hObj = document.getElementsByClassName("highlight-wrap")[0];
    hObj.style.top = rect.top + "px";
    hObj.style.width = rect.width + "px";
    hObj.style.height = rect.height + "px";
    hObj.style.left = rect.left + "px";

    let infoBox = document.getElementById( "MaskInfoBox");
    if (target){
      infoBox.style.left = rect.left + "px"; // Position at left edge of highlighted area
      

    // Ensure the infoBox stays fully within the bounds of rect.top and rect.top + rect.height
    let newTop = y_cord;

    // Make sure the top is not less than rect.top
    if (newTop < rect.top) {
      newTop = rect.top;
    }
    // Make sure the bottom of the infoBox doesn't exceed the bottom of rect
    else if (newTop + infoBox.offsetHeight > rect.top + rect.height) {
      newTop = rect.top + rect.height - infoBox.offsetHeight;
    }

    infoBox.style.top = newTop + "px";

      const className = target.getAttribute("class") || "no class";
      if( G.requestType == 0){
        infoBox.textContent = `Class: ${className}`;
      }else{
        infoBox.textContent = `Class: ${className} Text: ${target.innerText && target.innerText.length > 20 ? target.innerText.substring(0, 20) + '...' : target.innerText}`;
      }
    }

    return true;
  }
  return false;
  // hObj.style.WebkitTransition='top 0.2s';
}

function createMask(target) {
  //tar1 = document.elementsFromPoint(e.x, e.y);

  var rect = target.getBoundingClientRect();
  var hObj = document.createElement("div");
  hObj.className = "highlight-wrap";
  hObj.style.position = "fixed";
  hObj.style.top = rect.top + "px";
  hObj.style.width = rect.width + "px";
  hObj.style.height = rect.height + "px";
  hObj.style.left = rect.left + "px";
  hObj.style.backgroundColor = "#205081";
  hObj.style.opacity = "0.5";
  hObj.style.cursor = "default";
  hObj.style.zIndex = "9000000";
  //hObj.style.pointerEvents='none';
  //hObj.style.WebkitTransition='top 0.8s';
  document.body.appendChild(hObj);

  // Create info box as separate overlapping element
  var infoBox = document.createElement("div");
  infoBox.id = "MaskInfoBox";
  infoBox.className = "highlight-wrap";
  infoBox.style.position = "fixed"; // Use fixed positioning like the highlight element
  infoBox.style.left = rect.left + "px"; // Position at left edge of highlighted area
  infoBox.style.top = rect.top + "px"; // Position at top edge of highlighted area
  infoBox.style.backgroundColor = "black";
  infoBox.style.opacity = "1.0";
  infoBox.style.color = "yellow";
  infoBox.style.padding = "5px";
  infoBox.style.fontSize = "14px";
  infoBox.style.maxWidth = "100%";
  infoBox.style.overflow = "hidden";
  infoBox.style.textOverflow = "ellipsis";
  infoBox.style.zIndex = "8000000"; // Higher z-index than the highlight element
  document.body.appendChild(infoBox); // Add to body, not to hObj

  hObj.addEventListener("click", function (e) {
    var tar1 = verifyTarget(e);
    if (G.requestType == 0) {
      saveSpaceToPlayselection(tar1.getAttribute("class"));
    } else if (G.requestType == 1) {
      saveAutoPlayselection(tar1.getAttribute("class"), tar1.innerText, tar1);
    }

    window.removeEventListener("mousemove", mouselistener);
    window.removeEventListener("touchmove", mouselistener);
    clearMasks();

    return false;
  });
}

function saveSpaceToPlayselection(value) {
  chrome.storage.local.get(
    {
      spacetoplay: "",
    },
    function (data) {
      let str = window.location.href;
      let regex = /.*?\w+\//;
      let myUrl = str.match(regex);
      var regEx = new RegExp("\n?" + myUrl + "=>" + ".*", "ig");

      let spacetoplay = data.spacetoplay;
      spacetoplay = spacetoplay.replace(regEx, "");

      spacetoplay += "\n" + myUrl + "=>" + value;
      spacetoplay = spacetoplay.trim();
      chrome.storage.local.set({
        spacetoplay: spacetoplay,
      });
    }
  );
}

function saveAutoPlayselection(value, v2, tar1) {
  if (v2 == undefined) {
    alert("The element\n" + value + "\nis not a valid choice");
    return;
  }

  v2 = v2.trim().replace(/\s+/g, " ");
  if (v2.length > 30) {
    v2 = v2.substring(0, 30);
  }

  let str = window.location.href;
  let totalHref = "";
  let myUrl = str;
  let additionalValue = "";

  let regex = /.*?\w+\//;
  let firstPartOfmyUrl = str.match(regex) + "";

  // Original class-based search
  let btnArr = [];
  try {
    btnArr = document.querySelectorAll("." + value.replace(/ /g, "."));
  } catch (e) {
    let check = CheckHref(tar1.closest("a") || tar1);
    totalHref = check.href;
    additionalValue = check.value;
  }

  for (let i = 0; i < btnArr.length; i++) {
    let btnText = btnArr[i].innerText.trim().replace(/\s+/g, " ");
    if (v2 == undefined || v2.trim().indexOf(btnText) >= 0) {
      let check = CheckHref(btnArr[i]);
      totalHref = check.href;
      additionalValue = check.value;
      break;
    }
  }

  if (totalHref != undefined && totalHref.length > 0 && totalHref.indexOf(firstPartOfmyUrl) == 0) {
    let j = firstPartOfmyUrl.length;
    for (let i = firstPartOfmyUrl.length; i < str.length && i < totalHref.length; i++) {
      if (str[i] != totalHref[i]) {
        break;
      } else if (str[i] == "/") {
        j = i + 1;
      }
      myUrl = str.substring(0, j);
    }
  } else {
    myUrl = str;
    alert("URL not found in \n" + value);
    return;
  }

  if (myUrl == str) {
    alert("URL did not match current page url template\n\n" + totalHref);
    return;
  }

  chrome.storage.local.get(
    {
      autoplay: "",
    },
    function (data) {
      var regEx = new RegExp("\n?" + myUrl + "=>" + ".*", "ig");
      let autoplay = data.autoplay;
      autoplay = autoplay.replace(regEx, "");
      autoplay += "\n" + myUrl + "=>." + scrubClasses(value) + additionalValue + "=>" + v2;
      autoplay = autoplay.trim();
      chrome.storage.local.set({
        autoplay: autoplay,
      });
    }
  );
}


function isString(value) {
  return typeof value === "string" || value instanceof String;
}


function CheckHref(el) {
  if (el.href != undefined || el.href != null) {
    if (isString(el.href)) {
      return { value: "", href: el.href };
    } else {
      return { value: "", href: undefined };
    }
  }

  if (el.href == undefined && el.children.length > 0) {
    for (let i = 0; i < el.children.length; i++) {
      if (el.children[i].href != undefined) {
        if (isString(el.children[i].href)) {
          return {
            value: " :nth-child(" + (i + 1) + ")",
            href: el.children[i].href,
          };
        } else {
          return { value: " :nth-child(" + (i + 1) + ")", href: undefined };
        }
      }
    }
  }

  return { value: "", href: "" };
}

export function clearMasks() {
  var hwrappersLength = document.getElementsByClassName("highlight-wrap").length;
  var hwrappers = document.getElementsByClassName("highlight-wrap");
  if (hwrappersLength > 0) {
    for (var i = hwrappersLength - 1; i >= 0; i--) {
      hwrappers[i].remove();
    }
  }
}
