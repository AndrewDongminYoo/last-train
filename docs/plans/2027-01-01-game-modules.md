# Game Modules Implementation Plan

**Goal** — Make it possible to change a puzzle or a driving control without editing unrelated screens.

**Architecture** — Keep the classic scripts and the two independent rules engines.
The entry points own navigation and pass the current session to the modules that render and operate each instrument.

**Tech stack** — Browser JavaScript, local storage and Node's test runner.

**Spec** — [Night shift](../specs/1998-night-shift.md)

## Global constraints

Keep both episodes playable from local files, with the same Korean text, visible sound clues, asset paths and version 1 saves.
Use the existing HTML script order for the portable build.

## Review focus

- Resuming in an older window must retain a newer signal.
- Changing sound must preserve an explicit motion choice from another window.
- Saving failures must leave the current session playable.
- Switching instruments must cancel tape playback and restore keyboard focus.
- Leaving the cab must stop its frame loop and rail sound.

## Implementation

### Task 1: Share storage and preferences

- [x] Reproduce lost progress and preferences in `tests/resume.test.cjs` with two sessions over one store.
- [x] Load `src/storage.js` from both HTML files and use it in `src/game.js` and `src/engineer.js`.
      Read the latest checkpoint on resume and merge only the setting being changed.
      Keep validation and achievement merging specific to each episode.
- [x] Run `node --test tests/*.test.cjs` and check both denied storage and a failed write.

### Task 2: Separate desk instruments and story

- [x] Test that objectives, clues and recommended devices agree when evidence is collected out of order.
- [x] Move the narrative and shared markup to `src/story.js` and `src/desk-ui.js`.
      Give the log and receivers, signal console and photo archive their own scripts.
      Keep dialog navigation and event delegation in `src/game.js`.
- [x] Run `node tests/play.cjs` and verify three endings, the album, focus and tape cancellation.

### Task 3: Isolate driving

- [x] Cover pause, checkpoint recovery and leaving the cab in `tests/drive.cjs`.
- [x] Move the driving controls, animation, rail audio and stop result into `src/drive.js`.
      Keep route puzzles and episode navigation in `src/engineer.js` and physics in `src/engine.js`.
- [x] Run `node tests/drive.cjs` and verify both routes and the overrun retry.

## Release check

Run the complete Node suite and repeat both offline playthroughs on a fresh copy made with `node tools/bundle.cjs` in a temporary directory.
Leave the original release files untouched.
