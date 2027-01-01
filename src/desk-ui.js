"use strict";

const DeskUI = (() => {
  const $ = (selector) => document.querySelector(selector);
  const paths = {
    arrow: "M3 12h17m-6-6 6 6-6 6",
    back: "M21 12H4m6-6-6 6 6 6",
    book: "M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14M5 9h4M5 13h4M15 9h4M15 13h4",
    bulb: "M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 22h4M12 18v-6m-2-2 2 2 2-2",
    check: "m4 12 5 5L20 6",
    close: "m5 5 14 14M5 19 19 5",
    expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
    film: "M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M3 15h4m10-6h4m-4 6h4",
    gear: "m9 5 1-3h4l1 3 2 1 3-.5 2 3-2 2.5v2l2 2.5-2 3-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3L4 13v-2L2 8.5l2-3 3 .5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
    guide: "M4 5h16v14H4zM2 5h2M2 19h2m4-9h8M8 14h5",
    lamp: "M5 20h14M8 20l1-3h6l1 3M7 17V9a5 5 0 0 1 10 0v8M5 17h14M12 5V2",
    minus: "M5 12h14",
    mute: "M3 9v6h4l5 4V5L7 9zm13 0 6 6m-6 0 6-6",
    pause: "M8 5v14m8-14v14",
    play: "M7 4v16l12-8Z",
    plus: "M5 12h14M12 5v14",
    radio: "M3 8h18v12H3ZM4 8l14-6M6 12h5m-5 4h5m7-2a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    replay: "M3 5v6h6m-6 0a9 9 0 1 1 3 8",
    routes: "M3 18h18M8 18 18 6h3M3 15v6m18-6v6m0-18v6",
    shrink: "M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3",
    sound: "M3 9v6h4l5 4V5L7 9ZM16 8q4 4 0 8m3-11q7 7 0 14",
    tv: "M2 4h20v14H2ZM8 21h8M12 18v3",
  };
  const icon = (name, size = 20) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const button = (action, content, cls = "", attrs = "") =>
    `<button type="button" class="${cls}" data-act="${action}" ${attrs}>${content}</button>`;
  const tool = (action, id, label) =>
    button(action, icon(id), "tool", `aria-label="${label}" title="${label}"`);
  const closeButton = () => tool("close", "close", "닫기");
  const head = (label, title, id) => `<header class="panel-head">
    <div class="panel-id">${icon(id, 23)}<h2 id="panel-title">${title}</h2><small>${label}</small></div>
    ${closeButton()}</header>`;
  const patternText = (code) =>
    Array.from(code)
      .map((c) => (c === "." ? "짧게" : "길게"))
      .join(" · ");

  function familyPhoto() {
    return (
      button(
        "flip",
        `<span class="photo family" role="img" aria-label="노란 우산을 함께 쓴 아버지와 나"></span>
      <span class="dedication" hidden>은하야, 비 오면 여기로 불러.<br>우산은 아빠가 가져갈게.<br><b>146.8 MHz</b>　아빠가</span>`,
        "snapshot",
        'aria-label="가족사진 뒤집기" aria-pressed="false"'
      ) + `<figcaption>1985년 여름, 아버지와. ${icon("replay", 14)}</figcaption>`
    );
  }
  function progressList(state) {
    return `<div class="evidence">${[
      ["book", "book", state.read, "수해 당시 운행 기록"],
      ["camera", "tv", state.frame, "구 승강장 녹화 화면"],
      ["radio", "radio", state.voice, "비상망 무전"],
    ]
      .map(([id, pic, done, label]) =>
        button(id, icon(pic) + label + (done ? icon("check") : icon("arrow")), done ? "done" : "")
      )
      .join("")}</div>`;
  }
  return { $, button, familyPhoto, head, icon, patternText, progressList, tool };
})();
