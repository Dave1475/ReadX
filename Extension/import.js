document.getElementById('importBtn').addEventListener('click', importSettings);

function importSettings() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (file) importChromeStorage(file);
  };
  input.click();
}

function importChromeStorage(file) {
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      const imported = JSON.parse(e.target.result);
      const existing = await chrome.storage.local.get();

      // Remove runtime state from import
      const { onOff, isPlaying, ...importedRest } = imported;
      const merged = { ...existing, ...importedRest };

      if (Array.isArray(imported.onnxVoiceList)) {
        const existingVoices = Array.isArray(existing.onnxVoiceList) ? existing.onnxVoiceList : [];
        const importedVoices = imported.onnxVoiceList;

        // Start with all existing voices
        const voiceMap = new Map(existingVoices.map(v => [v.voiceName, v]));

        // Process imported voices
        importedVoices.forEach(importedVoice => {
          const localVoice = voiceMap.get(importedVoice.voiceName);

          if (localVoice) {
            // Preserve local path and needsDownload
            const mergedVoice = { 
              ...importedVoice, 
              onnxPath: localVoice.onnxPath,
              jsonPath: localVoice.jsonPath,
              needsDownload: localVoice.needsDownload,
              region: localVoice.region,
              readtype: localVoice.readtype
            };
            voiceMap.set(importedVoice.voiceName, mergedVoice);
          } else {
            // New voice – mark for download, path undefined
            const newVoice = { 
              ...importedVoice, 
              needsDownload: true 
            };
            voiceMap.set(importedVoice.voiceName, newVoice);
          }
        });

        // Convert map back to array
        merged.onnxVoiceList = Array.from(voiceMap.values());
      }

      chrome.storage.local.set(merged, () => {
        document.getElementById('status').textContent = 'Settings imported successfully!';
      });
    } catch (err) {
      document.getElementById('status').textContent = 'Error reading JSON file.';
      console.error(err);
    }
  };
  reader.readAsText(file);
}
