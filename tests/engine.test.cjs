const assert = require("node:assert/strict");
const test = require("node:test");
const Rail = require("../src/engine.js");

test("only one pulse and offset can open each line", () => {
  for (const route of ["mountain", "river"]) {
    const matches = [];
    for (let count = 2; count <= 6; count++) {
      for (let phase = 0; phase < 8; phase++) {
        if (Rail.carrier(route, count, phase).aligned) matches.push([count, phase]);
      }
    }
    assert.equal(matches.length, 1);
    assert.ok(!Rail.carrier(route, 2, 0).aligned);
  }
});

const solved = [1, 0, 2, 2, 0, 1];
const mountain = [1, 0, 0, 2, 3, 0, 1, 1, 1, 1];
const river = [1, 1, 1, 1, 2, 1, 0, 0, 0, 3];

test("boarding protects families, capacity and total head count", () => {
  assert.equal(
    Rail.groups.reduce((sum, group) => sum + group.size, 0),
    32
  );
  const desk = Rail.fresh();
  assert.equal(Rail.boarded(desk.seats), false);
  assert.deepEqual(Rail.loads(solved), [12, 10, 10]);
  assert.equal(Rail.boarded(solved), true);
  assert.equal(Rail.boarded([1, 0, 2, 2, 0, 0]), false);
  assert.equal(Rail.boarded([1, 0, 2, 2, 0]), false);
  const seats = Rail.seat(desk.seats, 0, 2);
  assert.equal(seats[0], 2);
  assert.deepEqual(Rail.seat(seats, 1, 2), seats);
  assert.equal(Rail.seat(seats, 0, -1)[0], -1);
  assert.equal(desk.seats[0], -1);
});

test("the two bypasses have real paths through the board", () => {
  assert.equal(Rail.trace(Rail.fresh().tiles).route, null);
  for (const [tiles, route] of [
    [mountain, "mountain"],
    [river, "river"],
  ]) {
    const trace = Rail.trace(tiles);
    assert.equal(trace.route, route);
    assert.equal(trace.path.length, 8);
    for (const index of trace.path.filter((i) => i >= 0)) {
      assert.equal(Rail.trace(Rail.rotate(tiles, index)).route, null);
    }
  }
});

test("reloaded progress requires the crew to complete each earlier stage", () => {
  const start = Rail.fresh();
  for (const raw of ["", "null", "{", "[]", "123"]) assert.deepEqual(Rail.restore(raw), start);
  for (const patch of [
    { stage: "unknown" },
    { stage: "drive" },
    { stage: "relay", seats: [1] },
    { stage: "relay", seats: solved, tiles: [3] },
    { seats: [1, 1, 1, 1, 1, 1] },
    { stage: "drive", seats: solved, tiles: mountain, route: "river" },
    { best: { mountain: -1, river: null } },
  ])
    assert.deepEqual(Rail.restore(JSON.stringify({ ...start, ...patch })), start);
  const drive = { ...start, stage: "drive", route: "mountain", seats: solved, tiles: mountain };
  assert.deepEqual(Rail.restore(JSON.stringify(drive)), drive);
});

function simulate(route, control, dt = 1 / 60, limit = 90) {
  let run = Rail.depart(route);
  for (let i = 0; i * dt < limit && run.result === null; i++) {
    run = Rail.tick(run, control(run), dt);
  }
  return run;
}

test("only live positions and valid radio settings are restored", () => {
  const base = { ...Rail.fresh(), route: "mountain", seats: solved, tiles: mountain };
  const snapshot = { at: 54.1, command: "coast", speed: 11.5 };
  const game = { ...base, journey: snapshot, stage: "drive" };
  assert.deepEqual(Rail.restore(JSON.stringify(game)), game);
  for (const patch of [
    { at: -1 },
    { at: 373 },
    { command: "fly" },
    { speed: 16 },
    { speed: "5" },
  ]) {
    const save = { ...game, journey: { ...snapshot, ...patch } };
    assert.equal(Rail.restore(JSON.stringify(save)).journey, null);
  }
  const radio = { ...base, stage: "radio", best: { mountain: 7, river: null }, count: 5, phase: 4 };
  assert.deepEqual(Rail.restore(JSON.stringify(radio)), radio);
  const old = { ...radio, count: 0, phase: 12 };
  const restored = Rail.restore(JSON.stringify(old));
  assert.equal(restored.stage, "radio");
  assert.equal(restored.phase, 0);
  assert.equal(restored.count, 2);
});

test("a stop checkpoint needs a valid signed distance and a matching personal best", () => {
  const s = {
    ...Rail.fresh(),
    best: { mountain: 0.75, river: null },
    offset: -1.5,
    route: "mountain",
    seats: solved,
    stage: "stopped",
    tiles: mountain,
  };
  assert.deepEqual(Rail.restore(JSON.stringify(s)), s);
  for (const offset of [null, -8.1, 9, "0", 0.5]) {
    assert.deepEqual(Rail.restore(JSON.stringify({ ...s, offset })), Rail.fresh());
  }
});

test("a stopped train stays put, speed is bounded and overshooting is recoverable", () => {
  const waiting = simulate("mountain", () => "brake", 0.05, 2);
  assert.equal(waiting.at, 0);
  assert.equal(waiting.result, null);
  const late = simulate("mountain", () => "power");
  assert.equal(late.result, "over");
  assert.ok(late.speed <= 15);
  assert.deepEqual(Rail.depart("mountain"), Rail.depart(late.route));
});

test("both tracks can be stopped manually and with brake assistance at different refresh rates", () => {
  for (const route of ["mountain", "river"]) {
    for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.1]) {
      const run = simulate(route, (s) => (Rail.margin(s) > 0 ? "power" : "brake"), dt);
      assert.equal(run.result, "stopped");
      assert.ok(Math.abs(run.at - run.target) <= Rail.tolerance);
      const assisted = simulate(route, () => "assist", dt);
      assert.equal(assisted.result, "stopped");
      assert.ok(Math.abs(assisted.at - assisted.target) <= 1.6);
    }
  }
});

test("braking early does not strand the driver", () => {
  let run = Rail.depart("river");
  for (const cmd of ["power", "brake"])
    for (let i = 0; i < 100; i++) run = Rail.tick(run, cmd, 0.05);
  assert.ok(run.at > 0 && run.at < run.target);
  assert.equal(run.speed, 0);
  assert.equal(run.result, null);
  const restart = Rail.tick(run, "power", 0.05);
  assert.ok(restart.at > run.at);
});

test("a frame pause cannot advance the train several seconds", () => {
  const run = Rail.depart("mountain");
  assert.deepEqual(Rail.tick(run, "power", 5), Rail.tick(run, "power", 0.1));
});
