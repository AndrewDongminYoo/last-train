const assert = require("node:assert/strict");
const test = require("node:test");
const createCabinSound = require("../src/sound.js");
const voices = ["memory", "midnight", "rescue", "return"];

function mock(fail = false, recorded = voices) {
  const sounds = {};
  class Clip {
    constructor(src) {
      this.paused = true;
      this.volume = 1;
      this.currentTime = 0;
      sounds[src.split("/").at(-1).split(".")[0]] = this;
    }
    play() {
      if (fail) return Promise.reject(new Error("Media unavailable"));
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }
  return { audio: createCabinSound({ Audio: Clip }, {}, recorded), sounds };
}

test("sound requires a gesture and a running shift", () => {
  const { audio, sounds } = mock();
  audio.scene("desk");
  assert.ok(Object.values(sounds).every((c) => c.paused));
  audio.activate(true);
  assert.ok(!sounds.rain.paused && sounds.rain.loop);
  audio.scene("title");
  assert.ok(sounds.rain.paused);
});

test("one voice plays at a time and the background recovers on stop", () => {
  const { audio, sounds } = mock();
  audio.activate(true);
  audio.scene("midnight");
  const full = sounds.rain.volume;
  audio.say("midnight");
  assert.ok(sounds.rain.volume < full);
  audio.say("return");
  assert.ok(sounds.midnight.paused);
  assert.ok(!sounds.return.paused);
  audio.stopVoice();
  assert.ok(sounds.return.paused);
  assert.equal(sounds.rain.volume, full);
  audio.say("memory");
  assert.equal(sounds.memory.paused, false);
  sounds.memory.onended();
  assert.equal(sounds.rain.volume, full);
});

test("a line without a recording leaves the background playing", () => {
  const { audio, sounds } = mock(false, []);
  audio.activate(true);
  audio.scene("midnight");
  const full = sounds.rain.volume;
  audio.say("midnight");
  assert.deepEqual(Object.keys(sounds).sort(), ["dawn", "passing", "rain"]);
  assert.equal(sounds.rain.volume, full);
  assert.ok(!sounds.rain.paused);
});

test("losing visibility pauses, muting cancels and rewind stops the score", () => {
  const { audio, sounds } = mock();
  audio.activate(true);
  audio.scene("desk");
  audio.say("rescue");
  audio.suspend(true);
  assert.ok(Object.values(sounds).every((c) => c.paused));
  audio.suspend(false);
  assert.ok(!sounds.rescue.paused);
  audio.activate(false);
  audio.say("midnight");
  assert.ok(Object.values(sounds).every((c) => c.paused));
  audio.activate(true);
  assert.ok(sounds.rescue.paused && sounds.midnight.paused);
  audio.scene("ending");
  assert.ok(sounds.rain.paused && !sounds.dawn.paused);
  audio.scene("desk");
  assert.ok(sounds.dawn.paused && !sounds.rain.paused);
});

test("blocked audio does not interrupt play or leave unhandled rejections", async () => {
  const { audio } = mock(true);
  audio.activate(true);
  audio.scene("return");
  audio.say("return");
  audio.tune(5);
  audio.lever();
  audio.click();
  audio.pulse(true);
  audio.confirm();
  await new Promise((resolve) => setImmediate(resolve));
});
