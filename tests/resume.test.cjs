const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const Shift = require("../src/shift.js");

const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../src/game.js"), "utf8"));
const saveKey = "yeonmu.shift.v1";

function openGame(storage, reduced = false) {
  const handlers = {};
  const elements = {};
  const motion = { matches: reduced, addEventListener(name, fn) { handlers.motion = fn; } };
  const flags = new Map();
  const document = {
    addEventListener(name, fn) { handlers[name] = fn; },
    body: { dataset: {}, classList: { toggle(key, enabled) { flags.set(key, enabled); } } },
    querySelector(selector) {
      return elements[selector] ??= {
        addEventListener() {},
        classList: { contains: () => false },
        querySelector: () => ({ focus() {} }),
      };
    },
  };
  script.runInNewContext({
    Shift, clearInterval, clearTimeout, document, window: {},
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, val) => storage.set(key, val) },
    matchMedia: () => motion,
  });
  return {
    click(act) { handlers.click({ target: { closest: () => ({ dataset: { act } }) } }); },
    reduce() {
      motion.matches = true;
      handlers.motion?.(motion);
    },
    still: () => flags.get("still"),
  };
}

test("changing sound lets a later system motion change take effect on reload", () => {
  const storage = new Map();
  openGame(storage).click("sound");
  assert.equal(openGame(storage, true).still(), true);
});

test("system motion changes affect a running shift unless explicitly overridden", () => {
  const storage = new Map();
  const game = openGame(storage);
  game.click("start");
  game.reduce();
  assert.equal(game.still(), true);
  game.click("motion");
  assert.equal(game.still(), false);
  assert.equal(openGame(storage, true).still(), false);
});

test("restarting in a stale window preserves discoveries from a second window", () => {
  const storage = new Map();
  const session = { ...Shift.fresh(), phase: "desk", collection: ["loop"] };
  storage.set(saveKey, JSON.stringify(session));
  const stale = openGame(storage);
  storage.set(saveKey, JSON.stringify({ ...session, collection: ["loop", "empty"], memory: true }));
  stale.click("restart");
  const restored = Shift.restore(storage.get(saveKey));
  assert.deepEqual(restored.collection, ["loop", "empty"]);
  assert.equal(restored.memory, true);
  assert.equal(restored.phase, "midnight");
});

test("another window cannot unfile the last two photographs", () => {
  const storage = new Map();
  const shift = { ...Shift.fresh(), album: 2, collection: ["home"], phase: "desk" };
  storage.set(saveKey, JSON.stringify(shift));
  const first = openGame(storage);
  storage.set(saveKey, JSON.stringify({ ...shift, album: 4 }));
  first.click("restart");
  assert.equal(Shift.restore(storage.get(saveKey)).album, 4);
});
