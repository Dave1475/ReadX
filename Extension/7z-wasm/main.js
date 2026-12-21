class SevenZipWorker {
  constructor() {
    this.worker = null;
    this.initialized = false;
    this.pending = new Map();
    this.requestId = 0;

    this.initResolve = null;
    this.initReject = null;

    this.WORKER_TIMEOUT = 30000;
  }

  getWorker() {
    if (this.worker) return this.worker;

    this.worker = new Worker(
      chrome.runtime.getURL("7z-wasm/7z-worker.js"),
      { type: "module" }
    );

    this.worker.onerror = (err) => {
      console.error("Worker error:", err);

      if (this.initReject && !this.initialized) {
        this.initReject(new Error(`Worker failed: ${err.message}`));
      }

      for (const [id, { reject }] of this.pending.entries()) {
        reject(new Error(`Worker error: ${err.message}`));
        this.pending.delete(id);
      }
    };

    this.worker.onmessage = (e) => this.handleMessage(e.data);

    return this.worker;
  }

  handleMessage(msg) {
    
    if (msg.type === "ready") {
      this.initialized = true;
      this.initResolve?.();
      return;
    }

    if (msg.type === "error" && msg.scope === "init") {
      this.initReject?.(new Error(msg.error));
      return;
    }

    const id = msg.id;
    if (!id || !this.pending.has(id)) return;

    const { resolve, reject, timeoutHandle } = this.pending.get(id);
    this.pending.delete(id);

    clearTimeout(timeoutHandle);

    if (msg.type === "clear-result") {
      resolve({ success: msg.success });
      return;
    }

    if (msg.error === "PASSWORD_REQUIRED") {
      resolve({ passwordRequired: true, data: msg.data || [] });
      return;
    }

    if (msg.type === "error") {
      reject(new Error(msg.error));
    } else {
      resolve(msg.data);
    }
  }

  async init7z() {
    if (this.initialized) return;

    const w = this.getWorker();
    const wasmUrl = chrome.runtime.getURL("7z-wasm/7zz.wasm");

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.initReject = null;
        this.initResolve = null;
        reject(new Error("init timeout"));
      }, this.WORKER_TIMEOUT);

      this.initResolve = () => {
        clearTimeout(timeout);
        resolve();
      };

      this.initReject = (err) => {
        clearTimeout(timeout);
        reject(err);
      };

      w.postMessage({ type: "init", wasmUrl });
    });
  }

  call(type, payload = {}) {
    if (!this.initialized) {
      return Promise.reject(new Error("not initialized"));
    }

    const id = ++this.requestId;

    this.worker.postMessage({ type, id, ...payload });

    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("worker timeout"));
      }, this.WORKER_TIMEOUT);

      this.pending.set(id, {
        resolve: (data) => {
          clearTimeout(timeoutHandle);
          resolve(data);
        },
        reject: (err) => {
          clearTimeout(timeoutHandle);
          reject(err);
        },
        timeoutHandle
      });
    });
  }

  clearArchive() {
    if (!this.initialized) return Promise.resolve();
    // We don't necessarily need to wait for a result, 
    // but using 'call' ensures we know when it's done.
    // const id = ++this.requestId;
    // return  this.worker.postMessage({type:'clear-all', id });
    return this.call("clear-all");
  }

  listArchive(fileName, buffer , password) {
    return this.call("list", { name: fileName, data: buffer, password:password });
  }

  extractFiles(fileName, buffer, files = [], password) {
    return this.call("extract", {
      name: fileName,
      data: buffer,
      files, password
    });
  }
}