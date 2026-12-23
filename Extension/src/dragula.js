import { G } from "./globalvars.js";

import { sendMessageToBackground, inIframe, trimmer, autoPlayThisSite } from "./helpers.js";

export class DragElement {
  constructor({ hasSelection, showOCRreader, sendClick, togglePlayButton }) {
    this.wasDragged = false;
    this.isTouchInput = false;
    this.hasSelection = hasSelection;
    this.showOCRreader = showOCRreader;
    this.sendClick = sendClick;
    this.togglePlayButton = togglePlayButton;
    this.onDragElementContextMenu = this.onDragElementContextMenu.bind(this);
  }

  updateDragged(bln) {
    this.wasDragged = bln;
  }

  onDragElementContextMenu(e) {

    e.preventDefault();
    if (this.isTouchInput) return;

    if (!inIframe()) {
      this.showOCRreader();
    }
  }

  dragElement(elmnt) {
    this.elmnt = elmnt;
    const self = this;
    elmnt.removeEventListener("contextmenu", this.onDragElementContextMenu);
    elmnt.addEventListener(   "contextmenu", this.onDragElementContextMenu);

    function is_touch_device() {
      try {
        document.createEvent("TouchEvent");
        return true;
      } catch (e) {
        return false;
      }
    }
    var pos1 = 0,
      pos2 = 0,
      pos3 = 0,
      pos4 = 0;
    var currentTarget = [];
    var clickXpos;
    var clickYpos;
    var startPosX, startPosY;
    G.touch_capable = is_touch_device();
    var wasPressed = false;

    elmnt.ontouchstart = dragMouseDown;
    elmnt.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
      const isTouch = e.touches && e.touches.length > 0;
      self.isTouchInput = isTouch; 

      if (!isTouch && e.button !== 0) {
        document.onmouseup = null;
        document.onmousemove = null;
        return;
      }

      wasPressed = true;
      elmnt.style.transition = null;

      e.preventDefault();

      const clientX = isTouch ? e.touches[0].pageX : e.clientX;
      const clientY = isTouch ? e.touches[0].pageY : e.clientY;

      pos3 = clientX;
      pos4 = clientY;
      startPosX = clientX;
      startPosY = clientY;

      document.ontouchend = closeDragElement;
      document.addEventListener("touchmove", elementDrag, { passive: false });
      document.onmouseup = closeDragElement;
      document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
      e.preventDefault();

      const isTouch = e.touches && e.touches.length > 0;
      const clientX = isTouch ? e.touches[0].pageX : e.clientX;
      const clientY = isTouch ? e.touches[0].pageY : e.clientY;

      pos1 = pos3 - clientX;
      pos2 = pos4 - clientY;
      pos3 = clientX;
      pos4 = clientY;

      if (elmnt.style.left && elmnt.style.top) {
        clickXpos = parseInt(elmnt.style.left) - 3;
        clickYpos = parseInt(elmnt.style.top);
      }

      elmnt.style.top = elmnt.offsetTop - pos2 + "px";
      elmnt.style.left = elmnt.offsetLeft - pos1 + "px";
    }

    function closeDragElement() {
      /* stop moving when mouse button is released:*/
      document.ontouchend = null;
      document.removeEventListener("touchmove", elementDrag, {
        passive: false,
      });
      document.onmouseup = null;
      document.onmousemove = null;

      /*if (inIframe()) {
      G.circlebottom = null;
      G.circleright = null;
    }else{*/
      elmnt.style.bottom = G.circlebottom;
      elmnt.style.right = G.circleright;
      elmnt.style.left = G.circleleft;
      elmnt.style.top = G.circletop;
      /*}*/

      if (clickXpos == undefined || clickYpos == undefined) {
        clickXpos = pos3;
        clickYpos = pos4;
      }

      temporarilyHideSpeechCircle();

      if (
        (self.hasSelection() &&
          wasDragged(startPosX, pos3, startPosY, pos4) == false) ||
        (G.canceled == false &&
          wasDragged(startPosX, pos3, startPosY, pos4) == false)
      ) {
        clickXpos = pos3;
        clickYpos = pos4;
        trigger(true);
      } else if (clickXpos && clickYpos && wasPressed) {
        wasPressed = false;
        currentTarget = [];
        var elms = document.elementFromPoint(
          clickXpos + G.dragsizeValue / 2,
          clickYpos + G.dragsizeValue / 2,
        );
        if (elms) {
          currentTarget.push(elms);
        }
        elms = document.elementsFromPoint(
          clickXpos + G.dragsizeValue / 2,
          clickYpos + G.dragsizeValue / 2,
        );
        if (elms && elms.length > 1) {
          currentTarget.push(
            document.elementsFromPoint(
              clickXpos + G.dragsizeValue / 2,
              clickYpos + G.dragsizeValue / 2,
            )[1],
          );
        }

        if (wasDragged(startPosX, pos3, startPosY, pos4) == false) {
          //code for resuming from bookmark, bookmarkString should get reset to "" right after first attempt.
          if (
            G._ultrafast &&
            G.pressedOnBookmarkOrPlay == false &&
            trimmer(G.bookmarkString).length > 0
          ) {
            if (autoPlayThisSite(false)) {
              G.autoReadContainer = autoPlayThisSite();
            }
            G.pressedOnBookmarkOrPlay = true;
            currentTarget = [];
            currentTarget.push("bookmark");

            trigger(false);
            return;
          }

          trigger(true);
          return;
        }

        G.px = clickXpos + G.dragsizeValue / 2;
        G.py = clickYpos + G.dragsizeValue / 2;
        if (currentTarget && currentTarget.length > 0) {
          trigger();
        }
      }
    }

    function wasDragged(x1, x2, y1, y2) {
      if (
        x1 &&
        x2 &&
        y1 &&
        y2 &&
        Math.abs(x1 - x2) < 10 &&
        Math.abs(y1 - y2) < 10
      ) {
        self.updateDragged(false);
        return false;
      }
      self.updateDragged(true);
      return true;
    }

    function trigger(toggle = false) {
      if (G.canceled == false) {
        if (toggle) {
          self.togglePlayButton();
        } else {
          G.allowEditableScan = false;
          self.sendClick(null, currentTarget);
          G.allowEditableScan = true;
        }
      } else {
        chrome.storage.local.get(
          {
            onOff: "on",
            isPlaying: "off",
          },
          function (data) {
            if (data.onOff !== "off" && data.isPlaying == "off") {
              /* start playback from object */
              if (toggle) {
                if (self.hasSelection()) {
                  G.allowEditableScan = false;
                  self.sendClick(null, window.getSelection().anchorNode.parentNode);
                  G.allowEditableScan = true;
                } else {
                  if (G.x == null) {
                    sendMessageToBackground("play-selection");
                  }
                  self.togglePlayButton();
                }
              } else {
                G.allowEditableScan = false;
                self.sendClick(null, currentTarget);
                G.allowEditableScan = true;
              }
            }
          },
        );
      }
    }

    function temporarilyHideSpeechCircle() {
      if (
        (G.circletop == "10px" || G.x == null) &&
        self.hasSelection() == false &&
        wasDragged(startPosX, pos3, startPosY, pos4) == false &&
        G.canceled == true &&
        (trimmer(G.bookmarkString).length == 0 || G.pressedOnBookmarkOrPlay == true)
      ) {
        G.oncePerPage = false;
        //hideElement(speechCircle);
        moveCircle(null, "100px");
        unhideAfterDelay();
      }
    }

    function unhideAfterDelay() {
      var interval = setInterval(function () {
        //showElement(speechCircle);
        moveCircle(null, "10px");
        clearInterval(interval);
      }, 2000);
    }

    function moveCircle(left, right) {

     let speechCircle = self.elmnt;

      if (speechCircle && speechCircle.style) {
        speechCircle.style.transition = "all .5s ease-in-out";
        speechCircle.style.left = left;
        speechCircle.style.right = right;
      }
    }
  }
}
