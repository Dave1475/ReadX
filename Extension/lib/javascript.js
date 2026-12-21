// CodeMirror, copyright (c) by Marijn Haverbeke and others
// Distributed under an MIT license: https://codemirror.net/5/LICENSE

(function (mod) {
  if (typeof exports == "object" && typeof module == "object")
    // CommonJS
    mod(require("../../lib/codemirror"));
  else if (typeof define == "function" && define.amd)
    // AMD
    define(["../../lib/codemirror"], mod);
  // Plain browser env
  else mod(CodeMirror);
})(function (CodeMirror) {
  "use strict";

  CodeMirror.defineMode("readxconf", function (config) {
    var Context = function (tokenizer, parent) {
      this.next = tokenizer;
      this.parent = parent;
    };

    var Token = function (name, context, eos) {
      this.name = name;
      this.context = context;
      this.eos = eos;
    };

    var State = function () {
      this.context = new Context(next, null);
      this.expectVariable = true;
      this.indentation = 0;
      this.userIndentationDelta = 0;
    };

    State.prototype.userIndent = function (indentation) {
      this.userIndentationDelta = indentation > 0 ? indentation / config.indentUnit - this.indentation : 0;
    };

    function myPeek(stream) {
      let peek = stream.peek();
      if (peek == null) {
        peek = " ";
      }
      return peek;
    }

    var next = function (stream, context, state) {
      var token = new Token(null, context, false);
      var aChar = stream.next();
    
      // Handle comments
      if (stream.string.match(/^\/\/.*/m)) {
        stream.skipToEnd();
        return new Token("meta", context, true);
      }
    
      // Handle # directives
      if (aChar === "#") {
        const directivePatterns = [
          { 
            regex: /^#(?:dynamiccontent|readAriaHidden|voice|filter|detectpagechanges|attributeName|attributeValue|removenicknames|listofvoices|listOfLocales|outputwhatisbeingread|outputoriginaltext|lastParagraphShortcutKey|nextParagraphShortcutKey|playpauseshortcutkey):/i,
            tokenType: "property"
          },
          { 
            regex: /^#domain:.*$/i,
            tokenType: "number"
          },
          { 
            regex: /^#(?:readWholeParagraphs|authKey|serverAddress|usePopupServer|playInPopup|params):/i,
            tokenType: "string"
          }
        ];
    
        for (const pattern of directivePatterns) {
          const match = stream.string.match(pattern.regex);
          if (match) {
            stream.pos += match[0].length - 1;
            return new Token(pattern.tokenType, context, true);
          }
        }
      }
    
      // Handle specific keywords
      const keywords = ["regex", "erase"];
      for (const keyword of keywords) {
        if (stream.string.substr(stream.pos - 1, keyword.length).toLowerCase() === keyword) {
          stream.pos += keyword.length - 1;
          return new Token("tag", context, true);
        }
      }
    
      // Handle assignment operators
      const nextChar = stream.peek() || " "; // null-safe peek like myPeek
      if (nextChar === "=") {
        return token;
      }
    
      if (aChar === "=" && nextChar === ">") {
        stream.next(); // consume the '>'
        return new Token("comment", context, true);
      }
    
      return token;
    };

    return {
      startState: function () {
        return new State();
      },

      token: function (stream, state) {
        state.userIndent(stream.indentation());

        if (stream.eatSpace()) {
          return null;
        }

        var token = state.context.next(stream, state.context, state);
        state.context = token.context;
        state.expectVariable = token.eos;

        return token.name;
      },

      fold: "indent",
    };
  });

  CodeMirror.defineMIME("text/readxconf", { name: "readxconf" });
});
