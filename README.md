# The Last Train Comes Twice

An offline, Korean-language radio mystery set in a railway signal box during a late-summer downpour.
Train 713 calls twice, thirteen minutes apart.
The same driver gives two contradictory orders.

## Play

Play in the browser at <https://andrewdongminyoo.github.io/last-train/>.

To play offline, open `index.html` directly in Chrome and keep `engineer.html`, `assets` and `src` next to it.
For a single self-contained file, [build a portable copy](#build-a-portable-copy) and open `dist/막차는 두 번 온다.html`.
No account, server, install or network connection is needed.

Inspect the desk, compare the records and choose a route.
There is no real-time countdown.
Use the notebook for collected evidence or the two-stage hints if you get stuck.
The game has three endings, a hidden transmission and a family album.
One ending unlocks a set of photographs to put in order and a ticket you can save as a PNG.

Use Tab and Shift+Tab to move between controls, Enter or Space to activate them, the arrow keys to adjust a focused slider, and Escape to close an instrument.
You can also turn the radio knob and drag the switch lever with a mouse or touch.
Every sound clue is available as text.

Progress and preferences are stored in the local browser.
Use the same browser profile and the same file path to resume.
Private browsing, moving the game or disabling site storage may prevent recovery.
Starting over clears the current investigation and keeps the discovered endings, hidden transmission and filed photographs.

## The driver's night

Follow the episode link after any ending or open `engineer.html` directly.
Seat six groups of evacuees without splitting them and rotate the segments to connect one of two routes.
The mountain line has a steeper grade and the river crossing needs a longer braking distance.

Choose a power setting with a button or number key.
Press 1 for power, 2 to coast, 3 to brake or 4 for an assisted stop.
The rightmost reading shows the distance remaining until braking should begin.
Start braking close to zero and stop within eight metres of the marker.
Press Escape to pause and resume.
A suspended journey resumes paused.
Align both waves on the radio to send the message back to the signal box.
Each route has its own piece of the story and a separate stopping record.

## Build a portable copy

Use Node to embed both episodes, images, sounds and scripts into one HTML file.
The output works on its own after copying it to another directory.
The alternative ZIP contains the source edition for extraction.

```bash
node tools/bundle.cjs
zip -X -q 'dist/막차는 두 번 온다.zip' index.html engineer.html src/*.js src/*.css assets/audio/*.mp3 assets/cab/*.mp3 assets/scenes/*.png
```

## Verify

The tests use Node's built-in test runner.
Run these commands from the project directory.

```bash
node --test tests/*.test.cjs
node tests/play.cjs
node tests/drive.cjs
node tests/play.cjs 'dist/막차는 두 번 온다.html'
node tests/drive.cjs 'dist/막차는 두 번 온다.html'
```

The playthroughs require the `agent-browser` CLI and its local Chromium installation.
They open separate named sessions, exercise offline play with and without storage, and close the sessions.
The driving tests use real elapsed time for the manual stop, overrun and retry.
The verification path contains story spoilers.

See the [design](docs/specs/1998-night-shift.md) and [art and audio notes](docs/notes/art-direction.md) for production details.

## License

Copyright (c) 2027 Dongmin Yu. All rights reserved.
The source is public for reference only; see [LICENSE](LICENSE).
