"use strict";

const Shift = (() => {
  const endings = ["empty", "home", "loop"];
  const phases = ["desk", "ending", "midnight", "return", "title"];
  const signal = ".--.";
  const frequency = 1525;
  const familyFrequency = 1468;
  const inRange = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

  function fresh() {
    return {
      album: 0,
      camera: 1,
      collection: [],
      dial: 1480,
      ending: null,
      frame: false,
      linked: false,
      memory: false,
      minute: 13,
      pattern: "",
      phase: "title",
      read: false,
      stop: false,
      version: 1,
      voice: false,
    };
  }

  function ready(s) {
    return s.read && s.frame && s.voice;
  }

  function isWitnessFrame(s) {
    return s.camera === 2 && s.minute === 7;
  }

  function rotateDial(position, previous, current) {
    const degrees = ((current - previous + 540) % 360) - 180;
    return Math.min(1560, Math.max(1440, position + degrees / 2.5));
  }

  function step(s, action) {
    const { type } = action;
    if (type === "restart" || (s.phase === "title" && type === "start")) {
      return {
        ...fresh(),
        album: s.album,
        phase: "midnight",
        collection: s.collection,
        memory: s.memory,
      };
    }
    if (
      type === "file" &&
      s.collection.includes("home") &&
      s.album < 4 &&
      action.index === s.album
    ) {
      return { ...s, album: s.album + 1 };
    }
    if (type === "next" && (s.phase === "midnight" || s.phase === "return")) {
      return { ...s, phase: s.phase === "midnight" ? "return" : "desk" };
    }
    if (s.phase === "ending" && type === "rewind") {
      return { ...s, ending: null, pattern: "", phase: "desk", stop: false };
    }
    if (s.phase !== "desk") return s;

    switch (type) {
      case "read":
        return { ...s, read: true };
      case "camera":
        return inRange(action.camera, 1, 2) ? { ...s, camera: action.camera } : s;
      case "seek":
        return inRange(action.minute, 0, 13) ? { ...s, minute: action.minute } : s;
      case "freeze":
        return isWitnessFrame(s) ? { ...s, frame: true } : s;
      case "tune":
        return inRange(action.dial, 1440, 1560) ? { ...s, dial: action.dial } : s;
      case "receive":
        if (s.linked && s.dial === familyFrequency) return { ...s, memory: true };
        return s.frame && s.dial === frequency ? { ...s, voice: true } : s;
    }

    if (!ready(s)) return s;
    if (type === "link" && action.first === 1998 && action.second === 1985) {
      return { ...s, linked: true };
    }
    if (!s.linked) return s;
    if (type === "dispatch" && ["branch", "main"].includes(action.route)) {
      const ending = action.route === "main" ? "loop" : s.stop ? "home" : "empty";
      return {
        ...s,
        collection: [...new Set([...s.collection, ending])],
        ending,
        phase: "ending",
      };
    }
    if (s.stop) return s;
    switch (type) {
      case "tap":
        if (s.pattern.length === signal.length || ![".", "-"].includes(action.value)) return s;
        return { ...s, pattern: s.pattern + action.value };
      case "undo":
        return { ...s, pattern: s.pattern.slice(0, -1) };
      case "clear":
        return { ...s, pattern: "" };
      case "send":
        return s.pattern === signal ? { ...s, stop: true } : s;
      default:
        return s;
    }
  }

  function restore(raw) {
    let s;
    try {
      s = JSON.parse(raw);
    } catch {
      return fresh();
    }
    if (s?.version === 1 && s.memory === undefined) s.memory = false;
    if (s?.version === 1 && s.album === undefined) s.album = 0;
    if (
      !s ||
      s.version !== 1 ||
      !phases.includes(s.phase) ||
      !inRange(s.camera, 1, 2) ||
      !inRange(s.dial, 1440, 1560) ||
      !inRange(s.minute, 0, 13) ||
      typeof s.pattern !== "string" ||
      s.pattern.length > signal.length ||
      /[^.-]/.test(s.pattern) ||
      ![s.read, s.frame, s.voice, s.stop, s.linked, s.memory].every(
        (v) => typeof v === "boolean"
      ) ||
      !Array.isArray(s.collection) ||
      !s.collection.every((id) => endings.includes(id)) ||
      !inRange(s.album, 0, 4) ||
      (s.album > 0 && !s.collection.includes("home")) ||
      new Set(s.collection).size !== s.collection.length ||
      (s.voice && !s.frame) ||
      (s.stop && s.pattern !== signal) ||
      (s.linked && !ready(s)) ||
      (s.pattern && !s.linked) ||
      (!["desk", "ending"].includes(s.phase) && (s.read || s.frame)) ||
      (s.phase === "ending"
        ? !s.linked ||
          !s.collection.includes(s.ending) ||
          (s.ending !== "loop" && s.stop !== (s.ending === "home"))
        : s.ending !== null)
    )
      return fresh();
    return Object.fromEntries(Object.keys(fresh()).map((key) => [key, s[key]]));
  }

  return {
    familyFrequency,
    frequency,
    fresh,
    isWitnessFrame,
    ready,
    restore,
    rotateDial,
    signal,
    step,
  };
})();

if (typeof module !== "undefined") module.exports = Shift;
