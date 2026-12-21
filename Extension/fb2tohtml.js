/**
 * Converts an FB2 (FictionBook2) XML string to HTML
 * @param {string} fb2String - The FB2 file content as a string
 * @returns {string} - HTML string
 */
function convertFB2ToHTML(fb2String, loadImages = true) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(fb2String, "application/xml");

  // Extract metadata
  const titleInfo = xmlDoc.querySelector("title-info");
  const bookTitle = titleInfo?.querySelector("book-title")?.textContent || "";
  const authors = [...(titleInfo?.querySelectorAll("author") || [])].map(a => {
    const first = a.querySelector("first-name")?.textContent || "";
    const last = a.querySelector("last-name")?.textContent || "";
    return `${first} ${last}`.trim();
  });
  const annotation = titleInfo?.querySelector("annotation");

  // Extract binary images (base64)
  const images = {};

  xmlDoc.querySelectorAll("binary").forEach(bin => {
    const id = bin.getAttribute("id");
    const type = bin.getAttribute("content-type") || "image/jpeg";
    images[id] = `data:${type};base64,${bin.textContent.trim()}`;
  });

  // Convert FB2 nodes to HTML
  function convertNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const tag = node.localName;
    const children = [...node.childNodes].map(convertNode).join("");

    switch (tag) {
      case "body":
        return `<div class="fb2-body">${children}</div>`;
      case "section":
        return `<section>${children}</section>`;
      case "title":
        return `<h2>${children}</h2>`;
      case "subtitle":
        return `<h3>${children}</h3>`;
      case "p":
        return `<p>${children}</p>`;
      case "empty-line":
        return `<br/>`;
      case "emphasis":
        return `<em>${children}</em>`;
      case "strong":
        return `<strong>${children}</strong>`;
      case "strikethrough":
        return `<s>${children}</s>`;
      case "code":
        return `<code>${children}</code>`;
      case "sup":
        return `<sup>${children}</sup>`;
      case "sub":
        return `<sub>${children}</sub>`;
      case "epigraph":
        return `<blockquote class="epigraph">${children}</blockquote>`;
      case "cite":
        return `<blockquote>${children}</blockquote>`;
      case "poem":
        return `<div class="poem">${children}</div>`;
      case "stanza":
        return `<div class="stanza">${children}</div>`;
      case "v":
        return `<div class="verse-line">${children}</div>`;
      case "text-author":
        return `<cite>${children}</cite>`;
      case "table":
        return `<table>${children}</table>`;
      case "tr":
        return `<tr>${children}</tr>`;
      case "th":
        return `<th>${children}</th>`;
      case "td":
        return `<td>${children}</td>`;
      case "a": {
        const href = node.getAttribute("l:href") || node.getAttribute("xlink:href") || "#";
        const type = node.getAttribute("type");
        if (type === "note") {
          return `<sup><a href="${href}">${children}</a></sup>`;
        }
        return `<a href="${href}">${children}</a>`;
      }
      case "image": {
        if (loadImages == false) return ""; 
        const href = node.getAttribute("l:href") || node.getAttribute("xlink:href") || "";
        const alt = node.getAttribute("alt") || "";
        const id = href.replace("#", "");
        const src = images[id] || href;
        return `<img src="${src}" alt="${alt}"/>`;
      }
      case "annotation":
        return `<div class="annotation">${children}</div>`;
      default:
        return children; // pass through unknown tags' children
    }
  }

  // Build annotation HTML
  const annotationHTML = annotation
    ? `<div class="annotation">${[...annotation.childNodes].map(convertNode).join("")}</div>`
    : "";

  // Build body HTML
  const bodies = [...xmlDoc.querySelectorAll("FictionBook > body")];
  const bodyHTML = bodies.map(convertNode).join("\n");

    // Extract cover image
  const coverpage = titleInfo?.querySelector("coverpage image");
  const coverHref = coverpage?.getAttribute("l:href") || coverpage?.getAttribute("xlink:href") || "";
  const coverId = coverHref.replace("#", "");
  const coverHTML = coverId && images[coverId]
    ? `<div style="text-align:center; page-break-after:always;" class="cover"><img src="${images[coverId]}" style="max-width:100%; height:auto;" alt="Cover"/> </div>`
  : "";


  // Assemble full HTML
  return `
  <div>
  ${coverHTML}
  <!-- <title>${bookTitle}</title> -->
</div>
<div>
  ${bookTitle ? `<h1>${bookTitle}</h1>` : ""}
  ${authors.length ? `<p class="author">${authors.join(", ")}</p>` : ""}
  ${annotationHTML}
  ${bodyHTML}
</div>`;
} 
