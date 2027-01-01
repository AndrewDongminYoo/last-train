"use strict";

function createSignalConsole({ apply, modal, show, sound, state }) {
  const { $, button, familyPhoto, head, icon, patternText, progressList } = DeskUI;
  const { calls } = Story;
  let chosen = "main";

  function matchPanel() {
    const ticket = (key, index) => `<section class="ticket">
      ${button("hear-" + key, icon("play", 16) + calls[key].time + "　" + calls[key].origin, "text-btn")}
      <p>“${calls[key].text}”</p>
      <div class="years" role="group" aria-label="${calls[key].time} 무전 연도">
        ${[1985, 1998]
          .map((year) =>
            button(
              "year",
              year + "년",
              "soft",
              `aria-pressed="false" data-call="${index}" data-year="${year}"`
            )
          )
          .join("")}
      </div></section>`;
    return (
      head("신호 혼선", "무전 대조", "routes") +
      `<div class="padded match"><h3>무전이 온 해를 각각 선택하자.</h3>
      <p>같은 번호로 두 열차가 잡혔다. 운행 일지와 대조해야 선로반의 잠금이 풀린다.</p>
      <div class="tickets">${ticket("midnight", 0)}${ticket("return", 1)}</div>
      <p id="match-info" role="status"></p>
      <div class="row">${button("book", icon("book") + "운행 일지", "soft")}
      ${button("link", "기록 대조" + icon("arrow"), "primary", "disabled")}</div></div>`
    );
  }
  function pickYear(btn) {
    for (const option of modal.querySelectorAll(`[data-call="${btn.dataset.call}"]`)) {
      option.setAttribute("aria-pressed", String(option === btn));
    }
    $("#match-info").textContent = "";
    modal.querySelector('[data-act="link"]').disabled =
      modal.querySelectorAll('[data-year][aria-pressed="true"]').length !== 2;
  }
  function linkRecords() {
    const [first, second] = Array.from(
      modal.querySelectorAll('[data-year][aria-pressed="true"]'),
      (b) => Number(b.dataset.year)
    );
    apply("link", { first, second });
    if (state.linked) {
      sound?.confirm();
      show("identified");
    } else {
      $("#match-info").textContent =
        first === second
          ? "두 기록의 연도가 겹친다. 713호가 두 번 운행한 날은 없다."
          : "기록이 맞지 않는다. 구 승강장이 폐쇄된 해를 확인해 보자.";
    }
  }
  function identified() {
    return (
      head("대조 완료", "두 번째 막차", "check") +
      `<div class="padded"><figure>${familyPhoto()}</figure>
      <p>오늘 막차는 이미 떠났다. 창밖의 열차는 1985년, 아버지를 두고 출발한 바로 그 대피 열차다.</p>
      <p>지선으로 돌리면 구 승강장을 한 번 더 지난다. 이번에는 아버지를 태울 수 있을까.</p>
      ${button("console", "선로반 열기" + icon("arrow"), "primary")}</div>`
    );
  }
  function flipPhoto(btn) {
    const back = btn.getAttribute("aria-pressed") === "false";
    btn.setAttribute("aria-pressed", String(back));
    btn.querySelector(".dedication").hidden = !back;
    btn.querySelector(".photo").hidden = back;
    btn.setAttribute(
      "aria-label",
      back
        ? "사진 뒷면. " + btn.querySelector(".dedication").innerText + " 사진 앞면 보기"
        : "가족사진 뒤집기"
    );
  }
  function consolePanel() {
    const locked = !Shift.ready(state);
    if (!locked && !state.linked) return matchPanel();
    return (
      head("분기기  07", "선로반", "routes") +
      `<div class="console-body">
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
      ${
        locked
          ? `<div class="locked-info"><h3>진로 설정 잠김</h3><p>두 무전의 출처를 먼저 확인하자.</p>
        ${progressList(state)}</div>`
          : `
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
      ${button("confirm", icon("routes") + "진로 확정", "primary")}</div>`
      }
      </div>`
    );
  }
  function updateConsole() {
    if (!state.linked) return;
    for (const route of ["branch", "main"]) {
      const btn = $(`[data-act="${route}"]`);
      btn.classList.toggle("selected", chosen === route);
      btn.setAttribute("aria-pressed", String(chosen === route));
    }
    $(".rails").className = "rails " + chosen;
    $(".cells").innerHTML = Array.from(
      { length: Shift.signal.length },
      (_, i) =>
        `<span>${state.pattern[i] === "." ? "•" : state.pattern[i] === "-" ? "━" : ""}</span>`
    ).join("");
    $(".cells").setAttribute("aria-label", patternText(state.pattern) || "신호 없음");
    $("#stopstate").textContent = state.stop ? "답신 확인" : "선택 사항";
    const complete = state.pattern.length === Shift.signal.length;
    $('[data-act="short"]').disabled = state.stop || complete;
    $('[data-act="long"]').disabled = state.stop || complete;
    $('[data-act="undo"]').disabled = state.stop || !state.pattern;
    $('[data-act="send"]').disabled = state.stop || !complete;
    $("#reply").textContent = state.stop
      ? "역장이 답신을 받았다. 지선으로 보내면 열차가 선다."
      : "구 승강장에 세우려면 손전등 신호 네 개를 같은 순서로 보내자.";
    $("#route-text").textContent = routeSummary();
  }
  function routeSummary() {
    if (chosen === "main") return "본선을 따라 터널로 진입한다.";
    return state.stop
      ? "지선으로 전환해 구 승강장에 정차한다."
      : "지선으로 전환해 구 승강장을 통과한다.";
  }
  function confirmPanel() {
    return (
      head("최종 확인", "운행 지시", "routes") +
      `<div class="padded decision">
      <div class="lever" aria-hidden="true"><i></i></div>
      <h3>${routeSummary()}</h3>
      <p>손잡이를 아래로 끌거나 버튼을 누르면 열차가 출발합니다.</p>
      <div class="row">${button("console", "돌아가기", "soft")}${button("dispatch", "레버 당기기" + icon("arrow"), "primary")}</div></div>`
    );
  }

  function choose(route) {
    chosen = route;
    updateConsole();
  }
  function tap(value) {
    apply("tap", { value });
    sound?.pulse(value === "-");
    updateConsole();
  }
  function send() {
    apply("send");
    if (state.stop) {
      sound?.confirm();
      return updateConsole();
    }
    apply("clear");
    updateConsole();
    $("#reply").textContent = "불빛이 돌아오지 않는다. 순서를 다시 확인하자.";
  }
  function pullLever(event, lever, dispatch) {
    const start = event.clientY;
    const id = event.pointerId;
    const travel = lever.clientHeight - 57;
    const fraction = (e) => Math.min(1, Math.max(0, (e.clientY - start) / travel));
    lever.setPointerCapture(id);
    lever.classList.add("gripped");
    lever.onpointermove = (e) => {
      if (e.pointerId === id) lever.style.setProperty("--travel", fraction(e) * travel + "px");
    };
    const release = (e) => {
      if (e.pointerId !== id) return;
      lever.onpointermove = lever.onpointerup = lever.onlostpointercapture = null;
      lever.classList.remove("gripped");
      lever.style.removeProperty("--travel");
      if (
        e.type === "pointerup" &&
        fraction(e) >= 0.72 &&
        modal.dataset.view === "confirm" &&
        !modal.classList.contains("pull")
      ) {
        dispatch();
      }
    };
    lever.onlostpointercapture = lever.onpointerup = release;
  }

  const actions = {
    branch: () => choose("branch"),
    flip: flipPhoto,
    link: linkRecords,
    long: () => tap("-"),
    main: () => choose("main"),
    send,
    short: () => tap("."),
    undo() {
      apply("undo");
      updateConsole();
    },
    "view-code"() {
      $("#reply").textContent = "역장의 손전등　" + patternText(Shift.signal);
    },
    year: pickYear,
  };
  const panels = { confirm: confirmPanel, console: consolePanel, identified };
  return {
    actions,
    panels,
    pullLever,
    updateConsole,
    dispatch() {
      apply("dispatch", { route: chosen });
    },
    reset() {
      chosen = "main";
    },
  };
}
