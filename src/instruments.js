"use strict";

function createInstruments({ apply, modal, show, sound, state }) {
  const { $, button, head, icon, patternText, tool } = DeskUI;
  const { calls } = Story;
  const minute = (m) => "00:" + String(m).padStart(2, "0");
  let bookPage = 0;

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
    return (
      head("기록  01", "운행 일지", "book") +
      `<div class="book-tabs">${["오늘", "수해 기록", "주파수표"]
        .map((label, i) =>
          button(
            "page-" + i,
            label,
            i === bookPage ? "selected" : "",
            `aria-pressed="${i === bookPage}"`
          )
        )
        .join("")}</div>
      <div class="paper">${pages[bookPage]}</div>
      <footer class="panel-footer">${button("page-" + (bookPage - 1), icon("back") + "이전", "text-btn", bookPage === 0 ? "disabled" : "")}
      <small>0${bookPage + 1} / 03</small>
      ${
        bookPage === 2
          ? button("radio", "무전기 열기" + icon("arrow"), "primary")
          : bookPage === 1
            ? button("camera", "감시 화면 열기" + icon("arrow"), "primary")
            : button("page-1", "수해 기록" + icon("arrow"), "primary")
      }</footer>`
    );
  }

  function camera() {
    return (
      head("VHS  /  02", "감시 화면", "tv") +
      `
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
      </div>`
    );
  }
  let tapeTimer;
  function stopTape() {
    clearInterval(tapeTimer);
    tapeTimer = undefined;
    const btn = $('[data-act="play-tape"]');
    if (btn) btn.innerHTML = icon("play") + "자동 재생";
  }
  function updateCamera() {
    const found = Shift.isWitnessFrame(state);
    const train = state.camera === 1 && state.minute === 0;
    const stamp = (found ? "85" : "98") + ".08.24　" + minute(state.minute);
    const scene = found
      ? "witness"
      : train
        ? "departure"
        : state.camera === 1
          ? "platform"
          : "abandoned";
    const desc = found
      ? "노란 우산 아래 역장이 손전등을 흔든다."
      : train
        ? "713호가 본선을 빠져나가고 있다."
        : state.camera === 1
          ? "막차가 떠난 뒤 텅 빈 승강장이다."
          : "빗소리만 들린다. 낡은 승강장에 불이 켜져 있다.";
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
    $("#description").innerHTML =
      desc + (found ? `<strong>불빛 순서　${patternText(Shift.signal)}</strong>` : "");
    modal.querySelector('[data-act="radio"]').hidden = !state.frame;
    $('[data-act="freeze"]').innerHTML =
      state.frame && found ? icon("check") + "포착 완료" : icon("pause") + "화면 포착";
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
      if (state.minute >= 13 || Shift.isWitnessFrame(state)) stopTape();
    }, 950);
  }

  function radio() {
    return (
      head("VHF  /  04", "무전기", "radio") +
      `<div class="radio-body">
      <div class="receiver">
        <div class="receiver-top"><span>연무 통신기　·　수신</span><span class="strength" aria-hidden="true">${"<i></i>".repeat(7)}</span></div>
        <output id="frequency" for="dial"></output>
        <div class="dial-scale"><div class="needle"></div>
        <div class="dial-labels">${[144, 146, 148, 150, 152, 154, 156].map((n) => `<span>${n}</span>`).join("")}</div>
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
      </div></div>`
    );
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
    document
      .querySelectorAll(".strength i")
      .forEach((el, i) => el.classList.toggle("lit", i < bars));
    $('[data-act="down"]').disabled = d === 1440;
    $('[data-act="up"]').disabled = d === 1560;
    modal.querySelector('[data-act="console"]').hidden = !state.voice;
    $("#reception").innerHTML = family
      ? "<strong>1985. 07. 24.　16:08</strong> 익숙한 목소리가 내 이름을 부른다."
      : !state.frame
        ? "비상망을 연결하려면 감시 화면에서 발신자를 포착해야 한다."
        : !distance
          ? "<strong>채널 04 연결됨</strong> 무전을 수신할 수 있다."
          : "비상망 채널 04 · " +
            (distance > 8
              ? "잡음만 들린다. 주파수표를 확인하자."
              : "누군가의 목소리가 들린다. 조금 더 맞춰 보자.");
  }
  function signalDistance(dial) {
    const primary = Math.abs(dial - Shift.frequency);
    return state.linked ? Math.min(primary, Math.abs(dial - Shift.familyFrequency)) : primary;
  }
  function turnKnob(event, knob) {
    const box = knob.getBoundingClientRect();
    const pointer = event.pointerId;
    const angle = (e) =>
      (Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) *
        180) /
      Math.PI;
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
      $("#reception").innerHTML =
        `<strong>${call.origin}</strong> “${call.text}”<p>${call.note}</p>`;
      sound?.say(id);
    } else if (state.dial === 1480) {
      $("#reception").textContent =
        "본선 관제 · 713호는 0시 정각에 통과했습니다. 오늘 운행은 모두 끝났습니다.";
    } else if (state.dial === 1505) {
      $("#reception").textContent =
        "보선반 · 구 승강장 쪽 선로에 녹이 다 벗겨졌어요. 오늘 열차가 지나갔습니까?";
    } else if (state.dial === 1550) {
      $("#reception").textContent =
        "차량 기지 · 오늘 713호는 입고됐습니다. 지금 운전실에는 아무도 없습니다.";
    } else {
      sound?.tune(60);
      $("#reception").textContent = !state.frame
        ? "송신자를 찾을 수 없다. 먼저 감시 화면에서 발신자를 포착하자."
        : "응답이 없다. 주파수표에서 채널 04의 주파수를 확인하자.";
    }
  }

  function page(index) {
    bookPage = index;
    if (index === 1) apply("read");
    show("book", "page-" + index);
  }
  function switchCamera(camera) {
    stopTape();
    apply("camera", { camera });
    updateCamera();
  }
  function scrub(minute) {
    stopTape();
    seek(minute);
  }
  function freeze() {
    stopTape();
    apply("freeze");
    if (Shift.isWitnessFrame(state)) {
      updateCamera();
      sound?.confirm();
      $("#description").innerHTML =
        "1985년 영상 포착 · 무전 채널 04를 수첩에 적었다.<strong>불빛 순서　" +
        patternText(Shift.signal) +
        "</strong>";
    } else {
      $("#description").textContent =
        "이 시각에는 발신자가 보이지 않는다. 운행 일지의 수해 기록을 확인하자.";
    }
  }

  const actions = {
    book() {
      bookPage = state.read ? 1 : 0;
      show("book");
    },
    directory() {
      bookPage = 2;
      show("book");
    },
    down: () => tune(state.dial - 1),
    earlier: () => scrub(state.minute - 1),
    freeze,
    later: () => scrub(state.minute + 1),
    "play-tape": playTape,
    receive,
    up: () => tune(state.dial + 1),
  };
  const panels = { book, camera, radio };
  return {
    actions,
    page,
    panels,
    scrub,
    stopTape,
    switchCamera,
    tune,
    turnKnob,
    updateCamera,
    updateDial,
  };
}
