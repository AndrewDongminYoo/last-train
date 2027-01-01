"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const url = pathToFileURL(
  path.resolve(process.argv[2] || path.join(__dirname, "../index.html"))
).href;
const run = (...args) =>
  execFileSync("agent-browser", args, { encoding: "utf8", timeout: 22000 }).trim();

function checkPlaythrough(denyStorage) {
  const session = run(
    "session",
    "id",
    "--scope",
    "worktree",
    "--prefix",
    "last-train-" + process.pid
  );
  const browser = (...args) => run("--session", session, ...args);
  const click = (selector) => browser("click", selector);
  const desk = (key) => click('#game [data-act="' + key + '"]');
  const panel = (key) => click('#panel [data-act="' + key + '"]');
  const key = (value, times = 1) => {
    for (let i = 0; i < times; i++) browser("press", value);
  };
  const see = (selector, expected) => assert.match(browser("get", "text", selector), expected);
  const evaluate = (expression) =>
    run("--session", session, "eval", "-b", Buffer.from(expression).toString("base64"));
  const fits = (selector) => {
    const outside = evaluate(`[...document.querySelectorAll('${selector}')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1;
    }).map(el => el.className)`);
    assert.equal(outside, "[]", selector + ": " + outside);
  };
  const choose = (call, year) => click(`[data-call="${call}"][data-year="${year}"]`);
  const end = (title) => {
    panel("confirm");
    panel("dispatch");
    browser("wait", "--text", title);
    see("#game h2", new RegExp(title));
  };
  try {
    browser(
      ...(denyStorage ? ["--init-script", path.join(__dirname, "storage-disabled.js")] : []),
      "open"
    );
    browser("set", "offline", "on");
    browser("set", "viewport", ...(denyStorage ? ["390", "844"] : ["1366", "768"]));
    browser("open", url);
    assert.match(browser("snapshot", "-i"), /근무 시작/);
    if (denyStorage) see(".save-status", /저장 불가/);
    click('#toolbar [data-act="sound"]');
    browser("set", "media", "dark", "reduced-motion");
    if (!denyStorage) {
      browser("reload");
      assert.match(browser("snapshot", "-i"), /소리 켜기/);
    } else {
      browser("wait", "180");
    }
    assert.equal(evaluate('document.body.classList.contains("still")'), "true");
    desk("start");
    see(".intro-stamp", /00:00/);
    desk("next");
    see(".intro-stamp", /00:13/);
    desk("next");
    for (const [w, h] of [
      [320, 568],
      [568, 320],
      [390, 844],
      [768, 1024],
      [1024, 672],
      [1366, 768],
    ]) {
      browser("set", "viewport", String(w), String(h));
      fits(".device-label, #toolbar, .desk-actions");
      assert.equal(
        evaluate(
          'document.querySelector("#world").getBoundingClientRect().right >= innerWidth - 1'
        ),
        "true",
        w + "x" + h
      );
    }
    if (denyStorage) browser("set", "viewport", "390", "844");
    desk("console");
    see("#panel", /진로 설정 잠김/);
    key("Escape");
    assert.equal(evaluate('document.activeElement.matches("#game .console")'), "true");
    desk("hint");
    panel("more");
    see(".answer", /수해 기록/);
    key("Escape");
    desk("book");
    panel("page-1");
    panel("camera");
    assert.doesNotMatch(browser("snapshot", "-i"), /무전기 열기/);
    panel("cam-2");
    browser("focus", "#seek");
    key("ArrowLeft", 6);
    panel("freeze");
    see("#description", /채널 04/);
    const switchedDuringPlayback = evaluate(`(() => {
      const play = document.querySelector('[data-act="play-tape"]');
      play.click();
      const playing = play.textContent.includes("일시 정지");
      document.querySelector('#panel [data-act="radio"]').click();
      return playing;
    })()`);
    assert.equal(switchedDuringPlayback, "true");
    assert.doesNotMatch(browser("snapshot", "-i"), /선로반 열기/);
    browser("focus", "#dial");
    key("PageUp", 4);
    key("ArrowLeft", 3);
    see("#frequency", /152.5/);
    panel("receive");
    see("#reception", /서정호/);
    // Allow a full tape tick to expose an interval left running behind the radio.
    browser("wait", "1050");
    panel("camera");
    see("#position", /00:07/);
    panel("radio");
    panel("console");
    choose(0, 1985);
    choose(1, 1998);
    panel("link");
    see("#match-info", /맞지 않는다/);
    choose(0, 1998);
    choose(1, 1985);
    panel("link");
    panel("flip");
    see(".dedication", /146.8/);
    key("Escape");
    desk("radio");
    browser("focus", "#dial");
    key("Home");
    key("PageUp", 2);
    key("ArrowRight", 4);
    panel("receive");
    see("#reception", /아버지의 무전/);
    panel("console");
    end("열세 번째 분");
    desk("rewind");
    desk("console");
    panel("branch");
    end("주인 없는 우산");
    desk("rewind");
    desk("console");
    for (const code of ["long", "long", "short", "short", "send"]) panel(code);
    see("#reply", /돌아오지 않는다/);
    panel("short");
    panel("long");
    if (!denyStorage) {
      browser("reload");
      see("#game", /이어하기/);
      desk("start");
      desk("console");
      assert.equal(browser("get", "text", ".cells").replace(/\s/g, ""), "•━");
    }
    panel("long");
    panel("short");
    panel("send");
    panel("branch");
    end("마중");
    desk("album");
    panel("turn");
    see(".handwriting", /당직/);
    panel("file");
    see("#album-message", /우산/);
    for (const id of [0, 1, 2, 3]) {
      panel("photo-" + id);
      panel("file");
    }
    see(".album-guide", /4 \/ 4/);
    panel("ticket");
    assert.equal(evaluate('document.querySelector("#ticket").toDataURL().length > 50000'), "true");
    key("Escape");
    desk("collection");
    see("#panel", /세 가지 결말을 모두/);
    see("#panel", /그해 여름/);
    key("Escape");
    desk("title");
    if (!denyStorage) {
      click(".episode");
      browser("wait", "--text", "승차 명부 펼치기");
      see("#audio", /소리 끔/);
      see("#motion", /효과 끔/);
      click(".cab-bar a");
      browser("wait", "--text", "이어하기");
      desk("collection");
      see("#panel", /세 가지 결말을 모두/);
      panel("album");
      see(".album-guide", /4 \/ 4/);
      key("Escape");
    }
    desk("reset");
    panel("restart");
    see(".intro-stamp", /00:00/);
    assert.equal(browser("errors"), "");
    console.log(
      denyStorage
        ? "Offline mobile play without storage passed"
        : "Offline desktop play and reload passed"
    );
  } finally {
    browser("close");
  }
}

checkPlaythrough(false);
checkPlaythrough(true);
