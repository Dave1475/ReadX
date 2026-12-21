//two part with piper-worker used with commented out code, saw no differene
importScripts('piper_phonemize.js');

let instance = null;

onmessage = async (e) => {
  const { type, sentence, lang } = e.data;

  // --- Initialization ---
  if (type === 'init') {
    try {
      if (!instance) {
        console.log( "first init");
        instance = await createPiperPhonemize();
      }
      postMessage({ type: 'init-complete' });
    } catch (error) {
      console.error("Phonemizer Worker init error:", error);
      postMessage({ type: 'init-error', error: error.message });
    }
    return;
  }

  // --- Processing ---
  try {
    if (!instance) {
      instance = await createPiperPhonemize();
    }

    // Split sentences using regex
    const regex = /[.!?](?=\s+[^\p{Ll}\p{C}\p{Z}])/gu;
    let sentences = [];
    let lastIndex = 0;
    for (const match of sentence.matchAll(regex)) {
      const end = match.index + 1;
      sentences.push(sentence.substring(lastIndex, end));
      lastIndex = end;
    }
    if (lastIndex < sentence.length) {
      sentences.push(sentence.substring(lastIndex));
    }

    let phonemeResults = [];

    // Generate phonemes for each sentence
    for (let i = 0; i < sentences.length; i++) {
      const exitCode = instance.callMain([
        "--espeak_data", "/espeak-ng-data",
        "--language", lang,
        "--input", JSON.stringify([{ text: sentences[i] }])
      ]);

      if (exitCode !== 0) throw new Error("Phonemization failed");

      const results = instance.getStoredPhonemes();
      instance.clearStoredPhonemes();
      const parsed = JSON.parse(results);

      phonemeResults.push({
        phoneme_ids: parsed.phoneme_ids,
        original_text: sentences
      });
    }

    // Send phoneme data to main thread
    postMessage({ phonemeData: phonemeResults });

  } catch (error) {
    console.error("Phonemizer Worker error:", error);
    throw error;
  }
};