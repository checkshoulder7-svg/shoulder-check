# Corner Lot: working notes
A property trading game for 2 to 6 friends, online or on the same Wi-Fi with no internet. An original: own name, board, prices, cards and art. Nothing from any other game goes in (names, wording, artwork, layout).

## Where things are
- Live at https://corner-lot.shoulder-check.workers.dev/ (owner's Cloudflare, free plan). Worker `corner-lot`: static files from `site/`, plus `/new` and `/t/CODE` (one Durable Object `Table` per game).
- The files are parked in the `corner-lot` branch of checkshoulder7-svg/shoulder-check because the owner couldn't get into GitHub. They mean to move it to its own project later. Never touch `main` or `gh-pages` for this.

## Files
- `src/engine.js` all rules, board, cards, computer players. No screen, no network. Runs on phones and on the server. `src/room.js` who sits where, dropped phones, when the house plays.
- `src/net.js` the three kinds of game (online, on this phone, guest of a phone). `src/rtc.js` phone to phone by scanning codes, no server.
- `src/main.js` screens, `style.css`, `icons.js`, `sound.js`. `server/worker.js` the server.
- `src/world.js` the 3D table: camera, pieces, dice, touch. `plan.js` where everything stands (spaces, plots, river, streets). `models.js` pieces and buildings. `geo.js` the mesh builder and the one lighting shader. `faces.js` every flat picture: signs on the spaces, city floor, postcards. `flat.js` a plain board for phones with no 3D.
- Raise `PROTO` in engine.js if saved games or messages change shape; older phones are then told to reopen.

## Look (what the owner asked for)
Night, dark and moody, easy on the eyes; only a hint of vaporwave. Near-black sky and water, a low ember sun, colours kept low. No bright neon outlines. A square board with a real 3D city in the middle. Spaces are lit signs on dark plates; the colour of the sign is the set. An owner's colour shows on the strip, the edge of the board and the buildings.
Plots are part of the city, never toy houses or hotel markers. Empty lot, then shops when bought (more as you own more of the set), low-rise, mid-rise, high-rise, skyscraper. Each set has its own building style.
Two resting views: low over the city, and straight overhead. Drag down on the board or tap the button and it snaps.

## Rules that are ours
- 36 spaces: four corners, eight a side. The last space on each side is never for sale, so every city has room beside it.
- Rent has to be asked for. The landlord taps Collect before the turn passes, or the visitor slips away. The visitor can't end the turn for 4 seconds (`GRACE`). Computers forget 7 to 24% of the time, less for big rents. Phones that dropped off still collect.
- Building (`opts.build`): `pair` (default) two of a set up to mid-rise and the third unlocks the rest; `set` the whole set first; `land` one step each time you stop on your own city. With `set` and nobody trading, only about 1 in 6 four-player games ever saw a building.
- In "To the end" games rents climb 50% every 5 rounds after round 15 and paydays stop after round 30, so games finish (about 30 rounds in simulations).

## Build and check
`npm install`, `node build.mjs` (makes `site/` and `server/out/worker.js`), `./apk/build_apk.sh` (needs `apk/key.jks`, `apk/key.pass`, which are never in this project, plus apktool 2.10.0 and uber-apk-signer 1.3.0 in `apk/dl/tools`). Raise `n` in `src/version.json` each release. The Android app only shows the website, so it needs a new file only when the shell itself changes. New icons and link picture: see the top of `art/make.py`.
Checks after `node build.mjs test`, with `node tests/serve.mjs out 8123` and `node tests/online.mjs` running:
- rules: `turns.mjs` (nobody rolls without earning it), `rent.mjs`, `build.mjs`, `sim.mjs N set|pair|land` (balance)
- screens: `play.py` (table and game agree), `whole.py` (a full game at speed), `hands.py` (touch), `gallery.py 390x844` (photographs every screen), `flat.py`
- phones: `multi.py` (three online), `lan.py` (three, no server), `offline.py` (needs `node build.mjs` and `node tests/serve.mjs site 8124`)

## Putting it online
The workspace can't reach Cloudflare directly. Push here, then a throwaway loader Worker copies `site/` and `server/out/worker.js` from this branch at one commit into a throwaway D1 table, and the Cloudflare connector uploads them as static assets plus the Worker. Delete the loader and the table afterwards. The first upload made the Durable Object class (`migrations` v1); leave `migrations` out after that.
