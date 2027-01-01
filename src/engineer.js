"use strict";

(() => {
  const $ = (selector) => document.querySelector(selector);
  const scene = $("#episode");
  const rail = $("#rail");
  // A media element moved from the portable template needs its active document.
  if (window.bundledAudio) rail.load();
  const sound = window.CabinSound;
  const key = "yeonmu.engineer.v1";
  const settingsKey = "yeonmu.preferences.v1";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const moving = () => options.motion ?? !motion.matches;
  const audible = () => options.sound ?? true;
  const btn = (act, text, cls = "soft", props = "") =>
    `<button type="button" data-do="${act}" class="${cls}" ${props}>${text}</button>`;
  const records = () => Object.entries(Rail.routes).map(([id, info]) =>
    `<span>${info.label}　${state.best[id] === null ? "미운행" : state.best[id].toFixed(2) + " m"}</span>`).join("");
  const times = { arrival: "07", boarding: "07", drive: "11", letter: "13", radio: "13", relay: "09" };
  function read(name) {
    try { return localStorage.getItem(name); }
    catch { $("#unsaved").hidden = false; return null; }
  }
  function write(name, data) {
    try { localStorage.setItem(name, JSON.stringify(data)); }
    catch { $("#unsaved").hidden = false; }
  }
  const state = Rail.restore(read(key));
  const options = {};
  try {
    const preferences = JSON.parse(read(settingsKey));
    for (const k of ["motion", "sound"]) {
      if (typeof preferences?.[k] === "boolean") options[k] = preferences[k];
    }
  } catch { /* Keep the system defaults. */ }
  let active = false;
  let run;
  let command;
  let paused;
  let lastFrame;
  let request;
  let draw;
  let lastDraw;
  let boardingNote = "";
  let selected = -1;

  function save() {
    const latest = Rail.restore(read(key));
    for (const id of Object.keys(Rail.routes)) {
      if (latest.best[id] !== null) state.best[id] = Math.min(state.best[id] ?? Infinity, latest.best[id]);
    }
    write(key, state);
  }
  function optionsUI() {
    $("#audio").textContent = audible() ? "소리 켬" : "소리 끔";
    $("#motion").textContent = moving() ? "효과 켬" : "효과 끔";
    $("#audio").setAttribute("aria-pressed", audible());
    $("#motion").setAttribute("aria-pressed", moving());
    document.body.classList.toggle("still", !moving());
    if (draw) draw(run, performance.now(), !moving());
  }
  function go(stage) {
    state.stage = stage;
    state.journey = null;
    state.offset = null;
    save();
    show();
    scene.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function show() {
    cancelAnimationFrame(request);
    draw = undefined;
    rail.pause();
    const stage = state.stage === "stopped" ? "drive" : state.stage;
    document.body.dataset.stage = stage;
    $("#time").textContent = "00:" + times[stage];
    sound.scene(stage === "letter" ? "ending" : "desk");
    scene.innerHTML = ({ arrival, boarding, relay, drive, radio, letter })[stage]();
    if (stage === "drive") beginDrive();
    if (stage === "radio") align();
  }
  function arrival() {
    return `<section class="arrival">
      <div class="kicker">외전 <i></i> 1985. 08. 24.</div>
      <h1>기관사의 밤</h1>
      <p>나는 713호 기관사 한수진이다.<br>물이 선로 위로 차오를 때 역장이 뛰어왔다.</p>
      <blockquote>“서른둘입니다. 한 사람도 떨어뜨리지 말고 태워 주시오.”</blockquote>
      ${btn("board", "승차 명부 펼치기　→", "primary begin")}
      </section>`;
  }

  const notes = [
    "“실내화 가방은 안 가져가도 돼요?” 아이가 고무줄로 묶은 신발을 들어 보였다.",
    "쌀가마를 두고 왔다던 할아버지가 주머니에서 주먹밥 여섯 개를 꺼냈다.",
    "“우편낭이 좀 젖었어요.” 집배원이 비닐을 걷었다. 맨 위 편지의 수신인은 서은하.",
    "마지막 버스를 몰던 기사가 승차권 뒷면에 집 전화번호를 적어 아이에게 건넸다.",
    "회관 총무가 인원수를 셌다. “우린 다 왔어. 근데 역장 양반은?”",
    "약사가 들고 온 수건은 세 장뿐이었다. 셋 다 반으로 찢어 옆 사람에게 나눠 주었다.",
  ];
  function boarding() {
    const seats = state.seats;
    const loads = Rail.loads(seats);
    const total = loads.reduce((a, b) => a + b, 0);
    const done = Rail.boarded(seats);
    return `<section class="instrument roster">
      <div class="instrument-head"><div><p>구 승강장　/　대피 열차</p><h1>승차 명부</h1></div>
      <strong>${total} <small>/ 32명</small></strong></div>
      <p>일행을 고르고 빈자리가 충분한 객차를 누르세요. 같은 일행은 함께 탑니다.</p>
      <div class="manifest">
        <div class="stubs">${Rail.groups.map((g, i) => btn("group-" + i,
          `<b>${g.label}</b> <span>${g.size}명</span><em>${seats[i] < 0 ? "대기" : (seats[i] + 1) + "호차"}</em>`,
          "stub" + (seats[i] < 0 ? "" : " checked"), `aria-pressed="${selected === i}"`)).join("")}</div>
        <div class="cars">${Rail.capacity.map((n, c) => btn("car-" + c,
          `<span class="car-label">${c + 1}호차 <small>${loads[c]} / ${n}명</small></span>
          <span class="windows" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < loads[c] ? "filled" : ""}"></i>`).join("")}</span>
          <span class="inside">${Rail.groups.filter((_, i) => seats[i] === c).map(g => g.label).join(" · ") || "빈 객차"}</span>`, "car")).join("")}
        </div>
      </div>
      <div class="line" role="status">${boardingNote || "“약국 앞 세 사람까지 꼭 챙겨 주시오.”"}</div>
      <div class="row">
      ${btn("remove", "내리기", "soft", selected < 0 || seats[selected] < 0 ? "disabled" : "")}
      ${btn("hint", "힌트", "text-btn")}
      ${btn("relay", "우회로 찾기　→", "primary", done ? "" : "disabled")}</div>
    </section>`;
  }
  function place(action, value) {
    if (action === "group") {
      selected = value;
      const group = Rail.groups[value];
      boardingNote = `${group.label} 일행 ${group.size}명 · ${state.seats[value] < 0 ? "탈 객차를 고르세요." : "다른 객차를 고르거나 내릴 수 있습니다."}`;
    } else if (selected === -1) {
      boardingNote = "먼저 승차권에서 일행을 고르세요.";
    } else {
      const next = Rail.seat(state.seats, selected, value);
      if (next === state.seats) {
        boardingNote = "빈자리가 부족합니다. 다른 객차를 고르거나 먼저 탄 일행을 내리세요.";
      } else {
        state.seats = next;
        save();
        boardingNote = value < 0 ? "일행이 승강장으로 돌아왔습니다." : notes[selected];
        selected = -1;
        sound.confirm();
      }
    }
    scene.innerHTML = boarding();
    const nextGroup = state.seats.indexOf(-1);
    const focus = selected >= 0 ? "group-" + selected : nextGroup >= 0 ? "group-" + nextGroup : "relay";
    $(`[data-do="${focus}"]`).focus({ preventScroll: true });
  }

  const directions = ["위", "오른쪽", "아래", "왼쪽"];
  function relay() {
    const { path, route } = Rail.trace(state.tiles);
    const tile = (i, x, y) => {
      const fixed = i < 0;
      const connected = path.includes(i);
      const ports = fixed ? [1, 3] : Rail.ports(state.tiles, i);
      const angle = fixed ? 0 : 90 * state.tiles[i];
      const d = fixed || Rail.straight(i) ? "M0 50 H100" : "M50 0 A50 50 0 0 0 100 50";
      const css = `grid-column:${x + 1};grid-row:${y + 1}`;
      const block = `<svg viewBox="0 0 100 100" aria-hidden="true">
        <g transform="rotate(${angle} 50 50)" fill="none">
        <path d="${d}" stroke="#060e11" stroke-width="18"/>
        <path d="${d}" stroke="currentColor" stroke-width="10"/>
        <path d="${d}" stroke="#111b21" stroke-width="4"/></g></svg>`;
      const cls = "tile" + (connected ? " live-rail" : "");
      if (fixed) return `<div class="${cls}" style="${css}">${block}<span>${i === -1 ? "연무" : "터널"}</span></div>`;
      const label = `${y + 1}행 ${x}열, ${ports.map(p => directions[p]).join(" · ")} 연결${connected ? ", 통전" : ""}`;
      return btn("tile-" + i, block, cls, `style="${css}" aria-label="${label}"`);
    };
    return `<section class="instrument relay">
      <div class="instrument-head"><div><p>폐색기　/　본선 침수</p><h1>우회 선로</h1></div><span class="lamp">${route ? "개통" : "불통"}</span></div>
      <p>조각을 눌러 돌리세요. 연무역에서 터널까지 위나 아래로 한 길만 이으면 됩니다.</p>
      <div class="circuit">
        ${tile(-1, 0, 1)}${tile(-2, 5, 1)}
        ${Rail.positions.map(([x, y], i) => tile(i, x, y)).join("")}
        <span class="blocked">× 침수</span>
        <span class="detour top">산길<br>364 m</span><span class="detour bottom">강변<br>438 m</span>
      </div>
      <div class="line" role="status">${route ? (route === "mountain" ? "산길 개통 · 오르막이라 금방 속도가 줄어듭니다." : "강변 개통 · 젖은 철교에서는 제동 거리가 깁니다.") :
        "불이 들어온 곳까지 선로가 이어졌습니다. 양 끝의 굽은 조각부터 맞춰 보세요."}</div>
      <div class="row">${btn("board", "명부", "text-btn")}${btn("hint", "힌트", "soft")}
      ${btn("drive", route ? Rail.routes[route].label + " 출발　→" : "출발 대기", "primary", route ? "" : "disabled")}</div>
    </section>`;
  }

  const commands = { power: "가속", coast: "타행", brake: "제동", assist: "자동 정차" };
  function gauge() {
    const ticks = Array.from({ length: 61 }, (_, i) => {
      const degrees = i * 4 - 120;
      const big = i % 10 === 0;
      return `<g transform="rotate(${degrees})">
        <path d="M0 -88 V${big ? -76 : -82}" stroke="#311d13" stroke-width="${big ? 2.2 : 1.2}"/>
        ${big ? `<text transform="translate(0 -63) rotate(${-degrees})" y="5">${i}</text>` : ""}</g>`;
    });
    return `<svg class="speedometer" aria-hidden="true" viewBox="0 0 196 170" preserveAspectRatio="none">
      <defs><radialGradient id="brass" cx=".52" cy=".66" r=".64">
        <stop stop-color="#ffda94"/><stop offset=".72" stop-color="#f0aa57"/><stop offset="1" stop-color="#71401a"/>
      </radialGradient></defs>
      <path fill="url(#brass)" stroke="#58300f" stroke-width="3" d="M12 164 A96 108 0 1 1 184 164 Q180 168 171 168 H25 Q15 168 12 164"/>
      <g transform="translate(98 114)" text-anchor="middle" fill="#341c0c">
        ${ticks.join("")}
        <text y="-25" style="font-size:10px">km/h</text>
        <path id="hand" d="M-3 16 L-2 -58 L0 -85 L2 -58 L3 16Z" fill="#280e0a"/>
        <circle r="9" fill="#3c2518"/><circle r="5" fill="#7d4d28"/>
      </g></svg>`;
  }
  function drive() {
    const route = Rail.routes[state.route];
    return `<section class="drive">
      <h1 class="sr-only">${route.label} 운전실</h1>
      <div class="glass ${state.route}"><canvas id="view" aria-hidden="true"></canvas></div>
      ${gauge()}
      <div class="rail-info">
        <b>${route.label}　${route.length} m</b>
        <span>정차 오차 ±${Rail.tolerance} m</span>
        ${btn("pause", "일시 정지", "soft")}
      </div>
      <div class="readouts">
        <div><span>속도</span><b id="velocity"></b> km/h</div>
        <div><span>남은 거리</span><b id="distance"></b> m</div>
        <div><span>제동까지</span><b id="margin"></b> m</div>
        <div class="progress"><i></i></div>
      </div>
      <div class="pedals">
        <div id="instruction" role="status"></div>
        <div class="switches">${Object.entries(commands).map(([value, label], i) =>
          btn(value, `<kbd>${i + 1}</kbd>${label}`, "notch")).join("")}</div>
        <div class="foot">${btn("routes", "선로로", "text-btn")}${btn("retry", "다시 운전", "text-btn")}</div>
      </div>
      <section id="result" class="instrument" hidden tabindex="-1"></section>
    </section>`;
  }
  function beginDrive() {
    run = Rail.depart(state.route);
    if (state.stage === "stopped") {
      run.at = run.target + state.offset;
      run.result = "stopped";
    }
    command = state.journey?.command ?? "coast";
    paused = Boolean(state.journey);
    if (paused) {
      run.at = state.journey.at;
      run.speed = state.journey.speed;
      $('[data-do="pause"]').textContent = "운전 재개";
      $(`[data-do="${command}"]`).setAttribute("aria-pressed", "true");
    }
    draw = trackView($("#view"), state.route);
    lastFrame = lastDraw = performance.now();
    draw(run, lastFrame, !moving());
    updateDrive();
    if (run.result) return finishDrive();
    if (!paused) request = requestAnimationFrame(frame);
  }
  function syncRail() {
    if (!audible() || !active || document.hidden || !draw || paused || run.result ||
        (!run.speed && !["power", "assist"].includes(command))) {
      rail.pause();
      return;
    }
    rail.volume = .08 + run.speed * .03;
    rail.playbackRate = .65 + run.speed * .037;
    if (rail.paused) rail.play().catch(() => {});
  }
  function updateDrive() {
    const margin = Rail.margin(run);
    $("#hand").setAttribute("transform", `rotate(${run.speed * 14.4 - 120})`);
    $("#velocity").textContent = (run.speed * 3.6).toFixed(1);
    $("#distance").textContent = (run.target - run.at).toFixed(1);
    $("#margin").textContent = Math.max(0, margin).toFixed(1);
    $(".progress i").style.width = Math.min(100, run.at / run.target * 100) + "%";
    const braking = margin <= Rail.tolerance;
    $(".readouts").classList.toggle("urgent", braking && command !== "brake" && command !== "assist");
    const tip = paused ? "일시 정지 · 계속하려면 ‘운전 재개’를 누르세요." :
      command === "assist" ? "자동 정차 중 · 다른 손잡이를 누르면 직접 운전합니다." :
      !run.speed ? "가속으로 출발하세요. 제동까지 0 m가 되면 제동을 누르세요." :
      margin < -Rail.tolerance ? "정차 범위를 지났습니다. 다시 운전할 수 있습니다." :
      command === "brake" ? (braking ? "제동 중 · 열차가 멈출 때까지 기다리세요." : "제동이 이릅니다. 다시 가속할 수 있습니다.") :
      braking ? "지금 제동을 누르세요!" :
      margin <= 45 ? "곧 제동 구간입니다. 0 m에 맞춰 제동하세요." :
      command === "coast" ? "타행 중 · 동력 없이 달립니다." : "가속 중 · 제동까지 남은 거리를 확인하세요.";
    if ($("#instruction").textContent !== tip) $("#instruction").textContent = tip;
    syncRail();
  }
  function frame(now) {
    if (paused || run.result || !draw) return;
    const before = Rail.margin(run);
    run = Rail.tick(run, command, (now - lastFrame) / 1000);
    lastFrame = now;
    if (before > Rail.tolerance && Rail.margin(run) <= Rail.tolerance) sound.pulse(true);
    if (now - lastDraw >= 32 || run.result) {
      if (moving()) draw(run, now, false);
      updateDrive();
      lastDraw = now;
    }
    if (!run.result) request = requestAnimationFrame(frame);
    else finishDrive();
  }
  function finishDrive() {
    const success = run.result === "stopped";
    const error = Math.abs(run.at - run.target);
    if (!success && state.journey) {
      state.journey = null;
      save();
    }
    if (success && state.stage !== "stopped") {
      sound.confirm();
      state.stage = "stopped";
      state.journey = null;
      state.offset = run.at - run.target;
      state.best[state.route] = Math.min(error, state.best[state.route] ?? Infinity);
      save();
    }
    const box = $("#result");
    box.innerHTML = `<p class="kicker">${Rail.routes[run.route].label}　/　터널 앞 신호기</p>
      <h2>${success ? "정차 완료" : "정차 지점 통과"}</h2>
      <p>${success ? `정차 오차 ${error.toFixed(2)} m　·　승객 32명 무사` : "‘제동까지’가 0 m에 닿기 직전에 제동을 누르세요. 자동 정차를 써도 됩니다."}</p>
      <div class="row">${btn("routes", "선로로", "soft")}
      ${btn("retry", "다시 운전", success ? "soft" : "primary")}
      ${success ? btn("radio", "무전 연결　→", "primary") : ""}</div>`;
    box.hidden = false;
    $(".pedals").remove();
    $('[data-do="pause"]').hidden = true;
    box.focus({ preventScroll: true });
  }
  function pause(value) {
    if (!draw || run.result || paused === value) return;
    paused = value;
    cancelAnimationFrame(request);
    if (!paused) {
      lastFrame = performance.now();
      request = requestAnimationFrame(frame);
    } else if (run.at > 0) {
      state.journey = { at: run.at, command, speed: run.speed };
      save();
    }
    $('[data-do="pause"]').textContent = paused ? "운전 재개" : "일시 정지";
    updateDrive();
  }
  function handleCommand(next) {
    if (run.result) return;
    command = next;
    pause(false);
    for (const button of document.querySelectorAll(".notch")) {
      button.setAttribute("aria-pressed", button.dataset.do === next);
    }
    updateDrive();
  }

  function radio() {
    const dial = (id, label, value, min, max) => `<div class="dial">
      <label for="${id}">${label} <output id="${id}-value">${value}</output></label>
      ${btn(id + "-less", "−", "soft", `aria-label="${label} 줄이기"`)}
      <input type="range" id="${id}" min="${min}" max="${max}" value="${value}">
      ${btn(id + "-more", "+", "soft", `aria-label="${label} 늘리기"`)}</div>`;
    return `<section class="instrument transmission">
      <div class="instrument-head"><div><p>터널 입구　/　송신기</p><h1>열세 번째 분</h1></div><span class="lamp">04</span></div>
      <p>“기관사님, 역장님 자리가 비었어요.”<br>관제실에 알려야 한다. 주황색 송신 파형을 초록색 수신 파형에 겹쳐 보자.</p>
      <div class="oscilloscope">
        <svg viewBox="0 0 640 160" aria-hidden="true">
        <polyline id="incoming"/><polyline id="outgoing"/></svg>
        <span>수신 · 연무</span><span>송신 · 713</span>
      </div>
      ${dial("count", "물결 수", state.count, 2, 6)}${dial("phase", "위상", state.phase, 0, 7)}
      <div class="line" role="status"></div>
      <div class="row">${btn("send", "긴급 무전 송신　→", "primary", "disabled")}</div>
    </section>`;
  }
  function align() {
    const count = $("#count").valueAsNumber;
    const phase = $("#phase").valueAsNumber;
    if (count !== state.count || phase !== state.phase) {
      state.count = count;
      state.phase = phase;
      save();
    }
    const wave = Rail.carrier(state.route, count, phase);
    for (const id of ["incoming", "outgoing"]) {
      const points = wave[id].map((amplitude, i) => (2 * i) + "," + (80 - amplitude * 58).toFixed(1));
      $("#" + id).setAttribute("points", points.join(" "));
    }
    $("#count-value").textContent = count;
    $("#phase-value").textContent = phase;
    $(".line").textContent = wave.feedback;
    $('[data-do="send"]').disabled = !wave.aligned;
    $(".oscilloscope").classList.toggle("locked", wave.aligned);
    sound.tune(wave.aligned ? 0 : 3);
  }
  function letter() {
    const mountain = state.route === "mountain";
    return `<section class="instrument letter">
      <p class="kicker">1985. 08. 24. <i></i> 00:13　송신</p>
      <h1>서른세 번째 사람</h1>
      <blockquote>“관제실, 지금 당장 선로를 바꿔 주세요! 구 승강장에 아직 사람이 있어요.”</blockquote>
      <p>${mountain ? "산을 돌아오는 내내 마지막 줄이 마음에 걸렸다. 승차 인원은 서른둘. 그런데 역장이 적어 준 종이 뒷면에 한 줄이 더 있었다." :
        "철교 위에서 집배원이 내게 종이 한 장을 건넸다. 역장이 딸에게 보내려다 우표 살 돈이 없어 도로 가져갔던 엽서였다."}</p>
      <p class="postscript">${mountain ? "‘아이한테 오늘만은 꼭 마중 나간다고 했는데.’" :
        "‘은하야, 아빠가 늦으면 노란 우산부터 찾아. 멀리서도 금방 알아볼 수 있을 거야.’"}</p>
      <p>잡음 사이로 젊은 여자의 목소리가 들렸다. “여기 연무 신호소, 당직자 서은하입니다.”</p>
      <div class="records"><small>최소 정차 오차</small>${records()}</div>
      <div class="row">${btn("listen", "다시 듣기", "soft")}${btn("routes", "다른 길로", "soft")}
      <a class="primary" href="index.html">관제실로　→</a></div>
      ${btn("again", "외전 처음부터", "text-btn")}
    </section>`;
  }

  function action(name) {
    const [type, suffix] = name.split("-");
    const i = Number(suffix);
    if (Object.hasOwn(commands, name)) return handleCommand(name);
    switch (type) {
      case "board":
        selected = -1;
        boardingNote = "";
        state.route = null;
        return go("boarding");
      case "group":
      case "car": return place(type, i);
      case "remove": return place("car", -1);
      case "hint":
        $(".line").textContent = state.stage === "boarding"
          ? "1호차에 6명씩 두 일행을 태우고, 나머지는 7명과 3명, 5명과 5명으로 묶으세요."
          : "산길은 왼쪽에서 위로 꺾고 맨 윗줄을 ‘╭ ─ ─ ╮’ 모양으로 맞춘 뒤 오른쪽으로 나가세요. 강변은 반대입니다.";
        return;
      case "routes":
      case "relay":
        if (!Rail.boarded(state.seats)) return;
        state.route = null;
        return go("relay");
      case "tile":
        state.tiles = Rail.rotate(state.tiles, i);
        save();
        scene.innerHTML = relay();
        $(`[data-do="${name}"]`).focus({ preventScroll: true });
        if (Rail.trace(state.tiles).route) sound.confirm();
        return;
      case "drive":
      case "retry":
        state.route = Rail.trace(state.tiles).route;
        if (state.route) go("drive");
        return;
      case "pause": return pause(!paused);
      case "radio":
        if (run.result !== "stopped") return;
        state.count = 2;
        state.phase = 0;
        return go("radio");
      case "count":
      case "phase":
        if (suffix === "less") $("#" + type).stepDown();
        else $("#" + type).stepUp();
        return align();
      case "send":
        if (!Rail.carrier(state.route, state.count, state.phase).aligned) return;
        go("letter");
        sound.say("return");
        return;
      case "listen": return sound.say("return");
      case "again":
        Object.assign(state, Rail.fresh(), { best: state.best });
        go("arrival");
    }
  }

  function enableAudio() {
    active = true;
    sound.activate(audible());
    syncRail();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (button.id === "audio" || button.id === "motion") {
      if (button.id === "audio") options.sound = !audible();
      else options.motion = !moving();
      optionsUI();
      write(settingsKey, options);
      enableAudio();
      return;
    }
    enableAudio();
    sound.click();
    action(button.dataset.do);
  });
  scene.addEventListener("input", (event) => {
    if (state.stage === "radio" && event.target.type === "range") {
      enableAudio();
      align();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!draw || run.result || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.key === "Escape") return pause(!paused);
    if (!/^[1-4]$/.test(event.key)) return;
    event.preventDefault();
    enableAudio();
    handleCommand(Object.keys(commands)[Number(event.key) - 1]);
  });
  motion.addEventListener("change", optionsUI);
  window.addEventListener("pagehide", () => pause(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause(true);
    sound.suspend(document.hidden);
    syncRail();
  });
  optionsUI();
  show();
})();
