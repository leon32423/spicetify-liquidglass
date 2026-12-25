const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "liquidAI.js"), "utf8");

class Element {
  constructor() {
    this.children = [];
    this.value = "";
    this.textContent = "";
    this.hidden = false;
    this.dataset = {};
    const classes = new Set();
    this.classList = {
      toggle(name, force) {
        const next = force === undefined ? !classes.has(name) : force;
        if (next) classes.add(name); else classes.delete(name);
        return next;
      },
      remove(name) { classes.delete(name); }
    };
  }
  append(...items) { this.children.push(...items); }
  focus() {}
  click() { return this.onclick?.(); }
  addEventListener(name, callback) { this[name] = callback; }
  querySelector(selector) {
    this.nodes ||= new Map();
    if (!this.nodes.has(selector)) this.nodes.set(selector, new Element());
    return this.nodes.get(selector);
  }
  querySelectorAll(selector) {
    if (selector !== "[data-mode]") return [];
    if (!this.modes) this.modes = ["ask", "find"].map((mode) => {
      const el = new Element(); el.dataset.mode = mode; return el;
    });
    return this.modes;
  }
}
function fixture(fetch, initialKey = "sample-key", search = async () => ({ data: { searchV2: { tracksV2: { items: [] } } } }), language = "de") {
  const body = new Element(), head = new Element(), storage = new Map();
  const document = { body, head, createElement: () => new Element(), getElementById: () => null };
  const context = {
    window: { Spicetify: { Locale: { getLocale: () => language }, Platform: { History: { push() {} } }, Player: { data: {} },
      GraphQL: { Definitions: { searchDesktop: {} }, Request: search } } },
    document, fetch, AbortController, Date, encodeURIComponent,
    localStorage: { getItem: (key) => storage.has(key) ? storage.get(key) : initialKey,
      setItem: (key, value) => storage.set(key, value) },
    setTimeout: (fn, ms) => setTimeout(fn, ms === 45000 ? 20 : ms),
    clearTimeout, setInterval, clearInterval
  };
  vm.runInNewContext(source, context);
  const panel = body.children[1], $ = (s) => panel.querySelector(s);
  const send = (text) => { $("[data-prompt]").value = text; return $("[data-send]").click(); };
  const find = () => panel.querySelectorAll("[data-mode]")[1].click();
  return { $, send, panel, storage, find };
}
const answer = (text) => ({ ok: true, status: 200, json: async () => ({
  candidates: [{ content: { parts: [{ thought: true, text: "hidden" }, { text }] } }]
}) });

test("Spotify-Sprache steuert Oberfläche und Gemini-Antwort", async () => {
  for (const [locale, label, language] of [
    ["de-DE", "Fragen", "German"], ["es-ES", "Preguntar", "Spanish"], ["ja-JP", "質問", "Japanese"]
  ]) {
    let instruction;
    const f = fixture(async (_, options) => {
      instruction = JSON.parse(options.body).systemInstruction.parts[0].text;
      return answer("OK");
    }, "sample-key", undefined, locale);
    assert.equal(f.$('[data-mode="ask"]').textContent, label);
    await f.send("Hello");
    assert.match(instruction, new RegExp(language));
    assert.ok(instruction.includes(locale));
  }
});

test("Antwort erscheint und Senden wird wieder freigegeben", async () => {
  const f = fixture(async () => answer("Hallo"));
  await f.send("Hi");
  assert.equal(f.$(".log").children.at(-1).textContent, "Hallo");
  assert.equal(f.$("[data-send]").disabled, false);
  assert.equal(f.$(".status").textContent, "");
});
test("hängende Anfragen enden am Zeitlimit und können erneut gesendet werden", async () => {
  let count = 0;
  const f = fixture(async (_, { signal }) => {
    if (count++) return answer("Danach geht es");
    return new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
  });
  await f.send("Erste Frage");
  assert.match(f.$(".log").children.at(-1).textContent, /Zeitlimit/);
  assert.equal(f.$("[data-send]").disabled, false);
  await f.send("Zweite Frage");
  assert.equal(f.$(".log").children.at(-1).textContent, "Danach geht es");
});
test("Abbrechen und API-Fehler beenden den Ladestatus", async () => {
  const f = fixture(async (_, { signal }) => new Promise((_, reject) =>
    signal.addEventListener("abort", () => reject(new Error("aborted")))));
  const pending = f.send("Frage");
  f.$("[data-cancel]").click();
  await pending;
  assert.match(f.$(".log").children.at(-1).textContent, /abgebrochen/);
  const limited = fixture(async () => ({ ok: false, status: 429 }));
  await limited.send("Frage");
  assert.match(limited.$(".log").children.at(-1).textContent, /Limit/);
  assert.equal(limited.$("[data-send]").disabled, false);
});
test("Modell-Fallback und Netzwerkfehler", async () => {
  let calls = 0;
  const f = fixture(async () => ++calls === 1 ? { status: 404, ok: false } : answer("OK"));
  await f.send("Frage");
  assert.equal(calls, 2);
  assert.equal(f.$(".log").children.at(-1).textContent, "OK");
  const offline = fixture(async () => { throw new TypeError("fetch failed"); });
  await offline.send("Frage");
  assert.match(offline.$(".log").children.at(-1).textContent, /Verbindung/);
});
test("ohne Schlüssel wird keine Anfrage gesendet", async () => {
  let calls = 0;
  const f = fixture(async () => { calls++; return answer("Nein"); }, "");
  await f.send("Hi");
  assert.equal(calls, 0);
  assert.match(f.$(".log").children.at(-1).textContent, /Schlüssel/);
});
test("auch eine Anfrage ohne Abort-Reaktion blockiert die Oberfläche nicht", async () => {
  const f = fixture(() => new Promise(() => {}));
  await f.send("Frage");
  assert.match(f.$(".log").children.at(-1).textContent, /Zeitlimit/);
  assert.equal(f.$("[data-send]").disabled, false);
});

const catalog = (tracks) => ({ data: { searchV2: { tracksV2: { items: tracks.map(([title, artist, id]) => ({
  item: { data: { uri: "spotify:track:" + id, name: title, artists: { items: [{ profile: { name: artist } }] } } }
})) } } } });

test("erfundener Titel wird trotz ähnlichem Spotify-Treffer nicht angezeigt", async () => {
  const f = fixture(async () => { throw Error("Gemini nicht nötig"); }, "",
    async () => catalog([["Anderer Titel", "Kasimir1441", "abc"]]));
  f.find(); await f.send("Ohne Sinn von Kasimir1441");
  assert.match(f.$(".log").children.at(-1).textContent, /Kein passender Spotify-Treffer/);
});

test("direkte Suche zeigt nur Titel mit passendem Künstler und Spotify-ID", async () => {
  const f = fixture(async () => { throw Error("Gemini nicht nötig"); }, "",
    async () => catalog([["Echter Titel", "Anderer Künstler", "wrong"], ["Echter Titel", "Künstler", "right"]]));
  f.find(); await f.send("Echter Titel von Künstler");
  assert.match(f.$(".log").children.at(-2).textContent, /Spotify-Suchergebnisse/);
  assert.equal(f.$(".log").children.at(-1).textContent, "Echter Titel · Künstler");
});

test("Textzeilen verwenden Spotifys Rangfolge ohne Gemini-Raten", async () => {
  let aiCalls = 0;
  const f = fixture(async () => { aiCalls++; return answer("falscher Vorschlag"); }, "sample-key",
    async (_, vars) => {
      assert.equal(vars.searchTerm, "Eine erinnerte Zeile");
      const result = catalog([["Anderer Treffer", "Artist", "other"]]);
      result.data.searchV2.topResultsV2 = { featured: [
        { item: { data: { uri: "spotify:artist:artist", name: "Artist" } } },
        { item: { data: { uri: "spotify:track:best", name: "Bester Treffer",
          artists: { items: [{ profile: { name: "Künstler" } }] } } } }
      ] };
      return result;
    });
  f.find(); await f.send("Eine erinnerte Zeile");
  assert.equal(aiCalls, 0);
  assert.equal(f.$(".log").children.at(-2).textContent, "Bester Treffer · Künstler");
  assert.equal(f.$(".log").children.at(-1).textContent, "Anderer Treffer · Artist");
});

test("nicht erreichbarer Katalog liefert keine erfundenen Treffer", async () => {
  const f = fixture(async () => answer("[]"), "sample-key", async () => { throw Error("offline"); });
  f.find(); await f.send("Titel von Künstler");
  assert.match(f.$(".log").children.at(-1).textContent, /Spotify-Suche derzeit nicht verfügbar/);
});

test("gleicher Titel und Künstler erscheinen bei mehreren Releases nur einmal", async () => {
  const f = fixture(async () => answer("[]"), "", async () =>
    catalog([["Titel", "Artist", "first"], ["Titel", "Artist", "second"]]));
  f.find(); await f.send("Titel von Artist");
  assert.equal(f.$(".log").children.length, 3);
});
