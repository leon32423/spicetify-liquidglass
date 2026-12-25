const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "liquidFullscreen.js"), "utf8");
const fragment = source.slice(source.indexOf("  function boundedLyrics("), source.indexOf("  function releaseLyrics("));
const ctx = vm.createContext({ setTimeout, clearTimeout, Promise, Error });
vm.runInContext(fragment, ctx);
test("Lyrics-Anfragen liefern Ergebnisse und enden bei Zeitlimit", async () => {
  const controller = new AbortController();
  assert.equal(await ctx.boundedLyrics(Promise.resolve("ok"), controller.signal, 100), "ok");
  await assert.rejects(ctx.boundedLyrics(new Promise(() => {}), controller.signal, 10), /Zeitlimit/);
});
test("Lyrics-Anfragen reagieren auf Abbruch", async () => {
  const controller = new AbortController();
  const work = ctx.boundedLyrics(new Promise(() => {}), controller.signal, 1000);
  controller.abort();
  await assert.rejects(work, /abgebrochen/);
});
