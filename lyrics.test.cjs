const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require("node:path").join(__dirname, "liquidFullscreen.js"), "utf8");

class Element {
  constructor(type = 1, text = "") {
    this.nodeType = type;
    this.textContent = text;
    this.childNodes = [];
    this.attributes = {};
    this.style = { setProperty(name, value) { this[name] = value; } };
    const classes = new Set();
    this.classList = {
      toggle(name, on) { on ? classes.add(name) : classes.delete(name); },
      contains(name) { return classes.has(name); }
    };
  }
  append(node) { this.childNodes.push(typeof node === "string" ? new Element(3, node) : node); }
  setAttribute(name, value) { this.attributes[name] = value; }
}
const document = {
  createElement: () => new Element(),
  createDocumentFragment: () => new Element(11)
};
const functions = source.slice(source.indexOf("  function appendWords("), source.indexOf("  function show(")) +
  source.slice(source.indexOf("  function cueText("), source.indexOf("  async function refreshNative("));
const ctx = vm.createContext({ document });
vm.runInContext(functions, ctx);

test("the glow sweeps continuously and reverses on seek", () => {
  const words = ctx.appendWords(new Element(), { text: "Hallo Welt", time: 1000, end: 2000 }, 2500);
  ctx.lightWords(words, 1100);
  const first = words[0].fill;
  assert.ok(first > 0 && first < 1);
  assert.equal(words[1].fill, 0);
  ctx.lightWords(words, 1300);
  assert.ok(words[0].fill > first && words[0].fill < 1);
  ctx.lightWords(words, 1900);
  assert.equal(words[0].fill, 1);
  assert.ok(words[1].fill > 0 && words[1].fill < 1);
  ctx.lightWords(words, 900);
  assert.equal(words[0].fill, 0);
  assert.equal(words[1].fill, 0);
});

test("provided syllable timestamps are used", () => {
  const words = ctx.appendWords(new Element(), {
    text: "Hallo Welt", time: 1000,
    syllables: [{ words: "Hallo ", startTimeMs: 1000 }, { words: "Welt", startTimeMs: 1700 }]
  }, 2200);
  assert.equal(words[1].start, 1700);
});

test("grapheme clusters stay together in the native cue", () => {
  const words = ctx.appendWords(new Element(), { text: "A👩‍🎤B", time: 1000, end: 2000 }, 2000);
  assert.equal(words[0].offsets.length - 1, 3);
  const cue = ctx.cueText({ text: "Hallo", time: 1000, end: 2000 }, 2000, 2000);
  assert.match(cue, /<c>H<\/c>/);
  assert.ok((cue.match(/<00:/g) || []).length >= 4);
});

test("unsynced lines stay unlit and cue text is escaped", () => {
  const words = ctx.appendWords(new Element(), { text: "Oh yeah", time: null });
  ctx.lightWords(words, 5000);
  assert.equal(words[0].fill, 0);
  const cue = ctx.cueText({ text: "A & B", time: 1000 }, 3000, 3000);
  assert.match(cue, /&amp;/);
  assert.match(cue, /<00:00:0[12]\.\d{3}>/);
});
