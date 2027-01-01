"use strict";

(() => {
  const canvas = document.getElementById("rain");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = (canvas.width = 1350);
  const height = (canvas.height = 396);
  const drops = [];
  const streaks = [];
  let frame;
  let last = 0;
  let wind = 0;

  function newDrop(y) {
    const x = Math.random() * width;
    return {
      x,
      y,
      start: y,
      size: Math.random() * 1.35 + 0.58,
      speed: 0,
      hold: Math.random() * 6,
      shine: x > width * 0.68 ? 0.39 : 0.25,
    };
  }
  for (let i = 0; i < 74; i++) drops.push(newDrop(Math.random() * height));
  for (let i = 0; i < 146; i++) {
    streaks.push({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: 300 + Math.random() * 440,
    });
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 25) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, height);
    wind = Math.sin(now / 5800) * 0.07 - 0.085;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (const d of streaks) {
      const delta = dt * d.speed;
      d.y += delta;
      d.x += wind * delta;
      if (d.y > height + 30 || d.x < 0) {
        d.x = Math.random() * width;
        d.y = -Math.random() * 55;
      }
      const tail = d.speed * 0.028;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - wind * tail, d.y - tail);
    }
    ctx.strokeStyle = "rgba(189,220,236,.26)";
    ctx.stroke();
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.hold -= dt;
      if (d.hold <= 0) {
        d.speed = Math.min(d.speed + 85 * dt, 43 * d.size);
        d.y += d.speed * dt;
        if (Math.random() < dt * 0.57) {
          d.hold = Math.random() * 2;
          d.speed = 0;
        }
      }
      if (d.y > height + 5) {
        drops[i] = newDrop(-5);
        continue;
      }
      const length = Math.min(95, d.y - d.start);
      ctx.fillStyle = "rgba(173,206,223,.17)";
      ctx.fillRect(d.x, d.y - length, d.size * 0.75, length);
      ctx.fillStyle = "rgba(1,12,17,.48)";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.size, d.size * 1.7, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "rgba(227,246,253," + d.shine + ")";
      ctx.fillRect(d.x - d.size / 2, d.y + d.size * 0.5, d.size, d.size);
    }
  }

  function refresh() {
    const pause =
      document.hidden ||
      document.body.classList.contains("still") ||
      document.body.dataset.mode === "ending" ||
      document.querySelector("dialog[open]");
    if (pause) {
      cancelAnimationFrame(frame);
      frame = undefined;
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  const observer = new MutationObserver(refresh);
  observer.observe(document.body, { attributeFilter: ["class", "data-mode"] });
  observer.observe(document.getElementById("panel"), { attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();
