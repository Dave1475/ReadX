// worker.js
importScripts('lamemin.js');


let mp3encoder = null;

self.onmessage = function (e) {
  const { type, channelData, numberOfChannels, sampleRate, mp3Only } = e.data;

  if (type === 'encode') {
    // Convert Float32Array to Int16Array
    function convertToPCM16(samples) {
      const pcm = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 0x7fff;
      }
      return pcm;
    }

    if (mp3encoder == null || mp3Only === false) {
      mp3encoder = new lamejs.Mp3Encoder(numberOfChannels, sampleRate, 128);
    }

    const samples = convertToPCM16(channelData);
    const mp3Buffer = mp3encoder.encodeBuffer(samples);

    if (mp3Only === true) {
      self.postMessage({ type: 'mp3Only', mp3Buffer, samplesLength: samples.length });
    } else {
      const finalMp3 = mp3encoder.flush();
      self.postMessage({ type: 'mp3Data', mp3Data: [mp3Buffer, finalMp3] });
    }
  }
};
