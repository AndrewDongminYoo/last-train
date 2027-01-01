const assert = require("node:assert/strict");
const test = require("node:test");
const Shift = require("../src/shift.js");
const Story = require("../src/story.js");

test("guidance follows the first missing clue even when the radio is solved first", () => {
  const desk = { ...Shift.fresh(), phase: "desk" };
  for (const [progress, device, title, answer] of [
    [{ frame: true, voice: true }, "book", "운행 일지 확인", /수해 기록/],
    [{ read: true }, "camera", "이상 신호 추적", /00:07/],
    [{ read: true, frame: true }, "radio", "비상 무전 수신", /152\.5/],
    [{ read: true, frame: true, voice: true }, "console", "두 무전 대조", /1985년/],
  ]) {
    const step = Story.objective({ ...desk, ...progress });
    assert.equal(step.device, device);
    assert.equal(step.title, title);
    assert.match(step.answer, answer);
  }
});

test("a successful reply changes the hint from sending a signal to choosing the branch", () => {
  const ready = {
    ...Shift.fresh(),
    phase: "desk",
    frame: true,
    linked: true,
    read: true,
    voice: true,
  };
  assert.match(Story.objective(ready).answer, /짧게, 길게, 길게, 짧게/);
  const sent = Shift.step({ ...ready, pattern: ".--." }, { type: "send" });
  assert.match(Story.objective(sent).answer, /진로를 확정/);
});
