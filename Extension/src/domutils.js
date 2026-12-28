import { G } from './globalvars.js';

export function isItHidden(x, deepscan = true) {
  try {
    if (x.nodeName === "BR") return false;
    if (x.nodeType === Node.COMMENT_NODE) return true;
    if (!(x instanceof HTMLElement)) return false;

    // Check aria-hidden first (no style computation)
    if (G.readAriaHidden === false && x.getAttribute("aria-hidden") === "true") {
      return true;
    }

    // Only compute styles if we haven't already bailed out
    if( deepscan ){
      const style = window.getComputedStyle(x);
      return style.display === "none" || style.visibility === "hidden";
    }
  } catch (E) {
    /*    console.log( E );*/
  }

  return false;
}

const prohibitedWithoutSVG = new Set(["select", "noscript", "script", "option", "input", "title"]);
const prohibitedWithSVG = new Set(["select", "noscript", "script", "option", "input", "title", "svg"]);

export function checker(value) {
  // Direct lookup without creating a new function
  return !((G.allowSVG ? prohibitedWithSVG : prohibitedWithoutSVG).has(value));
}

export function checkAllParents(el) {
  if (G.allowSVG) {
    let isSVG = traverseTagName(el.parentNode, /\bsvg\b/gi);
    if (isSVG && el.parentNode.tagName.match(/\bstyle\b/gi)) {
      return true;
    }
  }

  while (el != null) {
    if (el instanceof ShadowRoot) {
      el = el.host;
      continue;
    }
  
    if (
      isItHidden(el) === true || (el.tagName && checker(el.tagName.toLowerCase()) === false)
    ) {
      return true;
    }
  
    el = el.parentNode;
  }
  return false;

}

export function outsideOnly(node) {
  if (!G.onlySelector) return false;
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !el?.closest(G.onlySelector);
}

export function filterByAttributeNameAndValue(el) {
  
   // If no filter values are defined, return false
  if (!G.filterValues || !G.filterValues.length) {
      return false;
    }
    
    // Check the current element and all its parents
    let currentEl = el;
    while (currentEl) {
      // Check all filter criteria
      for (let i = 0; currentEl instanceof HTMLElement && i < G.filterValues.length; i++) {
        const filter = G.filterValues[i];
        
        // Check if element has the attribute
        if (currentEl.hasAttribute(filter.attributeName)) {
          const elValue = currentEl.getAttribute(filter.attributeName);
          
          // Handle space-separated values
          const filterValueParts = filter.attributeValue.split(" ");
          const elValueParts = elValue.toLowerCase().split(" ");
          
          let allValuesMatch = true;
          
          // Check if all required values exist in the element's attribute
          for (let j = 0; j < filterValueParts.length; j++) {
            if (!elValueParts.includes(filterValueParts[j])) {
              allValuesMatch = false;
              break;
            }
          }
          
          if (allValuesMatch) {
            return true;
          }
        }
      }
      
      // Move up to the parent element
      currentEl = currentEl.parentElement;
    }
    
    // No match found after checking element and all parents
    return false;
  }

  export function traverseTagName(node, regxMatch) {
  while (node != null && node != undefined) {
    if (node.tagName && node.tagName.match(regxMatch)) {
      return true;
    }
    node = node?.parentNode;
  }
  return false;
}



// Set of valid block container elements
const BLOCK_CONTAINERS = new Set([
  'DIV', 'P', 'ARTICLE', 'SECTION', 'MAIN', 'HEADER', 'FOOTER',
  'ASIDE', 'NAV', 'BLOCKQUOTE', 'PRE', 'FIGURE',
  'UL', 'LI', 'OL', 'DL', 'TABLE', 'FORM', 'FIELDSET', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'HR', 'ADDRESS', 'DETAILS', 'SUMMARY', 'DIALOG', 'CANVAS', 'VIDEO', 'AUDIO', 'TD', 'TH', 'CAPTION'
]);

export function findNearestBlockContainer(element) {
  let current = element;
  
  while (current && current.parentElement) {
    if (BLOCK_CONTAINERS.has(current.parentElement.tagName)) {
      return current.parentElement;
    }
    current = current.parentElement;
  }
  
  return null; // No block container found
}

// Check if `child` is a descendant of `parent`
// When either node is missing or `child` is detached, we can't prove the reader
// has run past the container (e.g. right after a page flip), so report "inside"
// and let reading start instead of flipping again.
export const isDescendant = function (parent, child) {
  if (!parent || !child) return true;
  if (!child.isConnected) return true;
  return parent.contains(child);
};

// readTargets.parentNode !== G._curentTarget
// makes sure the selected text is read from charIndex even if there are other elements in between.
export function insideCur(red, cur) {
  let p = 0;
  while (red !== null && p < 200) {
    if (red === cur) {
      return true;
    }
    p++;
    red = red.parentNode;
  }
  return false;
}

export const pointInRect = (x1, y1, x2, y2, x, y) => x > x1 && x < x2 && y > y1 && y < y2;


//check if the height is not the same
export function theSame(rectA, rectB) {
  if (rectA.top == rectB.top) {
    return true;
  }
  if (rectA.top < rectB.top) {
    return checkIt(rectA, rectB);
  } else {
    return checkIt(rectB, rectA);
  }
}


export function checkIt(rectA, rectB) {
  // if it's negative top because it's a div in the middle of a bunch of spans, return false.
  // there has to be a better way to do this.
  if (rectA.top < 0 || rectB.top < 0) {
    return false;
  }
  return rectA.top + rectA.height / 2 >= rectB.top;
}

export function hasWhiteSpaceStyle(my_node) {
  //disabled it, because I didn't like how it was displaying the highlights.
  return false;
  try {
    const WSMatch = /\bpre\b|\bpre-wrap\b|\bpre-line\b|\break-spaces\b/gi;
    let whiteSpace = window.getComputedStyle(my_node.parentNode).whiteSpace; // ultraNode[j].parentNode.style.whiteSpace;
    if (whiteSpace.match(WSMatch)) {
      return true;
    } else {
      return false;
    }
  } catch (Ex) {
  }
  return false;
}

export function wrap(el, wrapper) {
  try {
      el.parentNode.insertBefore(wrapper, el);
      wrapper.appendChild(el);
  } catch (Ex) {
    G.lastDoc = null;
    G.doc = null;
    console.log(Ex);
  }
}

export function insertAfter(referenceNode, newNode) {
  referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
}

export function createSpan(spanid) {
  var wrapper = document.createElement("customreadxspan"); // changed span to customreadxspan
  wrapper.setAttribute("id", "ttsh" + G.spanid);
  setInheritColor(wrapper);

  return wrapper;
}

export function setInheritColor(e) {
  try {
    e.style.color = "inherit";
  } catch (E) { }
}

export function partialNode(wrapper, myString, spanid, alldescendants) {
  let wrapper2 = createSpan(spanid);
  var cn = alldescendants.cloneNode(false);
  cn.nodeValue = myString;
  wrapper2.appendChild(cn);
  insertAfter(wrapper, wrapper2);
  return wrapper2;
}


export function isEditable(element) {
  // Check if the element is null, undefined, or not an element
  if (!element || !element.nodeType || element.nodeType !== Node.ELEMENT_NODE) {
    return false;
  }

  const tag = element.tagName.toUpperCase();
  
  // 0. Check for shadow roots
  if ( isCursorInEditableField() ){
    return true;
  } 

  // 1. Check standard form elements
  if (tag === 'INPUT') {
    const type = (element.getAttribute('type') || '').toLowerCase();
    // Exclude read-only input types
    const nonEditableTypes = ['button', 'checkbox', 'file', 'hidden', 'image', 
                             'radio', 'reset', 'submit', 'range'];
    return !nonEditableTypes.includes(type) && !element.disabled && !element.readOnly;
  }
  
  // 2. Check other standard editable elements
  if (tag === 'TEXTAREA' || tag === 'SELECT') {
    return !element.disabled && !element.readOnly;
  }
  
  // 3. Check for contentEditable
  if (element.isContentEditable || 
      element.getAttribute('contenteditable') === 'true' || 
      element.getAttribute('contenteditable') === '') {
    return true;
  }
  
  // 4. Check for ARIA roles that indicate editability
  const editableRoles = ['textbox', 'searchbox', 'combobox', 'spinbutton'];
  const role = element.getAttribute('role');
  const ariaReadonly = element.getAttribute('aria-readonly');
  if (role && editableRoles.includes(role.toLowerCase()) && ariaReadonly !== 'true') {
    return true;
  }
  
  // 5. Check for designMode in documents (for rich text editing)
  if (element.ownerDocument && element.ownerDocument.designMode === 'on') {
    return true;
  }
  
  // 6. Check for editable iframes
  if (tag === 'IFRAME') {
    try {
      if (element.contentDocument && element.contentDocument.designMode === 'on') {
        return true;
      }
    } catch (e) {
      // Cross-origin iframe access will throw an error
      // We can't determine if it's editable, so assume it's not
    }
  }
  
  // 7. Check for common rich text editor frameworks - only as a last resort
  // Only check if the element has some editable-like CSS properties
  try {
    const style = window.getComputedStyle(element);
    const hasEditableStyle = style.cursor === 'text' || 
                            style.userModify === 'read-write' || 
                            style.webkitUserModify === 'read-write';
    
    if (hasEditableStyle) {
      // Known editor classes/attributes that might indicate editability
      const editorIndicators = [
        { type: 'class', value: 'ProseMirror' },       // ProseMirror
        { type: 'class', value: 'ql-editor' },         // Quill
        { type: 'class', value: 'CodeMirror-line' },   // CodeMirror
        { type: 'class', value: 'ace_content' },       // Ace Editor
        { type: 'class', value: 'jodit-wysiwyg' },     // Jodit
        { type: 'class', value: 'cke_editable' },      // CKEditor
        { type: 'class', value: 'mce-content-body' },  // TinyMCE
        { type: 'attr', name: 'data-gramm' },          // Grammarly
        { type: 'attr', name: 'data-medium-editor-element' }, // Medium Editor
        { type: 'attr', name: 'role', value: 'textbox' }      // Generic role
      ];
    
      // Check for these indicators
      for (const indicator of editorIndicators) {
        if (indicator.type === 'class' && element.classList.contains(indicator.value)) {
          return true;
        } else if (indicator.type === 'attr' && indicator.value) {
          if (element.getAttribute(indicator.name) === indicator.value) {
            return true;
          }
        } else if (indicator.type === 'attr' && element.hasAttribute(indicator.name)) {
          return true;
        }
      }
      
      // Look for contenteditable parents for cases where the actual editable
      // content is inside a contenteditable container
      let parent = element.parentElement;
      while (parent) {
        if (parent.isContentEditable) {
          return true;
        }
        parent = parent.parentElement;
      }
    }
  } catch (e) {
    // If we can't access computed style, we can't determine if it's editable
  }
  
  return false;
}

export function isCursorInEditableField(el = document.activeElement) {
  if (!el) return false;
  
  // Traverse shadow roots to find the deepest active element
  while (el.shadowRoot?.activeElement) {
    el = el.shadowRoot.activeElement;
  }
  
  const tag = el.tagName?.toUpperCase();
  
  if (tag === 'INPUT') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    const nonEditableTypes = ['button','checkbox','file','hidden','image','radio','reset','submit','range'];
    return !nonEditableTypes.includes(type) && !el.disabled && !el.readOnly;
  }
  
  if (tag === 'TEXTAREA') return !el.disabled && !el.readOnly;
  if (el.isContentEditable) return true;
  
  return false;
}

export function traverseIsEditable(curNode){

  var loopCount = 0;
  while (curNode) {
    var tag = curNode.tagName;
    var lcTag = "";
    tag && (lcTag = tag.toLowerCase());
    loopCount++;
    if (loopCount >= 10 || lcTag === "body" || lcTag === "html") {
      break;
    }
    if( isEditable( curNode ) ){
      return true;
    }
    if (curNode) curNode = curNode.parentNode;
  }

  return false;
}