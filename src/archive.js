"use strict";

function createArchive({ apply, episode, show, sound, state }) {
  const { $, button, head, icon } = DeskUI;
  const { calls, outcomes, prints } = Story;
  const shuffled = [2, 0, 3, 1];
  let printIndex = shuffled[0];
  let back = false;

  function epilogue(id, archive = false) {
    const entry = outcomes[id];
    return `${archive ? "" : '<h1 class="sr-only">막차는 두 번 온다 · 결말</h1>'}<div class="epilogue">
      <div class="photo ${id}" role="img" aria-label="${entry.title}"></div>
      <div class="epilogue-copy">
      <div class="kicker">결말 ${entry.no} <i></i> ${entry.route}</div>
      <h2>${entry.title}</h2>
      ${entry.text.map((p) => `<p>${p}</p>`).join("")}
      <p class="last-line">${entry.last}</p>
      <div class="row">${
        archive
          ? button("collection", icon("back") + "목록으로", "soft")
          : (id === "home" ? button("album", icon("book") + "아침 사진첩", "primary") : "") +
            button("rewind", icon("replay") + "결정 직전으로", id === "home" ? "soft" : "primary") +
            button(
              "collection",
              "결말 기록 " + state.collection.length + "/" + Object.keys(outcomes).length,
              "soft"
            ) +
            button("title", "첫 화면", "text-btn")
      }</div>
      ${archive ? "" : episode}
      </div></div>`;
  }
  function collection() {
    return (
      head("세 가지 진로", "결말 기록", "film") +
      `<div class="padded archive">${Object.entries(outcomes)
        .map(([id, outcome]) => {
          const seen = state.collection.includes(id);
          return button(
            "ending-" + id,
            `<div class="photo ${seen ? id : "unknown"}"></div>
        <span><small>결말 ${outcome.no}</small>${seen ? outcome.title : "미확인"}</span>${seen ? icon("arrow") : ""}`,
            "",
            seen ? "" : "disabled"
          );
        })
        .join("")}
      ${state.collection.length === Object.keys(outcomes).length ? "<p>세 가지 결말을 모두 확인했습니다.</p>" : ""}
      ${state.collection.includes("home") ? button("album", icon("book") + "아침 사진첩　" + state.album + " / " + prints.length, "soft") : ""}
      ${state.memory ? `<hr><h3>그해 여름</h3>${button("hear-memory", icon("play") + "1985. 07. 24.　16:08", "text-btn")}<p>${calls.memory.text}</p><p>${calls.memory.note}</p>` : ""}</div>`
    );
  }
  function album() {
    const complete = state.album === prints.length;
    const print = prints[printIndex];
    const filed = state.album > printIndex;
    const photo = (i) =>
      `<span class="still-photo shot-${i}" role="img" aria-label="${prints[i].label}"></span>`;
    return (
      head("후일담", "아침 사진첩", "book") +
      `
      <section class="album">
        <div class="album-guide"><span>${
          complete
            ? "사진을 고르면 뒷이야기를 읽을 수 있습니다."
            : "뒷면의 메모를 읽고 오래된 사진부터 한 장씩 꽂아 주세요."
        }</span><strong>${state.album} / ${prints.length}</strong></div>
        <div class="print-strip">${(complete ? prints.map((_, i) => i) : shuffled)
          .map((i) =>
            button(
              "photo-" + i,
              photo(i) + (state.album > i ? `<i>${i + 1}</i>` : ""),
              "thumbnail",
              `aria-pressed="${i === printIndex}" aria-label="${prints[i].label}${i < state.album ? ", " + (i + 1) + "번째 사진" : ""}"`
            )
          )
          .join("")}
        </div>
        ${button(
          "turn",
          (back ? `<span class="handwriting">${print.note}</span>` : photo(printIndex)) +
            `<span class="print-line">${filed ? print.date : "연무 사진관"}<span>${icon("replay", 15)} ${back ? "앞면" : "뒷면"}</span></span>`,
          "print" + (back ? " turned" : "")
        )}
        <div id="album-message" role="status">${filed ? print.story : print.label}</div>
        <div class="row">
          ${button("collection", icon("film") + "결말 기록", "text-btn")}
          ${
            complete
              ? button("ticket", "기념 승차권" + icon("arrow"), "primary")
              : button(
                  "file",
                  ["첫", "둘째", "셋째", "마지막"][state.album] + " 장에 꽂기",
                  "primary",
                  filed ? "disabled" : ""
                )
          }
        </div>
      </section>`
    );
  }
  function filePhoto() {
    if (state.album !== printIndex) {
      $("#album-message").textContent =
        state.album > printIndex
          ? "이미 꽂은 사진입니다."
          : [
              "처음엔 둘이서 우산 하나를 나눠 썼다.",
              "다음은 아버지의 시계가 멈춘 날이다.",
              "밥상을 차리기 전에 먼저 당직을 섰다.",
            ][state.album];
      return;
    }
    apply("file", { index: printIndex });
    back = false;
    sound?.confirm();
    show("album", "photo-" + printIndex);
  }
  function ticket() {
    return (
      head("713호", "기념 승차권", "routes") +
      `<div class="padded souvenir">
      <p>“둘이 타는 표로 주세요. 오늘은 제가 살게요.”</p>
      <canvas width="1440" height="720" id="ticket" role="img" aria-label="1998년 8월 24일, 연무역에서 집으로 가는 두 사람의 승차권"></canvas>
      <div class="row">${button("album", icon("back") + "사진첩", "soft")}${button("download", "승차권 저장", "primary")}</div>
      <div id="saved-ticket" role="status"></div></div>`
    );
  }
  function selectPhoto(index) {
    printIndex = index;
    back = false;
    show("album", "photo-" + index);
  }
  const actions = {
    album() {
      if (!state.collection.includes("home")) return;
      selectPhoto(shuffled.find((index) => index >= state.album) ?? prints.length - 1);
    },
    download: () => saveTicket($("#ticket"), $("#saved-ticket")),
    file: filePhoto,
    ticket() {
      if (state.album === prints.length) show("ticket", "download");
    },
    turn() {
      back = !back;
      show("album", "turn");
    },
  };
  const panels = { album, collection, ticket };
  return { actions, epilogue, panels, selectPhoto };
}
