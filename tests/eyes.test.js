const test = require('node:test'), assert = require('node:assert');
const N = require('../js/noise.js'), L = require('../js/look.js');
const SR = 22050;
function loud(x) { let s = 0, m = 0; for (const v of x) { s += v * v; m = Math.max(m, Math.abs(v)); } return { rms: Math.sqrt(s / x.length), max: m }; }
// energy in 6 bands + how bumpy it is over time: a rough "fingerprint"
function print(x) {
  const bands = [80, 200, 500, 1200, 2800, 5500], out = []; let prev = 0;
  for (const f of bands) { const a = Math.exp(-2 * Math.PI * f / SR); let y = 0, e = 0; for (const v of x) { y = v * (1 - a) + y * a; e += y * y; } out.push(e - prev); prev = e; }
  const t = out.reduce((a, b) => a + b, 0) || 1; const o = out.map(v => v / t);
  const c = []; for (let i = 0; i + 1102 < x.length; i += 1102) { let e = 0; for (let j = 0; j < 1102; j++) e += x[i + j] ** 2; c.push(Math.sqrt(e / 1102)); }
  const m = c.reduce((a, b) => a + b) / c.length; o.push(Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / c.length) / m / 2); return o;
}
const all = Object.fromEntries(N.names.map(n => [n, N.make(n, SR)]));
test('every sound is loud enough, never too loud, never broken', () => { for (const n in all) { const { rms, max } = loud(all[n]); assert(Number.isFinite(rms) && rms > .04 && max <= .96, n + ' ' + rms + ' ' + max); } });
test('no sound clicks when it loops', () => { for (const n in all) { const x = all[n]; let big = 0; for (let i = 1; i < x.length; i++) big = Math.max(big, Math.abs(x[i] - x[i - 1])); assert(Math.abs(x[0] - x[x.length - 1]) <= big, n); } });
test('no two sounds are alike', () => { const k = Object.keys(all), p = k.map(n => print(all[n])); let low = [9]; for (let i = 0; i < k.length; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(...p[i].map((v, q) => v - p[j][q])); if (d < low[0]) low = [d, k[i], k[j]]; } console.log('closest pair', low); assert(low[0] > .05, low.join(' ')); });
test('colours get the right names', () => { const C = { black: [10, 10, 12], white: [250, 250, 248], red: [200, 30, 30], orange: [240, 130, 30], yellow: [240, 210, 40], green: [50, 160, 60], blue: [40, 90, 200], brown: [120, 80, 40] }; for (const n in C) assert.equal(L.colour(...C[n]).name, n); });
test('the small thing on top wins', () => { const sq = (a, b) => [[a, a], [b, a], [b, b], [a, b]], P = [{ shapes: [sq(0, 1)] }, { shapes: [sq(.4, .6)] }]; assert.equal(L.partAt(P, .5, .5), 1); assert.equal(L.partAt(P, .1, .1), 0); assert.equal(L.partAt(P, 2, 2), -1); });
const PA = require('../js/paintings.js'), F = require('../js/friend.js'), fs = require('node:fs'), path = require('node:path');
const PLACES = [ // points I checked by eye on each painting
  [[.3, .3, 'The giant wave'], [.65, .68, 'Snowy mountain'], [.6, .92, 'A boat'], [.8, .2, 'Pale sky'], [.2, .9, 'Rough sea'], [.8, .65, 'A boat']],
  [[.905, .17, 'The moon'], [.355, .53, 'A star'], [.2, .6, 'Tall dark tree'], [.57, .7, 'Church'], [.5, .35, 'Swirling sky'], [.65, .9, 'Sleeping village'], [.62, .66, 'Blue hills']],
  [[.61, .31, 'The sun'], [.61, .7, 'Sunlight on the water'], [.48, .73, 'A little boat'], [.8, .8, 'Calm water'], [.8, .1, 'Misty sky']],
  [[.4, .45, 'Her face'], [.62, .54, 'The pearl'], [.5, .22, 'Blue headscarf'], [.82, .5, 'Yellow scarf'], [.1, .5, 'Darkness'], [.6, .85, 'Brown coat']]];
test('the finger finds the right things in every painting', () => PLACES.forEach((L2, i) => L2.forEach(([x, y, n]) => assert.equal(PA[i].parts[L.partAt(PA[i].parts, x, y)].name, n, PA[i].title + ' ' + x + ',' + y))));
test('every part has a real sound, room for a finger, and a file', () => PA.forEach(p => { assert(fs.existsSync(path.join(__dirname, '..', p.file))); assert.equal(p.choices.length, 4); p.parts.forEach((q, i) => { assert(N.names.includes(q.sound)); let hits = 0; for (let a = 0; a < 100; a++) for (let b = 0; b < 100; b++) if (L.partAt(p.parts, (a + .5) / 100, (b + .5) / 100) === i) hits++; assert(hits >= 20, p.title + ' ' + q.name + ' ' + hits); }); }));
test('two parts of one painting never share a sound', () => PA.forEach(p => assert.equal(new Set(p.parts.map(q => q.sound)).size, p.parts.length, p.title)));
test('names suggest sensible sounds, and saved files are safe', () => { assert.equal(F.guess('My dog'), 'heart'); assert.equal(F.guess('Blue sea'), 'water'); assert.equal(F.guess('zzz'), 'soft'); const h = F.file({ img: '', parts: [{ name: '</script><b>' }] }, ''); assert.equal(h.split('</script>').length, 2); });
