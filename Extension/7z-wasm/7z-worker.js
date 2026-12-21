import SevenZip from "./7zz.es6.js";

let sz = null;
let isReady = false;
const archives = new Map();

let stdoutBuffer = []; // This will hold our lines
// --------------------
// INIT
// --------------------
async function init(wasmUrl) {
  if (sz) return;
  sz = await SevenZip({
    locateFile: (path) =>
      path.endsWith(".wasm") ? wasmUrl : path,
    //print: (t) => console.log("7z:", t),
    //printErr: (t) => console.error("7z err:", t)
    print: (txt) => {
      stdoutBuffer.push(txt); // Capture every line 7z outputs
    },

    printErr: (txt) => {
      stdoutBuffer.push(txt);
    }

  });
  isReady = true;
}

// --------------------
// HELPERS
// --------------------
function ensureArchive(name, data) {
  if (!archives.has(name)) {
    // Convert ArrayBuffer to Uint8Array if needed
    let fileData = data;
    if (data instanceof ArrayBuffer) {
      fileData = new Uint8Array(data);
    }
    sz.FS.writeFile(name, fileData);
    archives.set(name, true);
  }
}

// --------------------
// LIST FILES BY EXTRACTION
// --------------------
function listArchiveByExtract(archiveName, password) {
  // 1. Clear the buffer from any previous commands
  stdoutBuffer = []; 

  // 2. Call the list command
  // Ensure the archive exists in the VFS first!
  const args = ["l", "-slt", "-ba", archiveName];
  if (password) {  
    args.push(`-p${password}`);
  }  
  const exitCode = sz.callMain(args);
 
   if (exitCode !== 0) {
     throw new Error("7z list command failed");
   }
 
   // 3. stdoutBuffer now contains the lines of the table
   return parse7zList(stdoutBuffer);
 }

 function cleanLine(line) {
  // Remove backspace sequences repeatedly
  while (line.includes('\x08')) {
    line = line.replace(/.\x08/g, '');
  }

  // Remove control characters
  line = line.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();

  // If this line contains "Path =", extract just that part and everything after
  const pathIndex = line.indexOf('Path =');
  if (pathIndex !== -1) {
    line = line.substring(pathIndex);
  }

  return line;
}
 
function parse7zList(lines) {
  const files = [];
  let currentFile = null;

  for (let rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;

    // Parse the key-value pair FIRST, before checking what key it is
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.substring(0, eqIndex).trim();
    const value = line.substring(eqIndex + 1).trim();

    // NOW check if this is a "Path =" line
    if (key === 'Path') {
      // Finish the previous file before starting a new one
      if (currentFile && currentFile.name) {
        files.push(currentFile);
      }
      currentFile = { name: value };
      continue; // Skip to next line after setting Path
    }

    // Only process other fields if we have a current file
    if (!currentFile) continue;

    switch (key) {
      case 'Size': {
        const n = parseInt(value, 10);
        if (!isNaN(n)) currentFile.size = n;
        break;
      }

      case 'Packed Size': {
        const n = parseInt(value, 10);
        if (!isNaN(n)) currentFile.compressed = n;
        break;
      }

      case 'Modified': {
        const [d, t] = value.split(' ');
        currentFile.date = d;
        currentFile.time = t;
        break;
      }

      case 'Attributes':
        currentFile.attr = value;
        break;

      case 'Folder':
        currentFile.isFolder = (value === '+');
        break;
    }
  }

  // Don't forget the last file!
  if (currentFile && currentFile.name && currentFile.isFolder !== true) {
    files.push(currentFile);
  }

  return files;
}

// --------------------
// MESSAGE HANDLER
// --------------------
self.onmessage = async (e) => {
  const { type, id, wasmUrl, name, data, files, password } = e.data;
  try {
    // INIT
    if (type === "init") {
      await init(wasmUrl);
      self.postMessage({ type: "ready" });
      return;
    }

    if (!isReady) {
      throw new Error("Worker not initialized. Call init first.");
    }

    if (type === "clear-all") {

      archives.clear();
      const files = sz.FS.readdir('/');
    
      files.forEach(file => {
        if (file === "." || file === "..") return;
    
        const full = "/" + file;
        try {
          const stat = sz.FS.stat(full);
    
          if (sz.FS.isDir(stat.mode)) {
            // 🔥 remove _out_* folders properly
            const children = sz.FS.readdir(full);
    
            for (const child of children) {
              if (child === "." || child === "..") continue;
              try { sz.FS.unlink(`${full}/${child}`); } catch {}
            }
    
            try { sz.FS.rmdir(full); } catch {}
          } else {
            sz.FS.unlink(full);
          }
    
        } catch {}
      });
    
      self.postMessage({ type: "clear-result", id, success: true });
      return;
    }

    if (type === "list") {
      ensureArchive(name, data);

      try {
        const parsed = listArchiveByExtract(name, password);

        if (!parsed || parsed.length === 0) {
          self.postMessage({
            type: "list-result",
            id,
            success: false,
            error: "PASSWORD_REQUIRED",
            data: []
          });
          return;
        }

        self.postMessage({
          type: "list-result",
          id,
          success: true,
          data: parsed
        });

      } catch (err) {
        self.postMessage({
          type: "list-result",
          id,
          success: false,
          error: "PASSWORD_REQUIRED",
          data: []
        });
      }

      return;
    }

    // EXTRACT
    if (type === "extract") {
      // Assuming 'files' is an array with one filename, e.g., ["path/to/file.txt"]
      const targetFile = files[0];       
      ensureArchive(name, data);
      
      const outDir = `_out_${Date.now()}`;
      try { sz.FS.mkdir(outDir); } catch (e) {}
    
      // 1. Tell 7z to extract ONLY the target file
      // Syntax: 7z x archive.zip -o_out_dir "path/to/file.txt" -y
      const args = ["x", name, `-o${outDir}`, "-y", targetFile];

      // critical 👇
      if (password) {
        args.push(`-p${password}`);
      } else {
        args.push("-p_DUMMY_"); // Use a clearly fake password instead of empty// 🔥 prevents WASM crash
      }
      stdoutBuffer = [];
      const exitCode = sz.callMain(args);
      const output = stdoutBuffer.join("\n");

      // 🔴 FIRST: detect password issues
      if (
        output.includes("Wrong password") 
      ){
        self.postMessage({
          type: "extract-result",
          id,
          success: false,
          error: "PASSWORD_REQUIRED"
        });
        return;
      }
    
      if (exitCode === 0) {
        // 2. Read ONLY the specific file you just extracted
        // Note: 7z 'x' preserves folder structure, so the file 
        // will be at outDir + original internal path
        const fullPath = `${outDir}/${targetFile}`;
        
        try {
          const fileData = sz.FS.readFile(fullPath);
          const results = { [targetFile]: fileData };
    
          self.postMessage({
            type: "extract-result",
            id,
            data: results,
            success: true
          });
    
          // 3. Cleanup: Delete the file and the folder to free up RAM
          // (Optional but highly recommended for WASM)
          sz.FS.unlink(fullPath); 
        } catch (readErr) {
          console.error("File extracted but could not be read from VFS", readErr);
        }
      } else {
        self.postMessage({ type: "extract-result", id, success: false, error: "7z failed" });
      }
      
      return;
    }

    throw new Error(`Unknown message type: ${type}`);

  } catch (err) {
    console.error("Worker error:", err);
    self.postMessage({
      type: "error",
      id,
      error: err?.message || String(err),
      scope: type === "init" ? "init" : "runtime"
    });
  }
};
