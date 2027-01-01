"use strict";

const Rail = (() => {
  const groups = [
    { label: "초등학교", size: 7 },
    { label: "정미소", size: 6 },
    { label: "우체국", size: 5 },
    { label: "버스 종점", size: 5 },
    { label: "마을회관", size: 6 },
    { label: "약국", size: 3 },
  ];
  const capacity = [12, 10, 10];
  const routes = {
    mountain: { label: "산길", length: 364, brake: 1.88, grade: 0.08 },
    river: { label: "강변", length: 438, brake: 1.52, grade: -0.04 },
  };
  const tolerance = 8;
  const positions = [
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [1, 1],
    [4, 1],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
  ];
  const straight = (i) => [1, 2, 7, 8].includes(i);
  const stages = ["arrival", "boarding", "relay", "drive", "stopped", "radio", "letter"];
  function fresh() {
    return {
      best: { mountain: null, river: null },
      count: 2,
      journey: null,
      offset: null,
      phase: 0,
      route: null,
      seats: Array(groups.length).fill(-1),
      stage: "arrival",
      tiles: [3, 1, 0, 1, 0, 3, 2, 0, 1, 1],
    };
  }
  function loads(seats) {
    const totals = [0, 0, 0];
    seats.forEach((car, i) => {
      if (car >= 0) totals[car] += groups[i].size;
    });
    return totals;
  }
  function validSeats(seats) {
    return (
      Array.isArray(seats) &&
      seats.length === groups.length &&
      seats.every((c) => [-1, 0, 1, 2].includes(c)) &&
      loads(seats).every((n, car) => n <= capacity[car])
    );
  }
  function boarded(seats) {
    return validSeats(seats) && !seats.includes(-1);
  }
  function seat(seats, group, car) {
    if (!groups[group] || !Number.isInteger(group)) return seats;
    const next = seats.slice();
    next[group] = car;
    return validSeats(next) ? next : seats;
  }
  function rotate(tiles, index) {
    const next = tiles.slice();
    next[index] = (tiles[index] + 1) % (straight(index) ? 2 : 4);
    return next;
  }
  function carrier(route, count, phase) {
    const target = route === "mountain" ? [4, 5] : [5, 3];
    const aligned = count === target[0] && phase === target[1];
    const signal = (cycles, offset) =>
      Array.from({ length: 321 }, (_, i) =>
        Math.sin(2 * Math.PI * ((cycles * i) / 320 + offset / 8))
      );
    return {
      aligned,
      feedback:
        count !== target[0]
          ? count < target[0]
            ? "물결을 늘리세요."
            : "물결을 줄이세요."
          : aligned
            ? "연무 신호소 연결 · 송신 가능"
            : phase < target[1]
              ? "위상을 높이세요."
              : "위상을 낮추세요.",
      incoming: signal(...target),
      outgoing: signal(count, phase),
    };
  }
  // Directions run clockwise from north. Negative indices are fixed entrance and exit rails.
  function ports(tiles, i) {
    const angle = tiles[i];
    return straight(i) ? [angle + 1, (angle + 3) % 4] : [angle, (angle + 1) % 4];
  }
  function trace(tiles) {
    const path = [-1];
    let index = 4;
    let incoming = 3;
    while (index >= 0 && !path.includes(index)) {
      const ends = ports(tiles, index);
      if (!ends.includes(incoming)) break;
      path.push(index);
      const exit = ends[0] === incoming ? ends[1] : ends[0];
      const [x, y] = positions[index];
      if (index === 5 && exit === 1) {
        path.push(-2);
        return { path, route: path.includes(0) ? "mountain" : "river" };
      }
      const nx = x + [0, 1, 0, -1][exit];
      const ny = y + [-1, 0, 1, 0][exit];
      index = positions.findIndex(([col, row]) => nx === col && ny === row);
      incoming = (exit + 2) % 4;
    }
    return { path, route: null };
  }
  function restore(raw) {
    let s;
    try {
      s = JSON.parse(raw);
    } catch {
      return fresh();
    }
    if (
      !s ||
      !stages.includes(s.stage) ||
      !validSeats(s.seats) ||
      !Array.isArray(s.tiles) ||
      s.tiles.length !== positions.length ||
      !s.tiles.every((a, i) => Number.isInteger(a) && a >= 0 && a < (straight(i) ? 2 : 4)) ||
      !Object.keys(routes).every(
        (key) =>
          s.best?.[key] === null ||
          (Number.isFinite(s.best?.[key]) && s.best[key] >= 0 && s.best[key] <= tolerance)
      )
    )
      return fresh();
    if (stages.indexOf(s.stage) >= 2 && !boarded(s.seats)) return fresh();
    if (stages.indexOf(s.stage) >= 3) {
      if (!s.route || s.route !== trace(s.tiles).route) return fresh();
      if (s.stage !== "drive" && s.best[s.route] === null) return fresh();
    } else if (s.route !== null) return fresh();
    if (
      s.stage === "stopped" &&
      (!Number.isFinite(s.offset) ||
        Math.abs(s.offset) > tolerance ||
        Math.abs(s.offset) < s.best[s.route])
    )
      return fresh();
    const j = s.journey;
    const recoverable =
      s.stage === "drive" &&
      j &&
      Number.isFinite(j.at) &&
      j.at >= 0 &&
      j.at <= routes[s.route].length + tolerance &&
      Number.isFinite(j.speed) &&
      j.speed >= 0 &&
      j.speed <= 15 &&
      ["assist", "brake", "coast", "power"].includes(j.command);
    return {
      best: { mountain: s.best.mountain, river: s.best.river },
      count: Number.isInteger(s.count) && s.count >= 2 && s.count <= 6 ? s.count : 2,
      journey: recoverable ? { at: j.at, command: j.command, speed: j.speed } : null,
      offset: s.stage === "stopped" ? s.offset : null,
      phase: Number.isInteger(s.phase) && s.phase >= 0 && s.phase <= 7 ? s.phase : 0,
      route: s.route,
      seats: s.seats,
      stage: s.stage,
      tiles: s.tiles,
    };
  }
  function depart(route) {
    return { at: 0, elapsed: 0, result: null, route, speed: 0, target: routes[route].length };
  }
  // Speeds are metres per second. The stop predictor uses the same deceleration as the train.
  function margin(s) {
    return s.target - s.at - s.speed ** 2 / (2 * routes[s.route].brake);
  }
  function tick(s, command, seconds) {
    if (s.result) return s;
    const dt = Math.min(0.1, Math.max(0, seconds));
    const track = routes[s.route];
    if (command === "assist") {
      command = margin(s) <= Math.max(0.01, s.speed * dt) ? "brake" : "power";
    }
    const acceleration =
      command === "power"
        ? 1.45 - track.grade
        : command === "brake"
          ? -track.brake
          : -0.11 - track.grade;
    const speed = Math.max(0, Math.min(15, s.speed + acceleration * dt));
    const at = s.at + 0.5 * (s.speed + speed) * dt;
    const delta = at - s.target;
    const result =
      delta > tolerance ? "over" : speed === 0 && delta >= -tolerance ? "stopped" : null;
    return { ...s, at, elapsed: s.elapsed + dt, result, speed };
  }
  return {
    boarded,
    capacity,
    carrier,
    depart,
    fresh,
    groups,
    loads,
    margin,
    ports,
    positions,
    restore,
    rotate,
    routes,
    seat,
    straight,
    tick,
    tolerance,
    trace,
  };
})();

if (typeof module !== "undefined") module.exports = Rail;
