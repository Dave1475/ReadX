import {EditorState, Compartment, StateField, StateEffect} from "@codemirror/state";
import {EditorView, keymap, lineNumbers, placeholder, Decoration} from "@codemirror/view";
import {defaultKeymap, history, historyKeymap} from "@codemirror/commands";
import {StreamLanguage, syntaxHighlighting, HighlightStyle, foldService, foldGutter,
        codeFolding, foldEffect, unfoldEffect, foldedRanges, foldable, foldKeymap} from "@codemirror/language";
import {autocompletion, completionKeymap, acceptCompletion} from "@codemirror/autocomplete";
import {SearchQuery} from "@codemirror/search";
import {Tag} from "@lezer/highlight";

/* ---- highlighting (port of the CM5 "readxconf" mode) ---- */
const names = ["meta", "property", "number", "string", "tag", "comment"];
const tags = Object.fromEntries(names.map(n => [n, Tag.define()]));
const DIRECTIVES = [
  [/^#(?:dynamiccontent|readAriaHidden|voice|queryselectonly|filter|detectpagechanges|attributeName|attributeValue|removenicknames|listofvoices|listOfLocales|outputwhatisbeingread|outputoriginaltext|lastParagraphShortcutKey|nextParagraphShortcutKey|playpauseshortcutkey):/i, "property"],
  [/^#domain:.*/i, "number"],
  [/^#(?:readWholeParagraphs|authKey|serverAddress|usePopupServer|playInPopup|params):/i, "string"],
];
const language = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.string.startsWith("//")) { stream.skipToEnd(); return "rx-meta"; }
    if (stream.peek() === "#" && !stream.string.slice(0, stream.pos).trim())
      for (const [re, name] of DIRECTIVES) if (stream.match(re)) return "rx-" + name;
    if (stream.match(/^(?:regex|erase)/i)) return "rx-tag";
    if (stream.match("=>")) return "rx-comment";
    stream.next();
    return null;
  },
  tokenTable: Object.fromEntries(names.map(n => ["rx-" + n, tags[n]])),
});
const highlight = HighlightStyle.define(names.map(n => ({tag: tags[n], class: "cm-rx-" + n})));

/* ---- folding: a #domain: block runs to the next #domain: ---- */
const DOMAIN = /^\s*#domain:/i;
const domainFold = foldService.of((state, from) => {
  const first = state.doc.lineAt(from);
  if (!DOMAIN.test(first.text)) return null;
  let end = first.to;
  for (let n = first.number + 1; n <= state.doc.lines; n++) {
    const line = state.doc.line(n);
    if (DOMAIN.test(line.text)) break;
    if (line.text.trim()) end = line.to;   // trailing blank lines stay visible
  }
  return end > first.to ? {from: first.to, to: end} : null;
});

/* ---- search highlighting ---- */
const setMatches = StateEffect.define();
const matchField = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) if (e.is(setMatches)) deco = Decoration.set(
      e.value.list.map((m, i) => Decoration.mark({
        class: i === e.value.current ? "cm-rx-match cm-rx-current" : "cm-rx-match",
      }).range(m.from, m.to)));
    return deco;
  },
  provide: f => EditorView.decorations.from(f),
});

function searchBar(view, host) {
  const el = (tag, props, parent) => parent.appendChild(Object.assign(document.createElement(tag), props));
  const button = (text, title, parent) => el("button", {type: "button", textContent: text, title}, parent);

  const toggle = el("button", {
  type: "button",
  title: "Show or hide search (Ctrl+F)",
  innerHTML: `
    <svg viewBox="0 0 24 24" width="18" height="18"
         fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round">
      <circle cx="10.5" cy="10.5" r="6.5"/>
      <path d="m16 16 5 5"/>
    </svg>
  `
}, host);
  toggle.className = "rx-search-toggle";
  const bar = el("div", {className: "rx-search", hidden: true}, host);
  const input = el("input", {type: "text", placeholder: "Search", spellcheck: false, autocapitalize: "off"}, bar);
  input.setAttribute("aria-label", "Search");
  const regex = button(".*", "Use regular expression", bar);
  const count = el("span", {className: "rx-count"}, bar);
  const prev = button("↑", "Previous match", bar);
  const next = button("↓", "Next match", bar);

  let useRegex = false, list = [], current = -1;

  function find() {
    list = [];
    const query = new SearchQuery({search: input.value, regexp: useRegex, literal: !useRegex});
    if (input.value && query.valid) {
      const cursor = query.getCursor(view.state);
      for (let r = cursor.next(); !r.done && list.length < 2000; r = cursor.next())
        if (r.value.to > r.value.from) list.push({from: r.value.from, to: r.value.to});
    }
    return !input.value || query.valid;
  }
  function show(index, scroll) {
    current = list.length ? (index + list.length) % list.length : -1;
    const effects = [setMatches.of({list, current})];
    const hit = list[current];
    if (hit && scroll) {
      foldedRanges(view.state).between(hit.from, hit.to, (from, to) => {
        if (from < hit.to && to > hit.from) effects.push(unfoldEffect.of({from, to}));
      });
      effects.push(EditorView.scrollIntoView(hit.from, {y: "center"}));
    }
    view.dispatch({effects, selection: hit && scroll ? {anchor: hit.from, head: hit.to} : undefined});
  }
  function refresh(scroll) {
    const valid = find();
    const start = view.state.selection.main.from;
    show(Math.max(0, list.findIndex(m => m.from >= start)), scroll);
    count.textContent = !valid ? "Bad regex" : input.value ? `${current + 1}/${list.length}` : "";
  }
  function step(dir) {
    find();
    show(current + dir, true);
    count.textContent = `${current + 1}/${list.length}`;
  }
  function open(yes) {
    bar.hidden = !yes;
    toggle.setAttribute("aria-pressed", yes);
    if (yes) { input.focus(); input.select(); refresh(true); }
    else { list = []; show(-1); view.focus(); }
  }

  toggle.onclick = () => open(bar.hidden);
  regex.setAttribute("aria-pressed", false);
  regex.onclick = () => { useRegex = !useRegex; regex.setAttribute("aria-pressed", useRegex); refresh(true); };
  input.oninput = () => refresh(true);
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
    if (e.key === "Escape") { e.preventDefault(); open(false); }
  };
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  return {open, docChanged: () => { if (!bar.hidden && input.value) queueMicrotask(() => refresh(false)); }};
}

/* ---- public API used by popup.js / options.js ---- */
const Pos = (line, ch) => ({line, ch});

function create(textarea, {hint, placeholderText = textarea.placeholder} = {}) {
  const host = document.createElement("div");
  host.className = "readx-editor";
  textarea.after(host);
  textarea.style.display = "none";

  const handlers = {change: [], blur: [], cursor: []};
  const emit = type => handlers[type].forEach(fn => fn());
  const holder = new Compartment();
  let search, folder;

  // Adapts the CM5-style hint function (list/from/to with line/ch positions)
  function complete(context) {
    const {doc} = context.state;
    const line = doc.lineAt(context.pos);
    // Without Ctrl-Space (phones) suggestions open while typing a #directive
    if (!context.explicit && !/^#\w+$/.test(line.text.slice(0, context.pos - line.from))) return null;
    const result = hint({
      getCursor: () => Pos(line.number - 1, context.pos - line.from),
      getLine: n => doc.line(n + 1).text,
    });
    if (!result.list.length) return null;
    const offset = p => Math.min(doc.line(p.line + 1).from + p.ch, doc.line(p.line + 1).to);
    return {from: offset(result.from), to: offset(result.to), filter: false,
            options: result.list.map(item =>
  			typeof item === "string"
    			? { label: item }
    			: { label: item.label, info: item.info, detail: item.detail }
			)};
  }

  const view = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: textarea.value,
      extensions: [
        EditorState.tabSize.of(4),
        lineNumbers(), history(), EditorView.lineWrapping,
        language, syntaxHighlighting(highlight),
        domainFold, codeFolding(),
        foldGutter({markerDOM: open => Object.assign(document.createElement("span"),
          {className: "rx-fold", textContent: open ? "▾" : "▸", title: open ? "Collapse" : "Expand"})}),
        hint ? autocompletion({
  								override: [complete],
  								icons: false,
  								activateOnCompletion: c => c.label.endsWith(":"),
  								positionInfo: (view, list, option, info, space) => {
  									const cursor = view.coordsAtPos(view.state.selection.main.head) || list;
  									const gap = 4;
  									const height = info.bottom - info.top;
  									const top = Math.min(cursor.top, list.top);          // highest thing to clear
  									const bottom = Math.max(cursor.bottom, list.bottom); // lowest thing to clear
  									const above = top - space.top >= height + gap;
  									const edge = above
    									? `bottom: ${list.bottom - top + gap}px`
    									: `top: ${bottom - list.top + gap}px`;
  									return {style: `${edge}; left: 0; width: 100%; box-sizing: border-box`};
									},
								}) : [],
        holder.of(placeholder(placeholderText || "")),
        matchField,
        keymap.of([
  					{key: "Mod-f", run: () => (search.open(true), true)},
  					{key: "Tab", run: acceptCompletion},
  					...completionKeymap,
  					...defaultKeymap,
  					...historyKeymap,
  					...foldKeymap
					]),
        EditorView.updateListener.of(u => {
          if (u.docChanged) { textarea.value = u.state.doc.toString(); search.docChanged(); emit("change"); }
          if (u.selectionSet) emit("cursor");
          if (u.docChanged || foldedRanges(u.startState) !== foldedRanges(u.state)) folder.update();
        }),
        EditorView.domEventHandlers({blur: () => { setTimeout(() => emit("blur")); }}),
      ],
    }),
  });
  folder = foldAllButton(view, host);
  search = searchBar(view, host);

  // Scrolls only the editor (not the page), then re-checks once the new lines
  // have been rendered and measured
  function scrollToPos(saved, tries = 5) {
    const pos = Math.min(saved || 0, view.state.doc.length);
    requestAnimationFrame(() => view.requestMeasure({
      read: () => {
        if (!pos) return 0;
        const top = view.coordsAtPos(pos, 1)?.top ?? view.documentTop + view.lineBlockAt(pos).top;
        return top - view.scrollDOM.getBoundingClientRect().top;
      },
      write: delta => {
        if (Math.abs(delta) < 2) return;
        view.scrollDOM.scrollTop += delta;
        if (tries > 1) scrollToPos(pos, tries - 1);
      },
    }));
  }

  return {
    view,
    getValue: () => view.state.doc.toString(),
    on: (type, fn) => handlers[type].push(fn),
    setPlaceholder: text => view.dispatch({effects: holder.reconfigure(placeholder(text || ""))}),
    getScroll: () => ({top: view.scrollDOM.scrollTop, clientHeight: view.scrollDOM.clientHeight}),
    // The saved position is a place in the text, not a pixel offset: line heights
    // are only estimates until CodeMirror has rendered them
    getTopPos() {
      const box = view.scrollDOM.getBoundingClientRect();
      return view.posAtCoords({x: view.contentDOM.getBoundingClientRect().left + 8,
                               y: box.top + view.defaultLineHeight / 2}, false);
    },
    scrollToPos,
    // Same {from, to} line format as the CM5 marks, so saved folds still load
    getFolds() {
      const out = [], {doc} = view.state;
      foldedRanges(view.state).between(0, doc.length, (from, to) => {
        out.push({from: doc.lineAt(from).number - 1, to: doc.lineAt(to).number - 1});
      });
      return out;
    },
    fold(lineIndex) {
      if (lineIndex < 0 || lineIndex >= view.state.doc.lines) return;
      const line = view.state.doc.line(lineIndex + 1);
      const range = foldable(view.state, line.from, line.to);
      if (range) view.dispatch({effects: foldEffect.of(range)});
    },
  };
}

/* ---- collapse / expand all #domain: blocks ---- */
function foldAllButton(view, host) {
  const icon = paths => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="${paths}"/>
    </svg>`;
  const COLLAPSE = icon("m7 4 5 5 5-5 M7 20l5-5 5 5");
  const EXPAND = icon("m7 9 5-5 5 5 M7 15l5 5 5-5");

  const button = host.appendChild(document.createElement("button"));
  button.type = "button";
  button.className = "rx-search-toggle rx-fold-all"; // reuses the search button's style

  function domainRanges(state) {
    const ranges = [];
    for (let n = 1; n <= state.doc.lines; n++) {
      const line = state.doc.line(n);
      if (!DOMAIN.test(line.text)) continue;
      const range = foldable(state, line.from, line.to);
      if (range) ranges.push(range);
    }
    return ranges;
  }

  function isFolded(state, {from, to}) {
    let found = false;
    foldedRanges(state).between(from, to, (a, b) => {
      if (a === from && b === to) found = true;
    });
    return found;
  }

  function update() {
    const ranges = domainRanges(view.state);
    const allFolded = ranges.length > 0 && ranges.every(r => isFolded(view.state, r));
    const label = allFolded ? "Expand all domains" : "Collapse all domains";
    button.innerHTML = allFolded ? EXPAND : COLLAPSE;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.disabled = !ranges.length;
  }

  button.onclick = () => {
    const ranges = domainRanges(view.state);
    const allFolded = ranges.every(r => isFolded(view.state, r));
    const effects = ranges
      .filter(r => isFolded(view.state, r) === allFolded)
      .map(r => (allFolded ? unfoldEffect : foldEffect).of(r));
    if (effects.length) view.dispatch({effects});
  };

  update();
  return {update};
}

window.ReadXEditor = {create, Pos};
