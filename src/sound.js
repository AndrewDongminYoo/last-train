"use strict";

// Each id has a recording at assets/audio/<id>.mp3. A line without one plays a burst of static.
const recordedVoices = ["memory", "midnight", "rescue", "return"];

function createCabinSound(host, audio = {}, voices = recordedVoices) {
  const tracks = {};
  for (const name of ["dawn", "passing", "rain", ...voices]) {
    const clip = new host.Audio(audio[name] ?? "assets/audio/" + name + ".mp3");
    clip.preload = "metadata";
    tracks[name] = clip;
  }
  const { dawn, passing, rain } = tracks;
  rain.loop = true;
  rain.volume = 0.48;
  dawn.volume = 0.58;
  passing.volume = 0.55;
  let enabled = false;
  let hidden = false;
  let mode = "title";
  let voice;
  let context;
  let staticBuffer;
  let lastTuning = 0;

  function play(clip) {
    const attempt = clip.play();
    attempt?.catch(() => {
      if (clip === voice && clip.paused) stopVoice();
    });
  }
  function reset(clip) {
    clip.pause();
    clip.currentTime = 0;
  }
  function stopVoice() {
    if (voice) reset(voice);
    voice = undefined;
    rain.volume = 0.48;
  }
  function sync() {
    if (!enabled || hidden) {
      Object.values(tracks).forEach((clip) => clip.pause());
      context?.suspend().catch(() => {});
      return;
    }
    context?.resume().catch(() => {});
    if (mode === "ending") {
      rain.pause();
      if (!dawn.ended) play(dawn);
    } else {
      reset(dawn);
      reset(passing);
      if (mode === "title") rain.pause();
      else play(rain);
    }
    if (voice) play(voice);
  }
  function activate(on) {
    if (on && !context && host.AudioContext) {
      try {
        context = new host.AudioContext();
        staticBuffer = context.createBuffer(1, context.sampleRate / 3, context.sampleRate);
        const data = staticBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      } catch {
        context = undefined;
      }
    }
    if (enabled === on) return;
    enabled = on;
    if (!on) stopVoice();
    sync();
  }
  function scene(next) {
    stopVoice();
    mode = next;
    sync();
  }
  function suspend(on) {
    hidden = on;
    sync();
  }
  function say(id) {
    if (!enabled || hidden) return;
    stopVoice();
    if (!voices.includes(id)) return hiss(1700, 0.078, 0.5);
    hiss(1700, 0.078, 0.12);
    const clip = tracks[id];
    voice = clip;
    rain.volume = 0.18;
    clip.onended = () => {
      if (voice === clip) {
        stopVoice();
        hiss(1400, 0.055, 0.16);
      }
    };
    play(clip);
  }

  // Brief electrical and mechanical cues use separate envelopes.
  function envelope(source, volume, duration, delay) {
    const gain = context.createGain();
    const now = context.currentTime + delay;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(gain).connect(context.destination);
    return now;
  }
  function hiss(hz, volume, duration, delay = 0) {
    if (!enabled || hidden || !context) return;
    const noise = context.createBufferSource();
    const band = context.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = hz;
    noise.buffer = staticBuffer;
    noise.connect(band);
    const start = envelope(band, volume, duration, delay);
    noise.start(start);
    noise.stop(start + duration);
  }
  function beep(hz, volume, duration, delay = 0) {
    if (!enabled || hidden || !context) return;
    const tone = context.createOscillator();
    tone.type = "triangle";
    tone.frequency.value = hz;
    const start = envelope(tone, volume, duration, delay);
    tone.start(start);
    tone.stop(start + duration);
  }
  function tune(distance) {
    if (!enabled || hidden || !context) return;
    if (distance === 0) return beep(960, 0.042, 0.18);
    if (context.currentTime - lastTuning < 0.035) return;
    lastTuning = context.currentTime;
    hiss(1200 + Math.random() * 1800, distance < 7 ? 0.04 : 0.085, 0.15);
  }
  function lever() {
    if (!enabled || hidden) return;
    hiss(340, 0.24, 0.24);
    hiss(190, 0.53, 0.29, 0.37);
    beep(83, 0.1, 0.24, 0.39);
    reset(passing);
    play(passing);
  }
  return {
    activate,
    click: () => hiss(1050, 0.066, 0.057),
    confirm: () => beep(840, 0.074, 0.32),
    lever,
    pulse: (long) => beep(660, 0.073, long ? 0.61 : 0.19),
    say,
    scene,
    stopVoice,
    suspend,
    tune,
  };
}

if (typeof module !== "undefined") module.exports = createCabinSound;
else window.CabinSound = createCabinSound(window, window.bundledAudio);
