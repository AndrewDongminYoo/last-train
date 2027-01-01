"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const url =
  pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, "../engineer.html"))).href +
  (process.argv[2] ? "#engineer" : "");
const run = (...args) =>
  execFileSync("agent-browser", args, {
    encoding: "utf8",
    env: { ...process.env, AGENT_BROWSER_DEFAULT_TIMEOUT: "64000" },
    timeout: 74000,
  }).trim();

function drive(mobile) {
  const session = run("session", "id", "--scope", "worktree", "--prefix", "driver-" + process.pid);
  const browser = (...args) => run("--session", session, ...args);
  const click = (action) => browser("click", `[data-do="${action}"]`);
  const see = (selector, re) => assert.match(browser("get", "text", selector), re, selector);
  const evaluate = (script) => browser("eval", "-b", Buffer.from(script).toString("base64"));
  const fits = () =>
    assert.equal(evaluate("document.documentElement.scrollWidth <= innerWidth"), "true");
  const checkBackdrop = (selector) => {
    const decoded = evaluate(`(async () => {
      const style = getComputedStyle(document.querySelector("${selector}"));
      if (!style.backgroundImage.startsWith('url("')) return false;
      const image = new Image();
      image.src = style.backgroundImage.slice(5, -2);
      await image.decode();
      return image.naturalWidth > 1200;
    })()`);
    assert.equal(decoded, "true", "Missing background at " + selector);
  };
  const rotate = (indices) => indices.forEach((i) => click("tile-" + i));
  const finish = () => {
    browser("wait", "--fn", "!document.querySelector('#result').hidden");
    see("#result", /정차 완료/);
    if (!mobile) {
      const checkpoint = browser("get", "text", "#result");
      browser("reload");
      assert.equal(browser("get", "text", "#result"), checkpoint);
    }
    click("radio");
    assert.equal(evaluate('document.querySelector("[data-do=send]").disabled'), "true");
    for (let i = 0; i < (mobile ? 3 : 2); i++) click("count-more");
    see(".line", /위상/);
    if (!mobile) {
      browser("reload");
      see("#count-value", /^4$/);
    }
    for (let i = 0; i < (mobile ? 3 : 5); i++) click("phase-more");
    see(".line", /송신 가능/);
    click("send");
    see(".letter", mobile ? /엽서/ : /종이 뒷면/);
    fits();
  };

  try {
    browser(
      ...(mobile ? ["--init-script", path.join(__dirname, "storage-disabled.js")] : []),
      "open"
    );
    browser("set", "offline", "on");
    browser("set", "viewport", ...(mobile ? ["390", "844"] : ["1280", "720"]));
    if (mobile) browser("set", "media", "dark", "reduced-motion");
    browser("open", url);
    see(".arrival", /기관사의 밤/);
    checkBackdrop("#cab");
    if (mobile) {
      see("#unsaved", /이 창/);
      see("#motion", /끔/);
      browser("click", "#audio");
    }
    click("board");
    click("group-0");
    click("car-0");
    click("group-1");
    click("car-0");
    see(".line", /빈자리가 부족/);
    click("group-0");
    click("remove");
    see(".instrument-head strong", /^0/);
    for (const [i, car] of [1, 0, 2, 2, 0, 1].entries()) {
      click("group-" + i);
      click("car-" + car);
    }
    fits();
    if (!mobile) browser("reload");
    see(".instrument-head strong", /^32/);
    click("relay");
    assert.equal(evaluate('document.querySelector("[data-do=drive]").disabled'), "true");
    rotate(mobile ? [4, 4, 5, 5, 6, 6, 8, 9, 9] : [4, 4, 4, 0, 0, 1, 3, 5]);
    see(".line", mobile ? /강변 개통/ : /산길 개통/);
    fits();
    click("drive");
    if (!mobile) {
      click("pause");
      browser("reload");
      see("#instruction", /일시 정지/);
    }
    see("#velocity", /^0.0$/);
    checkBackdrop(".drive");
    checkBackdrop(".glass");
    click("power");
    browser("wait", "--fn", "Number(document.querySelector('#velocity').textContent) > 3");
    if (!mobile) {
      assert.equal(
        evaluate(
          'document.querySelector("#rail").currentTime > 0 && !document.querySelector("#rail").paused'
        ),
        "true"
      );
      click("routes");
      browser("press", "1");
      see(".line", /산길 개통/);
      assert.equal(evaluate('document.querySelector("#rail").paused'), "true");
      click("drive");
      see("#velocity", /^0\.0$/);
      click("power");
      browser("wait", "--fn", "Number(document.querySelector('#velocity').textContent) > 3");
    }
    browser("press", "Escape");
    see("#instruction", /일시 정지/);
    assert.equal(evaluate('document.querySelector("#rail").paused'), "true");
    const distance = browser("get", "text", "#distance");
    const velocity = browser("get", "text", "#velocity");
    if (!mobile) {
      browser("reload");
      see("#instruction", /일시 정지/);
      assert.equal(browser("get", "attr", "[data-do=power]", "aria-pressed"), "true");
      assert.equal(browser("get", "text", "#velocity"), velocity);
    }
    browser("wait", "200");
    assert.equal(browser("get", "text", "#distance"), distance);
    if (mobile) {
      for (const [w, h] of [
        [568, 320],
        [844, 390],
        [320, 568],
        [390, 844],
      ]) {
        browser("set", "viewport", String(w), String(h));
        assert.equal(
          evaluate(`[...document.querySelectorAll(".notch,.rail-info button,.foot button,.readouts")]
          .every(el => {
            const r = el.getBoundingClientRect();
            return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
          })`),
          "true",
          w + "x" + h
        );
      }
      click("pause");
      browser("wait", "--fn", "!document.querySelector('#result').hidden");
      see("#result", /정차 지점 통과/);
      click("retry");
      see("#velocity", /^0.0$/);
      click("assist");
    } else {
      browser("press", "2");
      see("#instruction", /타행/);
      browser("press", "1");
      browser("wait", "--fn", "Number(document.querySelector('#margin').textContent) < 5");
      browser("press", "3");
    }
    fits();
    finish();
    if (!mobile) {
      browser("reload");
      see(".letter", /서른세 번째/);
      click("again");
      click("board");
      see(".instrument-head strong", /^0/);
    }
    assert.equal(browser("errors"), "");
    console.log(
      mobile
        ? "River, overrun and assisted stop without storage passed"
        : "Mountain, manual driving and recovery passed"
    );
  } finally {
    browser("close");
  }
}

drive(false);
drive(true);
