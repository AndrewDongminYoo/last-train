"use strict";

(() => {
  const { $, button, familyPhoto, head, icon, patternText, progressList, tool } = DeskUI;
  const { calls, outcomes } = Story;
  const game = $("#game");
  const modal = $("#panel");
  const toolbar = $("#toolbar");
  const saveKey = "yeonmu.shift.v1";
  const mark = `<svg width="41" height="21" viewBox="0 0 41 21" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M0 18h41M0 12h19L29 2h12M0 6h16L21 1M25 12h16"/><circle cx="34" cy="12" r="3" fill="currentColor"/></svg>`;
  const brand = `<div class="brand">${mark} 연무 신호소</div>`;
  const episode = `<a href="engineer.html" class="episode">${icon("routes")} 외전 · 기관사의 밤${icon("arrow", 17)}</a>`;

  let noticeTimer;
  const storage = createGameStorage((available) => {
    if (!available) toast("이 창에서는 저장할 수 없습니다. 창을 닫으면 진행 상황이 사라집니다.");
  });
  const prefs = storage.prefs;
  const state = Shift.restore(storage.read(saveKey));
  let atTitle = true;
  let panel = "";
  let hint = 0;
  let signalTimer;
  let returnTo;
  const sound = window.CabinSound;
  const context = { apply, modal, show, sound, state };
  const archive = createArchive({ ...context, episode });
  const instruments = createInstruments(context);
  const signals = createSignalConsole(context);
  const actions = { ...archive.actions, ...instruments.actions, ...signals.actions };
  const panels = {
    ...archive.panels,
    ...instruments.panels,
    ...signals.panels,
    guide,
    hint: hints,
    notes,
    reset: resetPanel,
    settings,
  };

  function apply(type, payload = {}) {
    const saved = Shift.restore(storage.read(saveKey));
    if (type === "start") {
      if (storage.canResume(saveKey) && saved.phase !== "title") Object.assign(state, saved);
      if (state.phase !== "title") return;
    }
    Object.assign(state, Shift.step(state, { type, ...payload }));
    state.album = Math.max(saved.album, state.album);
    state.collection = [...new Set([...saved.collection, ...state.collection])];
    state.memory ||= saved.memory;
    storage.write(saveKey, state);
  }
  function toast(message) {
    clearTimeout(noticeTimer);
    $("#notice").textContent = message;
    $("#notice").classList.add("active");
    noticeTimer = setTimeout(() => $("#notice").classList.remove("active"), 3800);
  }
  function tools() {
    document.body.classList.toggle("still", !prefs.motion);
    toolbar.innerHTML =
      tool("sound", prefs.sound ? "sound" : "mute", prefs.sound ? "소리 끄기" : "소리 켜기") +
      (document.fullscreenEnabled
        ? tool(
            "fullscreen",
            document.fullscreenElement ? "shrink" : "expand",
            document.fullscreenElement ? "전체 화면 종료" : "전체 화면"
          )
        : "") +
      tool("settings", "gear", "설정");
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
      ${state.collection.length ? button("collection", icon("film") + "결말 기록 " + state.collection.length + " / " + Object.keys(outcomes).length, "quiet") : ""}
      <span class="save-status">${storage.available ? "" : "저장 불가 · 이 창에서만 진행됩니다"}</span>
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
  function deskScreen() {
    const devices = {
      radio: { name: "무전기", pic: "radio", done: state.voice, number: 3 },
      console: { name: "선로반", pic: "routes", done: state.stop, number: 4 },
      camera: { name: "감시 화면", pic: "tv", done: state.frame, number: 2 },
      book: { name: "운행 일지", pic: "book", done: state.read, number: 1 },
    };
    const { device, info, title } = Story.objective(state);
    const next = devices[device].number;
    return `<h1 class="sr-only">연무 신호소 관제실</h1>
      <header class="station">${brand}<div class="date">1998. 08. 24. &nbsp; 00:13</div></header>
      <div class="desk-actions">
        ${button("notes", icon("guide") + "단서 수첩", "quiet")}
        ${button("hint", icon("bulb") + "힌트", "quiet")}
      </div>
      <div class="objective" aria-live="polite"><span><em>0${next}</em>${title}</span><p>${info}</p></div>
      <div class="devices">${Object.entries(devices)
        .map(([id, { name, pic, done }]) =>
          button(
            id,
            `<span class="device-label">${icon(pic)}${name}${done ? icon("check", 16) : ""}</span><i></i>`,
            `device ${id} ${id === device ? "recommended" : ""}`,
            `aria-label="${name}${done ? " 확인함" : ""}"`
          )
        )
        .join("")}
      </div>
      ${!storage.available ? '<div class="unsaved">이 창에서만 진행됩니다</div>' : ""}`;
  }
  function render() {
    const mode = atTitle ? "title" : state.phase;
    document.body.dataset.mode = mode;
    game.innerHTML = atTitle
      ? titleScreen()
      : mode === "desk"
        ? deskScreen()
        : mode === "ending"
          ? archive.epilogue(state.ending)
          : introScreen();
    tools();
    sound?.scene(mode);
  }

  function notes() {
    return (
      head("자동 기록", "단서 수첩", "guide") +
      `<div class="padded">
      ${progressList(state)}
      ${state.read ? "<p>1985년 8월 24일, 713호가 구 승강장에 마지막으로 정차한 시각은 <b>00:07</b>이다.</p>" : ""}
      ${state.frame ? `<p>녹화 날짜가 1985년으로 바뀌었다. 비상망은 <b>채널 04</b>. 역장의 불빛은 <b>${patternText(Shift.signal)}</b> 순서다.</p>` : ""}
      ${
        state.linked
          ? `<figure>${familyPhoto()}</figure>
        <p>두 무전은 같은 기관사가 열세 해 간격으로 보냈다. 오늘 막차는 이미 떠났다. 지금 눈앞에 있는 건 그날의 대피 열차다.</p>`
          : ""
      }
      <h3>수신 기록</h3>
      ${Object.entries(calls)
        .filter(([key]) => (key === "memory" ? state.memory : key !== "rescue" || state.voice))
        .map(
          ([key, call]) =>
            `<div class="log">${button("hear-" + key, icon("play", 16) + call.time + "　" + call.origin, "text-btn")}<p>${call.text}</p></div>`
        )
        .join("")}</div>`
    );
  }
  function hints() {
    const { answer, hint: clue, title } = Story.objective(state);
    return (
      head("지금 할 일", "힌트", "bulb") +
      `<div class="padded"><h3>${title}</h3><p>${clue}</p>
      ${hint ? `<p class="answer">${answer}</p>` : button("more", "자세한 힌트 보기", "soft")}</div>`
    );
  }
  function guide() {
    return (
      head("연무 신호소", "이용 안내", "book") +
      `<div class="padded guide">
      <h3>두 번 도착한 막차의 진로를 정하세요.</h3>
      <p>관제실의 무전기, 선로반, 감시 화면, 운행 일지를 눌러 조사하세요. 황색 표시가 다음에 볼 곳을 알려 줍니다.</p>
      <p>시간 제한은 없습니다. 찾은 단서와 무전 내용은 수첩에서 다시 볼 수 있습니다. 막힐 때는 힌트를 열어 보세요.</p>
      <p>결말은 세 가지입니다. 마지막 선택 직전으로 돌아가서 다른 진로도 시험할 수 있습니다.</p>
      <p>첫 결말을 보면 외전 ‘기관사의 밤’이 열립니다. 1985년의 713호를 직접 운전할 수 있습니다.</p>
      <div class="key-guide"><span><kbd>Tab</kbd> 이동</span><span><kbd>Enter</kbd> 선택</span><span><kbd>←</kbd> <kbd>→</kbd> 조절</span><span><kbd>Esc</kbd> 닫기</span></div>
      <p class="muted">${storage.available ? "진행 상황은 이 브라우저에 자동 저장됩니다." : "저장소를 사용할 수 없어 현재 창에서만 진행됩니다."}</p></div>`
    );
  }
  function settings() {
    const toggle = (id, label) =>
      button(
        id,
        label + `<span>${prefs[id] ? "켬" : "끔"}</span>`,
        "setting",
        `role="switch" aria-checked="${prefs[id]}"`
      );
    return (
      head("환경 설정", "설정", "gear") +
      `<div class="padded">${toggle("sound", "게임 소리")}${toggle("motion", "비와 조명 효과")}
      ${button("guide", "이용 안내" + icon("arrow"), "setting")}
      ${!atTitle ? button("title", "첫 화면으로" + icon("arrow"), "setting") : ""}
      ${state.phase !== "title" ? button("reset", "처음부터 다시 시작" + icon("replay"), "setting") : ""}
      <p class="muted">${storage.available ? "진행 상황은 자동으로 저장됩니다." : "이 창을 닫으면 진행 상황이 사라집니다."}</p></div>`
    );
  }
  function resetPanel() {
    return (
      head("새 근무", "처음부터 다시 시작", "replay") +
      `<div class="padded"><p>현재 근무에서 찾은 단서는 사라집니다. 이미 본 결말은 기록에 남습니다.</p>
      <div class="row">${button("close", "취소", "soft")}${button("restart", "처음부터 시작", "primary")}</div></div>`
    );
  }

  function close() {
    clearTimeout(signalTimer);
    instruments.stopTape();
    sound?.stopVoice();
    const previous = panel;
    panel = "";
    if (modal.open) modal.close();
    modal.innerHTML = "";
    if (previous && !atTitle && state.phase === "desk") game.innerHTML = deskScreen();
    if (returnTo) game.querySelector(`[data-act="${returnTo}"]`)?.focus({ preventScroll: true });
    returnTo = "";
  }
  function show(name, focus) {
    if (panel !== name) {
      instruments.stopTape();
      clearTimeout(signalTimer);
      sound?.stopVoice();
    }
    if (!panel) returnTo = document.activeElement?.dataset.act;
    panel = name;
    modal.dataset.view = name;
    modal.innerHTML = name.startsWith("ending-")
      ? head("관제 기록", "결말 다시 보기", "film") + archive.epilogue(name.slice(7), true)
      : panels[name]();
    if (name === "camera") instruments.updateCamera();
    if (name === "radio") instruments.updateDial();
    if (name === "console") signals.updateConsole();
    if (name === "ticket") drawTicket($("#ticket"));
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    const target = focus && modal.querySelector(`[data-act="${focus}"]`);
    (target || modal.querySelector("button")).focus({ preventScroll: true });
  }

  function handle(action, btn) {
    sound?.activate(prefs.sound);
    if (action !== "sound") sound?.click();
    if (Object.hasOwn(actions, action)) return actions[action](btn);
    if (action.startsWith("page-")) return instruments.page(Number(action.slice(5)));
    if (action.startsWith("cam-")) return instruments.switchCamera(Number(action.slice(4)));
    if (action.startsWith("photo-")) return archive.selectPhoto(Number(action.slice(6)));
    if (action.startsWith("hear-")) return sound?.say(action.slice(5));
    if (action.startsWith("ending-")) return show(action);
    switch (action) {
      case "start":
      case "restart":
      case "rewind":
      case "next":
        close();
        atTitle = false;
        signals.reset();
        apply(action);
        render();
        if (["midnight", "return"].includes(state.phase)) sound?.say(state.phase);
        return;
      case "title":
        close();
        atTitle = true;
        return render();
      case "repeat":
        return sound?.say(state.phase);
      case "close":
        return close();
      case "sound":
      case "motion":
        storage.toggle(action);
        tools();
        sound?.activate(prefs.sound);
        if (panel === "settings") show("settings", action);
        else toolbar.querySelector('[data-act="sound"]').focus();
        return;
      case "fullscreen":
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => toast("이 창에서는 전체 화면을 사용할 수 없습니다."));
        return;
      case "hint":
        hint = 0;
        return show("hint");
      case "more":
        hint = 1;
        return show("hint");
      case "dispatch":
        if (modal.classList.contains("pull")) return;
        signals.dispatch();
        modal.classList.add("pull");
        sound?.lever();
        signalTimer = setTimeout(
          () => {
            modal.classList.remove("pull");
            close();
            render();
          },
          prefs.motion ? 900 : 0
        );
        return;
      default:
        if (Object.hasOwn(panels, action)) show(action);
    }
  }
  modal.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || modal.classList.contains("pull")) return;
    const knob = event.target.closest(".knob");
    if (knob) return instruments.turnKnob(event, knob);
    const lever = event.target.closest(".lever");
    if (lever) signals.pullLever(event, lever, () => handle("dispatch"));
  });
  document.addEventListener("click", (ev) => {
    if (modal.classList.contains("pull")) return;
    const btn = ev.target.closest("button[data-act]");
    if (btn && !btn.disabled) return handle(btn.dataset.act, btn);
    if (ev.target === modal) {
      const rect = modal.getBoundingClientRect();
      if (
        ev.clientX < rect.left ||
        ev.clientX > rect.right ||
        ev.clientY < rect.top ||
        ev.clientY > rect.bottom
      )
        close();
    }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "seek") instruments.scrub(ev.target.valueAsNumber);
    if (ev.target.id === "dial") instruments.tune(ev.target.valueAsNumber);
  });
  modal.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    if (!modal.classList.contains("pull")) close();
  });
  document.addEventListener("fullscreenchange", tools);
  storage.onMotionChange(() => {
    document.body.classList.toggle("still", !prefs.motion);
    if (panel === "settings") show("settings", "motion");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) instruments.stopTape();
    sound?.suspend(document.hidden);
  });
  render();
})();
