/* What a driver's name may be. Three layers: which characters, a list of words, and a second opinion from Cloudflare's own decision model for the ones a list can't know (jokes that only work read aloud, new insults). The list lives in words.js, encoded, so nobody has to read it. */
import { ANYWHERE, WHOLE, JOKES, FINE } from './words.js';

const DIGIT = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g' };
export const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* two names that look the same are the same: Gravel Goose, gravel-goose and Grave1 G00se */
export const foldKey = s => plain(s).replace(/[0-9]/g, d => DIGIT[d] || d).replace(/[^a-z0-9]/g, '').replace(/(.)\1+/g, '$1');
const spell = (s, one) => s.replace(/[0-9]/g, d => d === '1' ? one : DIGIT[d] || ' ');

export const rude = name => {
const low = plain(name.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')); if ((low.match(/\d+/g) || []).some(d => ['69', '420', '1488'].includes(d))) return true;
  for (const one of ['i', 'l']) {
    const text = spell(low, one).replace(/['’.]/g, ''), words = text.split(/[^a-z]+/).filter(Boolean), odd = words.filter(w => w.length === 1).length;
    /* letters spaced out (f u n) are read as one word, and so is the whole name for the jokes */
    const tight = words.join(''), look = [...words, ...(odd >= 2 || words.length === 1 ? [tight] : [])];
    const fine = w => FINE.has(w) || (w.endsWith('s') && FINE.has(w.slice(0, -1)));
    for (const w0 of look) for (const w of fine(w0) ? [] : new Set([w0, w0.replace(/(.)\1{2,}/g, '$1'), w0.replace(/(.)\1{2,}/g, '$1$1'), w0.replace(/(.)\1+/g, '$1')])) {
      if (WHOLE.has(w) || (w.endsWith('s') && WHOLE.has(w.slice(0, -1)))) return true;
      if (ANYWHERE.some(x => w.includes(x))) return true;
    }
    const joined = tight.replace(/(.)\1+/g, '$1'); if (JOKES.some(j => joined === j || (j.length > 4 && joined.includes(j)))) return true;
    const rest = words.map(w => fine(w) ? ' ' : w).join(''); if (words.length > 1 && ANYWHERE.some(x => x.length > 5 && rest.includes(x))) return true;
  }
  return false;
};
const ASK = { bad: { type: 'noul', instructions: 'This is a nickname someone typed for the public leaderboard of a driving quiz played by teenagers and adults. Is it inappropriate there? Inappropriate means swearing, sexual jokes, slurs, hate, threats, insults, drugs, drunk driving, sneaky spellings of any of those, or a joke name that sounds rude when read aloud. Real first and last names from any culture, animals, vehicles, places, food and harmless silliness are fine.' } };
const opinion = async (env, name) => {
  if (!env.AI) return 0;
  try { const r = await Promise.race([env.AI.run('@cf/cloudflare/clef-2', { model: 'clef-2', state: 'Nickname: ' + name, questions: ASK }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3500))]); return +(r.answers || r.result.answers).bad.noul || 0; } catch (e) { console.warn('no second opinion:', e.message); return 0; }
};
/* -> { name } to use, or { err } with why not */
export const checkName = async (env, raw, limit = .75) => {
  const name = String(raw || '').normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
  if (name.length > 14) return { err: 'long' }; if (!/^[\p{Script=Latin}0-9 .'-]*$/u.test(name)) return { err: 'chars' };
  if ((name.match(/\p{L}/gu) || []).length < 2) return { err: 'short' }; if ((name.match(/\d/g) || []).length > 4) return { err: 'digits' };
  const f = foldKey(name); if (['gander', 'thegander', 'gandergose', 'gosegander', 'shouldercheck'].includes(f)) return { err: 'mine' };
  if (/^(mpi|autopac|manitobapublic|admin|moderator|oficial|driver\d*$)/.test(f) || /(mpi|admin|oficial|moderator|staf)$/.test(f)) return { err: 'mine' };
  if (rude(name) || await opinion(env, name) >= limit) return { err: 'rude' };
  return { name };
};
