/* Opens and closes the encoded word list, so it can be edited without rude words sitting in the project in plain sight.
     node words.mjs open list.json     writes the readable list
     node words.mjs close list.json    puts it back into words.js
   anywhere: blocked wherever it shows up. whole: blocked as a word of its own. jokes: names that are rude read aloud, spaces and doubled letters taken out. fine: ordinary words and real names the first list would catch by accident. */
import fs from 'node:fs';
const F = new URL('./words.js', import.meta.url), [, , what, file] = process.argv;
if (what === 'open') { const m = fs.readFileSync(F, 'utf8').match(/'([A-Za-z0-9+/=]+)'/); fs.writeFileSync(file, JSON.stringify(JSON.parse(Buffer.from(m[1], 'base64').toString()), null, 1)); }
else if (what === 'close') { const l = JSON.parse(fs.readFileSync(file, 'utf8')); for (const k of ['anywhere', 'whole', 'jokes', 'fine']) l[k] = [...new Set(l[k])].sort(); fs.writeFileSync(F, `/* Encoded on purpose: a list of rude words. words.mjs opens it for editing. Part of it comes from the List of Dirty, Naughty, Obscene, and Otherwise Bad Words (CC BY 4.0). */\nconst L = JSON.parse(atob('${Buffer.from(JSON.stringify(l)).toString('base64')}'));\nexport const ANYWHERE = L.anywhere, WHOLE = new Set(L.whole), JOKES = L.jokes, FINE = new Set(L.fine);\n`); }
else console.log('open or close?');
