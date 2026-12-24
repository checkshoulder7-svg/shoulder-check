# Shoulder Check: working notes
Manitoba driving quiz game with Gander, a goose examiner. Unofficial: no MPI logo or branding, original question wording.

## Build
- `python3 build.py` makes `out/index.html` (single page: claude.ai page, single-file copy), `out/app.html` (the page inside the Android file), `out/test.html` (same as the single page, with `window.__t` for scripts), `site/` (website: installs, offline, updates itself) and `out/site/` (test copy of it).
- For a release: `SITE_URL=https://checkshoulder7-svg.github.io/shoulder-check/ python3 build.py`, so sent links show a picture.
- `./apk/build_apk.sh` makes the Android app file. It needs `apk/key.jks`, its password (`KS_PASS` or `apk/key.pass`), and apktool 2.10.0 and uber-apk-signer 1.3.0 in `apk/dl/tools` (both jars are inside the npm package `apk-mitm` 1.3.0). Never put the key or password in this project. The website is the main way to get the game, and it needs none of this.
- Every release: raise `n` in `src/version.json`, set the date, and write `news` in 36 characters or less (Gander says it once after the update).
- `python3 art/icon.py` redraws the icons, `python3 art/promo.py` the link picture and the install screens (build first).

## Website updates
`sw.js` holds a fingerprint of the page. Push a new `site/` and phones fetch it the next time the game opens online, then swap it in (right away if the player hasn't touched anything, otherwise at the next open or from the Update row on the home screen). Progress lives in localStorage and is never touched.
No `apple-mobile-web-app-status-bar-style` on purpose. `#sbar` (first thing in the body) is what colours the area behind the iPhone clock.

## Android file updates
`app.html` carries the game as text plus a small loader (`LOADER` in build.py). `src/app.js` looks at `version.json` on the website and keeps a newer `app.html` in localStorage; the loader starts whichever is newest. A fetched copy that fails to start is dropped at the next start. `tests/app_updates.py` plays all of that through.

## Look: "Long haul" (the owner's words: more mature, still a game, a bit playful. Earlier: nothing too soft, nothing sloppy)
- A prairie highway in the evening. Page `#141a30`, bars `#0f1427`, cream lettering `#fff3e2`, one amber accent `#ffbf69`, mint for right, coral for wrong. All in `:root` in style.css.
- No outlines on the interface. Parts are told apart by shade, and anything you press has a darker lip that sinks. Drawn things keep a thin seam in INK (`seam()` in soft.js).
- Red Hat Display 800 for titles and buttons, Red Hat Text for reading. Overpass only on road signs and licence plates.
- `scene.js` is the road in perspective, `THEMES` has seven evenings from canola to Churchill. `rear.js` has every vehicle from behind with Gander in it, `art.js` from the side. `marks.js` has a landmark for each town. Anything standing on the ground gets a shadow or a tuft, never a floating leg.
- Diagrams and drills happen at dusk with headlights. "You" is always the red car; the text says so.
- Only our own characters. Gladstone's stone is a plain one with a flower, because the town's Happy Rock is a known mascot, and Portage's can has no brand on it.
- The knob of a switch is exactly as tall as its slot.

- Road trip map: one road (`roadX`/`swing` in views.js), two towns to a side, rails from Gillam to Churchill. Never go back to one road piece per town; the joins showed.
- Checks, run from `tests/` after a build (`./run.sh NAME.py`, needs Playwright with Chrome): `layout`, `every_screen`, `whole_map`, `screen_shapes`, `random_taps`, `saving`, `old_saves`, `toolboxes`, `train`, `switches`, `more_screens`, `app_updates`. `look.py` photographs any screen you name. For the website version run `./up.sh` first: `install_cards`, `updates`, `saved_for_offline`, `never_too_wide`, `nothing_moves`, `safari_engine` (needs WebKitWebDriver).

## Putting an update online
1. Change the game in `src/`, then raise `n` in `src/version.json` with a new date and a short `news` line.
2. Build with `SITE_URL` set (above) and run the checks that fit.
3. Run `./apk/build_apk.sh`. It puts the Android file in `site/Shoulder-Check.apk`. The owner wants it kept online for now. It has to be signed with the same `key.jks` as before, or it won't install over the version people have.
4. Push the source to `main` and everything in `site/` to the `gh-pages` branch. GitHub Pages serves that branch. It can take a few minutes to show.

## Leaderboard
- Screen: `src/board.js` (website and Android file only; the single page doesn't have it). Server: `server/worker.js` with `names.js` (what a name may be), `words.js` (encoded word list, edit it with `words.mjs`) and `schema.sql`.
- It runs in the owner's Cloudflare account (free plan): Worker `scores` at https://scores.shoulder-check.workers.dev, D1 database `shoulder-check`, bindings DB, AI and the secret SALT. Claude reaches it through the Cloudflare connector.
- The owner's rule: people type their own name, with limits for inappropriate stuff. A name goes through the word list, then Cloudflare's `clef-2` decision model (blocked at .75). If the model can't be reached, the list decides alone. Three reports from different drivers, or one if the model agrees at .35, take a name down and the driver picks another.
- Weeks start on Monday, Manitoba time. The phone counts km for the week, the server adds at most what could really have been driven since the last visit. Last week's first gets a gold toolbox, second and third chrome, the rest of the top half tin.
- To remove somebody by hand: `DELETE FROM players WHERE name = '...'`. To stop a name coming back, add its `fold` to `banned`.
- To put a new server online: push it to `main`, upload `server/loader.js` as Worker `loader` with the DB binding, open https://loader.shoulder-check.workers.dev/?sha=COMMIT, then upload Worker `scores` with the files from table `src` and `keep_bindings: ["secret_text"]`. Delete the loader and the table afterwards.
- Checks: `node --no-warnings tests/scores.mjs` (the rules), `board_ui.py` and `board_shapes.py` (the screen, run `./up.sh` first).

## Pace
1 km per right answer, 2 from the 8th in a row, blitz 1 km per 2 right. 2,256 km to Churchill, about 240 rounds. `tests/pace.js` simulates it. Tin toolbox every 8 stars.
- 29 vehicles, 12 pieces of roof cargo and 15 flags (all in `TOPPERS`; `S.top` is the cargo, `S.flag` the flag). Eleven of them have `at: 'Town'` in the art files: only reaching that town gives them, and `merge` hands them to anyone who has already been. The other 45 (one is the starter) last until about Churchill at four rounds a day.
- New vehicles need a side view (`art.js` or `garage.js`) and a rear view with the same id (at most 12 letters or digits). `FIT` in `toppers.js` says, for each vehicle, where its cargo rests, where the flagpole stands and where Gander leans out; the comment above it explains the numbers. In the art itself, `own` is loose bits that come off for cargo or a flag, `u` what is in front of the rider from behind, `seat` a seat for him to sit on.
- Small rides (moped, motorcycle, quad, snowmobile) never carry cargo, they tow it: `trailer` and `sleigh`, with the plate on the back of those. Cargo that means nothing from the end (the fish, the couch, the goose) is drawn sideways from behind.
- Look at every vehicle up close after a change, not just as thumbnails. That is where a floating mirror or a loose bumper shows. `tests/close_up.py ids` is one or more vehicles very big, `small_ones.py id` one vehicle with every cargo, `all_gear.py goose+bear` all 29 with the same gear, `four_small.py` the four that tow, `rear_cargo.py` the cargo from behind, and `look.py` real screens with `moped+goose+bear`.
- `park.js` runs both parking drills. Signals follow MPI: right before parking, left (away from the curb) plus a shoulder check before leaving. MPI doesn't list angle parking as a road test exercise, and the drill says so. `tests/parking.py` drives both.

## Facts to keep straight
Practice test: 30 questions, 30 minutes, 25 to pass. MPI doesn't publish the count or pass mark (CBC reports 30; most prep sites say 24, some 25). Real test questions are private. The school bus handbook wasn't used.
- The drive must never pop. Nothing beside the road may switch on, off or to another colour at a set distance: colours come from `tone(z)`, far things fade in with `near(z)`, and things leave only once they are off the picture. Every prop needs a line in `ROOTED` (outline for its shadow, height, where its base is), so it throws a shadow away from the sun and stands in grass or snow. `tests/pops.py` halves each step of road until only true jumps are left and must say 0; `drive.py` shows every landscape, `draw_speed.py` times a frame.
- "Send it to a friend" shares `guide/install-guide.pdf` with the link in the message (`sendIt` in web.js). `guide/make.py` is what built it, in another chat; it needs the site's version 6 files, so redo those paths before running it. Phones only open the share menu right after a tap, so the PDF is fetched a few seconds after opening and kept in its own store. `tests/send_guide.py` tries every kind of phone. The Android app has no such button.
