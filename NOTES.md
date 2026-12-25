# Corner Lot: working notes
A property trading game for 2 to 6 friends, online or on the same Wi-Fi with no internet. An original: own name, board, prices, cards and art. Nothing from any other game goes in (names, wording, artwork, layout).

## Where things are
- Live at https://corner-lot.shoulder-check.workers.dev/ (owner's Cloudflare, free plan). Worker `corner-lot`: static files from `site/`, plus `/new` and `/t/CODE` (one Durable Object `Table` per game).
- The files are parked in the `corner-lot` branch of checkshoulder7-svg/shoulder-check because the owner couldn't get into GitHub. They mean to move it to its own project later. Never touch `main` or `gh-pages` for this.

## Files
- `src/engine.js` all rules, board, cards, computer players. No screen, no network. Runs on phones and on the server. `src/room.js` who sits where, dropped phones, when the house plays.
- `src/net.js` the three kinds of game (online, on this phone, guest of a phone). `src/rtc.js` phone to phone by scanning codes, no server.
- `src/main.js` screens, `style.css`, `icons.js`, `sound.js`. `server/worker.js` the server.
- `src/world.js` the 3D table: camera, pieces, dice, touch. `plan.js` where everything stands (spaces, plots, blocks, avenues, how tall the city may get). `city.js` the towers. `models.js` pieces, plots and dice. `geo.js` the mesh builder and the one lighting shader. `faces.js` every flat picture: spaces, streets, badges, postcards. `flat.js` for phones without 3D.
- `src/full.js` full screen, and getting it back after the phone has been away.
- Raise `PROTO` in engine.js if saved games or messages change shape; older phones are then told to reopen.

## Look (what the owner asked for)
Night in the city: dark, moody, easy on the eyes. No vaporwave sun, no neon outlines, no toy houses. Text is low-key: Big Shoulders (tall and narrow like the towers) for names, money and headings; Overpass (from road signs) for everything else, mostly regular weight. One warm light: whatever is lit is the thing to press, everything else is dark glass.
A square board, and the properties are what you should see first. The owner plays on a phone and asked twice for bigger, clearer properties (versions 6 and 7), so everything has to read on a screen 390 points wide with the whole board in view, about 34 points to a space. Each property is a strip running in from the edge (`plan.js`): its space, two units long, then its lot (`DEEP`), in the same colour (`soil` in faces.js, kind SOIL in the shader) with the owner's line round both. The space is two squares: name and price on the outside, picture on the inside, where pieces stand. Names are always shown and always equally tall; long ones are set narrower, not smaller (`word` in faces.js). Set colours are bright enough to tell apart at arm's length, everything that isn't a property stays dark. The first lot on each side stands in a corner and is shallow; where lots from two sides would meet, both are cut on the diagonal (`cut`). In the middle, kept low, small and a shade quieter (`uHush`), a roundabout with a star on its island, where the dice land, a wide avenue out to each side, and four quarters of towers no taller than 2 units. (Version 4 took the roundabout out and filled the middle; the owner wanted it back.) Buildings on the lots are the same kind as downtown; an owner shows as a breath of colour, a thin line round the roofs and round the land, and the strip at the board's edge. Only the home screen shows the same city tall (`SKY` in world.js stretches it) and keeps the spaces dark (`uShow`).
The lettering turns to face whichever side you look from. The board starts at a steep angle on a phone held upright (about 66 degrees) and a lower one sideways.
Pieces have to stand out (the owner asked, version 7): they nearly fill the picture square, carry their own lamp (`uKey`), and have a thin pale edge all round (six copies pushed outward, `rimOf`), a dark patch behind them when the board is seen whole, and a ring in their colour that breathes under whoever's turn it is. Several on one space all stay on the picture, so the name is never covered.
Camera: it stays exactly where the player leaves it (`seat` in world.js), and turning and tilting always pivot on the middle of the board. One finger turns and tilts, two slide, pinch and twist; a pinch zooms toward the middle, and zooming back out brings the middle back. Turning is deliberately slow (`TURN`, `TILT`). Near the top it clicks into the view from above. It moves by itself only for your own roll, move and purchase, then goes back to your seat; turning it meanwhile doesn't leave it off-centre, zooming or sliding takes it over for the rest of the turn. Other people's dice and pieces move while the view stays still. If the roundabout can't be seen, dice tumble in front of everything instead.
Sets: every list, trade and card uses the set's colour for outlines, and shows who has the rest of the set. Tapping a city opens a small card (owner, what's built, rent, next step, the set) without covering the board.

## Full screen
- Android browser tab: the first tap fills the screen (`full.js`), and so does the first tap after coming back. Stepping out on purpose is respected. Switch in the menu.
- Installed from the website: `display_override: fullscreen`. Coming back from the recent apps could leave a strip by the camera (seen on the owner's phone with the driving app), so `viewport-fit` is flipped to auto and back, and one tap asks for full screen again if something is still missing.
- Android app: `fill()` again on resume, focus and turning the phone, now and 0.4 s and 1.2 s later.
- iPhone: only from the Home Screen icon. `#sbar` colours the area behind the clock; no status-bar-style tag on purpose.

## Rules that are ours
- 36 spaces: four corners, eight a side. The last space on each side is never for sale, so every city has room beside it.
- Rent has to be asked for. The landlord taps Collect before the turn passes, or the visitor slips away. The visitor can't end the turn for 4 seconds (`GRACE`). Computers forget 7 to 24% of the time, less for big rents. Phones that dropped off still collect.
- Building (`opts.build`): `pair` (default) two of a set up to mid-rise and the third unlocks the rest; `set` the whole set first; `land` one step each time you stop on your own city. With `set` and nobody trading, only about 1 in 6 four-player games ever saw a building.
- In "To the end" games rents climb 50% every 5 rounds after round 15 and paydays stop after round 30, so games finish (about 30 rounds in simulations).

## Build and check
`npm install`, `node build.mjs` (makes `site/` and `server/out/worker.js`), `./apk/build_apk.sh` (needs `apk/key.jks`, `apk/key.pass`, which are never in this project, plus apktool 2.10.0 and uber-apk-signer 1.3.0 in `apk/dl/tools`). Raise `n` in `src/version.json` each release. The Android app only shows the website, so it needs a new file only when the shell itself changes. New icons and link picture: see the top of `art/make.py`.
Checks after `node build.mjs test`, with `node tests/serve.mjs out 8123` and `node tests/online.mjs` running:
- rules: `turns.mjs` (nobody rolls without earning it), `rent.mjs`, `build.mjs`, `sim.mjs N set|pair|land` (balance)
- full screen: `full.py` (run under `xvfb-run -s "-screen 0 500x900x24"`), Safari's engine: `safari.py` (needs `webkit2gtk-driver`, also under xvfb)
- screens: `play.py` (table and game agree), `whole.py` (a full game at speed), `hands.py` (touch, and whose moves the camera follows), `gallery.py 390x844` (photographs every screen), `flat.py`
- phones: `multi.py` (three online), `lan.py` (three, no server), `offline.py` (needs `node build.mjs` and `node tests/serve.mjs site 8124`)

## Putting it online
The workspace can't reach Cloudflare directly. Push here, then a throwaway loader Worker copies `site/` and `server/out/worker.js` from this branch at one commit into a throwaway D1 table, and the Cloudflare connector uploads them as static assets plus the Worker. Delete the loader and the table afterwards. The first upload made the Durable Object class (`migrations` v1); leave `migrations` out after that.
