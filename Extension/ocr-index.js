(() => {
  const container = document.getElementById("content");

  function endsWithPunctuation(text) {
    return /[.!?…]['"”’\)\]]*$/.test(text.trim());
  }

  function findFirstSentenceEnd(text, limit = 1000) {
    let search = text.slice(0, limit);
  
    // Replace single \n with space, but keep \n\n
    search = search.replace(/(?<!\n)\n(?!\n)/g, " ");
  
    const match = search.match(/^.*?[.!?…]+[”"’')\]]*(?=\s|$)/);
    if (match) return match[0];
    return null;
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type !== "APPEND_TEXT") return;

    if (!msg.append) {
      container.innerHTML = "";
    }

    let textToAppend = msg.text;

    // If appending, check if last block ends mid-sentence
    if (msg.append) {
      const blocks = container.querySelectorAll(".ocr-block");
      const lastBlock = blocks[blocks.length - 1];

      if (lastBlock) {
        const lastP = lastBlock.querySelector("p:last-child");
        const lastText = lastP ? lastP.textContent : "";

        if (!endsWithPunctuation(lastText)) {
          // Try to find the first sentence fragment in new text
          const fragment = findFirstSentenceEnd(textToAppend);
          if (fragment) {
            // Append fragment to last paragraph of last block
            lastP.textContent = lastP.textContent + "\n" + fragment.trim();
            // Remove fragment from textToAppend
            textToAppend = textToAppend.slice(fragment.length).trim();
          }
        }
      }
    }

    if (!textToAppend) return;

    // Create a wrapper div for this append
    const block = document.createElement("div");
    block.className = "ocr-block";

    const paragraphs = textToAppend.split(/\n\s*\n/);
    paragraphs.forEach(textChunk => {
      const p = document.createElement("p");
      p.textContent = textChunk.trim();
      block.appendChild(p);
    });

    container.appendChild(block);
    window.scrollTo(0, document.body.scrollHeight);
  });
})();