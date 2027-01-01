# Last Train Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans with the following checklist.

**Goal:** Deliver a self-contained Korean mystery with a playable desk and three verifiable outcomes.

**Architecture:** A deterministic game state owns evidence and decisions.
The browser renders the current scene and plays local media in response to user input.

**Tech Stack:** HTML, CSS, classic JavaScript, native browser media and Node's test runner.

**Spec:** [Night shift](../specs/1998-night-shift.md)

## Global Constraints

The local file must run offline.
All consequential sounds have visual equivalents.
Local edits only.

## Review Focus

- Block direct access to a rescue before the evidence supports it.
- Keep a replay from erasing past endings.
- Preserve play when storage is denied.
- Keep clues readable at phone widths and with motion reduced.
- Stop stale dialogue when a panel closes or a call changes.

### Task 1: Shift logic

**Files:** `src/shift.js`, `tests/shift.test.cjs`.

- [x] Run `node --test tests/shift.test.cjs` with cases for blocked actions, out-of-order discovery, four signal inputs, all routes, restart, rewind and invalid saves.
      Expect a missing engine first.
- [x] Implement `fresh()`, `step(state, action)`, `restore(raw)` and `ready(state)`.
      Use integer dial ticks in tenths of a MHz.
- [x] Run the same command and expect all assertions to pass.

### Task 2: Desk and evidence

**Files:** `index.html`, `src/game.js`, `src/game.css`, `assets/scenes/`, `tests/assets.test.cjs`.

- [x] Check that scripts, styles and scenes resolve locally, with missing references failing first.
- [x] Connect the four instruments, title, intro, guide, journal, replay, three endings and preferences to the tested engine.
- [x] Verify the first playable loop at desktop and phone sizes in a named browser session.
      Expect no clipping, no spoilers before discovery, and operable controls even if storage fails.

### Task 3: Sound and atmosphere

**Files:** `src/sound.js`, `src/weather.js`, `assets/audio/`, `tests/sound.test.cjs`.

- [x] Exercise interrupted playback, muting, restoration and failure on a stub media element.
      Expect failure before implementation.
- [x] Attach speech, weather, responsive instrument sounds and an ending score.
      Respect motion and audio preferences.
- [x] Run `node --test tests/*.test.cjs` and verify decode and transitions using local files.

### Task 4: Release check

**Files:** `README.md`, `docs/notes/`, project-local quality configuration.

- [x] Test all exits, a reload during play, rewind and a new shift in a named browser session.
- [x] Check keyboard interaction, a narrow viewport, muted play and missing storage.
- [ ] Review source, resolve consequential findings, rerun the full tests and open the game locally for inspection.

## 2027-01-01 verification record

Tasks 1 through 3 passed the Node test suite and direct local browser exercises.
Task 4 added an offline playthrough with and without local storage.
The desktop test resumes a partially entered signal after reload.
The portable copy also reached an ending offline.

The review used the new working files because there was no initial commit.
The review found a stale window could overwrite collected endings and an unrelated sound change could pin the system motion setting.
Both cases failed in the new resume tests before the fixes.
All 22 unit and asset checks passed afterward, as did both browser runs.
The final storage check should reopen the isolated browser profile after the extended break and finish the signal.

The additional radio comparison step and optional family transmission are described in the current design.

## 2027-01-01 follow-up

The separate browser profile reopened with one ending and two entered signals.
The remaining two inputs led to the reunion.
The album, souvenir ticket, driver episode and single-file edition were added after the original shift.

The driver review reproduced a lost stop when reloading before opening the transmitter.
The state now records the stopping offset and restores the result screen.
The driving tests reload both a paused trip and the completed stop.
A separate check verifies that the driving view has a decodable cab background and that the wheel audio advances.
These checks caught a missing CSS background and an audio load error specific to the single-file edition.

The extracted ZIP matched all 27 runtime files and passed the desktop and mobile playthroughs with networking disabled.
The single-file edition embeds seven illustrated sheets and eight audio clips.
The optional Korean subtitle track was added after the first trailer check.
The final MP4 passed all 16 media checks.
The accessibility audit could not infer text contrast over background artwork, which was reviewed visually.
The local quality tool could not initialize in a repository without a first commit.
The runtime has no dependency on that tool.

## 2027-01-01 local handoff

The last unit run passed all 35 tests, including the stale-window album case.
Both playthroughs passed on the source and standalone editions.
Ten inspected game screens returned zero automated accessibility violations and an inconclusive result for contrast over images.
The exported ticket was inspected as a 1440 by 720 PNG.
Finder opened the release directory and Chrome accepted the local standalone game file.
This completes the local review and delivery step.
