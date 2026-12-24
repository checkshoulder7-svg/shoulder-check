# Corner Lot: working notes
A property trading game for 2 to 6 friends, online or on the same Wi-Fi with no internet. An original: own name, board, prices, cards and art. Nothing from any other game goes in (names, wording, artwork, layout). The feel is calm and uncluttered.

## Where things are
- Live at https://corner-lot.shoulder-check.workers.dev/ (owner's Cloudflare, free plan). Worker `corner-lot`: static files from `site/`, plus `/new` and `/t/CODE` (one Durable Object `Table` per game).
- The files are parked in the `corner-lot` branch of checkshoulder7-svg/shoulder-check because the owner couldn't get into GitHub. They mean to move it to its own project later. Never touch `main` or `gh-pages` for this.

## Files
- `src/engine.js` all rules, board, cards, computer players. No screen, no network. Runs on phones and on the server. `src/room.js` who sits where, dropped phones, when the house plays.
- `src/net.js` the three kinds of game (online, on this phone, guest of a phone). `src/rtc.js` phone to phone by scanning codes, no server.
- `src/main.js` screens, `art.js`, `sound.js`, `style.css`. `server/worker.js` the server.
- Raise `PROTO` in engine.js if saved games or messages change shape; older phones are then told to reopen.

## Look
Everything is grey until somebody owns it: colour on the board only ever means whose it is. Sets are told apart by a mark. Asphalt `#1d1f22`, cream `#f4f2ec`, no accent colour. Schibsted Grotesk. The board is the frame of the phone and everything happens in the middle.

## Rules that are ours
36 spaces, sets of three, four building levels, the Towing Co. collects impound fees, and in "To the end" games rents climb 50% every 5 rounds after round 15 and paydays stop after round 30, so games finish (about 25 rounds in simulations).

## Build and check
`npm install`, `python3 art/make.py`, `python3 art/preview.py`, `node build.mjs` (makes `site/` and `server/out/worker.js`), `./apk/build_apk.sh` (needs `apk/key.jks`, `apk/key.pass`, which are never in this project, plus apktool 2.10.0 and uber-apk-signer 1.3.0 in `apk/dl/tools`). Raise `n` in `src/version.json` each release. The Android app only shows the website, so it needs a new file only when the shell itself changes.
Checks after `node build.mjs test`, with `node tests/serve.mjs out 8123` and `node tests/online.mjs` running: `sim.mjs` (balance and rule checks), `multi.py` (three phones online), `lan.py` (three phones, no server), `gallery.py` (every screen, three sizes), `offline.py`.

## Putting it online
The workspace can't reach Cloudflare directly. Push here, then a throwaway loader Worker copies `site/` and `server/out/worker.js` from this branch at one commit into a throwaway D1 table, and the Cloudflare connector uploads them as static assets plus the Worker. Delete the loader and the table afterwards. The first upload made the Durable Object class (`migrations` v1); leave `migrations` out after that.
