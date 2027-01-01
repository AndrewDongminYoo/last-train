const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("the driver episode is reachable locally and ships with its panorama and audio", () => {
  const page = read("engineer.html");
  assert.match(read("src/game.js"), /engineer\.html/);
  assert.match(page, /href="index\.html"/);
  for (const [, file] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!file.startsWith("data:")) assert.ok(fs.statSync(path.join(root, file)).size, file);
  }
  for (const file of [
    "assets/scenes/driver.png",
    "assets/scenes/valleys.png",
    "assets/cab/rail.mp3",
  ]) {
    assert.ok(fs.statSync(path.join(root, file)).size > 10000);
  }
});

test("launch is local, without imports, network calls or a web server", () => {
  const html = read("index.html");
  assert.match(html, /lang="ko"/);
  assert.doesNotMatch(html, /<script[^>]*type="module"/);
  const links = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.includes("src/shift.js"));
  assert.ok(links.includes("src/game.js"));
  assert.ok(links.includes("src/game.css"));
  for (const file of links) {
    if (file.startsWith("#") || file.startsWith("data:")) continue;
    assert.doesNotMatch(file, /^(?:\w+:|\/)/);
    assert.ok(fs.statSync(path.join(root, file)).size, file);
    if (/\.(js|css)$/.test(file)) {
      assert.doesNotMatch(read(file), /\b(?:fetch|import)\s*\(|@import|https?:\/\/(?!www.w3.org)/);
    }
  }
});

test("all illustrated scenes are playable without the original art directory", () => {
  for (const file of ["album", "cabin", "endings", "midnight", "platforms"]) {
    assert.ok(
      (read("index.html") + read("src/game.css")).includes("assets/scenes/" + file + ".png"),
      file
    );
    const png = fs.readFileSync(path.join(root, "assets/scenes", file + ".png"));
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    const aspect = png.readUInt32BE(16) / png.readUInt32BE(20);
    assert.ok(Math.abs(aspect - 16 / 9) < 0.05);
  }
});

test("every sound file referenced by the mixer is part of the offline copy", () => {
  const clips = [];
  require("../src/sound.js")({
    Audio: class {
      constructor(src) {
        assert.equal(path.dirname(src), "assets/audio");
        clips.push(path.basename(src));
      }
    },
  });
  assert.deepEqual(
    fs
      .readdirSync(path.join(root, "assets/audio"))
      .filter((f) => f.endsWith(".mp3"))
      .sort(),
    clips.sort()
  );
});
