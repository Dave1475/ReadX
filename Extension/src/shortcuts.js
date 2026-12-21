export function checkShortcutKey(keyToCheck, e) {
  // Parse the keyboard shortcut without forcing lowercase
  const parts = keyToCheck?.split("+");
  if (!parts || parts.length === 0) return false;
  
  // Check for modifiers (regardless of case)
  const checkForAlt = keyToCheck.toLowerCase().indexOf("alt") >= 0;
  const checkForCtrl = keyToCheck.toLowerCase().indexOf("ctrl") >= 0;
  
  // Get the actual key (the last part of the shortcut) while preserving case
  const key = parts[parts.length - 1]?.trim();
  
  // Verify the key is valid and modifiers match
  if (
    keyToCheck && 
    key?.length >= 1 && 
    checkForAlt === e.altKey && 
    checkForCtrl === e.ctrlKey && 
    (e.key === key || e.code.toLowerCase() == key.toLowerCase() )  // Case-sensitive comparison
  ) {
    return true;
  }
  
  return false;
}

export function validatePlayPause( keyToCheck ){
  // Parse the keyboard shortcut without forcing lowercase
  const parts = keyToCheck?.split("+");
  if (!parts || parts.length === 0) return false;
  
  // Check for modifiers (regardless of case)
  const checkForAlt = keyToCheck.toLowerCase().indexOf("alt") >= 0;
  const checkForCtrl = keyToCheck.toLowerCase().indexOf("ctrl") >= 0;
  
  // Get the actual key (the last part of the shortcut) while preserving case
  const key = parts[parts.length - 1]?.trim();

  if( checkForAlt || checkForCtrl ){
    return true;
  }

}

const MODIFIERS = ['Ctrl', 'Shift', 'Alt', 'Meta'];

function normalizeKey(code) {
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'MetaLeft' || code === 'MetaRight') return 'Meta';
  return (code || '').replace('Key', '').replace('Digit', '');
}

// Takes the stored string, e.g. "Ctrl + Shift + K\u200B"
export function parseShortcut(shortcutString) {
  const cleanKey = shortcutString.slice(0, -1); // strip trailing \u200B marker
  const parts = cleanKey.split(' + ').map(p => p.trim());

  const ctrl = parts.includes('Ctrl') || parts.includes('Meta');
  const shift = parts.includes('Shift');
  const alt = parts.includes('Alt');
  const mainKey = parts.find(p => !MODIFIERS.includes(p));

  return { ctrl, shift, alt, mainKey, hasModifier: ctrl || shift || alt };
}

export function matchesShortcut(parsed, e) {
  const hasCtrl = e.ctrlKey || e.metaKey;
  return (
    hasCtrl === parsed.ctrl &&
    e.shiftKey === parsed.shift &&
    e.altKey === parsed.alt &&
    parsed.mainKey === normalizeKey(e.code)
  );
}