const assert = require("node:assert/strict");
const test = require("node:test");
const { fresh, ready, restore, rotateDial, step } = require("../src/shift.js");

const play = (s, ...commands) =>
  commands.reduce((state, cmd) => step(state, typeof cmd === "string" ? { type: cmd } : cmd), s);
const time = (minute) => ({ type: "seek", minute });
const cam = (camera) => ({ type: "camera", camera });
const tune = (dial) => ({ type: "tune", dial });
const dispatch = (route) => ({ type: "dispatch", route });
const short = { type: "tap", value: "." };
const long = { type: "tap", value: "-" };
const start = () => play(fresh(), "start", "next", "next");
const photo = [cam(2), time(7), "freeze"];
const call = [tune(1525), "receive"];
const link = (first, second) => ({ type: "link", first, second });
const investigate = () => play(start(), "read", ...photo, ...call);
const solve = () => play(investigate(), link(1998, 1985));
const signal = [short, long, long, short, "send"];

test("calls play in order and actions outside the desk have no effect", () => {
  const intro = play(fresh(), "start");
  assert.equal(intro.phase, "midnight");
  assert.deepEqual(play(intro, "read", ...photo, ...call, dispatch("branch")), intro);
  assert.equal(play(intro, "next").phase, "return");
  assert.equal(start().phase, "desk");
});

test("only channel 2 at 00:07 yields the old feed", () => {
  for (const camera of [1, 2]) {
    for (let i = 0; i <= 13; i++) {
      const state = play(start(), cam(camera), time(i), "freeze");
      assert.equal(state.frame, camera === 2 && i === 7);
    }
  }
});

test("the old signal can be found before the log but needs the frame", () => {
  assert.equal(play(start(), ...call).voice, false);
  const found = play(start(), ...photo, ...call);
  assert.equal(found.voice, true);
  assert.equal(ready(found), false);
  assert.equal(ready(play(found, "read")), true);
  assert.equal(play(start(), ...photo, tune(1524), "receive").voice, false);
});

test("the tuning knob crosses twelve o'clock and clamps at both ends", () => {
  assert.equal(rotateDial(1500, -10, 10), 1508);
  assert.equal(rotateDial(1500, 179, -176), 1502);
  assert.equal(rotateDial(1500, -179, 176), 1498);
  assert.equal(rotateDial(1440, 0, -120), 1440);
  assert.equal(rotateDial(1560, 0, 120), 1560);
  assert.equal(rotateDial(1524.8, 0, 0.5), 1525);
});

test("the family channel is optional, repeatable and kept across shifts", () => {
  const receive = [tune(1468), "receive"];
  assert.equal(play(investigate(), ...receive).memory, false);
  assert.equal(play(solve(), tune(1467), "receive").memory, false);
  const found = play(solve(), ...receive);
  assert.equal(found.memory, true);
  assert.deepEqual(play(found, ...receive), found);
  for (const route of ["branch", "main"]) {
    assert.equal(play(found, dispatch(route)).ending, play(solve(), dispatch(route)).ending);
  }
  const replay = play(found, ...signal, dispatch("branch"), "restart");
  assert.equal(replay.memory, true);
  assert.deepEqual(restore(JSON.stringify(replay)), replay);
});

test("a prior shift remains playable after the family channel is added", () => {
  const prior = solve();
  delete prior.memory;
  assert.deepEqual(restore(JSON.stringify(prior)), solve());
});

test("the route stays locked until all three pieces of evidence are secured", () => {
  for (const s of [start(), play(start(), "read", ...photo), play(start(), ...photo, ...call)]) {
    assert.deepEqual(play(s, dispatch("main"), dispatch("branch"), ...signal), s);
  }
  assert.deepEqual(play(solve(), dispatch("invalid")), solve());
});

test("the two train records must match the calls before the points unlock", () => {
  const desk = investigate();
  assert.equal(desk.linked, false);
  for (const years of [
    [1985, 1985],
    [1998, 1998],
    [1985, 1998],
    [1998, null],
  ]) {
    assert.deepEqual(play(desk, link(...years), ...signal, dispatch("branch")), desk);
  }
  assert.equal(play(start(), link(1998, 1985)).linked, false);
  assert.equal(solve().linked, true);
  assert.equal(play(solve(), dispatch("branch"), "rewind").linked, true);
});

test("wrong signals can be erased and a confirmed stop is permanent until rewind", () => {
  const s = play(solve(), long, short, "undo", long, long, short, short);
  assert.equal(s.pattern, "---.");
  assert.equal(play(s, "send").stop, false);
  assert.equal(play(s, "clear").pattern, "");
  assert.equal(play(s, "clear", ...signal, "clear", long).stop, true);
});

test("a stop affects only the branch, and rewind preserves evidence", () => {
  let s = play(solve(), ...signal, dispatch("main"));
  assert.equal(s.ending, "loop");
  assert.deepEqual(play(s, dispatch("branch")), s);
  s = play(s, "rewind");
  assert.equal(ready(s), true);
  assert.equal(s.stop, false);
  s = play(s, dispatch("branch"));
  assert.equal(s.ending, "empty");
  s = play(s, "rewind", ...signal, dispatch("branch"));
  assert.equal(s.ending, "home");
  assert.deepEqual(s.collection, ["loop", "empty", "home"]);
  s = play(s, "rewind", dispatch("branch"), "restart");
  assert.equal(s.collection.length, 3);
  assert.deepEqual({ ...s, collection: [] }, play(fresh(), "start"));
});

test("only a reunion unlocks the album and ordered photographs survive rewind and restart", () => {
  const file = (index) => ({ type: "file", index });
  const wrongEnding = play(solve(), dispatch("branch"));
  assert.deepEqual(play(wrongEnding, file(0)), wrongEnding);
  let s = play(solve(), ...signal, dispatch("branch"));
  assert.equal(s.album, 0);
  assert.deepEqual(play(s, file(3)), s);
  for (let index = 0; index < 4; index++) {
    s = play(s, file(index));
    assert.equal(s.album, index + 1);
    assert.deepEqual(restore(JSON.stringify(s)), s);
  }
  assert.equal(play(s, file(4), "rewind", "restart").album, 4);
  assert.deepEqual(restore(JSON.stringify({ ...s, album: 5 })), fresh());
  assert.deepEqual(restore(JSON.stringify({ ...wrongEnding, album: 3 })), fresh());
  const oldSave = { ...s };
  delete oldSave.album;
  assert.deepEqual(restore(JSON.stringify(oldSave)), { ...s, album: 0 });
});

test("every checkpoint survives a round trip", () => {
  let state = fresh();
  for (const cmd of [
    "start",
    "next",
    "next",
    ...photo,
    ...call,
    "read",
    link(1998, 1985),
    ...signal,
    dispatch("branch"),
    "rewind",
  ]) {
    state = play(state, cmd);
    assert.deepEqual(restore(JSON.stringify(state)), state);
  }
});

test("bad saves and out-of-range instrument states cannot bypass the investigation", () => {
  for (const raw of [null, "", "[]", "{", "null", "42", '{"phase":"desk"}']) {
    assert.deepEqual(restore(raw), fresh());
  }
  for (const patch of [
    { phase: "unexpected" },
    { dial: 1439 },
    { minute: 14 },
    { camera: 0 },
    { frame: false, voice: true },
    { pattern: "1" },
    { pattern: "....." },
    { collection: ["<b>"] },
    { stop: true, pattern: "----" },
    { phase: "ending", ending: "home" },
    { linked: true, read: false },
    { linked: false, pattern: "." },
    { version: 99 },
    { read: "true" },
  ]) {
    assert.deepEqual(restore(JSON.stringify({ ...solve(), ...patch })), fresh());
  }
  assert.deepEqual(play(start(), tune(NaN), time(-2), time(3.5), cam(3), tune(1561)), start());
});
