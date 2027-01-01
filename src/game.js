"use strict";

(() => {
  const $ = (selector) => document.querySelector(selector);
  const game = $("#game");
  const modal = $("#panel");
  const toolbar = $("#toolbar");
  const saveKey = "yeonmu.shift.v1";
  const settingsKey = "yeonmu.preferences.v1";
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
  const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const button = (action, content, cls = "", attrs = "") =>
    `<button type="button" class="${cls}" data-act="${action}" ${attrs}>${content}</button>`;
  const tool = (action, id, label) =>
    button(action, icon(id), "tool", `aria-label="${label}" title="${label}"`);
  const minute = (m) => "00:" + String(m).padStart(2, "0");
  const mark = `<svg width="41" height="21" viewBox="0 0 41 21" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M0 18h41M0 12h19L29 2h12M0 6h16L21 1M25 12h16"/><circle cx="34" cy="12" r="3" fill="currentColor"/></svg>`;
  const brand = `<div class="brand">${mark} 연무 신호소</div>`;
  const episode = `<a href="engineer.html" class="episode">${icon("routes")} 외전 · 기관사의 밤${icon("arrow", 17)}</a>`;
  const calls = {
    midnight: {
      time: "00:00", origin: "713호 기관사",
      text: "관제실, 여기는 713호. 본선으로 들어갑니다. 절대로 선로를 바꾸지 마세요.",
      note: "막차가 터널을 빠져나갔다. 오늘 운행은 이걸로 끝이다.",
    },
    return: {
      time: "00:13", origin: "713호 기관사",
      text: "관제실, 지금 당장 선로를 바꿔 주세요! 구 승강장에 아직 사람이 있어요.",
      note: "같은 목소리다. 창밖엔 방금 떠난 713호가 다시 들어오고 있다.",
    },
    rescue: {
      time: "00:07", origin: "연무역장 서정호",
      text: "여기 연무역. 승객은 다 태웠습니다. 내 신호가 보이면, 같은 신호로 답해 줘요. 그래야 나도 타지.",
      note: "열세 해 전, 집에 돌아오지 못한 아버지의 목소리다.",
    },
    memory: {
      time: "16:08", origin: "아버지의 무전",
      text: "은하야. 비가 많이 온다. 거기서 꼼짝 말고 기다려. 아빠가 노란 우산 들고 갈게. 둘이 쓰면, 하나면 되잖아.",
      note: "수해가 나기 한 달 전, 학교 앞 문방구에서 받은 무전이다. 그날은 아버지의 왼쪽 어깨만 젖었다.",
    },
  };
  const outcomes = {
    loop: {
      no: "01", title: "열세 번째 분", route: "본선 통과",
      text: ["막차가 터널 속으로 사라졌다. 나는 운행 일지 마지막 줄에 ‘이상 없음’이라고 적었다.", "잉크가 마르기도 전에 시계가 다시 0시 13분을 가리켰다. 유리창 너머로 두 줄기 빛이 번진다."],
      last: "“관제실, 지금 당장 선로를 바꿔 주세요!”",
    },
    empty: {
      no: "02", title: "주인 없는 우산", route: "지선 통과",
      text: ["막차는 구 승강장으로 들어갔다. 역장에게 답신을 보내지 않은 탓에 기관사는 속도를 줄이지 않았다.", "이튿날 선로반이 가져온 건 뒤집힌 노란 우산 하나였다. 손잡이 안쪽에 열두 살 때 내가 새긴 글자가 남아 있었다."],
      last: "‘아빠랑 같이 쓰는 우산. 서은하.’",
    },
    home: {
      no: "03", title: "마중", route: "지선 정차",
      text: ["불빛이 네 번 돌아왔다. 구 승강장에 멈춘 713호의 맨 뒷문이 열리고, 노란 우산이 접혔다.", "아침 첫차에서 내린 아버지는 한참이나 내 이름표를 들여다보셨다. 그러고는 우산을 내 쪽으로 기울이셨다."],
      last: "“은하야. 넌 언제 이렇게 컸니?”",
    },
  };

  let storageOK = true;
  function load(key) {
    try { return localStorage.getItem(key); }
    catch { storageOK = false; return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch {
      if (storageOK) toast("이 창에서는 저장할 수 없습니다. 창을 닫으면 진행 상황이 사라집니다.");
      storageOK = false;
    }
  }
  const stored = load(saveKey);
  let state = Shift.restore(stored);
  const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const preferences = {};
  try {
    const settings = JSON.parse(load(settingsKey));
    for (const key of ["motion", "sound"]) {
      if (typeof settings?.[key] === "boolean") preferences[key] = settings[key];
    }
  } catch { /* Keep defaults for invalid preferences. */ }
  const prefs = { motion: !systemMotion.matches, sound: true, ...preferences };
  let atTitle = true;
  let panel = "";
  let bookPage = 0;
  let hint = 0;
  let chosen = "main";
  let noticeTimer;
  let signalTimer;
  let returnTo;
  const sound = window.CabinSound;
  const apply = (type, payload = {}) => {
    state = Shift.step(state, { type, ...payload });
    if (storageOK) {
      const latest = Shift.restore(load(saveKey));
      state = {
        ...state,
        album: Math.max(latest.album, state.album),
        collection: [...new Set([...latest.collection, ...state.collection])],
        memory: latest.memory || state.memory,
      };
    }
    save(saveKey, state);
  };
  function toast(message) {
    clearTimeout(noticeTimer);
    $("#notice").textContent = message;
    $("#notice").classList.add("active");
    noticeTimer = setTimeout(() => $("#notice").classList.remove("active"), 3800);
  }
  function tools() {
    document.body.classList.toggle("still", !prefs.motion);
    toolbar.innerHTML = tool("sound", prefs.sound ? "sound" : "mute", prefs.sound ? "소리 끄기" : "소리 켜기")
      + (document.fullscreenEnabled ? tool("fullscreen", document.fullscreenElement ? "shrink" : "expand", document.fullscreenElement ? "전체 화면 종료" : "전체 화면") : "")
      + tool("settings", "gear", "설정");
  }

  function titleScreen() {
    const active = state.phase !== "title";
    return `<div class="title-block">
      <div class="location">${brand}<i></i><time>1998. 08. 24.</time></div>
      <h1>막차는<br />두 번 온다</h1>
      <div class="title-actions">
      ${button("start", (active ? "이어하기" : "근무 시작") + icon("arrow", 23), "primary begin")}
      ${active ? button("reset", "처음부터", "text-btn") : ""}
      </div>
      ${state.collection.length ? episode : ""}
      </div>
      <div class="title-bottom">
      ${button("guide", icon("book") + "이용 안내", "quiet")}
      ${state.collection.length ? button("collection", icon("film") + "결말 기록 " + state.collection.length + " / 3", "quiet") : ""}
      <span class="save-status">${storageOK ? "" : "저장 불가 · 이 창에서만 진행됩니다"}</span>
      </div>`;
  }
  function introScreen() {
    const first = state.phase === "midnight";
    const call = calls[state.phase];
    return `<h1 class="sr-only">${first ? "첫 번째 무전" : "두 번째 무전"}</h1>
    <div class="caption ${first ? "" : "second"}">
      <div class="intro-stamp"><time>${call.time}</time><span>${first ? "13분 전 · 녹음" : "두 번째 무전"}</span></div>
      <section class="conversation">
      <div class="speaker"><i class="live"></i>${call.origin}
        ${tool("repeat", "replay", "무전 다시 듣기")}</div>
      <p class="quote">“${call.text}”</p>
      <p class="reflection">${call.note}</p>
      ${button("next", (first ? "다음 무전" : "관제실 살펴보기") + icon("arrow"), "primary")}
      </section></div>`;
  }
  const objectives = () => {
    if (!state.read) return ["운행 일지 확인", "일지를 펼쳐 막차의 지난 운행 기록을 살펴보자."];
    if (!state.frame) return ["이상 신호 추적", "구 승강장에 마지막으로 열차가 섰던 시각을 찾아보자."];
    if (!state.voice) return ["비상 무전 수신", "녹화 화면에 찍힌 채널을 일지의 주파수표에서 찾아보자."];
    if (!state.linked) return ["두 무전 대조", "선로반이 같은 열차를 두 번 감지했다. 무전이 온 연도를 각각 찾아보자."];
    if (!state.stop) return ["진로 결정", "선로를 선택하자. 열차를 세우려면 역장에게 답신을 보내야 한다."];
    return ["답신 확인", "구 승강장에 정차할 준비가 됐다. 선로반에서 진로를 확정하자."];
  };
  function deskScreen() {
    const devices = [
      ["radio", "무전기", "radio", state.voice, 3],
      ["console", "선로반", "routes", state.stop, 4],
      ["camera", "감시 화면", "tv", state.frame, 2],
      ["book", "운행 일지", "book", state.read, 1],
    ];
    const next = !state.read ? 1 : !state.frame ? 2 : !state.voice ? 3 : 4;
    const [task, info] = objectives();
    return `<h1 class="sr-only">연무 신호소 관제실</h1>
      <header class="station">${brand}<div class="date">1998. 08. 24. &nbsp; 00:13</div></header>
      <div class="desk-actions">
        ${button("notes", icon("guide") + "단서 수첩", "quiet")}
        ${button("hint", icon("bulb") + "힌트", "quiet")}
      </div>
      <div class="objective" aria-live="polite"><span><em>0${next}</em>${task}</span><p>${info}</p></div>
      <div class="devices">${devices.map(([id, name, pic, done, num]) =>
        button(id, `<span class="device-label">${icon(pic)}${name}${done ? icon("check", 16) : ""}</span><i></i>`,
          `device ${id} ${next === num ? "recommended" : ""}`, `aria-label="${name}${done ? " 확인함" : ""}"`)).join("")}
      </div>
      ${!storageOK ? '<div class="unsaved">이 창에서만 진행됩니다</div>' : ""}`;
  }
  function epilogue(id, archive = false) {
    const entry = outcomes[id];
    return `${archive ? "" : '<h1 class="sr-only">막차는 두 번 온다 · 결말</h1>'}<div class="epilogue">
      <div class="photo ${id}" role="img" aria-label="${entry.title}"></div>
      <div class="epilogue-copy">
      <div class="kicker">결말 ${entry.no} <i></i> ${entry.route}</div>
      <h2>${entry.title}</h2>
      ${entry.text.map((p) => `<p>${p}</p>`).join("")}
      <p class="last-line">${entry.last}</p>
      <div class="row">${archive ? button("collection", icon("back") + "목록으로", "soft") :
        (id === "home" ? button("album", icon("book") + "아침 사진첩", "primary") : "") +
        button("rewind", icon("replay") + "결정 직전으로", id === "home" ? "soft" : "primary") +
        button("collection", "결말 기록 " + state.collection.length + "/3", "soft") +
        button("title", "첫 화면", "text-btn")}</div>
      ${archive ? "" : episode}
      </div></div>`;
  }
  function render() {
    const mode = atTitle ? "title" : state.phase;
    document.body.dataset.mode = mode;
    game.innerHTML = atTitle ? titleScreen()
      : mode === "desk" ? deskScreen()
        : mode === "ending" ? epilogue(state.ending) : introScreen();
    tools();
    sound?.scene(mode);
  }

  const closeButton = () => tool("close", "close", "닫기");
  const head = (label, title, id) => `<header class="panel-head">
    <div class="panel-id">${icon(id, 23)}<h2 id="panel-title">${title}</h2><small>${label}</small></div>
    ${closeButton()}</header>`;
  function book() {
    const pages = [
      `<div class="ledger-heading"><h3>야간 운행 일지</h3><span>1998년 8월 24일</span></div>
       <dl class="entries">
       <dt>23:50</dt><dd>교대 완료. 야간 당직 <b>서은하</b>.</dd>
       <dt>00:00</dt><dd>713호 막차, 본선 통과. 기관사 한수진.</dd>
       <dt>00:13</dt><dd>다시 713호 진입 신호. 구 승강장으로 진로 변경 요청.</dd></dl>
       <div class="pencil">구 승강장은 13년 전에 폐쇄됐다. 아버지가 마지막으로 근무하셨던 날이다.</div>
       <p class="paper-tip">뒤에 끼워 둔 수해 기록을 확인하자.</p>`,
      `<div class="ledger-heading"><h3>수해 당시 운행 기록</h3><span>1985년 8월 24일</span></div>
       <dl class="entries">
       <dt>00:02</dt><dd>호우로 본선 침수. 대피 열차 713호를 지선으로 유도. 기관사 한수진.</dd>
       <dt>00:07</dt><dd><mark>구 승강장 마지막 정차.</mark> 주민 32명 전원 승차.</dd>
       <dt>00:13</dt><dd>열차 출발. 연무역장 서정호의 행방은 아직 확인되지 않음.</dd></dl>
       <div class="pencil">카메라 2번에 그날 밤이 녹화돼 있을까?</div>
       <div class="seal">보존</div>`,
      `<div class="ledger-heading"><h3>무전 주파수표</h3><span>연무 신호소</span></div>
       <table><thead><tr><th>채널</th><th>용도</th><th>주파수</th></tr></thead>
       <tbody><tr><td>01</td><td>본선 관제</td><td>148.0 MHz</td></tr>
       <tr><td>03</td><td>보선 작업</td><td>150.5 MHz</td></tr>
       <tr><td>04</td><td>구 승강장 비상망</td><td>152.5 MHz</td></tr>
       <tr><td>06</td><td>차량 기지</td><td>155.0 MHz</td></tr></tbody></table>
       <div class="pencil">비상망은 감시 화면에서 발신자를 포착한 뒤 연결한다. 역장이 손전등으로 보낸 신호를 그대로 돌려보내야 열차가 선다.</div>`,
    ];
    return head("기록  01", "운행 일지", "book") +
      `<div class="book-tabs">${["오늘", "수해 기록", "주파수표"].map((label, i) =>
        button("page-" + i, label, i === bookPage ? "selected" : "", `aria-pressed="${i === bookPage}"`)).join("")}</div>
      <div class="paper">${pages[bookPage]}</div>
      <footer class="panel-footer">${button("page-" + (bookPage - 1), icon("back") + "이전", "text-btn", bookPage === 0 ? "disabled" : "")}
      <small>0${bookPage + 1} / 03</small>
      ${bookPage === 2 ? button("radio", "무전기 열기" + icon("arrow"), "primary")
        : bookPage === 1 ? button("camera", "감시 화면 열기" + icon("arrow"), "primary")
        : button("page-1", "수해 기록" + icon("arrow"), "primary")}</footer>`;
  }

  function camera() {
    return head("VHS  /  02", "감시 화면", "tv") + `
      <div class="monitor-body">
      <div class="cam-buttons">
        ${button("cam-1", "01　본선 승강장", "soft")}
        ${button("cam-2", "02　구 승강장", "soft")}
      </div>
      <div id="screen" role="img">
        <div class="stamp" id="timestamp"></div>
        <div class="stamp" id="channel"></div>
        <div class="beam"></div>
        <div class="trace" aria-hidden="true"></div>
      </div>
      <div class="playhead">
        ${tool("earlier", "minus", "1분 전")}
        <label><input type="range" id="seek" min="0" max="13" step="1" aria-label="녹화 시각" value="${state.minute}">
        <span class="scale"><span>00:00</span><span>00:13</span></span></label>
        ${tool("later", "plus", "1분 뒤")}
      </div>
      <div class="monitor-info"><output id="position" for="seek"></output>
        <div id="description" aria-live="polite"></div></div>
      <div class="row">
        ${button("freeze", icon("pause") + "화면 포착", "primary")}
        ${button("play-tape", icon("play") + "자동 재생", "soft")}
        ${button("radio", "무전기 열기" + icon("arrow"), "soft")}
      </div>
      </div>`;
  }
  const foundFrame = () => state.camera === 2 && state.minute === 7;
  const patternText = (code) => Array.from(code).map((c) => c === "." ? "짧게" : "길게").join(" · ");
  let tapeTimer;
  function stopTape() {
    clearInterval(tapeTimer);
    tapeTimer = undefined;
    const btn = $('[data-act="play-tape"]');
    if (btn) btn.innerHTML = icon("play") + "자동 재생";
  }
  function updateCamera() {
    const found = foundFrame();
    const train = state.camera === 1 && state.minute === 0;
    const stamp = (found ? "85" : "98") + ".08.24　" + minute(state.minute);
    const scene = found ? "witness" : train ? "departure" : state.camera === 1 ? "platform" : "abandoned";
    const desc = found ? "노란 우산 아래 역장이 손전등을 흔든다."
      : train ? "713호가 본선을 빠져나가고 있다."
      : state.camera === 1 ? "막차가 떠난 뒤 텅 빈 승강장이다." : "빗소리만 들린다. 낡은 승강장에 불이 켜져 있다.";
    for (const n of [1, 2]) {
      const btn = $(`[data-act="cam-${n}"]`);
      btn.classList.toggle("selected", state.camera === n);
      btn.setAttribute("aria-pressed", String(state.camera === n));
    }
    $("#screen").className = "feed " + scene;
    $("#screen").setAttribute("aria-label", stamp + ". " + desc + (found ? " 무전 채널 04." : ""));
    $("#timestamp").textContent = stamp;
    $("#channel").textContent = found ? "무전 CH 04" : "CAM 0" + state.camera;
    $("#position").textContent = minute(state.minute);
    $("#seek").value = state.minute;
    $("#seek").setAttribute("aria-valuetext", state.minute + "분");
    $("#description").innerHTML = desc + (found ? `<strong>불빛 순서　${patternText(Shift.signal)}</strong>` : "");
    modal.querySelector('[data-act="radio"]').hidden = !state.frame;
    $('[data-act="freeze"]').innerHTML = state.frame && found ? icon("check") + "포착 완료" : icon("pause") + "화면 포착";
    $('[data-act="earlier"]').disabled = state.minute === 0;
    $('[data-act="later"]').disabled = state.minute === 13;
  }
  function seek(minute) {
    apply("seek", { minute });
    updateCamera();
  }
  function playTape() {
    if (tapeTimer) return stopTape();
    if (state.minute === 13) seek(0);
    $('[data-act="play-tape"]').innerHTML = icon("pause") + "일시 정지";
    tapeTimer = setInterval(() => {
      seek(state.minute + 1);
      if (state.minute >= 13 || foundFrame()) stopTape();
    }, 950);
  }

  function radio() {
    return head("VHF  /  04", "무전기", "radio") + `<div class="radio-body">
      <div class="receiver">
        <div class="receiver-top"><span>연무 통신기　·　수신</span><span class="strength" aria-hidden="true">${"<i></i>".repeat(7)}</span></div>
        <output id="frequency" for="dial"></output>
        <div class="dial-scale"><div class="needle"></div>
        <div class="dial-labels">${[144,146,148,150,152,154,156].map((n) => `<span>${n}</span>`).join("")}</div>
        <input type="range" min="1440" max="1560" step="1" value="${state.dial}" aria-label="무전 주파수" id="dial"></div>
      </div>
      <div class="tuning">
        <div class="fine">
          ${button("down", icon("minus", 16) + "0.1", "soft", 'aria-label="주파수 0.1 낮추기"')}
          ${button("up", icon("plus", 16) + "0.1", "soft", 'aria-label="주파수 0.1 높이기"')}
        </div>
        <div class="knob" aria-hidden="true" title="손잡이를 돌려 주파수 조절"><i></i></div>
        ${button("receive", icon("radio") + "수신", "primary")}
      </div>
      <div id="reception" aria-live="polite"></div>
      <div class="row">${button("directory", icon("book") + "주파수표", "soft")}
      ${button("camera", icon("tv") + "감시 화면", "soft")}
      ${button("console", "선로반 열기" + icon("arrow"), "soft")}
      </div></div>`;
  }
  function updateDial() {
    const d = state.dial;
    const value = (d / 10).toFixed(1);
    const family = state.linked && d === Shift.familyFrequency;
    const distance = signalDistance(d);
    const bars = state.frame ? Math.max(1, 7 - Math.ceil(distance / 2)) : 1;
    const input = $("#dial");
    input.value = d;
    input.setAttribute("aria-valuetext", value + "메가헤르츠");
    $("#frequency").innerHTML = value + "<small> MHz</small>";
    $(".needle").style.left = (d - 1440) / 1.2 + "%";
    $(".knob i").style.rotate = (d - 1500) * 2.5 + "deg";
    document.querySelectorAll(".strength i").forEach((el, i) => el.classList.toggle("lit", i < bars));
    $('[data-act="down"]').disabled = d === 1440;
    $('[data-act="up"]').disabled = d === 1560;
    modal.querySelector('[data-act="console"]').hidden = !state.voice;
    $("#reception").innerHTML = family ? "<strong>1985. 07. 24.　16:08</strong> 익숙한 목소리가 내 이름을 부른다."
      : !state.frame ? "비상망을 연결하려면 감시 화면에서 발신자를 포착해야 한다."
      : !distance ? "<strong>채널 04 연결됨</strong> 무전을 수신할 수 있다."
      : "비상망 채널 04 · " + (distance > 8 ? "잡음만 들린다. 주파수표를 확인하자." : "누군가의 목소리가 들린다. 조금 더 맞춰 보자.");
  }
  function signalDistance(dial) {
    const primary = Math.abs(dial - Shift.frequency);
    return state.linked ? Math.min(primary, Math.abs(dial - Shift.familyFrequency)) : primary;
  }
  function turnKnob(event, knob) {
    const box = knob.getBoundingClientRect();
    const pointer = event.pointerId;
    const angle = (e) => Math.atan2(e.clientX - box.left - box.width / 2,
      box.top + box.height / 2 - e.clientY) * 180 / Math.PI;
    let last = angle(event);
    let position = state.dial;
    knob.setPointerCapture(pointer);
    knob.onpointermove = (e) => {
      if (e.pointerId !== pointer) return;
      const current = angle(e);
      position = Shift.rotateDial(position, last, current);
      last = current;
      const dial = Math.round(position);
      if (dial !== state.dial) tune(dial);
    };
    knob.onlostpointercapture = (e) => {
      if (e.pointerId === pointer) knob.onpointermove = knob.onlostpointercapture = null;
    };
  }
  function tune(dial) {
    sound?.stopVoice();
    apply("tune", { dial });
    sound?.tune(state.frame ? signalDistance(state.dial) : 100);
    updateDial();
  }
  function receive() {
    apply("receive");
    updateDial();
    const family = state.linked && state.dial === Shift.familyFrequency;
    if (family || (state.voice && state.dial === Shift.frequency)) {
      const id = family ? "memory" : "rescue";
      const call = calls[id];
      $("#reception").innerHTML = `<strong>${call.origin}</strong> “${call.text}”<p>${call.note}</p>`;
      sound?.say(id);
    } else if (state.dial === 1480) {
      $("#reception").textContent = "본선 관제 · 713호는 0시 정각에 통과했습니다. 오늘 운행은 모두 끝났습니다.";
    } else if (state.dial === 1505) {
      $("#reception").textContent = "보선반 · 구 승강장 쪽 선로에 녹이 다 벗겨졌어요. 오늘 열차가 지나갔습니까?";
    } else if (state.dial === 1550) {
      $("#reception").textContent = "차량 기지 · 오늘 713호는 입고됐습니다. 지금 운전실에는 아무도 없습니다.";
    } else {
      sound?.tune(60);
      $("#reception").textContent = !state.frame ? "송신자를 찾을 수 없다. 먼저 감시 화면에서 발신자를 포착하자."
        : "응답이 없다. 주파수표에서 채널 04의 주파수를 확인하자.";
    }
  }

  function matchPanel() {
    const ticket = (key, index) => `<section class="ticket">
      ${button("hear-" + key, icon("play", 16) + calls[key].time + "　" + calls[key].origin, "text-btn")}
      <p>“${calls[key].text}”</p>
      <div class="years" role="group" aria-label="${calls[key].time} 무전 연도">
        ${[1985, 1998].map((year) => button("year", year + "년", "soft",
          `aria-pressed="false" data-call="${index}" data-year="${year}"`)).join("")}
      </div></section>`;
    return head("신호 혼선", "무전 대조", "routes") +
      `<div class="padded match"><h3>무전이 온 해를 각각 선택하자.</h3>
      <p>같은 번호로 두 열차가 잡혔다. 운행 일지와 대조해야 선로반의 잠금이 풀린다.</p>
      <div class="tickets">${ticket("midnight", 0)}${ticket("return", 1)}</div>
      <p id="match-info" role="status"></p>
      <div class="row">${button("book", icon("book") + "운행 일지", "soft")}
      ${button("link", "기록 대조" + icon("arrow"), "primary", "disabled")}</div></div>`;
  }
  function pickYear(btn) {
    for (const option of modal.querySelectorAll(`[data-call="${btn.dataset.call}"]`)) {
      option.setAttribute("aria-pressed", String(option === btn));
    }
    $("#match-info").textContent = "";
    modal.querySelector('[data-act="link"]').disabled = modal.querySelectorAll('[data-year][aria-pressed="true"]').length !== 2;
  }
  function linkRecords() {
    const [first, second] = Array.from(modal.querySelectorAll('[data-year][aria-pressed="true"]'), (b) => Number(b.dataset.year));
    apply("link", { first, second });
    if (state.linked) {
      sound?.confirm();
      show("identified");
    } else {
      $("#match-info").textContent = first === second
        ? "두 기록의 연도가 겹친다. 713호가 두 번 운행한 날은 없다."
        : "기록이 맞지 않는다. 구 승강장이 폐쇄된 해를 확인해 보자.";
    }
  }
  function identified() {
    return head("대조 완료", "두 번째 막차", "check") +
      `<div class="padded"><figure>${familyPhoto()}</figure>
      <p>오늘 막차는 이미 떠났다. 창밖의 열차는 1985년, 아버지를 두고 출발한 바로 그 대피 열차다.</p>
      <p>지선으로 돌리면 구 승강장을 한 번 더 지난다. 이번에는 아버지를 태울 수 있을까.</p>
      ${button("console", "선로반 열기" + icon("arrow"), "primary")}</div>`;
  }
  function familyPhoto() {
    return button("flip", `<span class="photo family" role="img" aria-label="노란 우산을 함께 쓴 아버지와 나"></span>
      <span class="dedication" hidden>은하야, 비 오면 여기로 불러.<br>우산은 아빠가 가져갈게.<br><b>146.8 MHz</b>　아빠가</span>`,
      "snapshot", 'aria-label="가족사진 뒤집기" aria-pressed="false"') +
      `<figcaption>1985년 여름, 아버지와. ${icon("replay", 14)}</figcaption>`;
  }
  function flipPhoto(btn) {
    const back = btn.getAttribute("aria-pressed") === "false";
    btn.setAttribute("aria-pressed", String(back));
    btn.querySelector(".dedication").hidden = !back;
    btn.querySelector(".photo").hidden = back;
    btn.setAttribute("aria-label", back ? "사진 뒷면. " + btn.querySelector(".dedication").innerText + " 사진 앞면 보기" : "가족사진 뒤집기");
  }
  function consolePanel() {
    const locked = !Shift.ready(state);
    if (!locked && !state.linked) return matchPanel();
    return head("분기기  07", "선로반", "routes") + `<div class="console-body">
      <div class="rails ${chosen} ${locked ? "locked" : ""}">
        <svg viewBox="0 0 520 126" fill="none" aria-hidden="true">
          <path class="lead" d="M22 87H214"/>
          <path class="straight" d="M214 87H496"/>
          <path class="turn" d="M214 87l80-54H496"/>
          <circle cx="44" cy="87" r="7"/><circle cx="214" cy="87" r="7"/>
          <circle class="turn" cx="480" cy="33" r="7"/><circle class="straight" cx="480" cy="87" r="7"/>
          <text x="23" y="61">713호</text><text x="355" y="22">구 승강장</text><text x="356" y="75">본선 터널</text>
        </svg>
      </div>
      ${locked ? `<div class="locked-info"><h3>진로 설정 잠김</h3><p>두 무전의 출처를 먼저 확인하자.</p>
        ${progressList()}</div>` : `
      <div class="route-options">${button("main", "본선 유지", "soft")}${button("branch", "지선 전환", "soft")}</div>
      <section class="signal">
      <div class="signal-title"><h3>정차 요청</h3><span id="stopstate"></span>
      ${button("view-code", "불빛 확인", "text-btn")}</div>
      <div class="signal-input">
      <div class="cells" role="img" aria-live="polite"></div>
      ${button("short", "<b>·</b> 짧게", "soft")}${button("long", "<b>–</b> 길게", "soft")}
      ${button("undo", "지우기", "text-btn")}${button("send", "답신", "soft")}
      </div><div id="reply" role="status"></div></section>
      <div class="commit-row"><p id="route-text"></p>
      ${button("confirm", icon("routes") + "진로 확정", "primary")}</div>`}
      </div>`;
  }
  function updateConsole() {
    if (!state.linked) return;
    for (const route of ["branch", "main"]) {
      const btn = $(`[data-act="${route}"]`);
      btn.classList.toggle("selected", chosen === route);
      btn.setAttribute("aria-pressed", String(chosen === route));
    }
    $(".rails").className = "rails " + chosen;
    $(".cells").innerHTML = Array.from({ length: 4 }, (_, i) =>
      `<span>${state.pattern[i] === "." ? "•" : state.pattern[i] === "-" ? "━" : ""}</span>`).join("");
    $(".cells").setAttribute("aria-label", patternText(state.pattern) || "신호 없음");
    $("#stopstate").textContent = state.stop ? "답신 확인" : "선택 사항";
    for (const cmd of ["short", "long", "undo", "send"]) {
      $(`[data-act="${cmd}"]`).disabled = state.stop || (cmd === "send"
        ? state.pattern.length !== 4 : cmd === "undo" ? !state.pattern : state.pattern.length === 4);
    }
    $("#reply").textContent = state.stop ? "역장이 답신을 받았다. 지선으로 보내면 열차가 선다."
      : "구 승강장에 세우려면 손전등 신호 네 개를 같은 순서로 보내자.";
    $("#route-text").textContent = routeSummary();
  }
  function routeSummary() {
    if (chosen === "main") return "본선을 따라 터널로 진입한다.";
    return state.stop ? "지선으로 전환해 구 승강장에 정차한다." : "지선으로 전환해 구 승강장을 통과한다.";
  }
  function confirmPanel() {
    return head("최종 확인", "운행 지시", "routes") + `<div class="padded decision">
      <div class="lever" aria-hidden="true"><i></i></div>
      <h3>${routeSummary()}</h3>
      <p>손잡이를 아래로 끌거나 버튼을 누르면 열차가 출발합니다.</p>
      <div class="row">${button("console", "돌아가기", "soft")}${button("dispatch", "레버 당기기" + icon("arrow"), "primary")}</div></div>`;
  }

  function progressList() {
    return `<div class="evidence">${[
      ["book", "book", state.read, "수해 당시 운행 기록"],
      ["camera", "tv", state.frame, "구 승강장 녹화 화면"],
      ["radio", "radio", state.voice, "비상망 무전"],
    ].map(([id, pic, done, label]) => button(id, icon(pic) + label +
      (done ? icon("check") : icon("arrow")), done ? "done" : "")).join("")}</div>`;
  }
  function notes() {
    return head("자동 기록", "단서 수첩", "guide") + `<div class="padded">
      ${progressList()}
      ${state.read ? "<p>1985년 8월 24일, 713호가 구 승강장에 마지막으로 정차한 시각은 <b>00:07</b>이다.</p>" : ""}
      ${state.frame ? `<p>녹화 날짜가 1985년으로 바뀌었다. 비상망은 <b>채널 04</b>. 역장의 불빛은 <b>${patternText(Shift.signal)}</b> 순서다.</p>` : ""}
      ${state.linked ? `<figure>${familyPhoto()}</figure>
        <p>두 무전은 같은 기관사가 열세 해 간격으로 보냈다. 오늘 막차는 이미 떠났다. 지금 눈앞에 있는 건 그날의 대피 열차다.</p>` : ""}
      <h3>수신 기록</h3>
      ${Object.entries(calls).filter(([key]) => key === "memory" ? state.memory : key !== "rescue" || state.voice).map(([key, call]) =>
        `<div class="log">${button("hear-" + key, icon("play", 16) + call.time + "　" + call.origin, "text-btn")}<p>${call.text}</p></div>`).join("")}</div>`;
  }
  function hints() {
    const clues = !state.read ? ["당직자가 마지막으로 적은 기록은 책상 아래쪽 일지에 있다.", "운행 일지를 펼쳐 ‘수해 기록’ 탭을 누르자."]
      : !state.frame ? ["1985년 일지에서 마지막 정차 시각을 찾자.", "감시 화면에서 02 구 승강장을 고르고 00:07에 화면을 포착하자."]
      : !state.voice ? ["역장 옆에 표시된 무전 채널을 일지의 주파수표와 대조하자.", "무전기를 152.5 MHz에 맞추고 ‘수신’을 누르자. 양쪽 버튼으로 0.1씩 조절할 수 있다."]
      : !state.linked ? ["구 승강장은 수해 이후 폐쇄됐다. 두 무전 중 어느 쪽에서 구 승강장을 언급했을까?", "선로반의 무전 대조표에서 00:00은 1998년, 00:13은 1985년으로 맞추자."]
      : !state.stop ? ["선로를 바꾸는 것과 열차를 세우는 건 별개다. 역장이 보낸 불빛을 확인하자.", "선로반에서 짧게, 길게, 길게, 짧게를 차례로 누르고 답신을 보낸 뒤 지선으로 전환하자."]
      : ["아버지는 구 승강장에 계신다.", "선로반에서 ‘지선 전환’을 고르고 진로를 확정하자."];
    return head("지금 할 일", "힌트", "bulb") +
      `<div class="padded"><h3>${objectives()[0]}</h3><p>${clues[0]}</p>
      ${hint ? `<p class="answer">${clues[1]}</p>` : button("more", "자세한 힌트 보기", "soft")}</div>`;
  }
  function guide() {
    return head("연무 신호소", "이용 안내", "book") +
      `<div class="padded guide">
      <h3>두 번 도착한 막차의 진로를 정하세요.</h3>
      <p>관제실의 무전기, 선로반, 감시 화면, 운행 일지를 눌러 조사하세요. 황색 표시가 다음에 볼 곳을 알려 줍니다.</p>
      <p>시간 제한은 없습니다. 찾은 단서와 무전 내용은 수첩에서 다시 볼 수 있습니다. 막힐 때는 힌트를 열어 보세요.</p>
      <p>결말은 세 가지입니다. 마지막 선택 직전으로 돌아가서 다른 진로도 시험할 수 있습니다.</p>
      <p>첫 결말을 보면 외전 ‘기관사의 밤’이 열립니다. 1985년의 713호를 직접 운전할 수 있습니다.</p>
      <div class="key-guide"><span><kbd>Tab</kbd> 이동</span><span><kbd>Enter</kbd> 선택</span><span><kbd>←</kbd> <kbd>→</kbd> 조절</span><span><kbd>Esc</kbd> 닫기</span></div>
      <p class="muted">${storageOK ? "진행 상황은 이 브라우저에 자동 저장됩니다." : "저장소를 사용할 수 없어 현재 창에서만 진행됩니다."}</p></div>`;
  }
  function settings() {
    const toggle = (id, label) => button(id, label + `<span>${prefs[id] ? "켬" : "끔"}</span>`,
      "setting", `role="switch" aria-checked="${prefs[id]}"`);
    return head("환경 설정", "설정", "gear") +
      `<div class="padded">${toggle("sound", "게임 소리")}${toggle("motion", "비와 조명 효과")}
      ${button("guide", "이용 안내" + icon("arrow"), "setting")}
      ${!atTitle ? button("title", "첫 화면으로" + icon("arrow"), "setting") : ""}
      ${state.phase !== "title" ? button("reset", "처음부터 다시 시작" + icon("replay"), "setting") : ""}
      <p class="muted">${storageOK ? "진행 상황은 자동으로 저장됩니다." : "이 창을 닫으면 진행 상황이 사라집니다."}</p></div>`;
  }
  function resetPanel() {
    return head("새 근무", "처음부터 다시 시작", "replay") +
      `<div class="padded"><p>현재 근무에서 찾은 단서는 사라집니다. 이미 본 결말은 기록에 남습니다.</p>
      <div class="row">${button("close", "취소", "soft")}${button("restart", "처음부터 시작", "primary")}</div></div>`;
  }
  function collection() {
    return head("세 가지 진로", "결말 기록", "film") +
      `<div class="padded archive">${Object.entries(outcomes).map(([id, outcome]) => {
        const seen = state.collection.includes(id);
        return button("ending-" + id, `<div class="photo ${seen ? id : "unknown"}"></div>
        <span><small>결말 ${outcome.no}</small>${seen ? outcome.title : "미확인"}</span>${seen ? icon("arrow") : ""}`, "", seen ? "" : "disabled");
      }).join("")}
      ${state.collection.length === 3 ? "<p>세 가지 결말을 모두 확인했습니다.</p>" : ""}
      ${state.collection.includes("home") ? button("album", icon("book") + "아침 사진첩　" + state.album + " / 4", "soft") : ""}
      ${state.memory ? `<hr><h3>그해 여름</h3>${button("hear-memory", icon("play") + "1985. 07. 24.　16:08", "text-btn")}<p>${calls.memory.text}</p><p>${calls.memory.note}</p>` : ""}</div>`;
  }


  const prints = [
    {
      label: "노란 우산 아래 아버지와 나",
      note: "학교 앞 문방구에서 아버지를 기다린 날. 한 달 뒤면 이 골목까지 물이 찬다.",
      date: "1985. 07. 24.",
      story: "그땐 두 사람이 쓰기에 딱 좋은 우산인 줄 알았다. 아버지 왼쪽 어깨는 사진 밖으로 삐져나갈 만큼 젖어 있었다.",
    },
    {
      label: "창가의 모자와 회중시계",
      note: "물이 빠진 뒤 역무실에 제일 먼저 들어간 건 사진관 아저씨였다. 시계는 열세 번째 분에 멈춰 있었다.",
      date: "1985. 08. 24.",
      story: "역무실 열쇠를 돌려드리러 매일 역에 갔다. 다음 해부터는 창구에 앉아 숙제도 했다.",
    },
    {
      label: "전화기를 든 신입 당직자",
      note: "처음 혼자 당직을 선 날. 기차가 지나간 뒤에도 한참 동안 수화기를 내려놓지 못했다.",
      date: "1998. 03. 02.",
      story: "처음으로 ‘여기 연무 신호소’라고 말했을 때, 그게 아버지랑 똑같아서 잠깐 웃었다. 상대는 무슨 일 있느냐고 물었다.",
    },
    {
      label: "햇살이 드는 방의 두 그릇",
      note: "막차가 두 번 다녀간 뒤. 부엌에 숟가락을 두 개 꺼내 놓았다.",
      date: "1998. 08. 24.",
      story: "아버지는 내가 언제부터 콩을 먹기 시작했냐고 물으셨다. 대답을 하려니 열세 해가 너무 짧았다. 우선 한 숟갈 더 뜨기로 했다.",
    },
  ];
  let printIndex = 2;
  let back = false;
  function album() {
    const complete = state.album === prints.length;
    const print = prints[printIndex];
    const filed = state.album > printIndex;
    const photo = (i) => `<span class="still-photo shot-${i}" role="img" aria-label="${prints[i].label}"></span>`;
    return head("후일담", "아침 사진첩", "book") + `
      <section class="album">
        <div class="album-guide"><span>${complete ? "사진을 고르면 뒷이야기를 읽을 수 있습니다." :
          "뒷면의 메모를 읽고 오래된 사진부터 한 장씩 꽂아 주세요."}</span><strong>${state.album} / 4</strong></div>
        <div class="print-strip">${(complete ? [0, 1, 2, 3] : [2, 0, 3, 1]).map(i =>
          button("photo-" + i, photo(i) + (state.album > i ? `<i>${i + 1}</i>` : ""),
            "thumbnail", `aria-pressed="${i === printIndex}" aria-label="${prints[i].label}${i < state.album ? ", " + (i + 1) + "번째 사진" : ""}"`)).join("")}
        </div>
        ${button("turn", (back ? `<span class="handwriting">${print.note}</span>` : photo(printIndex)) +
          `<span class="print-line">${filed ? print.date : "연무 사진관"}<span>${icon("replay", 15)} ${back ? "앞면" : "뒷면"}</span></span>`, "print" + (back ? " turned" : ""))}
        <div id="album-message" role="status">${filed ? print.story : print.label}</div>
        <div class="row">
          ${button("collection", icon("film") + "결말 기록", "text-btn")}
          ${complete ? button("ticket", "기념 승차권" + icon("arrow"), "primary") :
            button("file", ["첫", "둘째", "셋째", "마지막"][state.album] + " 장에 꽂기", "primary", filed ? "disabled" : "")}
        </div>
      </section>`;
  }
  function filePhoto() {
    if (state.album !== printIndex) {
      $("#album-message").textContent = state.album > printIndex ? "이미 꽂은 사진입니다." :
        ["처음엔 둘이서 우산 하나를 나눠 썼다.", "다음은 아버지의 시계가 멈춘 날이다.", "밥상을 차리기 전에 먼저 당직을 섰다."][state.album];
      return;
    }
    apply("file", { index: printIndex });
    back = false;
    sound?.confirm();
    show("album", "photo-" + printIndex);
  }
  function ticket() {
    return head("713호", "기념 승차권", "routes") +
      `<div class="padded souvenir">
      <p>“둘이 타는 표로 주세요. 오늘은 제가 살게요.”</p>
      <canvas width="1440" height="720" id="ticket" role="img" aria-label="1998년 8월 24일, 연무역에서 집으로 가는 두 사람의 승차권"></canvas>
      <div class="row">${button("album", icon("back") + "사진첩", "soft")}${button("download", "승차권 저장", "primary")}</div>
      <div id="saved-ticket" role="status"></div></div>`;
  }

  function close() {
    clearTimeout(signalTimer);
    stopTape();
    sound?.stopVoice();
    const previous = panel;
    panel = "";
    if (modal.open) modal.close();
    modal.innerHTML = "";
    if (previous && !atTitle && state.phase === "desk") game.innerHTML = deskScreen();
    if (returnTo) game.querySelector(`[data-act="${returnTo}"]`)?.focus({ preventScroll: true });
    returnTo = "";
  }
  const panels = {
    album, book, camera, collection, confirm: confirmPanel, console: consolePanel,
    guide, hint: hints, identified, notes, radio, reset: resetPanel, settings, ticket,
  };
  function show(name, focus) {
    if (panel !== name) {
      stopTape();
      clearTimeout(signalTimer);
      sound?.stopVoice();
    }
    if (!panel) returnTo = document.activeElement?.dataset.act;
    panel = name;
    modal.dataset.view = name;
    modal.innerHTML = name.startsWith("ending-")
      ? head("관제 기록", "결말 다시 보기", "film") + epilogue(name.slice(7), true)
      : panels[name]();
    if (name === "camera") updateCamera();
    if (name === "radio") updateDial();
    if (name === "console") updateConsole();
    if (name === "ticket") drawTicket($("#ticket"));
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    const target = focus && modal.querySelector(`[data-act="${focus}"]`);
    (target || modal.querySelector("button")).focus({ preventScroll: true });
  }

  function handle(action, btn) {
    sound?.activate(prefs.sound);
    if (action !== "sound") sound?.click();
    if (action.startsWith("page-")) {
      bookPage = Number(action.slice(5));
      if (bookPage === 1) apply("read");
      return show("book", action);
    }
    if (action.startsWith("cam-")) {
      stopTape();
      apply("camera", { camera: Number(action.slice(4)) });
      return updateCamera();
    }
    if (action.startsWith("hear-")) return sound?.say(action.slice(5));
    if (action.startsWith("ending-")) return show(action);
    if (action.startsWith("photo-")) {
      printIndex = Number(action.slice(6));
      back = false;
      return show("album", action);
    }
    switch (action) {
      case "album":
        if (state.collection.includes("home")) {
          printIndex = state.album === 4 ? 3 : [2, 0, 3, 1].find(i => i >= state.album);
          back = false;
          return show("album", "photo-" + printIndex);
        }
        return;
      case "turn":
        back = !back;
        return show("album", "turn");
      case "file": return filePhoto();
      case "download": return saveTicket($("#ticket"), $("#saved-ticket"));
      case "ticket":
        if (state.album === prints.length) show("ticket", "download");
        return;
      case "start":
      case "restart":
      case "rewind":
      case "next":
        close();
        atTitle = false;
        chosen = "main";
        apply(action);
        render();
        if (["midnight", "return"].includes(state.phase)) sound?.say(state.phase);
        return;
      case "title":
        close();
        atTitle = true;
        return render();
      case "repeat": return sound?.say(state.phase);
      case "close": return close();
      case "sound":
      case "motion":
        prefs[action] = !prefs[action];
        preferences[action] = prefs[action];
        save(settingsKey, preferences);
        tools();
        sound?.activate(prefs.sound);
        if (panel === "settings") show("settings", action);
        else toolbar.querySelector('[data-act="sound"]').focus();
        return;
      case "fullscreen":
        (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
          .catch(() => toast("이 창에서는 전체 화면을 사용할 수 없습니다."));
        return;
      case "hint": hint = 0; return show("hint");
      case "more": hint = 1; return show("hint");
      case "book": bookPage = state.read ? 1 : 0; return show("book");
      case "directory": bookPage = 2; return show("book");
      case "later":
      case "earlier":
        stopTape();
        return seek(state.minute + (action === "later" ? 1 : -1));
      case "play-tape": return playTape();
      case "freeze":
        stopTape();
        apply("freeze");
        if (foundFrame()) {
          updateCamera();
          sound?.confirm();
          $("#description").innerHTML = "1985년 영상 포착 · 무전 채널 04를 수첩에 적었다.<strong>불빛 순서　" + patternText(Shift.signal) + "</strong>";
        } else {
          $("#description").textContent = "이 시각에는 발신자가 보이지 않는다. 운행 일지의 수해 기록을 확인하자.";
        }
        return;
      case "down": return tune(state.dial - 1);
      case "up": return tune(state.dial + 1);
      case "receive": return receive();
      case "year": return pickYear(btn);
      case "flip": return flipPhoto(btn);
      case "link": return linkRecords();
      case "main":
      case "branch":
        chosen = action;
        return updateConsole();
      case "view-code":
        $("#reply").textContent = "역장의 손전등　" + patternText(Shift.signal);
        return;
      case "short":
      case "long":
        apply("tap", { value: action === "short" ? "." : "-" });
        sound?.pulse(action === "long");
        return updateConsole();
      case "undo":
        apply("undo");
        return updateConsole();
      case "send":
        apply("send");
        if (state.stop) {
          sound?.confirm();
          return updateConsole();
        }
        apply("clear");
        updateConsole();
        $("#reply").textContent = "불빛이 돌아오지 않는다. 순서를 다시 확인하자.";
        return;
      case "dispatch":
        if (modal.classList.contains("pull")) return;
        apply("dispatch", { route: chosen });
        modal.classList.add("pull");
        sound?.lever();
        signalTimer = setTimeout(() => {
          modal.classList.remove("pull");
          close();
          render();
        }, prefs.motion ? 900 : 0);
        return;
      default:
        if (Object.hasOwn(panels, action)) show(action);
    }
  }
  modal.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || modal.classList.contains("pull")) return;
    const knob = event.target.closest(".knob");
    if (knob) return turnKnob(event, knob);
    const lever = event.target.closest(".lever");
    if (!lever) return;
    const start = event.clientY;
    const id = event.pointerId;
    const travel = lever.clientHeight - 57;
    const fraction = (e) => Math.min(1, Math.max(0, (e.clientY - start) / travel));
    lever.setPointerCapture(id);
    lever.classList.add("gripped");
    lever.onpointermove = (e) => {
      if (e.pointerId === id) lever.style.setProperty("--travel", (fraction(e) * travel) + "px");
    };
    const release = (e) => {
      if (e.pointerId !== id) return;
      lever.onpointermove = lever.onpointerup = lever.onlostpointercapture = null;
      lever.classList.remove("gripped");
      lever.style.removeProperty("--travel");
      if (e.type === "pointerup" && fraction(e) >= .72 && panel === "confirm" && !modal.classList.contains("pull")) {
        handle("dispatch");
      }
    };
    lever.onlostpointercapture = lever.onpointerup = release;
  });
  document.addEventListener("click", (ev) => {
    if (modal.classList.contains("pull")) return;
    const btn = ev.target.closest("button[data-act]");
    if (btn && !btn.disabled) return handle(btn.dataset.act, btn);
    if (ev.target === modal) {
      const rect = modal.getBoundingClientRect();
      if (ev.clientX < rect.left || ev.clientX > rect.right || ev.clientY < rect.top || ev.clientY > rect.bottom) close();
    }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "seek") {
      stopTape();
      seek(ev.target.valueAsNumber);
    }
    if (ev.target.id === "dial") tune(ev.target.valueAsNumber);
  });
  modal.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    if (!modal.classList.contains("pull")) close();
  });
  document.addEventListener("fullscreenchange", tools);
  systemMotion.addEventListener("change", () => {
    if (preferences.motion !== undefined) return;
    prefs.motion = !systemMotion.matches;
    document.body.classList.toggle("still", !prefs.motion);
    if (panel === "settings") show("settings", "motion");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTape();
    sound?.suspend(document.hidden);
  });
  render();
})();
