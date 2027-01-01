"use strict";

// Project rail hardware in metres onto the cab window, looking down the local track tangent.
function trackView(canvas, route) {
  const ctx = canvas.getContext("2d");
  const width = (canvas.width = 1600);
  const height = (canvas.height = 500);
  const bridge = route === "river";
  const span = bridge ? 21 : 33;
  const depth = 245;
  const bend = (s) => (bridge ? 0 : Math.sin(s / 64) * 6);
  const slope = (s) => (bridge ? 0 : (Math.cos(s / 64) * 6) / 64);
  let distance = 0;
  let center = 0;
  let tangent = 0;
  let eye = 2.12;
  function project(x, y, s) {
    const z = Math.max(0.8, s - distance);
    const k = 960 / z;
    return [800 + (bend(s) - center - tangent * z + x) * k, 298 + (eye - y) * k, k];
  }
  function line(color, thickness, ...points) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.45, thickness);
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  function fill(color, ...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
  function glow(x, y, size, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = light;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }
  function portal(position) {
    const [x, y, k] = project(0, 0, position);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    for (const [w, h, color] of [
      [5, 3, "#182125"],
      [4.65, 3, "#354043"],
      [4.4, 3, "#101a20"],
      [4, 3, "#020608"],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.arc(0, -h, w, Math.PI, Math.PI * 2);
      ctx.lineTo(w, 0);
      ctx.fill();
    }
    for (let n = 0; n < 6; n++) {
      const ratio = 1 / (1 + n * 0.8);
      glow(2.3 * ratio, -2.2 - 2.2 * ratio, 0.56 * ratio, "#ffa5428c");
      ctx.fillStyle = "#ffcd84";
      ctx.fillRect(2.2 * ratio, -2.2 - 2.23 * ratio, 0.16 * ratio, 0.07 * ratio);
    }
    ctx.restore();
  }
  // Cache the branch geometry. Tree size and parallax follow the position of each trunk.
  function canopy(id) {
    const tree = document.createElement("canvas");
    tree.width = 288;
    tree.height = 600;
    const brush = tree.getContext("2d");
    let seed = id * 139 + 8;
    const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bark = id % 2 ? "#061418" : "#08191d";
    const shade = id % 3 ? "#0c2024" : "#0c1c20";
    brush.fillStyle = bark;
    brush.beginPath();
    brush.moveTo(137, 600);
    brush.lineTo(144, 18);
    brush.lineTo(151, 600);
    brush.fill();
    for (let level = 0; level < 120; level++) {
      const t = level / 120;
      const x = 144 + (dice() - 0.5) * 6;
      const y = 20 + t * 423;
      const dir = level % 2 ? -1 : 1;
      const length = (22 + 101 * Math.pow(t, 0.64)) * (0.48 + dice() * 0.52);
      const lift = length * (0.1 + dice() * 0.42) - 8;
      brush.strokeStyle = bark;
      brush.lineWidth = 1 + t * 2;
      brush.beginPath();
      brush.moveTo(x, y);
      brush.quadraticCurveTo(x + dir * length * 0.53, y + lift, x + dir * length, y + lift * 0.7);
      brush.stroke();
      const color = dice() < 0.5 ? shade : bark;
      for (let j = 0; j < 58; j++) {
        const r = dice();
        const xx = x + dir * r * length;
        const yy = y + lift * r * (2 - 1.3 * r);
        const size = 3 + dice() * (10 + 16 * t) * (1.1 - r * 0.65);
        brush.fillStyle = dice() > 0.96 ? "#1c3135" : color;
        brush.beginPath();
        brush.moveTo(xx - dir * 5, yy + 2);
        brush.lineTo(xx + dir * (2 + dice() * size), yy - size);
        brush.lineTo(xx + dir * size * 0.61, yy + dice() * 8);
        brush.fill();
      }
    }
    return tree;
  }
  const trees = bridge ? [] : Array.from({ length: 6 }, (_, i) => canopy(i));
  function pine(x, base, seed) {
    const [px, py, k] = project(x, -0.9, base);
    if (px < -k * 3 || px > width + k * 3) return;
    const h = (4.2 + Math.abs(Math.sin(seed * 11)) * 6) * k;
    ctx.drawImage(trees[seed % trees.length], px - h * 0.24, py - h, h * 0.48, h);
  }
  function gantry(s, id) {
    const size = project(0, 0, s)[2];
    for (const side of [-1, 1]) {
      const x = side * 3.5;
      const color = bridge ? "#172327" : "#0e181d";
      const post = project(x, 0, s);
      line(color, size * 0.19, post, project(x, 6.3, s));
      line("#536569", size * 0.027, project(x - 0.07, 0.4, s), project(x - 0.07, 6.28, s));
      line(color, size * 0.09, project(x, 4.55, s), project(side * 2.15, 6.2, s));
      if (bridge) {
        line("#202d2f", size * 0.16, project(x, 6.13, s), project(x, 6.13, s + span));
        for (let n = 0; n < 3; n++) {
          const base = s + (span * n) / 3;
          const far = base + span / 3;
          const bar = project(0, 0, base)[2] * 0.13;
          line(color, bar, project(x, 0.25, base), project(x, 6, far));
          line("#273638", bar, project(x, 6, base), project(x, 0.25, far));
        }
      }
      if ((id % 2 === 0) === side > 0) {
        const [lx, ly] = project(x, 3.9, s);
        glow(lx, ly, size * 1.42, "#ffb84888");
        ctx.fillStyle = "#ffedce";
        ctx.fillRect(lx - size * 0.18, ly, size * 0.36, size * 0.095);
      }
    }
    line("#162024", size * 0.18, project(-3.6, 6.14, s), project(3.6, 6.14, s));
    line("#4c5e62", size * 0.025, project(-3.5, 6.23, s), project(3.5, 6.23, s));
    for (const y of [5.3, 5.86]) {
      line(
        "#0f1c20",
        size * 0.026,
        project(0, y, s),
        project(0, y - 0.12, s + span / 2),
        project(0, y, s + span)
      );
    }
    line("#10191f", size * 0.036, project(0, 6.1, s), project(0, 5.3, s));
  }
  function signal(s, label) {
    const [x, y, k] = project(2.18, 0, s);
    line("#192428", 0.12 * k, [x, y], [x, y - 3.8 * k]);
    const stop = label === 0;
    ctx.fillStyle = "#090d10";
    ctx.fillRect(x - 0.53 * k, y - 4.1 * k, 1.06 * k, 1.85 * k);
    const color = stop ? "#ff3b28" : "#ffe578";
    glow(x, y - 3.65 * k, k * 1.24, color + "a6");
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - 3.65 * k, 0.23 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3c9";
    ctx.font = "bold " + 0.46 * k + "px monospace";
    ctx.textAlign = "center";
    ctx.fillText(stop ? "S" : label, x, y - 2.53 * k);
  }
  function roadbed(end) {
    for (let s = end; s > distance + 6; s -= 4) {
      const near = Math.max(distance + 2, s - 4);
      const k = project(0, 0, s)[2];
      const w = bridge ? 3.65 : 5.6;
      fill(
        bridge ? "#172229" : "#142024",
        project(-w, 0, near),
        project(w, 0, near),
        project(w, 0, s + 0.2),
        project(-w, 0, s + 0.2)
      );
      for (const side of [-1, 1]) {
        const x = side * 2.92;
        line("#26363b", 0.22 * k, project(x, 0.04, near), project(x, 0.04, s));
        line("#526464", 0.038 * k, project(x, 0.24, near), project(x, 0.24, s));
        line("#192529", 0.09 * k, project(x, 0, s), project(x, 1.12, s));
        for (const y of [0.58, 1.08])
          line("#435354", k * 0.045, project(x, y, near), project(x, y, s));
      }
    }
    for (let n = Math.floor(end / 0.78); n * 0.78 > distance + 7; n--) {
      const s = n * 0.78;
      const k = project(0, 0, s)[2];
      if (k < 8 && n % 2) continue;
      line(
        n % 3 ? "#0b141a" : "#0c1518",
        Math.max(0.58, k * k * 0.00063),
        project(-1.33, 0.02, s),
        project(1.33, 0.02, s)
      );
      if (k > 16) line("#3e5158", 0.6, project(-1.32, 0.025, s), project(1.32, 0.025, s));
    }
    for (const side of [-1, 1]) {
      const x = 0.79 * side;
      const strip = (a, b, color) => {
        const left = [],
          right = [];
        for (let s = distance + 5; s < end; s += 4) {
          left.push(project(x + a, 0.09, s));
          right.push(project(x + b, 0.09, s));
        }
        fill(color, ...left, ...right.reverse());
      };
      strip(-0.11, 0.11, "#080d12");
      strip(-0.064, 0.064, "#61737d");
      strip(-0.025, 0.013, "#dce4df");
    }
    glow(800, 537, 290, "#ffdead28");
  }
  const rain = Array.from({ length: 215 }, () => [
    Math.random() * width,
    Math.random() * height,
    Math.random(),
  ]);
  const glass = Array.from({ length: 370 }, () => ({
    birth: -Math.random() * 6,
    size: 0.65 + Math.random() * 1.75,
    x: Math.random() * width,
    y: Math.random() * height,
  }));
  let nextSweep = 4;
  let sweepStart = null;
  let previousAngle = -1.48;
  function windshield(s) {
    const clock = s.elapsed;
    if (clock >= nextSweep && s.speed > 1 && Rail.margin(s) > 70) {
      sweepStart = clock;
      nextSweep = clock + 6.3;
    }
    const phase = sweepStart === null ? 1 : Math.min(1, (clock - sweepStart) / 1.58);
    const angle = -1.48 * Math.cos(phase * 2 * Math.PI);
    const origin = [width / 2, height + 24];
    for (const d of glass) {
      if (clock < d.birth) continue;
      const age = clock - d.birth;
      const radius = d.size * Math.min(1, age / 0.85);
      const left = d.x - origin[0];
      const y = d.y + (d.size > 1.97 ? 8 * Math.max(0, age - 2) : 0);
      const up = origin[1] - y;
      if (y > height) {
        d.birth = clock + Math.random();
        d.y = 0;
        continue;
      }
      if (phase < 1 && Math.hypot(left, up) < 514) {
        const a = Math.atan2(left, up);
        if ((a - angle) * (a - previousAngle) <= 0) {
          d.birth = clock + 0.45 + Math.random() * 5;
          d.y = Math.random() * height;
          continue;
        }
      }
      ctx.fillStyle = "#050e17a6";
      ctx.beginPath();
      ctx.ellipse(d.x, y, radius, radius * 1.58, 0.12, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "#e2f8ff91";
      ctx.fillRect(d.x - radius * 0.5, y + radius * 0.35, radius, radius * 0.75);
      if (d.size > 1.97 && age > 2) {
        ctx.fillStyle = "#b1d8e91e";
        ctx.fillRect(d.x, y - 33, radius * 0.69, 30);
      }
    }
    previousAngle = angle;
    if (phase >= 1) return;
    const along = (length, side = 0) => [
      origin[0] + Math.sin(angle) * length + Math.cos(angle) * side,
      origin[1] - Math.cos(angle) * length + Math.sin(angle) * side,
    ];
    line("#050b0f", 12, origin, along(220, -15), along(304));
    line("#67757b", 2, along(0, 4), along(220, -11), along(301, 4));
    line("#0b1217", 12, along(100), along(512));
    line("#67777e", 2, along(100, 4), along(512, 4));
  }
  function draw(s, time, reduced) {
    distance = reduced ? 0 : s.at;
    center = bend(distance);
    tangent = slope(distance);
    eye = 2.12 + (reduced ? 0 : Math.sin(distance * 2) * 0.00075 * s.speed);
    const stop = s.target;
    const end = Math.min(stop + 36, Math.floor((distance + depth) / 4) * 4);
    ctx.clearRect(0, 0, width, height);
    if (end >= stop + 34) {
      ctx.globalAlpha = Math.min(1, (distance + depth - end + 1) / 50);
      portal(stop + 35);
    }
    ctx.globalAlpha = 1;
    roadbed(end);
    let id = Math.floor(end / span);
    for (let n = Math.floor(end / 4); n * 4 > distance + 1; n--) {
      const s = n * 4;
      ctx.globalAlpha = Math.min(1, (depth - (s - distance)) / 150);
      if (!bridge) {
        pine(-7.4 - Math.sin(n * 25) * 2.8, s, n);
        pine(7.5 + Math.cos(n * 17) * 2.8, s, n + 13);
      }
      if (id * span >= s && id * span > distance + 1) gantry(id * span, id--);
    }
    for (const mark of [200, 100, 50, 0]) {
      const z = stop - mark + (mark ? 0 : 14);
      if (z > distance + 3 && z <= end) {
        ctx.globalAlpha = Math.min(1, (depth - z + distance) / 85);
        signal(z, mark);
      }
    }
    ctx.globalAlpha = 1;
    const mist = ctx.createLinearGradient(0, 205, 0, 465);
    mist.addColorStop(0, "#60839200");
    mist.addColorStop(0.36, "#7397ae39");
    mist.addColorStop(1, "#040e1400");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, width, height);
    if (reduced) return;
    ctx.beginPath();
    for (const [x, y, v] of rain) {
      const py = (y + time * (0.42 + 0.48 * v)) % height;
      const px = x + (x - 800) * py * 0.00011;
      ctx.moveTo(px, py);
      ctx.lineTo(px + (x - 800) * s.speed * 0.00072, py + 8 + v * 11);
    }
    ctx.strokeStyle = "#d6ecff42";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    windshield(s);
  }
  return draw;
}
