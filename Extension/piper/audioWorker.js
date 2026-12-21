onmessage = async function(e) {
    const { resAudio, resSampleRate, chkOutput, lameminurl } = e.data;
  
    importScripts(lameminurl);    
    const mp3blob = await convertFloatPcmToMp3( resAudio, resSampleRate, chkOutput );
  
    postMessage(mp3blob);
  };
  
  function floatPcmToWav(floatPcmData, sampleRate = 24000) {
    const pcm16 = new Int16Array(floatPcmData.length);
    for (let i = 0; i < floatPcmData.length; i++) {
      const s = Math.max(-1, Math.min(1, floatPcmData[i]));
      pcm16[i] = s < 0 ? s * 32768 : s * 32767;
    }
  
    const buffer = new ArrayBuffer(44 + pcm16.byteLength);
    const view = new DataView(buffer);
  
    function writeString(view, offset, string) {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    }
  
    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + pcm16.byteLength, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, pcm16.byteLength, true);
  
    new Uint8Array(buffer, 44).set(new Uint8Array(pcm16.buffer));
  
    return buffer;
  }

  async function convertFloatPcmToMp3(floatPcmData, sampleRate, mp3Only) {
        // Convert Float32Array directly to Int16Array for lamejs
        const pcm16 = new Int16Array(floatPcmData.length);
        for (let i = 0; i < floatPcmData.length; i++) {
            const s = Math.max(-1, Math.min(1, floatPcmData[i]));
            pcm16[i] = s < 0 ? s * 32768 : s * 32767;
        }
        
        // Encode directly to MP3
        if (typeof mp3encoder === 'undefined' || mp3encoder == null || mp3Only == false) {
            mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128);
        }
        
        const mp3Buffer = mp3encoder.encodeBuffer(pcm16);
        
        const mp3Data = [];
        mp3Data.push(mp3Buffer);
        const finalMp3 = mp3encoder.flush();
        mp3Data.push(finalMp3);
      
        return mp3Data;
  }

  
  // Manual WAV decoding without AudioContext
  async function convertBlobToMp3Manual(blob, mp3Only, sampleRate) {
    
    const arrayBuffer = await blob.arrayBuffer();
    const samples = decodeWavManually(arrayBuffer);
    
    // Convert Float32Array to Int16Array
    function convertToPCM16(samples) {
      const pcm = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 0x7fff;
      }
      return pcm;
    }
  
    // Encode to MP3 using lamejs
    if (typeof mp3encoder === 'undefined' || mp3encoder == null || mp3Only == false) {
      mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128); // assuming mono
    }
    
    const pcm16Samples = convertToPCM16(samples);
    const mp3Buffer = mp3encoder.encodeBuffer(pcm16Samples);
  
    if (mp3Only == true) {
      if (typeof global_mp3Data === 'undefined') global_mp3Data = [];
      if (typeof totalSamples === 'undefined') totalSamples = 0;
      if (typeof durationInSecondsArray === 'undefined') durationInSecondsArray = [];
      
      global_mp3Data.push(mp3Buffer);
      totalSamples += pcm16Samples.length;
      const durationInSeconds = totalSamples / sampleRate;
      durationInSecondsArray.push(durationInSeconds);
      return null;
    }
  
    const mp3Data = [];
    mp3Data.push(mp3Buffer);
    const finalMp3 = mp3encoder.flush();
    mp3Data.push(finalMp3);
  
    return mp3Data;
  }
  
  // Manual WAV decoder
  function decodeWavManually(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    
    // Read WAV header
    const riff = String.fromCharCode(...new Uint8Array(arrayBuffer, 0, 4));
    if (riff !== 'RIFF') throw new Error('Invalid WAV file');
    
    const wave = String.fromCharCode(...new Uint8Array(arrayBuffer, 8, 4));
    if (wave !== 'WAVE') throw new Error('Invalid WAV file');
    
    // Find fmt chunk
    let offset = 12;
    while (offset < arrayBuffer.byteLength) {
      const chunkId = String.fromCharCode(...new Uint8Array(arrayBuffer, offset, 4));
      const chunkSize = view.getUint32(offset + 4, true);
      
      if (chunkId === 'fmt ') {
        const audioFormat = view.getUint16(offset + 8, true);
        const numChannels = view.getUint16(offset + 10, true);
        const sampleRate = view.getUint32(offset + 12, true);
        const bitsPerSample = view.getUint16(offset + 22, true);
        
        // Find data chunk
        let dataOffset = offset + 8 + chunkSize;
        while (dataOffset < arrayBuffer.byteLength) {
          const dataChunkId = String.fromCharCode(...new Uint8Array(arrayBuffer, dataOffset, 4));
          const dataChunkSize = view.getUint32(dataOffset + 4, true);
          
          if (dataChunkId === 'data') {
            // Read PCM data
            const pcmData = new Int16Array(arrayBuffer, dataOffset + 8, dataChunkSize / 2);
            
            // Convert to Float32Array (normalized to -1 to 1)
            const floatData = new Float32Array(pcmData.length);
            for (let i = 0; i < pcmData.length; i++) {
              floatData[i] = pcmData[i] / 32768.0;
            }
            
            return floatData;
          }
          
          dataOffset += 8 + dataChunkSize;
        }
      }
      
      offset += 8 + chunkSize;
    }
    
    throw new Error('Could not find data chunk in WAV file');
  }