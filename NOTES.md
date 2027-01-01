# Guitar study path: working notes
This branch is its own project. It sits in this repository because that is how files reach the owner's Cloudflare. Never touch `main`, `gh-pages` or `corner-lot` for it.

## What the owner asked for (keep these)
- Set up like the video course: 32 lessons, each locked until the checkpoint before it is passed (8 of 10, the last one 16 of 20). A locked lesson can be tested into.
- It should look like a guitar, with wood. One fixed look in light and dark. Videos inside the lessons. Sounds, above all on the notes.
- Low E is always on the left, in every picture. No mirrored view: they play a right-handed guitar upside down and are used to reading it this way.
- One fingering per chord. Other voicings were tried and taken out. No microphone feature; they use another app for listening.
- The chord picture names every string, numbers them 6 to 1 and marks the root strings.
- The rainbow colours for 1 to 7 match the videos. Keep them.

## Files
- `src/engine.js` music theory and question makers. `src/lessons.js` the 32 lessons. Both are checked by `tests/theory.mjs`.
- `src/core.js` progress, merging and syncing. `src/sound.js` the strings, the guitar's body, knocks, little scores (`n:` one note, `l:` a line of notes, `p:` string-fret spots, `s:` a strum, `c:` a chord by name, `r:` a rhythm, `d:` a strum pattern, `h:` harmonics). `src/draw.js` every picture. `src/app.js` the screens, video, checkpoints, tools, touch. `src/style.css`, `src/index.html`, `src/sw.js` (opens without the internet).
- Anything with `data-g` is a picture of strings that plays: tap one, or swipe across. `.zone` is the soundhole, which answers on touch down.
- `tex/` makes the woods, the signs font and the icons. `server/guitar.js` the server. `apk/` the Android app.

## Build and check
`npm i`, then `python3 build.py` writes `out/` and `deploy.json`. Checks, from `tests/` (Playwright with Chrome): `touch.py` every note under a finger, `course.py` the whole course on two devices against the real server code, `video.py` a pretend YouTube, `sizes.py` every page at seven sizes under the real security rules and offline, `sound.py` tuning and loudness, `node theory.mjs`, `node pitch.mjs`, `bash api.sh` the server on its own. `see.py 'name|390|844|chords|eight'` photographs a screen to /tmp.

## The server and the Project tree
- Worker `guitar`: static files from `out/` with the rules in `server/headers.txt`, and `/api/*` in `server/guitar.js`. D1 database `guitar`: `course` (one row, the progress), `backup` (each day's start, two months), `kv` (`ticked`: which lessons this app ticked off in the tree; `tree-before`: the tree's guitar project as it was before its links were switched to this app), `sess`.
- Signing in sends the passcode to the Project tree's own login through a service binding. This app never stores it, and the tree's limit of six wrong tries counts.
- A newly passed lesson is ticked off once in the tree (`projects/guitar`, steps whose link ends in `#lesson-N`). Un-ticking it there by hand is respected. Resetting the course takes back only what was ticked from here. The tree's server was not changed.

## Putting a new version online
1. Build, run the checks, commit `out/` and `deploy.json`, push this branch.
2. Upload `server/loader.js` as Worker `guitar-loader` (nodejs_compat, D1 binding DB to `guitar`, plain text SHA with the commit), switch its workers.dev address on and open https://guitar-loader.shoulder-check.workers.dev/ until it says all of them are there (a different path each time, `/2`, `/3`, or the fetch tool repeats its stored copy). Then delete the Worker.
3. Upload them as static assets (assets-upload-session, then assets/upload), then the Worker `guitar` with `worker.js` from the table, the bindings DB, TREE (service `project-tree`), TREE_DB (D1 of the tree), and `assets.config` with `_headers` from `headers.txt` and `run_worker_first: ["/api/*"]`. Drop table `up`.

The Worker serves `/` with a service worker (`sw.js`) that keeps the last version for offline use: an open app picks up a new version the next time it returns to the lesson list, or at the next start.

## Android app
`VERSION=2 ./apk/build_apk.sh`, then build the site again so the download is the new one. It only shows the website, so most updates need no new app. It must be signed with the same `key.jks`; the owner has it with its password. Never put either in this project. `apk/fingerprint.txt` is public and goes into `/.well-known/assetlinks.json`, which is what makes lesson links open in the app.
