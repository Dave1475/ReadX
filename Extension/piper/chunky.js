/**
 * Enhanced text chunking function that creates semantic chunks with character indices
 * Uses a combination of regex patterns and linguistic rules to identify sentence boundaries
 * and optimal break points for splitting long text into manageable chunks.
 * 
 * @param {string} text - The input text to chunk
 * @param {number} maxChunkSize - Maximum size for each chunk (default: 200)
 * @returns {Array<{text: string, startIndex: number}>} - Array of text chunks with their start indices
 */
function chunkTextWithIndices(text, maxChunkSize = 200) {
  // Initial chunks will be sentences with their indices
  const chunks = [];
  
  // Split text into sentences first (simple sentence boundary detection)
  const sentences = splitIntoSentencesWithIndices(text);
  
  // Process each sentence
  for (const sentenceObj of sentences) {
    const { text: sentence, startIndex } = sentenceObj;
    
    if (sentence.length <= maxChunkSize) {
      // If sentence fits within max size, add it directly
      chunks.push({ text: sentence, startIndex });
    } else {
      // For longer sentences, split them intelligently
      const sentenceChunks = splitLongSentenceWithIndices(sentence, startIndex, maxChunkSize);
      chunks.push(...sentenceChunks);
    }
  }
  
  // Merge small chunks when possible while preserving indices
  const mergedChunks = mergeChunksWithIndices(chunks, maxChunkSize);
  
  // Debug output
  // mergedChunks.forEach((chunk, i) => {
  // });
  return mergedChunks;
}

/**
 * Split text into sentences with their original indices
 * @param {string} text - Input text
 * @returns {Array<{text: string, startIndex: number}>} - Array of sentences with start indices
 */
function splitIntoSentencesWithIndices(text) {
  const sentences = [];
  let currentPos = 0;
  
  // Regular expression to match sentence boundaries
  // Match ending punctuation followed by whitespace and capital letter
  const sentenceRegex = /([.!?])\s+(?=[A-Z])/g;
  
  let match;
  let lastIndex = 0;
  
  // Find all sentence boundary matches
  while ((match = sentenceRegex.exec(text)) !== null) {
    // Get the entire sentence including the punctuation
    const sentenceText = text.substring(lastIndex, match.index + 1);
    sentences.push({
      text: sentenceText,
      startIndex: lastIndex
    });
    
    // Update position for next match
    lastIndex = match.index + match[0].length;
  }
  
  // Add the final sentence if there's text remaining
  if (lastIndex < text.length) {
    sentences.push({
      text: text.substring(lastIndex),
      startIndex: lastIndex
    });
  }
  
  // Handle case where no sentences were found
  if (sentences.length === 0 && text.length > 0) {
    sentences.push({
      text: text,
      startIndex: 0
    });
  }
  
  return sentences;
}

/**
 * Tokenize a sentence into words and punctuation with their positions
 * @param {string} sentence - The sentence to tokenize
 * @param {number} baseIndex - Base index of the sentence in the original text
 * @returns {Array<{token: string, index: number}>} - Array of tokens with their indices
 */
function tokenizeSentenceWithIndices(sentence, baseIndex) {
  const tokens = [];
  const tokenRegex = /\w+|\s+|[^\w\s]/g;
  let match;

  while ((match = tokenRegex.exec(sentence)) !== null) {
    tokens.push({
      token: match[0],               // keep spaces intact
      index: baseIndex + match.index
    });
  }

  return tokens;
}

/**
 * Determines priority score for break points
 * @param {string} token - The token text
 * @returns {number} - Priority score (higher = better break)
 */


function getBreakPriority(token, prevToken) {
  if (!token) return 0;
  
  // Convert token to string if it's not already
  const tokenStr = String(token);
  const lowerToken = tokenStr.toLowerCase();
  
  // ---- PUNCTUATION HANDLING (highest priority) ----
  // End of sentence markers

  if (tokenStr === '"' && ['.', '!', '?'].includes(prevToken)) {
    return 6;
  }

  
  if (['.', '!', '?', '。', '！', '？'].includes(tokenStr)) {
    return 5;
  }
  
  // Mid-sentence breaks
  if ([',', ';', ':', '，', '；', '：'].includes(tokenStr)) {
    return 4;
  }
  
  // Parenthetical breaks
  if (['-', '–', '—', '(', ')', '[', ']', '{', '}', '"', '"', '"'].includes(tokenStr)) {
    return 3;
  }
  
  // ---- CONJUNCTION HANDLING ----
  // Subordinating conjunctions - indicate complex sentence structure
  const subordinatingConjunctions = [
    'after', 'although', 'as', 'because', 'before', 'even if', 'even though', 
    'if', 'inasmuch', 'just as', 'now that', 'once', 'provided that', 
    'since', 'so that', 'than', 'that', 'though', 'till', 'unless', 
    'until', 'when', 'whenever', 'where', 'whereas', 'wherever', 'while'
  ];
  
  if (subordinatingConjunctions.includes(lowerToken)) {
    return 3;
  }
  
  // Coordinating conjunctions - connect related ideas
  const coordinatingConjunctions = ['and', 'but', 'or', 'nor', 'for', 'yet', 'so'];
  if (coordinatingConjunctions.includes(lowerToken)) {
    return 2.5;
  }
  
  // Correlative conjunctions - often appear in pairs
  const correlativeConjunctions = [
    'either', 'neither', 'both', 'not only', 'whether', 'just as', 
    'as much as', 'no sooner'
  ];
  if (correlativeConjunctions.includes(lowerToken)) {
    return 2;
  }
  
  // ---- PREPOSITION HANDLING ----
  const prepositions = [
    'about', 'above', 'across', 'after', 'against', 'along', 'among', 'around',
    'at', 'before', 'behind', 'below', 'beneath', 'beside', 'between', 'beyond',
    'by', 'despite', 'down', 'during', 'except', 'for', 'from', 'in', 'inside',
    'into', 'like', 'near', 'of', 'off', 'on', 'onto', 'out', 'outside', 'over',
    'past', 'since', 'through', 'throughout', 'to', 'toward', 'under', 'underneath',
    'until', 'unto', 'up', 'upon', 'with', 'within', 'without'
  ];
  if (prepositions.includes(lowerToken)) {
    return 1.5;
  }
  
  // ---- PRONOUN HANDLING ----
  // Relative pronouns - introduce dependent clauses
  const relativePronouns = ['who', 'whom', 'whose', 'which', 'that', 'what', 'whatever', 'whoever'];
  if (relativePronouns.includes(lowerToken)) {
    return 2;
  }
  
  // Personal pronouns - often indicate new subjects
  const personalPronouns = [
    'i', 'me', 'my', 'mine', 'myself',
    'you', 'your', 'yours', 'yourself', 'yourselves',
    'he', 'him', 'his', 'himself',
    'she', 'her', 'hers', 'herself',
    'it', 'its', 'itself',
    'we', 'us', 'our', 'ours', 'ourselves',
    'they', 'them', 'their', 'theirs', 'themselves'
  ];
  if (personalPronouns.includes(lowerToken)) {
    return 1;
  }
  
  // ---- TRANSITION WORDS ----
  const transitionWords = [
    'also', 'besides', 'furthermore', 'likewise', 'moreover', 'similarly',
    'accordingly', 'consequently', 'hence', 'otherwise', 'therefore', 'thus',
    'meanwhile', 'nevertheless', 'nonetheless', 'still', 'conversely', 
    'instead', 'rather', 'meanwhile', 'subsequently', 'finally'
  ];
  if (transitionWords.includes(lowerToken)) {
    return 2;
  }
  
  // ---- ARTICLE HANDLING ----
  // Articles often precede new concepts but are low priority break points
  const articles = ['a', 'an', 'the'];
  if (articles.includes(lowerToken)) {
    return 0.5;
  }

   return 0;
 }


/**
 * Split a long sentence into multiple chunks with indices
 * @param {string} sentence - The sentence to split
 * @param {number} baseIndex - Base index of the sentence in the original text
 * @param {number} maxChunkSize - Maximum chunk size
 * @returns {Array<{text: string, startIndex: number}>} - Array of sentence chunks with indices
 */
function splitLongSentenceWithIndices(sentence, baseIndex, maxChunkSize) {
  // Tokenize sentence into words and punctuation with indices
  const tokens = tokenizeSentenceWithIndices(sentence, baseIndex);
  const sentenceChunks = [];
  
  let currentChunk = [];
  let currentLength = 0;
  let currentStartIndex = baseIndex;
  
  for (const tokenObj of tokens) {
    const { token, index } = tokenObj;
    const tokenLength = token.length + 1; // +1 for space
    
    if (currentLength + tokenLength > maxChunkSize && currentChunk.length > 0) {
      // Find best break point in current chunk
      let bestBreak = -1;
      let highestPriority = 0;
      
      // Scan for best break point
      for (let i = 0; i < currentChunk.length; i++) {
        const nextToken = currentChunk[i + 1] ? currentChunk[i + 1].token : '';
      
        let prevToken = currentChunk[i - 1]?.token;
        let priority = getBreakPriority(currentChunk[i].token, prevToken);
      
      if (/^\d/.test(nextToken)) {
        priority = 0;
      }
      
      if (priority > highestPriority) {
        highestPriority = priority;
        bestBreak = i;
      } else if (priority === highestPriority && i > bestBreak) {
        bestBreak = i;
      }
    }
      
      // Split logic
      if (bestBreak !== -1 && highestPriority > 0) {
        const splitIndex = bestBreak + 1;
        const chunkText = currentChunk.slice(0, splitIndex).map(t => t.token).join('');
        const chunkStartIndex = currentChunk[0].index;
        
        sentenceChunks.push({
          text: chunkText,
          startIndex: chunkStartIndex
        });
        
        currentChunk = currentChunk.slice(splitIndex);
        currentLength = currentChunk.reduce((sum, t) => sum + t.token.length + 1, 0);
        currentStartIndex = currentChunk.length > 0 ? currentChunk[0].index : index;
      } else {
        // Fallback: Split at max size if no break points found
        const chunkText = currentChunk.map(t => t.token).join('');
        const chunkStartIndex = currentChunk[0].index;
        
        sentenceChunks.push({
          text: chunkText,
          startIndex: chunkStartIndex
        });
        
        currentChunk = [];
        currentLength = 0;
        currentStartIndex = index;
      }
    }
    
    currentChunk.push(tokenObj);
    currentLength += tokenLength;
    
    // Set the initial start index if this is the first token
    if (currentChunk.length === 1) {
      currentStartIndex = index;
    }
  }
  
  // Add any remaining tokens
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.map(t => t.token).join('');
    const chunkStartIndex = currentChunk[0].index;
    
    sentenceChunks.push({
      text: chunkText,
      startIndex: chunkStartIndex
    });
  }
  
  return sentenceChunks;
}

/**
 * Merge small chunks when possible while preserving indices
 * @param {Array<{text: string, startIndex: number}>} chunks - Array of text chunks with indices
 * @param {number} maxChunkSize - Maximum chunk size
 * @returns {Array<{text: string, startIndex: number}>} - Array of merged chunks with indices
 */
function mergeChunksWithIndices(chunks, maxChunkSize) {
  const mergedChunks = [];
  let bufferText = "";
  let bufferStartIndex = 0;
  let isFirstChunk = true;
  
  for (const chunk of chunks) {
    if (isFirstChunk || bufferText.length + chunk.text.length + 1 <= maxChunkSize) {
      // If this is the first chunk or buffer has room, add to buffer
      if (isFirstChunk) {
        bufferText = chunk.text;
        bufferStartIndex = chunk.startIndex;
        isFirstChunk = false;
      } else {
        bufferText = `${bufferText}${chunk.text}`;
      }
    } else {
      // Buffer is full, push it and start a new buffer
      mergedChunks.push({
        text: bufferText,
        startIndex: bufferStartIndex
      });
      
      bufferText = chunk.text;
      bufferStartIndex = chunk.startIndex;
    }
  }
  
  // Add the final buffer if there's content
  if (bufferText) {
    mergedChunks.push({
      text: bufferText,
      startIndex: bufferStartIndex
    });
  }
  
  return mergedChunks;
}

// Firefox loads this file as a module, so share what other files call.
globalThis.chunkTextWithIndices = chunkTextWithIndices;