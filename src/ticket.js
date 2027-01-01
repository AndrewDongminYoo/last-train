"use strict";

// The ticket uses only local type and vector marks, so it can be exported from a file URL.
function drawTicket(canvas) {
  const ctx = canvas.getContext("2d");
  const ink = "#162d30";
  const seal = "#ad402f";
  const paper = "#f4e6c1";
  const serif = '"AppleMyungjo", "Batang", serif';
  const mono = "Menlo, Consolas, monospace";
  const sans = '"Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const text = (string, x, y, size, font = sans, color = ink, weight = 600, align = "left") => {
    ctx.font = weight + " " + size + "px " + font;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(string, x, y);
  };
  const line = (x1, y1, x2, y2, w = 2, color = ink) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  const circle = (x, y, r, color, w = 0) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (w) {
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  };
  ctx.clearRect(0, 0, 1440, 720);
  ctx.save();
  ctx.fillStyle = paper;
  ctx.fillRect(16, 16, 1408, 688);
  ctx.fillStyle = "#e5c99c";
  ctx.fillRect(1096, 16, 328, 688);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "#1e7e7331";
  for (let y = 96; y < 659; y += 9) {
    ctx.beginPath();
    for (let x = 37; x <= 1403; x += 4) {
      ctx.lineTo(x, y + 20 * Math.sin(x * 0.026 + y * 0.03) + 9 * Math.sin(x * 0.04 - y * 0.08));
    }
    ctx.stroke();
  }
  ctx.fillStyle = ink;
  ctx.fillRect(40, 40, 1360, 78);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, 1360, 640);
  text("연  무  철  도", 80, 95, 39, serif, paper);
  text("기념 승차권    /    1998. 08. 24.", 1036, 92, 29, mono, paper, 500, "right");
  text("차 내 보 관 용", 1247, 92, 28, sans, paper, 600, "center");
  text("제 713 열차", 83, 188, 32, mono);
  text("어른 2명", 1020, 188, 32, sans, ink, 600, "right");
  text("연 무 역", 81, 343, 98, serif);
  line(527, 306, 748, 306, 6);
  line(748, 306, 705, 279, 6);
  line(748, 306, 705, 333, 6);
  text("집", 1022, 343, 104, serif, ink, 700, "right");
  line(82, 403, 1032, 403);
  text("첫차 출발", 85, 473, 28);
  text("05:40", 84, 551, 60, mono);
  text("좌석", 405, 473, 28);
  text("나란히 두 자리", 404, 548, 45, serif);
  line(82, 589, 1032, 589);
  text("비 오는 날에는 우산 하나로도 충분합니다.", 84, 649, 30, serif);
  text("0013", 1026, 649, 30, mono, ink, 400, "right");
  ctx.save();
  ctx.translate(924, 489);
  ctx.rotate(-0.21);
  circle(0, 0, 100, seal, 6);
  circle(0, 0, 89, seal, 2);
  text("연무역", 0, -38, 25, serif, seal, 700, "center");
  line(-78, -24, 78, -24, 3, seal);
  text("승 차", 0, 21, 48, serif, seal, 700, "center");
  line(-78, 33, 78, 33, 3, seal);
  text("98.8.24", 0, 61, 22, mono, seal, 700, "center");
  ctx.restore();
  text("713", 1247, 244, 74, mono, ink, 600, "center");
  text("연무역  →  집", 1247, 314, 32, sans, ink, 600, "center");
  text("서정호", 1247, 416, 39, serif, ink, 600, "center");
  text("서은하", 1247, 482, 39, serif, ink, 600, "center");
  line(1135, 540, 1359, 540);
  text("2인 동반", 1247, 625, 32, sans, ink, 600, "center");
  ctx.globalCompositeOperation = "destination-out";
  for (let y = 21; y < 706; y += 17) circle(1096, y, 4, ink);
  for (let y = 22; y < 706; y += 20) {
    circle(16, y, 6, ink);
    circle(1424, y, 6, ink);
  }
  for (const y of [16, 704]) circle(1096, y, 20, ink);
  circle(1352, 374, 21, ink);
  ctx.restore();
}

function saveTicket(canvas, note) {
  const anchor = document.createElement("a");
  anchor.download = "연무역-713호-기념승차권.png";
  anchor.href = canvas.toDataURL("image/png");
  anchor.click();
  note.textContent = "승차권을 PNG로 내보냈습니다. 브라우저 다운로드 목록을 확인하세요.";
}
