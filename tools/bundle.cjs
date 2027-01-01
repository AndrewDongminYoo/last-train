"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const mime = { ".mp3": "audio/mpeg", ".png": "image/png" };

function inline(file) {
  const type = mime[path.extname(file)];
  assert.ok(type, `Unknown media type for ${file}`);
  return `data:${type};base64,` + fs.readFileSync(path.join(root, file)).toString("base64");
}

function page(file) {
  const html = read(file);
  const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
  const scripts = [...html.matchAll(/<script defer src="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(scripts.includes("src/sound.js"));
  const code = scripts
    .filter((src) => src !== "src/sound.js")
    .map(read)
    .join("\n");
  assert.doesNotMatch(code, /<\/script/i);
  return { body, code, title: html.match(/<title>(.*?)<\/title>/)[1] };
}

function bundle() {
  const main = page("index.html");
  const driver = page("engineer.html");
  const audio = Object.fromEntries(
    fs
      .readdirSync(path.join(root, "assets/audio"))
      .filter((filename) => filename.endsWith(".mp3"))
      .sort()
      .map((file) => [path.basename(file, ".mp3"), inline("assets/audio/" + file)])
  );
  const meta = read("index.html").split('    <link rel="stylesheet"')[0];
  const content = `${meta}
    <style>${read("src/game.css")}</style>
  </head>
  <body>
    <template id="desk-template">${main.body}</template>
    <template id="cab-template"><style>${read("src/engineer.css")}</style>${driver.body}</template>
    <noscript>게임을 시작하려면 브라우저에서 자바스크립트를 켜 주세요.</noscript>
    <script>
"use strict";
const inCab = location.hash === "#engineer";
window.addEventListener("hashchange", () => {
  if ((location.hash === "#engineer") !== inCab) location.reload();
});
document.title = inCab ? ${JSON.stringify(driver.title)} : ${JSON.stringify(main.title)};
document.body.prepend(document.getElementById(inCab ? "cab-template" : "desk-template").content);
window.bundledAudio = ${JSON.stringify(audio)};
${read("src/sound.js")}
if (inCab) {
${driver.code}
} else {
${main.code}
}
    </script>
  </body>
</html>
`;
  const portable = content
    .replaceAll('href="engineer.html"', 'href="#engineer"')
    .replaceAll('href="index.html"', 'href="#desk"')
    .replace(/(?:\.\.\/)?(assets\/(?:scenes|cab)\/[\w-]+\.(?:png|mp3))/g, (_, file) =>
      inline(file)
    );
  assert.doesNotMatch(portable, /(?:src|href)="(?!#|data:)|url\("\.\.\//);
  for (const type of ["image/png", "audio/mpeg"]) {
    const count = portable.split(`data:${type};base64,`).length - 1;
    assert.equal(
      count,
      type === "image/png" ? 7 : Object.keys(audio).length + 1,
      "Check embedded media"
    );
  }
  return portable;
}

const output = path.join(root, "dist", "막차는 두 번 온다.html");
const html = bundle();
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, html);
console.log(`${output} (${Buffer.byteLength(html)} bytes)`);
