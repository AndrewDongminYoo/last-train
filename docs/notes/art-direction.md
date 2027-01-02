# Production notes

## Visuals

The accepted cabin concept is the backdrop for a shift at Yeonmu.
The signal lamps, weather, controls and clickable regions are separate browser layers.
All artwork was generated with the built-in image tool.
Coordinates for control hit areas are relative to the 1672 by 941 scene.
The secondary sheets use equal quadrants and CSS positioning to keep a single local lookup per sheet.

### Cabin

`assets/scenes/cabin.png`

```plaintext
Use case: stylized-concept. A single stunning 16:9 widescreen visual concept for an original Korean narrative mystery game about a last commuter train that arrives twice. A realistic wide-angle cinematic composition, first-person view seated at an empty, analog Korean railway dispatcher's control desk in 1998, in the depth of a rainstorm at midnight. Evocative, finely hand-painted animation background art with the realism of location scouting, strong graphic silhouette design, exquisite edges and shadows, subtle film grain. Camera level, 35mm perspective. Through one very wide rain-streaked window which fills the upper 60 percent: looking slightly down over dark converging wet silver train tracks on a curve, a single very distinct cream and dark teal late 1990s Korean suburban commuter train approaching around the bend on the right third, rectangular face and two white headlights piercing cool blue mist, tiny amber glow inside the train windows. A lone crimson rail signal reflecting in a long red streak on the wet track. Shadows of mountains, catenary wires, a handful of dim apartment lights far away in the fog. There is a SUBTLE impossible detail: a faint second reflected pair of headlights appears in the glass on the left over a completely empty parallel track. Below, at arm's reach, the large, legible dispatch instruments fill the lower 40 percent in a single unified scene. Front left: a vintage two-way radio with a chunky corded black microphone, ribbed tuning dial and a small warm amber frequency scale. Front center: a beautiful sloped charcoal enameled signal panel, a minimalist illuminated horizontal pale mint rail line diagram with one fork, red and white indicator lamps and one chunky ivory lever. Front right: a small off-white CRT in a chunky housing showing a grainy green monochrome security feed of an EMPTY train platform, with a small red seven-segment clock reading exactly "00:13" on top. Warm tungsten task lamp kissing the corner of a paper railway logbook. Lived-in tactile mechanical detail, dark petrol blue-green shadows and midnight ink, jewel-like but restrained warm highlights, dramatic and quietly uncanny. Sharp readable focal points and large areas of quiet shadow. No people, no hands, no extra typography, no game title, no logos, no watermark, no HUD or webpage, no floating elements, no split composition.
```

### Midnight

`assets/scenes/midnight.png`

```plaintext
Use case: precise-object-edit. This is a background continuity plate for two shots of a Korean railway mystery. Image 1 is the edit target. Reproduce the SAME exact 16:9 camera position, crop, proportions and realistic painted detail of this cabin. Do NOT redesign or change the room, rail map, lever, desk, phone, radio, book, objects, window, mountains, apartment lights or rain whatsoever. Only three changes:
1. The train has LEFT. Remove the entire train including all its illuminated windows and headlamps from the right and middle of the window, replacing it with empty, wet parallel steel railway tracks winding away into the dark rainy mist, continuing the existing tracks naturally. Also remove the two faint reflected yellow headlights on the left. There is NO train in the scene.
2. The existing sole red illuminated signal in the window is now a small glowing jade GREEN train signal with a thin green reflection on the rails in the same place. No other additional signals or objects.
3. Change ONLY the red digital clock digits above the old television from 00:13 so they clearly read "00:00", red seven segment digits, same size and position. Keep the TV image underneath unchanged. No new words anywhere.
Keep the artwork's muted night colors, camera and environment completely registered with the original. No frame, typography, titles, people or UI. Landscape 16:9 full bleed.
```

### Platform recordings

`assets/scenes/platforms.png`

```plaintext
Use case: stylized-concept. Create a precise production game sprite sheet of FOUR surveillance camera stills, arranged as a 2-by-2 grid in one 16:9 landscape canvas. Equal-size panels, no gutters, margins, dividers or frame lines. Full bleed each quadrant. The reference image establishes the specific train, lighting, era, and painted realism. The new image consists ONLY of 4 distinct full-bleed scenes as seen BY the CCTV camera itself, no monitor bezel, control room, text, timestamps, data, logos or UI. Atmospheric 1990s rural South Korea in pouring rain at midnight. Near-monochromatic desaturated silvery green-gray analog video with deep blacks, bright, wet specular reflections, highly legible sharp silhouettes and fine digital painting detail. Security camera fixed at a high corner, tilted down toward the length of a train platform.
TOP LEFT: a relatively modern rural platform in 1998 with tracks on the LEFT, fluorescent lights on the right under a steel roof, ONE old cream and teal train from the reference pulling away tail lights facing us, glowing red. No people.
TOP RIGHT: IDENTICAL to TOP LEFT, exactly the same angle, camera and platform, but train is gone, wet empty railroad tracks. No people.
BOTTOM LEFT: a DIFFERENT older small rural 1985 train stop with the tracks on the RIGHT, an old wooden platform with corrugated roof, a wooden bench and rustic little wooden waiting room on the LEFT, glowing tungsten lamp, foggy forest. Empty.
BOTTOM RIGHT: IDENTICAL to BOTTOM LEFT with ONE crucial change: in the foreground, a single middle-aged Korean male stationmaster in a dark uniform under a very conspicuous yellow open umbrella near the edge of the platform at center-right, looking directly UP at the security camera. We see the human full length, about 50% of the quadrant height, a dark silhouette with a brilliant white hand lantern raised toward the camera. The bright lemon yellow umbrella is the only vivid color. No other people. Everything else exactly the same scene, as if taken seconds apart. Keep all four camera panels exactly the same 16:9 size and aligned flush at the center axes of the image. No letters, labels or numbers anywhere.
```

### Photographs

`assets/scenes/endings.png`

```plaintext
Use case: stylized-concept. A cinematic game art production contact sheet of FOUR independent wide-screen illustrated scenes, two rows and two columns of EXACTLY equal quadrants on one landscape 16:9 image, 2x2 grid, full bleed to each quadrant, no borders, margins or gutters. Each scene is 16:9. The reference establishes the mood, train design and exquisite hand-painted realism. Render NEW storytelling moments from the same original Korean game. Dense detail, lifelike animation feature background paintings with subtle gouache texture, moody light and fine film grain. Nostalgic, moving and true to rural South Korea in the late 20th century. No letters, no symbols, no clocks or text or panel numbers.
TOP LEFT: a beautifully composed dramatic nighttime wide view of the exact old cream and teal Korean commuter train from the reference. Seen from behind completely outdoors as it rounds a wet bend and vanishes into a dark mountain railway tunnel. Two crimson tail-lights like eyes reflecting along tracks in deep blue midnight rain and power lines. Empty hillside, no people.
TOP RIGHT: at eye level a lonely vivid yellow umbrella lying overturned and abandoned in the rain on a wet deserted old wooden railway platform, near a wooden bench. A dim amber light shines under a corrugated canopy. Light trails from a passing train in the distance through mist. Very atmospheric, grief and stillness. No people.
BOTTOM LEFT: a luminous hopeful sunrise after rain, two people on a rural Korean train platform seen from behind, a gently stooped 60-year-old Korean stationmaster in navy railway uniform, gray hair and peaked cap, and his grown 26-year-old Korean daughter, her hair in a low ponytail, wearing a pale ivory short sleeve shirt tucked into high waist dark navy trousers. They stand intimately shoulder to shoulder, her arm tucked around his elbow, he carries a folded yellow umbrella pointing down in his right hand. Warm golden mist, dazzling sun rays spilling over wet platforms, teal train halted in front of them, sparkling puddles. Emotion of reunion, strong readable silhouettes in center.
BOTTOM RIGHT: a warm faded memory from 1985, an old analog family snapshot from the waist up showing the same stationmaster then age 47, in his navy uniform and peaked cap, smiling with his happy twelve-year-old daughter in a mustard yellow raincoat, she holds a little yellow umbrella over them, standing next to a vintage green train on a sunny day. A candid father and daughter photograph, close up, charming faces, sun-bleached and slightly grainy, no frame or date.
Maintain four separate and precisely aligned images with only one of the scenes in each of the four equal quadrants. No graphic design, captions, dividers, watermark or typography.
```

### Driver's cab

`assets/scenes/driver.png` supplies the platform, weathered instrument housing and the warm interior lighting.
The following is a production description of the retained artwork.
The first-person night view looks through a single wide windshield at a rainy rural station, a line of passengers, a red signal and a tunnel.
The bottom of the frame holds a round speed gauge, switches, a dark rectangular display and a lever.
In motion the game replaces the stationary view through the windshield with the two landscapes from `assets/scenes/valleys.png`.
The upper half contains the mountain valley and the lower half the moonlit river.
Railway hardware, trees, rain, the wiper and tunnel lights are drawn at runtime in `src/track-view.js`.

### Morning album

`assets/scenes/album.png`

```plaintext
Use case: illustration-story. Produce one 16:9 landscape illustrated production sheet, exactly FOUR different wide 16:9 cinematographic stills, equal quadrants in a clean 2 by 2 grid. No gaps, white lines, borders, margins, text, letterforms, subtitles or film holes. Each scene must completely fill its quadrant. This is the final family album in an original Korean railway mystery. Beautifully observed realistic hand-painted animation feature backgrounds, very finely drawn, cinematic film-still lighting, inky shadows with pale sunlight, painterly gouache, soft tactile grain, luminous reflections, rich atmospheric depth, sensitive and understated rather than melodramatic. Rural South Korea, 1980s and 1990s. The recurring prop is an unmistakable canary-yellow umbrella with a curved wooden handle.
TOP LEFT: Happy rainy summer afternoon in 1985. A 12 year old Korean girl in a mustard school raincoat with a brown school bag and her 47 year old father in dark blue railway uniform and peaked cap as seen FROM THE BACK, walking AWAY from the viewer down an old neighborhood lane under ONE open bright canary-yellow umbrella. Father is tall, comically holding it far to the girl's side so his left shoulder is getting soaked. Puddles. Cozy, golden.
TOP RIGHT: The same summer, an unforgettable lonely midnight view from inside a railway waiting room, looking through its large streaked window. An empty platform in rain. A small dark navy peaked railwayman's cap, an old brass key and round white analog silver pocket watch lying on the wooden windowsill in warm lamplight in the foreground, dark blue-black railway tracks outside, reflected red signal. NO people in this quadrant.
BOTTOM LEFT: Years later in soft blue morning light. A single 25 year old young adult Korean woman with dark hair tied low, wearing a white long-sleeved collared shirt and navy uniform vest. Seen from the side on her first day inside a 1990s railway signal cabin with analog radio dispatch equipment, listening to a black corded receiver. Small yellow umbrella hangs closed by the door. Mature thoughtful face, eyes lowered, slight nervous smile, no hat.
BOTTOM RIGHT: Years later, a very warm radiant sunlit Korean home kitchen in late summer. Still life: TWO bowls of steaming rice and modest dishes on a low wooden table, chopsticks, nearby two sets of shoes, her father's navy railway cap and the closed bright yellow umbrella by the open sunlit doorway, shadows of leaves, the feeling that someone has finally come home. No people here. No signs or legible words anywhere.
```

## Audio

The room loop, passing train and original piano score were made with Sound.
The rain loop overlaps the beginning and end for two seconds.
The pass combines an approach with its reversed tail and the score fades over its last six seconds.
The Korean radio lines are synthetic voices made locally with Qwen3-TTS VoiceDesign, an Apache-2.0 model.
The two driver lines come from one generation so that the voice matches, and so do the two stationmaster lines.
They use band-limiting, a short reflection and low-level radio noise.
To add a recording, save it as `assets/audio/<id>.mp3` and add the id to `recordedVoices` in `src/sound.js`.

```plaintext
Driver: A Korean woman in her mid thirties, a professional train driver speaking over a radio. Low, steady alto voice, clear diction, restrained tension that turns into urgency. Natural, not theatrical.
Stationmaster: A Korean man in his mid forties, a soft-spoken mid-range voice, sincere and affectionate, calm in danger, conversational pace.
```

Short mechanical clicks, static and reply key pulses use Web Audio.
The driver episode plays `assets/cab/rail.mp3` at a rate and volume set by the simulated speed.
The static game requires none of the production tools.

## Trailer

The trailer is not part of this repository.
It combines ten local gameplay recordings with the radio dialogue, score, rain, passing train and wheel sounds from the game.
The MP4 includes a selectable Korean subtitle track.
The game itself does not load the trailer.
