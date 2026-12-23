const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require("node:path").join(__dirname, "liquidFullscreen.js"), "utf8");
const controller = source.slice(source.indexOf("  function createAudioPowerController("), source.indexOf("  const playerApi ="));
const context = vm.createContext({ queueMicrotask });
vm.runInContext(controller, context);

function fixture() {
  const f = { hidden: true, local: true, calls: [],
    state: { item: { uri: "spotify:track:one" }, signals: ["switch-to-audio"] } };
  f.api = {
    getState: () => f.state,
    canSendSignal: (s) => f.state.signals.includes(s),
    sendSignal: async (s) => { f.calls.push(s); }
  };
  f.update = context.createAudioPowerController(() => f.api, () => f.state, () => f.hidden, () => f.local);
  return f;
}

test("switches video to audio while hidden and restores the same track", async () => {
  const f = fixture();
  await f.update();
  f.state.signals = ["switch-to-video"];
  await f.update();
  f.hidden = false;
  await f.update();
  await f.update();
  assert.deepEqual(f.calls, ["switch-to-audio", "switch-to-video"]);
});

test("does not restore video on another track or change remote playback", async () => {
  const f = fixture();
  f.local = false;
  await f.update();
  assert.deepEqual(f.calls, []);
  f.local = true;
  await f.update();
  f.state = { item: { uri: "spotify:track:two" }, signals: ["switch-to-video"] };
  f.hidden = false;
  await f.update();
  assert.deepEqual(f.calls, ["switch-to-audio"]);
});

test("unavailable signals and failed requests leave playback alone", async () => {
  const f = fixture();
  f.state.signals = [];
  await f.update();
  f.state.signals = ["switch-to-audio"];
  f.api.sendSignal = async () => { f.calls.push("failed"); throw Error("unavailable"); };
  await f.update();
  await f.update();
  assert.deepEqual(f.calls, ["failed"]);
});
