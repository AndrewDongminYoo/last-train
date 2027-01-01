"use strict";

function createGameStorage(onAvailabilityChange) {
  const settingsKey = "yeonmu.preferences.v1";
  const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const failed = new Set();

  function unavailable(key) {
    const notify = !failed.size;
    failed.add(key);
    if (notify) onAvailabilityChange(false);
  }
  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      unavailable(key);
      return null;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      unavailable(key);
      return false;
    }
    if (failed.delete(key) && !failed.size) onAvailabilityChange(true);
    return true;
  }
  function readSettings() {
    const settings = {};
    const raw = read(settingsKey);
    try {
      const saved = JSON.parse(raw);
      for (const key of ["motion", "sound"]) {
        if (typeof saved?.[key] === "boolean") settings[key] = saved[key];
      }
    } catch {
      /* Ignore malformed settings. */
    }
    return settings;
  }

  let settings = readSettings();
  let pending = {};
  const prefs = {
    get motion() {
      return settings.motion ?? !systemMotion.matches;
    },
    get sound() {
      return settings.sound ?? true;
    },
  };
  function toggle(key) {
    pending[key] = !prefs[key];
    settings = { ...settings, ...readSettings(), ...pending };
    if (write(settingsKey, settings)) pending = {};
  }
  function onMotionChange(update) {
    systemMotion.addEventListener("change", () => {
      if (settings.motion === undefined) update();
    });
  }
  return {
    get available() {
      return !failed.size;
    },
    canResume: (key) => !failed.has(key),
    onMotionChange,
    prefs,
    read,
    toggle,
    write,
  };
}
