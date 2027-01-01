"use strict";

function mountDrive({ $, btn, prefs, save, scene, sound, state }) {
  const rail = $("#rail");
  // A media element moved from the portable template needs its active document.
  if (window.bundledAudio && !rail.currentSrc) rail.load();
  const commands = { power: "가속", coast: "타행", brake: "제동", assist: "자동 정차" };
  let run = Rail.depart(state.route);
  let command = state.journey?.command ?? "coast";
  let paused = Boolean(state.journey);
  let request;

  scene.innerHTML = drive();
  const draw = trackView($("#view"), state.route);
  let lastFrame = performance.now();
  let lastDraw = lastFrame;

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
        <div class="switches">${Object.entries(commands)
          .map(([value, label], i) => btn(value, `<kbd>${i + 1}</kbd>${label}`, "notch"))
          .join("")}</div>
        <div class="foot">${btn("routes", "선로로", "text-btn")}${btn("retry", "다시 운전", "text-btn")}</div>
      </div>
      <section id="result" class="instrument" hidden tabindex="-1"></section>
    </section>`;
  }
  function beginDrive() {
    if (state.stage === "stopped") {
      run.at = run.target + state.offset;
      run.result = "stopped";
    }
    if (paused) {
      run.at = state.journey.at;
      run.speed = state.journey.speed;
      $('[data-do="pause"]').textContent = "운전 재개";
      $(`[data-do="${command}"]`).setAttribute("aria-pressed", "true");
    }
    draw(run, lastFrame, !prefs.motion);
    updateDrive();
    if (run.result) return finishDrive();
    if (!paused) request = requestAnimationFrame(frame);
  }
  function syncRail() {
    if (
      !prefs.sound ||
      document.hidden ||
      paused ||
      run.result ||
      (!run.speed && !["power", "assist"].includes(command))
    ) {
      rail.pause();
      return;
    }
    rail.volume = 0.08 + run.speed * 0.03;
    rail.playbackRate = 0.65 + run.speed * 0.037;
    if (rail.paused) rail.play().catch(() => {});
  }
  function instruction(margin, braking) {
    if (paused) return "일시 정지 · 계속하려면 ‘운전 재개’를 누르세요.";
    if (command === "assist") return "자동 정차 중 · 다른 손잡이를 누르면 직접 운전합니다.";
    if (!run.speed) return "가속으로 출발하세요. 제동까지 0 m가 되면 제동을 누르세요.";
    if (margin < -Rail.tolerance) return "정차 범위를 지났습니다. 다시 운전할 수 있습니다.";
    if (command === "brake") {
      return braking
        ? "제동 중 · 열차가 멈출 때까지 기다리세요."
        : "제동이 이릅니다. 다시 가속할 수 있습니다.";
    }
    if (braking) return "지금 제동을 누르세요!";
    if (margin <= 45) return "곧 제동 구간입니다. 0 m에 맞춰 제동하세요.";
    return command === "coast"
      ? "타행 중 · 동력 없이 달립니다."
      : "가속 중 · 제동까지 남은 거리를 확인하세요.";
  }
  function updateDrive() {
    const margin = Rail.margin(run);
    $("#hand").setAttribute("transform", `rotate(${run.speed * 14.4 - 120})`);
    $("#velocity").textContent = (run.speed * 3.6).toFixed(1);
    $("#distance").textContent = (run.target - run.at).toFixed(1);
    $("#margin").textContent = Math.max(0, margin).toFixed(1);
    $(".progress i").style.width = Math.min(100, (run.at / run.target) * 100) + "%";
    const braking = margin <= Rail.tolerance;
    $(".readouts").classList.toggle(
      "urgent",
      braking && command !== "brake" && command !== "assist"
    );
    const tip = instruction(margin, braking);
    if ($("#instruction").textContent !== tip) $("#instruction").textContent = tip;
    syncRail();
  }
  function frame(now) {
    if (paused || run.result) return;
    const before = Rail.margin(run);
    run = Rail.tick(run, command, (now - lastFrame) / 1000);
    lastFrame = now;
    if (before > Rail.tolerance && Rail.margin(run) <= Rail.tolerance) sound.pulse(true);
    if (now - lastDraw >= 32 || run.result) {
      if (prefs.motion) draw(run, now, false);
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
    if (run.result || paused === value) return;
    paused = value;
    cancelAnimationFrame(request);
    if (!paused) {
      lastFrame = performance.now();
      request = requestAnimationFrame(frame);
    } else {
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

  function onKeyDown(event) {
    if (run.result || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.key === "Escape") return pause(!paused);
    if (!/^[1-4]$/.test(event.key)) return;
    event.preventDefault();
    sound.activate(prefs.sound);
    handleCommand(Object.keys(commands)[Number(event.key) - 1]);
  }
  function handle(name) {
    if (name === "pause") pause(!paused);
    else if (Object.hasOwn(commands, name)) handleCommand(name);
    else return false;
    return true;
  }
  function dispose() {
    cancelAnimationFrame(request);
    rail.pause();
    document.removeEventListener("keydown", onKeyDown);
  }

  document.addEventListener("keydown", onKeyDown);
  beginDrive();
  return {
    dispose,
    handle,
    pause,
    syncRail,
    redraw() {
      draw(run, performance.now(), !prefs.motion);
    },
  };
}
