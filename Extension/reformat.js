'use strict';

/* ── Display Controls ── */
/* ── Display Controls ── */
(function () {
  const SIZES = [
    { label: 'XS', output: '0.82rem', input: '0.72rem' },
    { label: 'S',  output: '0.95rem', input: '0.78rem' },
    { label: 'M',  output: '1.1rem',  input: '0.8rem'  },
    { label: 'L',  output: '1.28rem', input: '0.88rem' },
    { label: 'XL', output: '1.5rem',  input: '0.96rem' },
    { label: 'XXL',output: '1.75rem', input: '1.05rem' },
  ];
  const DEFAULT_IDX = 2;

  const output    = document.getElementById('myOutput');
  const input     = document.getElementById('myDIV');
  const label     = document.getElementById('fontSizeLabel');
  const decBtn    = document.getElementById('fontDecBtn');
  const incBtn    = document.getElementById('fontIncBtn');
  const darkToggle = document.getElementById('darkToggle'); 
  const darkLabel  = document.getElementById('darkLabel');

  const ttsbtn =  document.getElementById('tts');
  const narratebtn = document.getElementById('narrate');

  setTimeout(() => {
    let voiceName = window?.ReadXG?.voiceName;
    if (isMobile() && voiceName && (voiceName.includes("WebGPU") || voiceName.startsWith("Remote"))) {
      ttsbtn.style.display = 'block';
      return;
    }
  }, 5000);
  
  if( !isMobile() || 1 == 1 ){
  	narratebtn.style.display = 'block';
  } 
  
narratebtn.addEventListener('click', () => {
  const sel = window.getSelection().toString().trim();
  const text = sel || document.getElementById('myOutput').innerText;

  chrome.runtime.sendMessage({ type: 'setSelectedText', text });
  chrome.tabs.create({ url: chrome.runtime.getURL('piper/kokoro8M.html') });
});
  

  ttsbtn.addEventListener('click', () => {

      let selectedText = document.getElementById("myOutput").innerText;

      chrome.runtime.sendMessage({ type: "setSelectedText", text: selectedText });
      // wait 3 seconds...
      setTimeout(() => {
          window?.ReadXsendMessageToBackground("readx tts"); 
      }, 1000);
    });


  // Load stored settings
  chrome.storage.local.get({ reformatFontIdx: DEFAULT_IDX, reformatDark: false }, prefs => {
    let sizeIdx = prefs.reformatFontIdx;
    const darkPref = prefs.reformatDark;

    if (darkPref) {
      document.body.classList.add('dark-mode');
      darkToggle.checked = true;
      darkLabel.textContent = 'Light';
    }

    function applySize() {
      const s = SIZES[sizeIdx];
      if (output) output.style.fontSize = s.output;
      if (input) input.style.fontSize  = s.input;
      if (label) label.textContent     = s.label;
      decBtn.disabled = sizeIdx === 0;
      incBtn.disabled = sizeIdx === SIZES.length - 1;

      chrome.storage.local.set({ reformatFontIdx: sizeIdx });
    }

    decBtn.addEventListener('click', () => { if (sizeIdx > 0) { sizeIdx--; applySize(); } });
    incBtn.addEventListener('click', () => { if (sizeIdx < SIZES.length - 1) { sizeIdx++; applySize(); } });

    darkToggle.addEventListener('change', () => {
      const on = darkToggle.checked;
      document.body.classList.toggle('dark-mode', on);
      darkLabel.textContent = on ? 'Light' : 'Dark';
      chrome.storage.local.set({ reformatDark: on });
    });

    applySize();
  });
})();

// ── State ─────────────────────────────────────────────────────────────────
let loadedHTML = '';
let loadImages = true;
let bookHash;
const activeBlobUrls = new Set();
const imageCache = {};

let sevenZip;
let password = null;

// later (e.g. when switching books)
function cleanupBlobs() {
  for (const url of activeBlobUrls) {
    URL.revokeObjectURL(url);
  }
  
  activeBlobUrls.clear();
  // reset cache
  for (const key in imageCache) delete imageCache[key];
}

// ── Tab switching & UI Visibility ─────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {

    document.querySelectorAll('#fileStatus, #mobiStatus').forEach(s => {
      s.style.display = 'none';
      s.textContent = '';
    });
    
    const mode = btn.dataset.tab;

    // Switch active tab
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('tab-' + mode).classList.add('active');

    const optionsGrid = document.getElementById('optionsGrid');
    const actionRow = document.getElementById('actionRow');
    const outputSection = document.getElementById('outputSection');

    // References to options
    const pasteOptions = Array.from(optionsGrid.querySelectorAll('#chkBR, #stripHTML'));
    const epubOption = document.getElementById('optEpubImages');
    const mobiOption = document.getElementById('optMobiCover');

    // Hide all options first
    pasteOptions.forEach(o => o.parentElement.style.display = 'none');
    epubOption.style.display = 'none';
    mobiOption.style.display = 'none';

    // Show relevant options per tab
    if (mode === 'paste') {
      pasteOptions.forEach(o => o.parentElement.style.display = 'flex');
      actionRow.style.display = 'flex';           // show buttons
      outputSection.style.display = 'none';      // show output
    } else if (mode === 'epub') {
      epubOption.style.display = 'flex';
      actionRow.style.display = 'none';           // hide buttons
      outputSection.style.display = 'none';
      document.getElementById('myOutput').innerHTML = '';
    } else if (mode === 'mobi') {
      mobiOption.style.display = 'flex';
      actionRow.style.display = 'none';           // hide buttons
      outputSection.style.display = 'none';
      document.getElementById('myOutput').innerHTML = '';
    }
  });
});

// ── Drag-over highlight ───────────────────────────────────────────────────
['epubDrop', 'mobiDrop'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drag-over'); });
  el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
  el.addEventListener('drop', (e) => { 
    e.preventDefault(); 
    el.classList.remove('drag-over'); 
  });
});

const epubCheckbox = document.getElementById('epubLoadImages');
const mobiCheckbox = document.getElementById('mobiLoadCover');

function syncLoadImages(state) {
  epubCheckbox.checked = state;
  mobiCheckbox.checked = state;
  loadImages = state;
}

// any change syncs both
epubCheckbox.addEventListener('change', () => {
  syncLoadImages(epubCheckbox.checked);
});

mobiCheckbox.addEventListener('change', () => {
  syncLoadImages(mobiCheckbox.checked);
});

document.getElementById('reformatBtn').addEventListener('click', () => {
  bookHash = null;
  myFunction();
  clearSelection();
});
document.getElementById('clearBtn').addEventListener('click', clearAll);

// ── EPUB Loader ───────────────────────────────────────────────────────────
// ── EPUB Loader ───────────────────────────────────────────────────────────
document.getElementById('epubFile').addEventListener('change', async function () {
  if (!this.files || this.files.length === 0) return;
  const file = this.files[0];
  this.value = '';
  await loadEPUB(file);
});

document.getElementById('epubFile').addEventListener('cancel', function () {
  this.value = '';
});

document.getElementById('epubDrop').addEventListener('drop', async e => {
  const file = e.dataTransfer.files[0];
  if (file) await loadEPUB(file);
});

function deriveNamespace(href) {
  return href.split('/').pop()
    .replace(/\.(xhtml|html)$/i, '')
    .replace(/[^a-zA-Z0-9_-]/g, '');
}


function deriveHashName(file) {
  const name = file.name.toLowerCase();
  const lastHalf = name.slice(Math.ceil(name.length / 2));
  const secondHash = hashBookName(lastHalf  + '|' + file.size ).substring(0,2);

  bookHash = hashBookName(name + '|' + file.size) + secondHash;
}

function hashBookName(name) {
  const chars = 'abcdeghijklmnopqrstuvwxyzABCDEGHIJKLMNOPQRSTUVWXYZ0123456789';
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = (Math.imul(h, 0x01000193) >>> 0);
  }
  // fold 32 bits into 4 chars (6 bits each → 24 bits used)
  return (
    chars[(h >>> 26) % chars.length] +
    chars[(h >>> 20) % chars.length] +
    chars[(h >>> 14) % chars.length] +
    chars[(h >>>  8) % chars.length]
  );
}

function collectAndRewriteHrefs(html, referencedIds, currentNamespace) {
  let changed = false;

  // Cross-file: rewrite href AND register the target id
  html = html.replace(/href="([^"#]+?)(?:\.xhtml|\.html)#([^"]+)"/gi, (_, file, frag) => {
    const ns = deriveNamespace(file);
    const namespacedFrag = `${ns}_NS_${frag}`;
    referencedIds.add(namespacedFrag);
    changed = true;
    return `href="#${namespacedFrag}"`;
  });

  // Same-file: rewrite href AND register the target id
  html = html.replace(/href="#([^"]+)"/gi, (match, frag) => {
    if (frag.includes('_NS_')) return match; // already namespaced, no change
    const namespacedFrag = `${currentNamespace}_NS_${frag}`;
    referencedIds.add(namespacedFrag);
    changed = true;
    return `href="#${namespacedFrag}"`;
  });

  return changed ? { changed: true, html } : { changed: false, html: null };
}

function namespaceChapterIds(html, namespace, referencedIds) {
  // Only job now is renaming ids that were actually linked to
  return html.replace(/\bid="([^"]+)"/gi, (match, id) => {
    if (id.includes('_NS_')) return match;
    const namespacedId = `${namespace}_NS_${id}`;
    return referencedIds.has(namespacedId) ? `id="${namespacedId}"` : match;
  });
}


async function loadFB2(file){

  deriveHashName(file);
  
  const text = await file.text();
  const html = convertFB2ToHTML(text, loadImages);  
  const out = document.getElementById('myOutput');
  out.innerHTML = html;

  const status = document.getElementById('fileStatus');
  
  location.hash = "#" + bookHash;
  setStatus(status, 'ok', `✓ Loaded "${file.name}"`);
  

  document.getElementById('outputSection').style.display = 'block';
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

let cachedZip = null;
let cachedEntries = [];
let cachedFileName = null;
async function continueWithFile( file ){
  loadEPUB(file);
}

async function onUserPickedEntry(index, from7zip = false) {

  let file; 
  const innerEntry = cachedEntries[index];
  const innerName  = innerEntry.name.split('/').pop();

  if( !from7zip ){
    const mimeType   = innerName.toLowerCase().endsWith('.epub')
      ? 'application/epub+zip' : 'application/octet-stream';
    file = new File([await innerEntry.async('blob')], innerName, { type: mimeType });
  }else{
    const innerName = innerEntry.name.split('/').pop();
  
    // EXTRACT (pass buffer directly again)
    let extracted = await sevenZip.extractFiles(
      cachedFileName,
      cachedZip,
      [innerEntry.name], password
    );

    while( extracted.passwordRequired ){
      password = await showPasswordDialog();
      if( password == null ){
        return;
      }
      extracted = await sevenZip.extractFiles(
        cachedFileName,
        cachedZip,
        [innerEntry.name], password
      );
      
    }
    file = new File(
      [extracted[innerEntry.name]],
      innerName,
      {
        type: innerName.endsWith('.epub')
          ? 'application/epub+zip'
          : 'application/octet-stream'
      }
    );

    clearArchive();
  }

  // cleanup BEFORE continuing (safe point)
  cachedZip = null;
  cachedEntries = [];
  cachedFileName = null;

  continueWithFile(file);
}


function clearArchive(){
  
  sevenZip.clearArchive();
  password = null;
}

function showPasswordDialog() {

  password = null;

  return new Promise((resolve) => {
    const container = document.getElementById('filePickerContainer');
    container.innerHTML = '';
    container.classList.add('active');

    const backdrop = document.createElement('div');
    backdrop.id = 'filePickerBackdrop';
    document.body.appendChild(backdrop);

    const icon = document.createElement('div');
    icon.textContent = '🔐';
    icon.className = 'filePicker-icon';
    container.appendChild(icon);

    const label = document.createElement('p');
    label.textContent = 'Password Required';
    label.className = 'filePicker-title';
    container.appendChild(label);

    const sub = document.createElement('p');
    sub.textContent = 'This file is encrypted. Enter the password:';
    sub.className = 'filePicker-sub';
    container.appendChild(sub);

    const input = document.createElement('input');
    input.type = 'password';
    input.className = 'password-input';
    input.placeholder = 'Enter password';
    input.style.cssText = `
      width: 100%;
      padding: 10px 12px;
      margin: 16px 0;
      border: 1px solid #ccc;
      border-radius: 6px;
      font-size: 14px;
      font-family: inherit;
      box-sizing: border-box;
    `;
    container.appendChild(input);

    const buttonGroup = document.createElement('div');
    buttonGroup.style.cssText = `
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 16px;
    `;

    const dismiss = () => {
      container.innerHTML = '';
      container.classList.remove('active');
      backdrop.remove();
    };

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'filePicker-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.style.flex = '1';
    cancelBtn.onclick = () => {
      dismiss();
      resolve(null);
    };

    const okBtn = document.createElement('button');
    okBtn.className = 'filePicker-btn';
    okBtn.textContent = 'OK';
    okBtn.style.flex = '1';
    okBtn.style.background = '#7c6af722';
    okBtn.style.borderColor = '#7c6af755';
    okBtn.onclick = () => {
      dismiss();
      resolve(input.value);
    };

    // Enter key = OK
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        okBtn.click();
      }
    });
    
    buttonGroup.appendChild(cancelBtn);
    buttonGroup.appendChild(okBtn);
    container.appendChild(buttonGroup);

    // Focus input automatically
    input.focus();
  });
}

function showFilePicker(names, from7zip = false) {
  const container = document.getElementById('filePickerContainer');
  container.innerHTML = '';
  container.classList.add('active');

  const backdrop = document.createElement('div');
  backdrop.id = 'filePickerBackdrop';
  document.body.appendChild(backdrop);

  if (cachedFileName) {
    const header = document.createElement('div');
    header.style.cssText = `
      border-bottom: 0.5px solid rgba(255, 255, 255, 0.15);
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);
    `;
    header.innerHTML = `<span style="font-weight: 500; color: rgba(80, 80, 80, 0.95);">${cachedFileName}</span>`;
    container.appendChild(header);
  }

  const icon = document.createElement('div');
  icon.textContent = '📚';
  icon.className = 'filePicker-icon';
  container.appendChild(icon);

  const label = document.createElement('p');
  
  let fileStr = 'Multiple files found';
  if( names.length == 1 ){
    fileStr = "File found"
  }
  label.textContent = fileStr;

  label.className = 'filePicker-title';
  container.appendChild(label);

  const sub = document.createElement('p');
  sub.textContent = 'Choose a file to open:';
  sub.className = 'filePicker-sub';
  container.appendChild(sub);

  const dismiss = () => {
    container.innerHTML = '';
    container.classList.remove('active');
    backdrop.remove();
  };

  const extColors = {
    'EPUB': '#7c6af7',
    'FB2': '#3ab7a0',
    'MOBI': '#e07b4f',
    'RAR': '#f5b041',
    'ZIP': '#0984e3',
    '7Z': '#6c5ce7',
    'AZW3': '#ca85c9',
  };

  const scrollWrap = document.createElement('div');
  scrollWrap.style.cssText = 'display: flex; flex-direction: column; gap: 10px; min-width: min-content;';


  names.forEach((name, index) => {
    const ext   = name.split('.').pop().toUpperCase();
    const color = extColors[ext] || '#888';

    const btn = document.createElement('button');
    btn.className = 'filePicker-btn';

    const badge = document.createElement('span');
    badge.textContent = ext;
    badge.className = `filePicker-badge ext-${ext.toLowerCase()}`;

    const nameSpan = document.createElement('span');
    nameSpan.textContent = name;
    nameSpan.className = 'filePicker-name';

    const arrow = document.createElement('span');
    arrow.textContent = '›';
    arrow.className = 'filePicker-arrow';

    btn.appendChild(badge);
    btn.appendChild(nameSpan);
    btn.appendChild(arrow);

    btn.onmouseover = () => {
      btn.style.background = `${color}22`;
      btn.style.borderColor = `${color}55`;
    };
    btn.onmouseout = () => {
      btn.style.background = '';
      btn.style.borderColor = '';
    };

    btn.onclick = () => { dismiss(); 
        onUserPickedEntry(index, from7zip);      
    };
    scrollWrap.appendChild(btn);
  });

  container.appendChild(scrollWrap);
}



async function loadEPUB(file) {
  clearAll();

  const name = file.name.toLowerCase();
  let outerZip;
  const status = document.getElementById('fileStatus');

  deriveHashName(file);


    
  // --- NEW: AZW3 TO EPUB INTEGRATION ---
  if (file.name.toLowerCase().endsWith('.azw3')) {
    setStatus(status, 'loading', '⟳ Converting AZW3 to EPUB...');
    try {
      const buffer = await file.arrayBuffer();
      const converter = new AZW3ToEPUB(buffer);
      const epubBlob = await converter.convert();
      
      // Overwrite the 'file' variable with our newly generated EPUB
      // Then allow the rest of your function to parse it natively!
      file = new File([epubBlob], file.name.replace('.azw3', '.azw3'), {
        type: 'application/epub+zip'
      });
      
      document.querySelector('.tab-btn.active')?.classList.remove('active');
      document.querySelector('.tab-btn[data-tab="epub"]')?.click();
    } catch (err) {
      setStatus(status, 'err', '✗ AZW3 Conversion Error: ' + err.message);
      return;
    }
  }

  if (name.endsWith('.7z') || name.endsWith('.rar') || name.endsWith('.zip')) {

    if (!sevenZip) {
      sevenZip = new SevenZipWorker();
      await sevenZip.init7z();
    }
  
    const buffer = await file.arrayBuffer();
  
    // LIST (pass buffer directly)
    let files = await sevenZip.listArchive(file.name, buffer);
    while( files.passwordRequired ){
      password = await showPasswordDialog();
      if( password == null ){
        return;
      }
      files = await sevenZip.listArchive(file.name, buffer, password);
    
    }
  
    const epubs = files.filter(f =>
      f.name.toLowerCase().endsWith('.epub')
    );
  
    const fb2s = files.filter(f =>
      f.name.toLowerCase().endsWith('.fb2')
    );
  
    const mobis = files.filter(f =>
      f.name.toLowerCase().endsWith('.mobi')
    );

    const zips = files.filter(f => f.name.toLowerCase().endsWith('.zip'));
    const zip7s = files.filter(f => f.name.toLowerCase().endsWith('.7z'));
    const rars = files.filter(f => f.name.toLowerCase().endsWith('.rar'));
    const azw3s = files.filter(f => f.name.toLowerCase().endsWith('.azw3'));
  
    const candidates = [...epubs, ...fb2s, ...mobis, ...azw3s];
    const nested =  [...zips, ...rars, ...zip7s];
  
    let innerEntry;
  
    if (candidates.length === 1 && nested.length == 0  ) {
      innerEntry = candidates[0];
  
    } else if (candidates.length > 1 || nested.length >= 1 ) {
      cachedZip = buffer;
      cachedEntries = [...candidates, ...nested];
      cachedFileName = file.name;

      const merged = [
        ...candidates.map(e => e.name.split('/').pop()),
        ...nested.map(e => e.name.split('/').pop())
      ];

      showFilePicker(merged, true);
      return;
  
    } else {
      setStatus(status, 'err', '✗ No supported files found in archive');
      return;
    }
  
    const innerName = innerEntry.name.split('/').pop();
  
    // EXTRACT (pass buffer directly again)
    let extracted = await sevenZip.extractFiles(
      file.name,
      buffer,
      [innerEntry.name], password
    );

    while( extracted.passwordRequired ){
      password = await showPasswordDialog();
      if( password == null ){
        return;
      }
      extracted = await sevenZip.extractFiles(
        file.name,
        buffer,
        [innerEntry.name], password
      );

    }
  
    file = new File(
      [extracted[innerEntry.name]],
      innerName,
      {
        type: innerName.endsWith('.epub')
          ? 'application/epub+zip'
          : 'application/octet-stream'
      }
    );

    clearArchive();

  }


  // from here 'file' is always an epub, fb2, or mobi — never a zip
  if (file.name.toLowerCase().endsWith('.fb2'))  return loadFB2(file);
  if (file.name.toLowerCase().endsWith('.mobi')) {
    document.querySelector('.tab-btn.active')?.classList.remove('active');
    document.querySelector('.tab-btn[data-tab="mobi"]')?.click();
    return loadMOBI(file);
  }else{
    document.querySelector('.tab-btn.active')?.classList.remove('active');
    document.querySelector('.tab-btn[data-tab="epub"]')?.click();
  }

  
  
  const bar    = document.getElementById('epubProgressBar');
  const wrap   = document.getElementById('epubProgressWrap');
  
  setStatus(status, 'loading', '⟳ Reading EPUB...');
  showProgress(wrap, bar, 10);

  try {
    const zip = await JSZip.loadAsync(file);
    const containerEntry = zip.file('META-INF/container.xml');
    const containerXml = await containerEntry.async('text');
    const containerDoc = new DOMParser().parseFromString(containerXml, 'application/xml');
    const rootfileEl   = containerDoc.querySelector('rootfile');
    const opfPath = rootfileEl.getAttribute('full-path');
    const opfEntry = zip.file(opfPath);
    const opfText = await opfEntry.async('text');
    const opfDoc  = new DOMParser().parseFromString(opfText, 'application/xml');
    const opfDir  = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/') + 1) : '';

    const manifest = {};
    opfDoc.querySelectorAll('manifest item').forEach(item => {
      manifest[item.getAttribute('id')] = {
        href: item.getAttribute('href'),
        mediaType: (item.getAttribute('media-type') || '').toLowerCase(),
        properties: item.getAttribute('properties') || ''
      };
    });

    const { coverImageHtml, coverFilename } = await getCoverImage(manifest, opfDoc, opfDir, zip);

    const spineIds = Array.from(opfDoc.querySelectorAll('spine itemref')).map(r => r.getAttribute('idref'));

    // First pass: read zip, cache html, collect all cross-file refs
    const referencedIds = new Set();
    const chapters = [];
    for (const id of spineIds) {
      const item = manifest[id];
      if (!item || (!item.mediaType.includes('html') && !item.mediaType.includes('xhtml'))) continue;
      const filePath = resolveEpubPath(opfDir, item.href);
      const zipEntry = zip.file(filePath) || zip.file(item.href);
      if (!zipEntry) continue;
      let html = await zipEntry.async('text');

      if (loadImages && isSpineCoverPage(html, item.properties)) continue;

      const namespace = deriveNamespace(item.href);
      
      const result = collectAndRewriteHrefs(html, referencedIds, namespace);
      if (result.changed) html = result.html; // only overwrite if necessary
      
      chapters.push({ html, namespace });
    }

    // Second pass: rewrite from cache, no zip reads
    let combined = '';
    for (const { html, namespace } of chapters) {
      const injected = `<div class="injectedFilename" id="${namespace}"></div>\n` + html;
      combined += '\n' + namespaceChapterIds(injected, namespace, referencedIds);
    }

    combined = await loadEpubImages(combined, manifest, opfDir, zip, coverFilename, loadImages);
    loadedHTML = combined;
    
    setProgress(bar, 100);
    setStatus(status, 'ok', `✓ Loaded "${file.name}"`);
    setTimeout(() => hideProgress(wrap, bar), 800);
    myFunction(coverImageHtml); 
  } catch (err) {
    setStatus(status, 'err', '✗ EPUB Error: ' + err.message);
  }
}


function isSpineCoverPage(html, spineItemProperties) {
  
  const doc = new DOMParser().parseFromString(html, 'text/html');

  const hasText = doc.body?.textContent.replace(/\s+/g, '').length > 0;
  if (hasText) return false;

  const hasImage = doc.querySelector('img, image, svg image');
  if (!hasImage) return false;

  // Signal 1: calibre marks cover pages explicitly
  if (doc.querySelector('meta[name="calibre:cover"][content="true"]')) return true;

  // Signal 2: epub:type="cover" type markers
  if (doc.querySelector('[epub\\:type="cover"], [epub\\:type*="cover"]')) return true;

  // Signal 3: spine item has properties="cover" in the OPF
  if (spineItemProperties && spineItemProperties.includes('cover')) return true;

  return false;
}

async function getCoverImage(manifest, opfDoc, opfDir, zip) {

  let coverImageHtml = '';
  let coverFilename = '';  // ← add this

  // Strategy 1: look for item with properties="cover-image" (EPUB3)
  let coverItem = Object.values(manifest).find(item =>
    item.properties === 'cover-image'
  );

  // Strategy 2: look for item whose id contains "cover" and is an image (EPUB2 fallback)
  if (!coverItem) {
    const coverEntry = Object.entries(manifest).find(([id, item]) =>
      id.toLowerCase().includes('cover') && item.mediaType.startsWith('image/')
    );
    if (coverEntry) coverItem = coverEntry[1];
  }

  // Strategy 3: check <meta name="cover"> pointing to a manifest id (EPUB2)
  if (!coverItem) {
    const metaCover = opfDoc.querySelector('meta[name="cover"]');
    if (metaCover) {
      const coverId = metaCover.getAttribute('content');
      if (coverId && manifest[coverId]) coverItem = manifest[coverId];
    }
  }

  if (coverItem) {
    const coverPath = resolveEpubPath(opfDir, coverItem.href);
    const coverEntry = zip.file(coverPath) || zip.file(coverItem.href);
    if (coverEntry) {
      const coverBytes = await coverEntry.async('uint8array');
      const coverKey = coverPath; // cache key
      if (!imageCache[coverKey]) {
        const blob = new Blob([coverBytes], { type: coverItem.mediaType });
        const objectUrl = URL.createObjectURL(blob);
        activeBlobUrls.add(objectUrl);
        imageCache[coverKey] = objectUrl;
      }
      const objectUrl = imageCache[coverKey];
      coverImageHtml = `<div style="text-align:center; page-break-after:always;">  <img src="${objectUrl}" style="max-width:100%; height:auto;" alt="Cover"/> </div>\n`;
      coverFilename = coverItem.href.split('/').pop();  // e.g. "cover.jpg"
    }
  }
  
  return { coverImageHtml, coverFilename };

}

// ── MOBI Loader ─────────────────────────────────────
// ── MOBI Loader ──────────────────────────────────────────────────────────
document.getElementById('mobiFile').addEventListener('change', async function () {
  if (!this.files || this.files.length === 0) return;
  const file = this.files[0];
  this.value = '';
  await loadMOBI(file);
});

document.getElementById('mobiFile').addEventListener('cancel', function () {
  this.value = '';
});

document.getElementById('mobiDrop').addEventListener('drop', async e => {
  const file = e.dataTransfer.files[0];
  if (file) await loadMOBI(file);
});


async function loadMOBI(file) {
  clearAll();
  
  deriveHashName(file);

  const status = document.getElementById('mobiStatus');
  const bar    = document.getElementById('mobiProgressBar');
  const wrap   = document.getElementById('mobiProgressWrap');

  setStatus(status, 'loading', '⟳ Parsing MOBI...');
  showProgress(wrap, bar, 10);

  try {
    const buffer = await file.arrayBuffer();
    const bytes  = new Uint8Array(buffer);
    const view   = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    if (bytes.length < 78) throw new Error("Invalid MOBI file (too small).");

    const numRecords = view.getUint16(76);
    const recordOffsets =[];
    for (let i = 0; i < numRecords; i++) {
      recordOffsets.push(view.getUint32(78 + i * 8));
    }

    const r0              = recordOffsets[0];
    const mobiHeaderStart = r0 + 16;
    const headerLen       = view.getUint32(mobiHeaderStart + 4);

    let firstImageRec = 0;
    if (headerLen >= 112 && mobiHeaderStart + 112 <= bytes.length) {
      firstImageRec = view.getUint32(mobiHeaderStart + 108);
    }

    let coverHtml = '';
    if (typeof loadImages !== 'undefined' && loadImages) {
        coverHtml = getMobiCoverHtml(
        bytes, view, recordOffsets, numRecords,
        mobiHeaderStart, headerLen, firstImageRec
      );
    }

    loadedHTML = parseAndCleanMOBI(bytes, recordOffsets, numRecords);

    setProgress(bar, 100);
    setStatus(status, 'ok', `✓ Loaded "${file.name}"`);
    setTimeout(() => hideProgress(wrap, bar), 800);
    myFunction(coverHtml);
  } catch (err) {
    console.error(err);
    setStatus(status, 'err', '✗ MOBI Error: ' + err.message);
  }
}
/**
 * MOBI Byte Extractor (Fixed version)
 */
function parseAndCleanMOBI(bytes, recordOffsets, numRecords) {
  function getEncodingFromCodepage(codepage) {
    const map = {
      1252: 'windows-1252',  1250: 'windows-1250',
      1251: 'windows-1251',  1253: 'windows-1253',
      1254: 'windows-1254',  1255: 'windows-1255',
      1256: 'windows-1256',  1257: 'windows-1257',
      1258: 'windows-1258',  932:  'shift-jis',
      936:  'gbk',           949:  'euc-kr',
      950:  'big5',          65001: 'utf-8',
      20127: 'us-ascii',
    };
    return map[codepage] || 'utf-8';
  }
  
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const r0 = recordOffsets[0];
  const compression = view.getUint16(r0);
  const textRecCount = view.getUint16(r0 + 8);
  const encryption = view.getUint16(r0 + 12);
  
  if (encryption !== 0) throw new Error("DRM protected");

  const mobiHeaderStart = r0 + 16;
  const headerLen = view.getUint32(mobiHeaderStart + 4);

  // FIXED: ExtraDataFlags bounds check - must strictly be read from absolute offset r0+240
  let extraDataFlags = 0;
  if (headerLen >= 228 && r0 + 244 <= bytes.length) {
    extraDataFlags = view.getUint32(r0 + 240);
  }
  if (extraDataFlags === 0xFFFFFFFF) extraDataFlags = 0;

  const startRec = 1;
  let endRec = startRec + textRecCount - 1;
  if (endRec >= numRecords) endRec = numRecords - 1;

  const chunks =[];
  let totalLength = 0;

  for (let i = startRec; i <= endRec; i++) {
    const start = recordOffsets[i];
    const end = (i + 1 < numRecords) ? recordOffsets[i + 1] : bytes.length; 
    if (start >= end) continue;
  
    let data = bytes.slice(start, end);
    
    // Stop reading safely if boundary is hit
    if (data.length >= 8) {
      const sig = String.fromCharCode(...data.slice(0, 8));
      if (sig === 'BOUNDARY') break;
    }
    if (data.length >= 4) {
      const sig = String.fromCharCode(...data.slice(0, 4));
      if (sig === 'INDX' || sig === 'FLIS' || sig === 'TAGX') break;
    }
  
    data = stripMobiTrailingBytes(data, extraDataFlags);
  
    try {
      let decompressed;
      if (compression === 2) {
         decompressed = decompressPalmDOC(data);
      } else if (compression === 1) {
         decompressed = data;
      } else {
         throw new Error("Unsupported compression " + compression);
      }
    
      chunks.push(decompressed);
      totalLength += decompressed.length;
    } catch (e) {
      console.warn(`Block ${i} decompression failed, skipping...`, e);
      continue;
    }
  }

  const finalBytes = new Uint8Array(totalLength);
  let offset = 0;
  for (const c of chunks) {
    finalBytes.set(c, offset);
    offset += c.length;
  }

  let encoding = 'utf-8';
  if (headerLen >= 16 && mobiHeaderStart + 16 <= bytes.length) {
    const codepage = view.getUint32(mobiHeaderStart + 12);
    encoding = getEncodingFromCodepage(codepage);
  }

  if (finalBytes.length >= 3 && finalBytes[0] === 0xEF && finalBytes[1] === 0xBB && finalBytes[2] === 0xBF) {
    encoding = 'utf-8';
  }

  const fallbacks =[encoding, 'utf-8', 'windows-1252', 'latin1'];
  for (const enc of [...new Set(fallbacks)]) {
    try {
      return new TextDecoder(enc, { fatal: true }).decode(finalBytes);
    } catch { continue; }
  }
  
  return new TextDecoder('utf-8', { fatal: false }).decode(finalBytes);
}

function stripMobiTrailingBytes(data, flags) {
  if (!flags || data.length === 0) return data;

  let size = data.length;

  let testFlags = flags >> 1;
  while (testFlags > 0) {
    if (testFlags & 1) {
      size -= getSizeOfTrailingDataEntry(data, size);
    }
    testFlags >>= 1;
  }

  // The multibyte check (bit 0) is executed last
  if (flags & 1) {
    if (size > 0) {
      const trim = (data[size - 1] & 0x03) + 1;
      size -= trim;
    }
  }

  if (size < 0) size = 0;
  return data.slice(0, size);
}

function getSizeOfTrailingDataEntry(data, size) {
  let bitpos = 0;
  let result = 0;
  if (size <= 0) return result;
  while (true) {
    const v = data[size - 1];
    result |= (v & 0x7F) << bitpos;
    bitpos += 7;
    size -= 1;
    if ((v & 0x80) !== 0 || bitpos >= 28 || size === 0) {
      return result;
    }
  }
}

function decompressPalmDOC(data) {
  const out = [];
  for (let i = 0; i < data.length; ) {
    const c = data[i++];
    if (c >= 0x01 && c <= 0x08) { 
      for (let j = 0; j < c && i < data.length; j++) out.push(data[i++]);
    } else if (c <= 0x7F) {
      out.push(c);
    } else if (c >= 0xC0) {
      out.push(32); 
      out.push(c ^ 0x80);
    } else {
      if (i >= data.length) break;
      const c2 = data[i++];
      const distance = (((c & 0x3F) << 8) | c2) >> 3;
      const length = (c2 & 7) + 3;
      const startIdx = out.length - distance;
      
      // Safety: distance must be valid to avoid infinite loops or memory errors
      if (distance > 0 && startIdx >= 0) {
        for (let j = 0; j < length; j++) {
          out.push(out[startIdx + j]);
        }
      }
    }
  }
  return new Uint8Array(out);
}

function fixAccents(text, activeTab) {
  if (!text) return '';

  const mojibakeMap = {
    // Symbols & Punctuation
    'â—†': '◆',   // diamond
    'â€¦': '…',   // ellipsis
    'â€™': '’',   // right single quote
    'â€œ': '“',   // left double quote
    'â€ ': '”',   // right double quote
    'â€“': '–',   // en dash
    'â€”': '—',   // em dash
    'â€¢': '•',   // bullet
    
    // Spanish / Latin Characters (The "Ã" group)
    'Ã±': 'ñ', 'Ã‘': 'Ñ',
    'Ã¡': 'á', 'Ã': 'Á',
    'Ã©': 'é', 'Ã‰': 'É',
    'Ã­': 'í', 'Ã': 'Í',
    'Ã³': 'ó', 'Ã“': 'Ó',
    'Ãº': 'ú', 'Ãš': 'Ú',
    'Ã¼': 'ü', 'Ãœ': 'Ü',
    'Â¿': '¿', 'Â¡': '¡',
    
    // General Artifacts
    'Â ': ' ',    // non-breaking space artifact
    'Â': '',      // stray artifact
  };

  // 1. Sort keys by length (longest first) so we don't accidentally
  // replace "â—†" partially if "â" was also a key.
  const sortedKeys = Object.keys(mojibakeMap).sort((a, b) => b.length - a.length);
  
  // 2. Escape keys for Regex and join with OR (|)
  const pattern = new RegExp(sortedKeys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

  // 3. Replace all at once
  return text.replace(pattern, matched => mojibakeMap[matched]);
}


// ── MOBI Cover Extractor ──────────────────────────────────────────────────
/**
 * Attempts to extract the cover image embedded in a MOBI/KF6 file.
 * The cover record index is stored at offset 108 in the MOBI header;
 * a thumbnail index is at offset 116.  Both are tried in order.
 *
 * @param {Uint8Array} bytes          - Raw file bytes
 * @param {DataView}   view           - DataView over the same buffer
 * @param {number[]}   recordOffsets  - Array of PDB record start offsets
 * @param {number}     numRecords     - Total record count
 * @param {number}     mobiHeaderStart - Byte offset of the MOBI header in record 0
 * @param {number}     headerLen      - Length of the MOBI header
 * @param {number}     firstImageRec  - Index of first image record (MOBI header +108 area gives cover *relative* to this)
 * @returns {string} HTML string with a cover <img>, or '' if not found
 */
function getMobiCoverHtml(bytes, view, recordOffsets, numRecords, mobiHeaderStart, headerLen, firstImageRec) {
  function sniffImageMime(data) {
    if (data.length < 10) return null;
    if (data[0] === 0xFF && data[1] === 0xD8) return 'image/jpeg';
    if (data[0] === 0x89 && data[1] === 0x50) return 'image/png';
    if (data[0] === 0x47 && data[1] === 0x49) return 'image/gif';
    if (data[0] === 0x42 && data[1] === 0x4D) return 'image/bmp';
    if (data[0] === 0x52 && data[1] === 0x49 && data[8] === 0x57) return 'image/webp';
    return null;
  }

  function makeHtml(url) {
    return `<div style="text-align:center; page-break-after:always;">
  <img src="${url}" style="max-width:100%; height:auto;" alt="Cover"/>
</div>\n`;
  }

  function tryRecord(absIdx) {
    if (absIdx < 0 || absIdx >= numRecords) return null;

    if (imageCache[absIdx]) return imageCache[absIdx];

    const start = recordOffsets[absIdx];
    const end   = recordOffsets[absIdx + 1] || bytes.length;
    if (start >= end) return null;
    const data = bytes.slice(start, end);
    const mime = sniffImageMime(data);
    if (!mime) return null;

    const url = URL.createObjectURL(new Blob([data], { type: mime }))
    activeBlobUrls.add(url);
    imageCache[absIdx] = url;

    return url;
  }

  function getPixelArea(data, mime) {
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i + 8 < data.length) {
        if (data[i] !== 0xFF) break;
        const marker = data[i + 1];
        if (marker >= 0xC0 && marker <= 0xC2) {
          const h = (data[i + 5] << 8) | data[i + 6];
          const w = (data[i + 7] << 8) | data[i + 8];
          return w * h;
        }
        const segLen = (data[i + 2] << 8) | data[i + 3];
        if (segLen < 2) break; // malformed, bail
        i += 2 + segLen;
      }
    }
    if (mime === 'image/png') {
      if (data.length >= 24) {
        const w = (data[16] << 24) | (data[17] << 16) | (data[18] << 8) | data[19];
        const h = (data[20] << 24) | (data[21] << 16) | (data[22] << 8) | data[23];
        return w * h;
      }
    }
    if (mime === 'image/gif' && data.length >= 10) {
      const w = data[6] | (data[7] << 8);
      const h = data[8] | (data[9] << 8);
      return w * h;
    }
    if (mime === 'image/bmp' && data.length >= 26) {
      const w = data[18] | (data[19] << 8) | (data[20] << 16) | (data[21] << 24);
      const h = data[22] | (data[23] << 8) | (data[24] << 16) | (data[25] << 24);
      return Math.abs(w * h);
    }
    return 0;
  }

  // ── 1. Check EXTH Header for Explicit Cover/Thumb ────────────────────────
  function getEXTHRecord(recordType) {
    const exthFlagOffset = mobiHeaderStart + 128;
    if (exthFlagOffset + 4 > bytes.length) return null;
    if (!(view.getUint32(exthFlagOffset) & 0x40)) return null;

    const exthStart = mobiHeaderStart + headerLen;
    if (exthStart + 12 > bytes.length) return null;
    if (String.fromCharCode(...bytes.slice(exthStart, exthStart + 4)) !== 'EXTH') return null;

    const recordCount = view.getUint32(exthStart + 8);
    let pos = exthStart + 12;

    for (let i = 0; i < recordCount; i++) {
      if (pos + 8 > bytes.length) break;
      const type = view.getUint32(pos);
      const size = view.getUint32(pos + 4);
      if (size < 8 || pos + size > bytes.length) break;
      if (type === recordType) return view.getUint32(pos + 8);
      pos += size;
    }
    return null;
  }

  let coverOffset = getEXTHRecord(201);
  if (coverOffset === null) coverOffset = getEXTHRecord(202);

  if (coverOffset !== null && coverOffset !== 0xFFFFFFFF) {
    const candidates = [];
    if (firstImageRec !== 0xFFFFFFFF) candidates.push(firstImageRec + coverOffset);
    candidates.push(coverOffset);

    for (const absIdx of candidates) {
      const url = tryRecord(absIdx);
      if (url) return makeHtml(url);
    }
  }

  // ── 2. Smart Fallback: Find Largest Image by Pixel Area ──────────────────
  const JPEG_SCAN_LIMIT = 4096;
  let bestIdx = -1;
  let maxArea = 0;

  const startIdx = (firstImageRec !== 0xFFFFFFFF && firstImageRec > 0) ? firstImageRec : 1;

  for (let i = startIdx; i < numRecords; i++) {
    const start = recordOffsets[i];
    const end   = recordOffsets[i + 1] || bytes.length;
    if (end - start < 3000) continue;

    const header = bytes.slice(start, Math.min(start + 26, bytes.length));
    const mime   = sniffImageMime(header);
    if (!mime) continue;

    const chunk  = bytes.slice(start, Math.min(start + JPEG_SCAN_LIMIT, end));
    const area   = getPixelArea(chunk, mime);

    // If area is 0 (SOF not found in first 4KB), fall back to byte size as tiebreaker
    const score  = area > 0 ? area : (end - start);

    if (score > maxArea) {
      maxArea = score;
      bestIdx = i;
    }
  }

  if (bestIdx !== -1) {
    const url = tryRecord(bestIdx);
    if (url) return makeHtml(url);
  }

  // ── 3. Absolute Fallback: any image ──────────────────────────────────────
  for (let i = startIdx; i < numRecords; i++) {
    const url = tryRecord(i);
    if (url) return makeHtml(url);
  }

  return '';
}
// ── EPUB Image Loader ─────────────────────────────────────────────────────
/**
 * Rewrites every <img src="..."> in the combined EPUB HTML so that
 * relative paths are replaced with blob: object URLs.
 *
 * @param {string}  html     - Combined spine HTML string
 * @param {object}  manifest - Parsed OPF manifest map (id → {href, mediaType, …})
 * @param {string}  opfDir   - Directory prefix of the OPF file (e.g. "OEBPS/")
 * @param {JSZip}   zip      - The loaded JSZip instance
 * @param {boolean} [enabled=true] - Set false to skip image loading entirely
 * @returns {Promise<string>} - HTML with src attributes replaced by blob URLs
 */
async function loadEpubImages(html, manifest, opfDir, zip, coverFilename, enabled = true) {
  if (!enabled) return html;

  const coverFile = coverFilename ? coverFilename.toLowerCase() : null;

  // ── 1. Build a blob URL map keyed THREE ways ──────────────────────────
  const byFullPath = {};
  const byHref     = {};
  const byFilename = {};
  const collisions = new Set();

  await Promise.all(
    Object.values(manifest)
      .filter(item => item.mediaType.startsWith('image/'))
      .map(async item => {
        const zipPath  = resolveEpubPath(opfDir, item.href);
        const entry    = zip.file(zipPath) || zip.file(item.href);
        if (!entry) return;

        let url;
        if (!imageCache[zipPath]){ 
          const bytes    = await entry.async('uint8array');
          const blob     = new Blob([bytes], { type: item.mediaType || guessMimeFromPath(item.href) });
          url = URL.createObjectURL(blob);
          activeBlobUrls.add(url);
          imageCache[zipPath] = url;
        }
        else{  
          url = imageCache[zipPath];
        }
        
        const filename = item.href.split('/').pop();
        byFullPath[zipPath] = url;
        byHref[item.href]   = url;

        if (byFilename[filename] && byFilename[filename] !== url) {
          collisions.add(filename);
        } else {
          byFilename[filename] = url;
        }
      })
  );

  if (collisions.size) {
    console.warn('[EPUB] Duplicate image filenames — filename fallback disabled for:', [...collisions]);
    collisions.forEach(f => delete byFilename[f]);
  }

  // ── 2. Resolver ───────────────────────────────────────────────────────
  function resolveImgSrc(rawSrc) {
    const fromOpf    = normalizePath(resolveEpubPath(opfDir, rawSrc));
    if (byFullPath[fromOpf])  return byFullPath[fromOpf];
    if (byHref[rawSrc])       return byHref[rawSrc];

    const filename = rawSrc.split('/').pop().split('?')[0];
    if (byFilename[filename]) return byFilename[filename];

    console.warn('[EPUB] Could not resolve image:', rawSrc);
    return rawSrc;
  }

  // ── 3. Replace <img src> — skip cover, resolve everything else ────────
  let result = html.replace(
    /<img\b([^>]*?)\bsrc=(["'])([^"']+)\2([^>]*)>/gi,
    (fullMatch, before, quote, src, after) => {
      const srcFilename = src.split('/').pop().split('?')[0].toLowerCase();
      if (coverFile && srcFilename === coverFile) return '';

      const resolved = resolveImgSrc(src);
      return `<img${before}src=${quote}${resolved}${quote}${after}>`;
    }
  );

  // ── 4. Replace SVG <image xlink:href/href> — skip cover ──────────────
  if (coverFile) {
    result = result.replace(
      /<image\b[^>]*(?:xlink:href|href)=(["'])([^"']+)\1[^>]*\/?>/gi,
      (fullMatch, quote, href) => {
        const fname = href.split('/').pop().split('?')[0].toLowerCase();
        return fname === coverFile ? '' : fullMatch;
      }
    );
  }

  return result;
}

// ── Path normaliser: resolves ../ and ./ segments ─────────────────────────
function normalizePath(path) {
  const parts  = path.split('/');
  const result = [];
  for (const part of parts) {
    if (part === '..')  result.pop();
    else if (part !== '.') result.push(part);
  }
  return result.join('/');
}

/** Fallback MIME guesser for images without a manifest entry */
function guessMimeFromPath(path) {
  const ext = path.split('.').pop().toLowerCase();
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
           gif: 'image/gif',  webp: 'image/webp', svg: 'image/svg+xml',
           avif: 'image/avif' }[ext] || 'image/jpeg';
}

/**
 * Hard-coded Mojibake fixer and HTML cleaner
 */
function cleanMobiHTML(html, activeTab) {
  // Step 1: Fix only known mojibake leftovers
  const mojibakeMap = {
    'â€¦': '…',   // ellipsis
    'â€™': '’',   // apostrophe / right single quote
    'â€œ': '“',   // left double quote
    'â€': '”',   // right double quote
    'â€“': '–',   // en dash
    'â€”': '—',   // em dash
    'Â ': ' ',    // non-breaking space artifact
    'Â': '',      // stray artifact
  };

  let fixed = html;
  Object.keys(mojibakeMap).forEach(k => {
    fixed = fixed.split(k).join(mojibakeMap[k]);
  });

  // 2. PREVENT TRUNCATION:
  // MOBI files often have multiple <html> and <body> tags. 
  // Browser DOMParser will stop at the first </body>. 
  // We strip these structure tags so DOMParser treats it as one continuous flow.
  if (activeTab !== 'epub') {
    fixed = fixed.replace(/<title[^>]*>.*?<\/title>/gi, '');
  }else{
    //convert the title urls to hidden div hashes for ahref and convert the chapter links to # ref to redirect there when clicked 
    fixed = fixed.replace(/<title[^>]*>(.*?)<\/title>/gi, (m, title) => {
      // normalize title → match href like "c37.xhtml" → "c37"
      let id = title.trim();
    
      // remove extension if present
      id = id.replace(/\.(xhtml|html)$/i, '');
        
      return `<div id="${id}"></div>`;
    });
    fixed = fixed.replace(/href="([^"]+)"/gi, (m, href) => {
      if (/^(https?:|mailto:|tel:|#)/i.test(href)) return m;
    
      const match = href.match(/^([^#]+?\.(xhtml|html))(#(.+))?$/i);
      if (!match) return m;
    
      const base = match[1].split('/').pop().replace(/\.(xhtml|html)$/i, '');
      const anchor = match[4];
    
      return `href="#${(anchor || base)}"`;
    });
    
  }

  fixed = fixed.replace(/<body\s[^>]*id="([^"]+)"[^>]*>/gi, (m, id) => {
    return `<div id="${id}"></div>`;
  });

  fixed = fixed.replace(/<\/?(html|head|body|meta|link|title)[^>]*>/gi, '');

  // 3. Parse as a fragment
  const parser = new DOMParser();
  // Wrap in a div to ensure the parser treats it as a single block of content
  const doc = parser.parseFromString('<div>' + fixed + '</div>', 'text/html');


  // 3.5 convert bold styles to strong
  doc.querySelectorAll('[style]').forEach(el => {
  const style = el.style;

  const isBold =
    style.fontWeight === 'bold' ||
    parseInt(style.fontWeight, 10) >= 600;

  if (isBold && el.tagName !== 'STRONG' && el.tagName !== 'B') {
    const strong = document.createElement('strong');

    while (el.firstChild) {
      strong.appendChild(el.firstChild);
    }

    el.replaceWith(strong);
  }
  });

  // 4. Remove scripts/styles
  doc.querySelectorAll('script, style').forEach(el => el.remove());

  if (activeTab !== 'epub') {
    doc.body.firstChild.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE && isLikelyCSSBlob(node.textContent)) {
        node.remove();
      }
    });
  }
  
  // 5. Attribute scrubbing
  if (activeTab === 'epub') {
    doc.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
      a.setAttribute('href', '#' + href);
    });
  }

  doc.querySelectorAll('*').forEach(el => {
    let keepAttrs;
    if (el.tagName === 'A'){
      keepAttrs = ['href', 'id'];
    }
    else if (el.tagName === 'IMG' && loadImages) {
      keepAttrs = ['src', 'alt', 'id', 'style']; 
      el.style.cssText  = '';            // wipe any inline styles the EPUB set
      el.style.maxWidth = '80%';
      el.style.width    = 'auto';
      el.style.height   = 'auto';
      el.style.display  = 'block';      // prevents inline spacing gaps
      el.style.margin   = '1em auto';   // centers it while you're at it
    }
    else{ 
      keepAttrs = ['id'];
    }
  
    Array.from(el.attributes).forEach(attr => {
      if (!keepAttrs.includes(attr.name)) el.removeAttribute(attr.name);
    });
  });


  if (activeTab === 'epub') {
    renameIDs( doc );
  }

  // Return the inner content of our wrapper div
  return doc.body.firstChild.innerHTML
    .replace(/<mbp:pagebreak[^>]*>/gi, '<hr class="pb">')
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g, '');
}

function renameIDs(doc) {

  const idMap = {};

  // Pass 1: collect referenced IDs
  const referencedIds = new Set();
  doc.querySelectorAll('a[href^="#"]').forEach(a => {
    const ref = a.getAttribute('href').slice(1);
    if (ref) referencedIds.add(ref);
  });

  // Pass 2a: generate candidate slugs
  const candidateSlugs = new Map(); // oldId → slug
  const targetMap = new Map(); // oldId → elements[]

  referencedIds.forEach(oldId => {
    const targets = doc.querySelectorAll(`[id="${CSS.escape(oldId)}"]`);
    if (!targets.length) return;

    const linkEl = doc.querySelector(`a[href="#${CSS.escape(oldId)}"]`);
    const raw = linkEl?.textContent.trim() || targets[0].textContent.trim();
    if (!raw) return;

    const slug = raw
      .toLowerCase()
      .replace(/[–—]/g, '-')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);

    if (!slug) return;

    candidateSlugs.set(oldId, slug);
    targetMap.set(oldId, targets);
  });

  // Pass 2b: collect all existing IDs
  const existingIds = new Set(
    [...doc.querySelectorAll('[id]')].map(el => el.id)
  );

  // Remove IDs we are about to replace (prevents false collisions)
  candidateSlugs.forEach((_, oldId) => {
    existingIds.delete(oldId);
  });

  // Pass 2c: assign unique slugs
  candidateSlugs.forEach((slug, oldId) => {
    let final = slug;
    let i = 1;

    while (existingIds.has(final)) {
      final = `${slug}-${i++}`;
    }

    existingIds.add(final);
    idMap[oldId] = `${bookHash}---${final}`;
  });

  // Pass 3: rewrite ALL matching elements (handles duplicate IDs)
  idMap && Object.entries(idMap).forEach(([oldId, newId]) => {
    targetMap.get(oldId).forEach(el => {
      el.setAttribute('id', newId);
      if (el.tagName.toLowerCase() === 'a') {
        el.classList.add('readx-anchor-target');
      }
    });
  });

  // Pass 4: rewrite hrefs
  doc.querySelectorAll('a[href^="#"]').forEach(a => {
    const href = a.getAttribute('href')?.trim();
    if (!href || href === '#') return;
    const oldRef = href.slice(1);
    if (!oldRef || !idMap[oldRef]) return;
    a.setAttribute('href', '#' + idMap[oldRef]);
  });

}

function isLikelyCSSBlob(text) {
  const trimmed = text.trim();
  if (trimmed.length < 100) return false;

  // Must have at least one CSS signal to proceed
  const hasCSSSignal = trimmed.includes('@page') || 
                       trimmed.includes('.calibre') || 
                       trimmed.includes('.x-ebookmaker');
  if (!hasCSSSignal) return false;

  // Structural checks
  const openBraces  = (trimmed.match(/\{/g) || []).length;
  const closeBraces = (trimmed.match(/\}/g) || []).length;
  const semicolons  = (trimmed.match(/;/g)  || []).length;
  const props       = (trimmed.match(/:\s*[^;]+;/g) || []).length;
  if (openBraces < 10 || closeBraces < 10 || semicolons < 10 || props < 5) return false;

  // Sample start and end for word ratio
  const sampleSize = 1000;
  const samples = [
    trimmed.slice(0, sampleSize),
    trimmed.slice(-sampleSize)
  ];

  for (const sample of samples) {
    const tokens = sample.split(/\s+/);
    const words = tokens.filter(w => /^\p{L}{3,}$/u.test(w));
    const ratio  = words.length / Math.max(tokens.length, 1);
    if (ratio > 0.6) return false;
  }

  return true;
}

function isMobile() {
  if (navigator.userAgentData) {
    return navigator.userAgentData.mobile;
  }
  return /\bMobi|Android/i.test(navigator.userAgent);
}


// ── Reformat Logic ────────────────────────────────────────────────────────

function myFunction(coverImageHtml='') {
  const activeTabBtn = document.querySelector('.tab-btn.active');
  if (!activeTabBtn) return;
  
  if( bookHash ){
    location.hash = "#" + bookHash;
  }else{
    history.replaceState(null, '', window.location.href.split('#')[0]);
  }

  const activeTab = activeTabBtn.dataset.tab;
  let rawHTML = '';

  if (activeTab === 'paste') {
    let input = document.getElementById('myDIV').value;
    if (!input.trim()) return;
  
    const chkBR = document.getElementById('chkBR').checked;
    const stripHTMLck = document.getElementById('stripHTML').checked;
  
    if (chkBR) {
      input = input.replace(/\n\n/g, '\x00').replace(/\n/g, '<br>').replace(/\x00/g, '\n\n');
    }
  
    if (stripHTMLck) {
      input = input.replace(/&/ig, '&amp;').replace(/</gi, '&lt;').replace(/>/gi, '&gt;')
        .replace(/&lt;br&gt;/ig, '<br>')
        .replace(/&lt;\/br&gt;/ig, '</br>');
    }
  
    rawHTML = '<p>' + input.replace(/\n\n/g, '</p><p>').replace(/\n/g, ' ') + '</p>';

    window.reloadBookmark?.();

  } else {
    if (!loadedHTML) return;
    rawHTML = loadedHTML;
  }

  // Scrubber chain
  rawHTML = cleanMobiHTML(rawHTML, activeTab);
  const finalHTML = fixAccents( coverImageHtml + " "  + rawHTML, activeTab);

  const out = document.getElementById('myOutput');
  out.innerHTML = finalHTML;
  document.getElementById('outputSection').style.display = 'block';
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Helpers ───────────────────────────────────────────────────────────────

function resolveEpubPath(base, href) {
  if (href.startsWith('/')) return href.slice(1);
  return base + href;
}


function clearSelection() {
  if (typeof window === 'undefined') return;
  window.getSelection()?.removeAllRanges();

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }

}

function clearAll() {

  cleanupBlobs();
  clearSelection();

  ['myDIV', 'epubFile', 'mobiFile'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('myOutput').innerHTML = '';
  document.getElementById('outputSection').style.display = 'none';
  loadedHTML = '';
  document.querySelectorAll('.progress-wrap').forEach(w => w.style.display = 'none');
  document.querySelectorAll('#fileStatus, #mobiStatus').forEach(s => {
    s.style.display = 'none';
    s.textContent = '';
  });
}

function setStatus(el, type, text) {
  if (!el) return;
  el.style.display = 'block';
  el.className = type;
  el.textContent = text;

  if (text?.includes("✓ Loaded")) {
    setTimeout(() => {
      window.reloadBookmark?.();
    }, 800);
  }

}
function showProgress(wrap, bar, pct) { if(wrap) wrap.style.display = 'block'; if(bar) bar.style.width = pct + '%'; }
function setProgress(bar, pct) { if(bar) bar.style.width = pct + '%'; }
function hideProgress(wrap, bar) { if(wrap) wrap.style.display = 'none'; if(bar) bar.style.width = '0%'; }
