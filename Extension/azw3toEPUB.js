/**
 * AZW3/KF8 to EPUB Converter
 * Requires: JSZip (https://github.com/Stuk/jszip)
 * Note: Only works on DRM-free AZW3/KF8 files.
 */  

class AZW3ToEPUB {

    /**
   * 1. Promote aid= → id=.
   * 2. Wire kindle:pos TOC links to a later standalone line whose
   *    entire text equals the link text. Never match the TOC itself.
   */

  findFDST() {
    for (let i = 1; i < this.records.length; i++) {
      const rec = this.records[i].data;

      if (
        rec[0] === 70 && // F
        rec[1] === 68 && // D
        rec[2] === 83 && // S
        rec[3] === 84    // T
      ) {
        const dv = new DataView(
          rec.buffer,
          rec.byteOffset,
          rec.byteLength
        );

        const count = dv.getUint32(8);

        const flows = [];

        for (let n = 0; n < count; n++) {
          const pos = 12 + n * 8;

          flows.push([
            dv.getUint32(pos),
            dv.getUint32(pos + 4)
          ]);
        }

        return flows;
      }
    }

    return null;
  }
  resolvePosLinks(html) {

    const normalize = (s) =>
      s
        .replace(/<[^>]+>/g, "")
        .replace(/[\s\u00a0]+/g, " ")
        .replace(/[:.\-–—]+$/g, "")
        .trim()
        .toLowerCase();

    // --- 2. Collect kindle:pos links ---
    const linkRe =
      /<a\b([^>]*?)\bhref\s*=\s*["']kindle:pos:fid:([0-9A-Va-v]+):off:([0-9A-Va-v]+)["']([^>]*)>([\s\S]*?)<\/a>/gi;

    const links = [];
    let m;
    while ((m = linkRe.exec(html)) !== null) {
      const textKey = normalize(m[5]);
      if (!textKey) continue;
      links.push({
        full: m[0],
        before: m[1],
        fid: m[2],
        off: m[3],
        after: m[4],
        inner: m[5],
        textKey,
        index: m.index
      });
    }

    if (links.length === 0) {
      return html.replace(
        /kindle:pos:fid:([0-9A-Va-v]+):off:([0-9A-Va-v]+)/gi,
        "#kpos-$1-$2"
      );
    }

    // End of TOC region = position of the last kindle:pos link
    // (everything at or before this is still the index page)
    const tocEnd = links.reduce((max, l) => Math.max(max, l.index + l.full.length), 0);

    // --- 3. Collect candidate standalone lines ---
    //    Skip any element that still contains a kindle:pos link (TOC rows).
    const elRe =
      /<(h[1-6]|p|div|span|li)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
      
    const candidates = [];
    while ((m = elRe.exec(html)) !== null) {
      // TOC row: contains a kindle:pos link → never a chapter target
      if (/kindle:pos:fid:/i.test(m[0])) continue;

      const textKey = normalize(m[3]);
      if (!textKey) continue;

      const idMatch = m[2].match(/\bid\s*=\s*["']([^"']+)["']/i);
      candidates.push({
        index: m.index,
        full: m[0],
        tag: m[1],
        attrs: m[2],
        inner: m[3],
        textKey,
        id: idMatch ? idMatch[1] : null
      });
    }

    // --- 4. Match in order: exact standalone, after previous match ---
    const used = new Set();
    const assignments = [];
    
    let minPos = tocEnd; // first chapter must be after the entire TOC

    for (const link of links) {
      for (let ci = 0; ci < candidates.length; ci++) {
        if (used.has(ci)) continue;
        const c = candidates[ci];

        // Must be after TOC and after the previous chapter match
        if (c.index < minPos) continue;

        // Strict 1-to-1: whole line is exactly the chapter name
        //if (c.textKey !== link.textKey) continue;

        // --- more forgiving standalone match ---
        const linkKey = link.textKey;
        const candKey = c.textKey;

        // exact
        let ok = candKey === linkKey;

        // allow missing/extra trailing punctuation already stripped by normalize,
        // but also allow a short prefix/suffix difference (e.g. "Chapter 1" vs "Chapter 1.")
        if (!ok) {
          const shorter = linkKey.length <= candKey.length ? linkKey : candKey;
          const longer  = linkKey.length >  candKey.length ? linkKey : candKey;
          // candidate is only a few chars longer/shorter and still "starts with" the title
          if (
            longer.startsWith(shorter) &&
            longer.length - shorter.length <= 4 // tolerate ":", " (cont.)", thin extras
          ) {
            ok = true;
          }
        }

        // still reject if the candidate is much longer (real paragraph)
        if (ok && candKey.length > linkKey.length * 1.5 + 8) {
          ok = false;
        }

        if (!ok) continue;


        used.add(ci);
        const id =
          c.id ||
          `toc-${link.fid.toLowerCase()}-${link.off.toLowerCase()}`;
        assignments.push({ link, target: c, id });
        minPos = c.index + 1; // next link must match further down
        break;
      }
    }

    // --- 5. Write ids onto targets (end → start so indices stay valid) ---
    const updates = [];
    const seen = new Set();
    for (const a of assignments) {
      if (seen.has(a.target.index)) continue;
      seen.add(a.target.index);
      if (a.target.id === a.id) continue;
      updates.push(a);
    }
    updates.sort((a, b) => b.target.index - a.target.index);

    for (const a of updates) {
      const t = a.target;
      let newAttrs = t.attrs;
      if (/\bid\s*=/i.test(newAttrs)) {
        newAttrs = newAttrs.replace(
          /\bid\s*=\s*["'][^"']*["']/i,
          `id="${a.id}"`
        );
      } else {
        newAttrs = `${newAttrs} id="${a.id}"`;
      }
      const replacement = `<${t.tag}${newAttrs}>${t.inner}</${t.tag}>`;
      html =
        html.substring(0, t.index) +
        replacement +
        html.substring(t.index + t.full.length);
    }

    // --- 6. Rewrite hrefs ---
    html = html.replace(
      /<a\b([^>]*?)\bhref\s*=\s*["']kindle:pos:fid:([0-9A-Va-v]+):off:([0-9A-Va-v]+)["']([^>]*)>([\s\S]*?)<\/a>/gi,
      (full, before, fid, off, after, inner) => {
        const textKey = normalize(inner);
        const found = assignments.find(
          (a) =>
            a.link.fid === fid &&
            a.link.off === off &&
            a.link.textKey === textKey
        );
        
        let href;

        if (found) {
          href = `#${found.id}`;
          return `<a${before}href="${href}"${after}>${inner}</a>`;
        } else {
          const fallbackId = `kpos-${fid.toLowerCase()}-${off.toLowerCase()}`;

          return `<a id="${fallbackId}"${before}href="#${fallbackId}"${after}>${inner}</a>`;
        }
      }
    );

    html = html.replace(
      /kindle:pos:fid:([0-9A-Va-v]+):off:([0-9A-Va-v]+)/gi,
      "#kpos-$1-$2"
    );

    return html;
  }

    getTrailingDataSize(data, flags) {
    let num = 0;
    const size = data.length;
    let testflags = flags >>> 1;
    
    while (testflags) {
      if (testflags & 1) {
        let bitpos = 0;
        let result = 0;
        let tempSize = size - num;
        
        while (true) {
          if (tempSize <= 0) break;
          let v = data[tempSize - 1];
          result |= (v & 0x7F) << bitpos;
          bitpos += 7;
          tempSize -= 1;
          
          if ((v & 0x80) !== 0 || bitpos >= 28 || tempSize === 0) {
            num += result;
            break;
          }
        }
      }
      testflags >>>= 1;
    }
    
    // Check the lowest bit for multibyte overlap data
    if (flags & 1) {
      let tempSize = size - num;
      if (tempSize > 0) {
        num += (data[tempSize - 1] & 0x3) + 1;
      }
    }
    
    return num;
  }

  constructor(arrayBuffer) {
    this.buffer = arrayBuffer;
    this.view = new DataView(this.buffer);
    this.data = new Uint8Array(this.buffer);
    this.records = [];
    this.kf8HeaderIndex = 0;
    this.numRecords = 0;
    
    // Extracted components
    this.metadata = {
      title: "Converted AZW3",
      author: "Unknown Author",
      publisher: "",
      language: "en",
      coverOffset: -1
    };
    this.images = [];
  }

  async convert() {
    this.parsePalmDBHeader();
    this.parseRecordTable();
    this.extractRawRecords();
    
    // 1. Locate the true KF8 boundary 
    this.findKF8Header();
    
    // 2. Extract Metadata (EXTH), Fonts, Cover, and Embedded Images
    this.extractMetadataAndImages();
    
    // 3. Decode Text, extract internal CSS, map internal resources
    const content = this.decodeTextRecords();
    
    // 4. Generate standard EPUB package structure
    const epubBlob = await this.createEPUB(content.html, content.css);
    return epubBlob;
  }

  parsePalmDBHeader() {
    if (this.buffer.byteLength < 78) throw new Error("Invalid PalmDB Header");
    this.numRecords = this.view.getUint16(76); 
  }

  parseRecordTable() {
    let offset = 78;
    for (let i = 0; i < this.numRecords; i++) {
      if (offset + 8 > this.buffer.byteLength) break;
      const recordOffset = this.view.getUint32(offset);
      const recordAttr = this.view.getUint8(offset + 4);
      const uniqueID = (this.view.getUint8(offset + 5) << 16) | 
                       (this.view.getUint8(offset + 6) << 8) | 
                       this.view.getUint8(offset + 7);
      
      this.records.push({ offset: recordOffset, attr: recordAttr, uniqueID });
      offset += 8;
    }
  }

  extractRawRecords() {
    for (let i = 0; i < this.records.length; i++) {
      const currentOffset = this.records[i].offset;
      const nextOffset = (i + 1 < this.records.length) 
        ? this.records[i + 1].offset 
        : this.buffer.byteLength;
        
      this.records[i].data = this.data.slice(currentOffset, nextOffset);
    }
  }

  findKF8Header() {
    this.kf8HeaderIndex = 0;
    const headerRecord = this.records[0].data;
    if (headerRecord.length <= 16) return;
    
    const headerView = new DataView(headerRecord.buffer, headerRecord.byteOffset, headerRecord.byteLength);
    const mobiHeaderStart = 16;
    
    if (mobiHeaderStart + 24 > headerRecord.length) return;
    const mobiHeaderLength = headerView.getUint32(mobiHeaderStart + 20);
    
    if (mobiHeaderLength >= 132) {
      const exthFlags = headerView.getUint32(mobiHeaderStart + 128);
      
      if (exthFlags & 0x40) {
        const exthStart = mobiHeaderStart + mobiHeaderLength;
        if (exthStart + 12 <= headerRecord.length) {
          const exthId = headerView.getUint32(exthStart);
          if (exthId === 0x45585448) { 
            const exthRecordCount = headerView.getUint32(exthStart + 8);
            let offset = exthStart + 12;
            
            for (let i = 0; i < exthRecordCount; i++) {
              if (offset + 8 > headerRecord.length) break;
              const type = headerView.getUint32(offset);
              const length = headerView.getUint32(offset + 4);
              
              if (type === 121) {
                this.kf8HeaderIndex = headerView.getUint32(offset + 8);
                break;
              }
              offset += length;
            }
          }
        }
      }
    }
    
    if (this.kf8HeaderIndex > 0 && this.kf8HeaderIndex < this.records.length - 1) {
       const boundaryData = this.records[this.kf8HeaderIndex].data;
       const decoder = new TextDecoder('utf-8');
       if (decoder.decode(boundaryData.slice(0, 8)) === "BOUNDARY") {
         this.kf8HeaderIndex += 1;
       }
    }
  }

  extractMetadataAndImages() {
    const headerRecord = this.records[this.kf8HeaderIndex].data;
    const headerView = new DataView(headerRecord.buffer, headerRecord.byteOffset, headerRecord.byteLength);
    const mobiHeaderStart = 16;
    
    if (mobiHeaderStart + 132 > headerRecord.length) return;
    
    const mobiHeaderLength = headerView.getUint32(mobiHeaderStart + 20);
    const firstImageIndex = headerView.getUint32(mobiHeaderStart + 108);
    const exthFlags = headerView.getUint32(mobiHeaderStart + 128);
    
    // Parse EXTH Header block 
    if (exthFlags & 0x40) {
      const exthStart = mobiHeaderStart + mobiHeaderLength;
      if (exthStart + 12 <= headerRecord.length) {
        const exthId = headerView.getUint32(exthStart);
        if (exthId === 0x45585448) { // 'EXTH'
          const exthRecordCount = headerView.getUint32(exthStart + 8);
          let offset = exthStart + 12;
          
          for (let i = 0; i < exthRecordCount; i++) {
            if (offset + 8 > headerRecord.length) break;
            const type = headerView.getUint32(offset);
            const length = headerView.getUint32(offset + 4);
            if (length < 8) { offset += 8; continue; }
            
            const dataBlock = new Uint8Array(headerRecord.buffer, headerRecord.byteOffset + offset + 8, length - 8);
            const decoder = new TextDecoder('utf-8');
            const strVal = decoder.decode(dataBlock).replace(/\0/g, ''); 
            
            if (type === 100) this.metadata.author = strVal;
            else if (type === 101) this.metadata.publisher = strVal;
            else if (type === 503) this.metadata.title = strVal;
            else if (type === 524) this.metadata.language = strVal;
            else if (type === 201) {
              const dv = new DataView(dataBlock.buffer, dataBlock.byteOffset, dataBlock.byteLength);
              if (dv.byteLength >= 4) this.metadata.coverOffset = dv.getUint32(0, false);
            }
            offset += length;
          }
        }
      }
    }
    
    // Parse Images & Fonts
    if (firstImageIndex > 0 && firstImageIndex < this.records.length) {
      for (let i = firstImageIndex; i < this.records.length; i++) {
        if (!this.records[i]) continue;
        const data = this.records[i].data;
        if (!data || data.length < 4) continue;
        
        // Identify file types by magic byte
        const magic16 = (data[0] << 8 | data[1]) >>> 0;
        const magic32 = (data[0] << 24 | data[1] << 16 | data[2] << 8 | data[3]) >>> 0;
        
        let ext = null, mime = null;
        
        if (magic16 === 0xFFD8) { ext = "jpg"; mime = "image/jpeg"; }
        else if (magic32 === 0x89504E47) { ext = "png"; mime = "image/png"; }
        else if (magic32 === 0x47494638) { ext = "gif"; mime = "image/gif"; }
        else if (magic32 === 0x3C3F786D || magic32 === 0x3C737667) { ext = "svg"; mime = "image/svg+xml"; } // <?xm or <svg
        else if (magic32 === 0x4F54544F) { ext = "otf"; mime = "application/x-font-opentype"; }
        else if (magic32 === 0x00010000) { ext = "ttf"; mime = "application/x-font-truetype"; }
        else if (magic32 === 0x774F4646) { ext = "woff"; mime = "application/font-woff"; }
        
        if (ext) {
          const isCover = (this.metadata.coverOffset !== -1 && i === firstImageIndex + this.metadata.coverOffset);
          const baseName = String(i - firstImageIndex + 1).padStart(5, '0');
          const filename = isCover ? `cover.${ext}` : `resource${baseName}.${ext}`;
          
          this.images.push({
            index: this.images.length + 1, // Kindle's 1-based media index pointer (used in internal HTML)
            filename,
            mime,
            data,
            isCover
          });
        }
      }
    }
  }

decodeTextRecords() {
    const headerRecord = this.records[this.kf8HeaderIndex].data;
    const headerView = new DataView(headerRecord.buffer, headerRecord.byteOffset, headerRecord.byteLength);
    
    const compression = headerView.getUint16(0);
    const textRecordCount = headerView.getUint16(8);
    
    // 1. Determine trailing bytes flag from the MOBI header
    let extraDataFlags = 0;
    if (headerRecord.byteLength >= 244) {
      const mobiHeaderLength = headerView.getUint32(20); // Absolute offset 20
      const mobiVersion = headerView.getUint32(104);     // Absolute offset 104
      if (mobiHeaderLength >= 228 && mobiVersion >= 5) {
        extraDataFlags = headerView.getUint16(242);      // Absolute offset 242
      }
    }

    let huffReader = null;
    
    if (compression === 17480) { // Huffdic compression
      huffReader = new HuffCdicReader();
      let huffRecordIndex = 0;
      let huffRecordCount = 0;
      
      if (headerRecord.byteLength >= 120) {
        huffRecordIndex = headerView.getUint32(112);
        huffRecordCount = headerView.getUint32(116);
      }

      if (huffRecordIndex === 0 || huffRecordIndex === 0xFFFFFFFF) {
        const rec0 = this.records[0].data;
        const rec0View = new DataView(rec0.buffer, rec0.byteOffset, rec0.byteLength);
        if (rec0.byteLength >= 120) {
          huffRecordIndex = rec0View.getUint32(112);
          huffRecordCount = rec0View.getUint32(116);
        }
      }

      if (huffRecordIndex > 0 && huffRecordIndex !== 0xFFFFFFFF && huffRecordCount > 0) {
        if (!this.records[huffRecordIndex]) throw new Error(`HUFF record ${huffRecordIndex} missing.`);
        huffReader.loadHuff(this.records[huffRecordIndex].data);
        for (let i = 1; i < huffRecordCount; i++) {
          if (this.records[huffRecordIndex + i]) huffReader.loadCdic(this.records[huffRecordIndex + i].data);
        }
      }
    }

    const chunks = [];
    const startRecord = this.kf8HeaderIndex + 1;
    
    for (let i = startRecord; i < startRecord + textRecordCount; i++) {
      if (!this.records[i]) continue;
      
      let rawData = this.records[i].data;
      
      // 2. Strip MOBI trailing data flags before decompression
      if (extraDataFlags > 0) {
        const trailingSize = this.getTrailingDataSize(rawData, extraDataFlags);
        if (trailingSize > 0 && trailingSize <= rawData.length) {
          rawData = rawData.slice(0, rawData.length - trailingSize);
        }
      }

      // 3. Decompress the cleaned data
      if (compression === 0 || compression === 1) {
        chunks.push(rawData);
      } else if (compression === 2) {
        chunks.push(this.decompressPalmDoc(rawData));
      } else if (compression === 17480) {
        chunks.push(huffReader.unpack(rawData));
      }
    }

    let totalLength = 0;
    for (const c of chunks) totalLength += c.length;

    const rawText = new Uint8Array(totalLength);

    let offset = 0;
    for (const c of chunks) {
      rawText.set(c, offset);
      offset += c.length;
    }

    const decoder = new TextDecoder('utf-8', { fatal: false });

    let htmlPart = "";
    let cssPart = "";

    const fdst = this.findFDST();

    if (fdst) {
      const flows = fdst.map(([start, end]) =>
        rawText.slice(start, end)
      );

      htmlPart = decoder.decode(flows[0]);

      for (let i = 1; i < flows.length; i++) {
        const flowText = decoder.decode(flows[i]).trim();

        if (
          flowText &&
          !flowText.startsWith("<") &&
          /[{};:]/.test(flowText)
        ) {
          cssPart += flowText + "\n";
        }
      }

    } else {
      // fallback for older MOBI/non-KF8 files
      htmlPart = decoder.decode(rawText);
    }

    const usedMedia = new Set();
    
    // Map proprietary AZW3 image/font pointers to our actual extracted files
    const replaceMedia = (match, attr, url) => {
      let matchUrl = url.match(/^(?:kindle:embed:|recindex)0*([0-9]+)(?:\?[^"]*)?$/i);
      if (matchUrl) {
        let imgIdx = parseInt(matchUrl[1], 10);
        let found = this.images.find(img => img.index === imgIdx);
        //if (found) console.log( found.filename );
        if (found) usedMedia.add(found.index);
        if (found) return `${attr}="${found.filename}"`;
      }
      return match;
    };
    
    // For HTML images
    htmlPart = htmlPart.replace(/(src|href)\s*=\s*["']([^"']+)["']/gi, replaceMedia);

    // Find biggest extracted image that was never referenced
    const cover = this.images
    .filter(img => !usedMedia.has(img.index))
    .reduce((largest, img) => {
        if (!largest || img.data.length > largest.data.length) {
        return img;
        }
        return largest;
    }, null);

    if (cover) {
    cover.isCover = true;
    }

    
    // For CSS url() directives (e.g. background-image or @font-face)
    cssPart = cssPart.replace(
  /url\(\s*['"]?(?:kindle:embed:|recindex)0*([0-9]+)(?:\?[^'")]+)?['"]?\s*\)/gi, (match, p1) => {
      let imgIdx = parseInt(p1, 10);
      let found = this.images.find(img => img.index === imgIdx);
      if (found) return `url("${found.filename}")`;
      return match;
    });

    htmlPart = this.resolvePosLinks(htmlPart);
    //htmlPart = this.stripUnwrappedEdges(htmlPart); //htmlPart.replace( /\s*(?:&gt;|>)?#data\s+#data\s*=\s*["'][\s\S]*?(?:@page|@font-face|\.awlist)[\s\S]*?(?=<\/[a-z]+>|$)/gi, '' );

    return { html: htmlPart, css: cssPart };
  }

stripUnwrappedEdges(html) {
  const protectTags = 'p|span|code|pre|em|strong|b|i|u|a|li|blockquote|h[1-6]';

  const combined = new RegExp(
    `<(${protectTags})\\b[^>]*>[\\s\\S]*?<\\/\\1>` +               // branch 1: protected block
    `|\\s*(?:&gt;|>)?\\s*(?:#data\\s+#data\\s*=\\s*["'][\\s\\S]*?)?(?:@page|@font-face|\\.awlist)[\\s\\S]*?(?=<\\/[a-z]+>|$)`, // branch 2: garbage
    'gi'
  );

  return html.replace(combined, (match, tag) => (tag ? match : ''));
}

  decompressPalmDoc(buffer) {
    let out = [];
    let i = 0;
    while (i < buffer.length) {
      let byte = buffer[i++];
      if (byte >= 1 && byte <= 8) {
        for (let j = 0; j < byte; j++) if (i < buffer.length) out.push(buffer[i++]);
      } else if (byte < 128) {
        out.push(byte);
      } else if (byte >= 128 && byte < 192) {
        if (i >= buffer.length) break;
        let nextByte = buffer[i++];
        let distance = (((byte & 0x3f) << 8) | nextByte) >> 3;
        let length = (nextByte & 7) + 3;
        let outLen = out.length;
        for (let j = 0; j < length; j++) {
          let srcIdx = outLen - distance + j;
          out.push(srcIdx >= 0 ? out[srcIdx] : 32); 
        }
      } else {
        out.push(32);
        out.push(byte ^ 128);
      }
    }
    return new Uint8Array(out);
  }

  escapeXML(str) {
    if (!str) return "";
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&apos;');
  }

  async createEPUB(htmlContent, cssContent) {
    if (typeof JSZip === 'undefined') {
      throw new Error("JSZip is required. Please include it via <script> or import.");
    }

    const zip = new JSZip();

    zip.file("mimetype", "application/epub+zip");
    
    const containerXML = `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;
    zip.file("META-INF/container.xml", containerXML);

    let finalHTML = htmlContent;
    if (!/<html/i.test(finalHTML)) {
      finalHTML = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head><meta charset="utf-8"/><title>${this.escapeXML(this.metadata.title)}</title><link rel="stylesheet" href="style.css"/></head>
<body>${htmlContent}</body>
</html>`;
    } else {
      // Connect isolated CSS inside the existing layout structure
      if (!/<link[^>]*href=["']style\.css["']/i.test(finalHTML)) {
        if (/<\/head>/i.test(finalHTML)) {
          finalHTML = finalHTML.replace(/<\/head>/i, '<link rel="stylesheet" href="style.css"/>\n</head>');
        } else {
          finalHTML = finalHTML.replace(/(<html[^>]*>)/i, '$1\n<head><title>Book</title><link rel="stylesheet" href="style.css"/></head>');
        }
      }
      if (!/<\?xml/i.test(finalHTML)) {
        finalHTML = `<?xml version="1.0" encoding="utf-8"?>\n${finalHTML}`;
      }
    }

    // Dynamically Construct an NCX Standard Navigation Map based on document structure
    let navPoints = "";
    let navId = 1;
    const headingRegex = /<h([1-6])([^>]*)>(.*?)<\/h\1>/gi;
    let match;
    
    while ((match = headingRegex.exec(finalHTML)) !== null) {
      const attrs = match[2];
      const title = match[3].replace(/<[^>]+>/g, '').trim() || "Chapter";
      let idMatch = attrs.match(/id\s*=\s*["']([^"']+)["']/i);
      let href = "book.xhtml";
      
      if (idMatch) href += `#${idMatch[1]}`;
      
      navPoints += `
    <navPoint id="navPoint-${navId}" playOrder="${navId}">
      <navLabel><text>${this.escapeXML(title)}</text></navLabel>
      <content src="${href}"/>
    </navPoint>`;
      navId++;
    }

    if (navPoints === "") {
      navPoints = `
    <navPoint id="navPoint-1" playOrder="1">
      <navLabel><text>${this.escapeXML(this.metadata.title)}</text></navLabel>
      <content src="book.xhtml"/>
    </navPoint>`;
    }

    const ncxXML = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:12345"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${this.escapeXML(this.metadata.title)}</text></docTitle>
  <navMap>
    ${navPoints.trim()}
  </navMap>
</ncx>`;

    let coverId = "";
    let manifestItems = `
    <item id="main" href="book.xhtml" media-type="application/xhtml+xml"/>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="style.css" media-type="text/css"/>`;
    
    // Embed files directly and update manifest
    for (let img of this.images) {
      const id = img.isCover ? "cover-image" : `res-${img.index}`;
      manifestItems += `\n    <item id="${id}" href="${img.filename}" media-type="${img.mime}"/>`;
      zip.file(`OEBPS/${img.filename}`, img.data);
      if (img.isCover) coverId = id;
    }

    const safeTitle = this.escapeXML(this.metadata.title);
    const safeAuthor = this.escapeXML(this.metadata.author);
    const safePublisher = this.escapeXML(this.metadata.publisher);
    const safeLang = this.escapeXML(this.metadata.language);

    const opfXML = `<?xml version="1.0" encoding="UTF-8"?>
<package version="2.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
    <dc:title>${safeTitle}</dc:title>
    <dc:creator opf:role="aut">${safeAuthor}</dc:creator>
    <dc:publisher>${safePublisher}</dc:publisher>
    <dc:language>${safeLang}</dc:language>
    <dc:identifier id="BookId">urn:uuid:12345</dc:identifier>
    ${coverId ? `<meta name="cover" content="${coverId}"/>` : ''}
  </metadata>
  <manifest>${manifestItems}
  </manifest>
  <spine toc="ncx">
    <itemref idref="main"/>
  </spine>
</package>`;

    zip.file("OEBPS/content.opf", opfXML);
    zip.file("OEBPS/toc.ncx", ncxXML);
    zip.file("OEBPS/book.xhtml", finalHTML);
    zip.file("OEBPS/style.css", cssContent);
    
    return await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" });
  }
}

class HuffCdicReader {
  constructor() {
    this.dict256 = [];
    this.mincode = [];
    this.maxcode = [];
    this.dictionary = [];
    this.minCode = 0; 
  }

  loadHuff(record) {
    const view = new DataView(record.buffer, record.byteOffset, record.byteLength);
    if (view.getUint32(0, false) !== 0x48554646) throw new Error("Invalid HUFF record");

    const off1 = view.getUint32(8, false);
    const off2 = view.getUint32(12, false);

    this.dict256 = [];
    for (let i = 0; i < 256; i++) {
      let v = view.getUint32(off1 + i * 4, false);
      let codelen = v & 0x1F;
      let term = (v & 0x80) !== 0;
      let maxcode = v >>> 8;
      
      let maxcode_shifted = 0;
      if (codelen > 0 && codelen <= 32) {
        let m = maxcode + 1;
        let shift = 32 - codelen;
        maxcode_shifted = (m * Math.pow(2, shift)) - 1;
      }
      this.dict256.push({ codelen, term, maxcode: maxcode_shifted });
    }

    this.mincode = [0];
    this.maxcode = [0];

    for (let i = 0; i < 32; i++) {
      let mincode_val = view.getUint32(off2 + (i * 2) * 4, false);
      let maxcode_val = view.getUint32(off2 + (i * 2 + 1) * 4, false);
      
      let codelen = i + 1;
      let shift = 32 - codelen;
      
      this.mincode.push(mincode_val * Math.pow(2, shift));
      this.maxcode.push((maxcode_val + 1) * Math.pow(2, shift) - 1);
    }
  }

  loadCdic(record) {
    const view = new DataView(record.buffer, record.byteOffset, record.byteLength);
    if (view.getUint32(0, false) !== 0x43444943) throw new Error("Invalid CDIC record");

    const phrases = view.getUint32(8, false);
    const bits = view.getUint32(12, false);
    const n = Math.min(Math.pow(2, bits), phrases - this.dictionary.length);
    const tableStart = 16;

    for (let i = 0; i < n; i++) {
      const entryOffset = view.getUint16(tableStart + i * 2, false);
      const pos = tableStart + entryOffset;

      if (pos + 2 > record.byteLength) continue;

      const lenFlags = view.getUint16(pos, false);
      const len = lenFlags & 0x7fff;
      const flag = (lenFlags & 0x8000) !== 0; 

      const start = pos + 2;
      if (start + len > record.byteLength) continue;

      const slice = new Uint8Array(record.buffer, record.byteOffset + start, len);
      this.dictionary.push({ slice, flag });
    }
  }

  unpack(data) {
    let bitOffset = 0;
    const bitLength = data.length * 8;
    const out = [];

    const peek32 = (bitOff) => {
      let byteOff = bitOff >>> 3;
      let shift = bitOff & 7;
      
      let b0 = byteOff < data.length ? data[byteOff] : 0;
      let b1 = byteOff + 1 < data.length ? data[byteOff + 1] : 0;
      let b2 = byteOff + 2 < data.length ? data[byteOff + 2] : 0;
      let b3 = byteOff + 3 < data.length ? data[byteOff + 3] : 0;
      let b4 = byteOff + 4 < data.length ? data[byteOff + 4] : 0;

      let top = ((b0 << 24) | (b1 << 16) | (b2 << 8) | b3) >>> 0;
      let bottom = b4;
      
      if (shift === 0) return top;
      return (((top << shift) >>> 0) | (bottom >>> (8 - shift))) >>> 0;
    };

    while (bitOffset < bitLength) {
      let code = peek32(bitOffset);
      let dict1 = this.dict256[code >>> 24];
      
      let codelen = dict1.codelen;
      let term = dict1.term;
      let maxcode = dict1.maxcode;

      if (!term) {
        while (codelen < 33 && code < this.mincode[codelen]) {
          codelen++;
        }
        maxcode = this.maxcode[codelen];
      }

      bitOffset += codelen;
      if (bitOffset > bitLength || codelen === 0) break;

      let diff = maxcode - code;
      let r = Math.floor(diff / Math.pow(2, 32 - codelen));

      if (r < 0 || r >= this.dictionary.length) break; 
      let dictEntry = this.dictionary[r];
      if (!dictEntry) break;

      let slice = dictEntry.slice;
      let flag = dictEntry.flag;

      if (!flag) {
        if (!slice) break; 
        this.dictionary[r].slice = null;
        slice = this.unpack(slice);
        this.dictionary[r].slice = slice;
        this.dictionary[r].flag = true; 
      }
      for (let i = 0; i < slice.length; i++) out.push(slice[i]);
    }
    return new Uint8Array(out);
  }
}