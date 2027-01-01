const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const Shift = require("../src/shift.js");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const scripts = [...read("index.html").matchAll(/<script defer src="([^"]+)"/g)]
  .map(([, file]) => file)
  .filter((file) => !["src/sound.js", "src/weather.js"].includes(file))
  .map((file) => new vm.Script(read(file), { filename: file }));
const saveKey = "yeonmu.shift.v1";
const settingsKey = "yeonmu.preferences.v1";

function openGame(storage, reduced = false) {
  const handlers = {};
  const elements = {};
  const motion = {
    matches: reduced,
    addEventListener(name, fn) {
      handlers.motion = fn;
    },
  };
  const flags = new Map();
  const document = {
    addEventListener(name, fn) {
      handlers[name] = fn;
    },
    body: {
      dataset: {},
      classList: {
        toggle(key, enabled) {
          flags.set(key, enabled);
        },
      },
    },
    querySelector(selector) {
      return (elements[selector] ??= {
        addEventListener() {},
        classList: { add() {}, contains: () => false },
        querySelector: () => ({ focus() {} }),
      });
    },
  };
  const context = vm.createContext({
    clearInterval,
    clearTimeout,
    document,
    setTimeout() {},
    window: {},
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, val) => storage.set(key, val),
    },
    matchMedia: () => motion,
  });
  for (const script of scripts) script.runInContext(context);
  return {
    click(act) {
      handlers.click({ target: { closest: () => ({ dataset: { act } }) } });
    },
    screen: () => elements["#game"].innerHTML,
    reduce() {
      motion.matches = true;
      handlers.motion?.(motion);
    },
    still: () => flags.get("still"),
  };
}

test("continuing from an older title screen uses the latest evidence and signal", () => {
  const storage = new Map();
  const prior = { ...Shift.fresh(), phase: "desk" };
  storage.set(saveKey, JSON.stringify(prior));
  const stale = openGame(storage);
  const current = { ...prior, frame: true, linked: true, pattern: ".-", read: true, voice: true };
  storage.set(saveKey, JSON.stringify(current));
  stale.click("start");
  assert.match(stale.screen(), /진로 결정/);
  assert.deepEqual(Shift.restore(storage.get(saveKey)), current);
});

test("a sound change in an older window preserves the latest motion override", () => {
  const storage = new Map();
  const stale = openGame(storage);
  openGame(storage).click("motion");
  stale.click("sound");
  assert.deepEqual(JSON.parse(storage.get(settingsKey)), { motion: false, sound: false });
  assert.equal(openGame(storage).still(), true);
});

test("a preference write failure does not block resuming or saving progress", () => {
  const prior = { ...Shift.fresh(), phase: "desk" };
  const storage = new Map([[saveKey, JSON.stringify(prior)]]);
  const stale = openGame(storage);
  storage.set(saveKey, JSON.stringify({ ...prior, read: true }));
  const write = storage.set.bind(storage);
  storage.set = (key, value) => {
    if (key === settingsKey) throw new Error("Settings full");
    write(key, value);
  };
  stale.click("sound");
  stale.click("start");
  assert.ok(stale.screen().includes("이상 신호 추적"));
  stale.click("restart");
  assert.equal(Shift.restore(storage.get(saveKey)).phase, "midnight");
});

test("saving resumes after a failed checkpoint and merges discoveries from another window", () => {
  const storage = new Map();
  const game = openGame(storage);
  const write = storage.set.bind(storage);
  storage.set = () => {
    throw new Error("Quota exceeded");
  };
  game.click("start");
  storage.set = write;
  storage.set(saveKey, JSON.stringify({ ...Shift.fresh(), collection: ["home"], phase: "desk" }));
  game.click("next");
  const saved = Shift.restore(storage.get(saveKey));
  assert.equal(saved.phase, "return");
  assert.deepEqual(saved.collection, ["home"]);
});

test("a failed write keeps the active investigation available from the title", () => {
  const storage = new Map([[saveKey, JSON.stringify({ ...Shift.fresh(), phase: "return" })]]);
  storage.set = () => {
    throw new Error("Quota exceeded");
  };
  const game = openGame(storage);
  game.click("start");
  game.click("next");
  game.click("title");
  game.click("start");
  assert.match(game.screen(), /운행 일지 확인/);
  assert.match(game.screen(), /이 창에서만 진행됩니다/);
});

test("a later toggle cannot undo an in-memory option when storage is full", () => {
  const storage = new Map([[settingsKey, JSON.stringify({ motion: true })]]);
  storage.set = () => {
    throw new Error("Quota exceeded");
  };
  const game = openGame(storage);
  game.click("motion");
  game.click("sound");
  assert.equal(game.still(), true);
});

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
