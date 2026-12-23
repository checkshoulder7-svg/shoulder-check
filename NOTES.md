# Shoulder Check: working notes
Manitoba driving quiz game with Gander, a goose examiner. Unofficial: no MPI logo or branding, original question wording.

## Build
- `python3 build.py` makes `out/index.html` (single page: Android app, claude.ai page, single-file copy), `out/test.html` (same, with `window.__t` for scripts), `site/` (website: installs, offline, updates itself) and `out/site/` (test copy of it).
- For a release: `SITE_URL=https://checkshoulder7-svg.github.io/shoulder-check/ python3 build.py`, so sent links show a picture.
- `./apk/build_apk.sh` makes the Android app file. It needs `apk/key.jks`, its password (`KS_PASS` or `apk/key.pass`), and apktool 2.10.0 and uber-apk-signer 1.3.0 in `apk/dl/tools` (both jars are inside the npm package `apk-mitm` 1.3.0). Never put the key or password in this project. The website is the main way to get the game, and it needs none of this.
- Every release: raise `n` in `src/version.json`, set the date, and write `news` in 36 characters or less (Gander says it once after the update).
- `python3 art/icon.py`, `art/icon_web.py`, `art/promo.py` redraw the icons, the link picture and the install screens.

## Website updates
`sw.js` holds a fingerprint of the page. Push a new `site/` and phones fetch it the next time the game opens online, then swap it in (right away if the player hasn't touched anything, otherwise at the next open or from the Update row on the home screen). Progress lives in localStorage and is never touched.
No `apple-mobile-web-app-status-bar-style` on purpose. `#sbar` (first thing in the body) is what colours the area behind the iPhone clock.

## Look (the owner's words: keep the fat linework, nothing too soft, nothing sloppy)
- Ink `#1f2838`, same weight everywhere: 4px on cards, 3.5px on controls, 5 on vehicle bodies, 4 on glass. `src/ink.css` holds the interface side.
- Inked shapes get light from above (`soft()` in soft.js). Shapes with no line stay flat. Sky, hills and fields never have lines.
- Display type Lilita One, text Overpass (road-sign lettering).

- Big outlined words use a real text stroke (`-webkit-text-stroke` + `paint-order`) inside `@supports(color:light-dark(...))`; older browsers get the text-shadow version.
- Anything standing on the ground is planted: the front page sign's posts are drawn in `scene.js` before the grass, question signs get a `tuft()`.
- Road trip map: one road (`roadX`/`swing` in views.js), two towns to a side, rails from Gillam to Churchill. Never go back to one road piece per town; the joins showed.
- Checks, run from `tests/` after a build (`./run.sh NAME.py`, needs Playwright with Chrome): `layout`, `every_screen`, `whole_map`, `screen_shapes`, `random_taps`, `saving`, `old_saves`, `toolboxes`, `train`, `switches`. For the website version run `./up.sh` first: `install_cards`, `updates`, `never_too_wide`, `nothing_moves`, `safari_engine` (needs WebKitWebDriver).

## Putting an update online
1. Change the game in `src/`, then raise `n` in `src/version.json` with a new date and a short `news` line.
2. Build with `SITE_URL` set (above) and run the checks that fit.
3. Run `./apk/build_apk.sh`. It puts the Android file in `site/Shoulder-Check.apk`. The owner wants it kept online for now. It has to be signed with the same `key.jks` as before, or it won't install over the version people have.
4. Push the source to `main` and everything in `site/` to the `gh-pages` branch. GitHub Pages serves that branch. It can take a few minutes to show.

## Pace
1 km per right answer, 2 from the 8th in a row, blitz 1 km per 2 right. 2,256 km to Churchill, about 240 rounds. `tests/pace.js` simulates it. Tin toolbox every 8 stars.

## Facts to keep straight
Practice test: 30 questions, 30 minutes, 25 to pass. MPI doesn't publish the count or pass mark (CBC reports 30; most prep sites say 24, some 25). Real test questions are private. The school bus handbook wasn't used.
