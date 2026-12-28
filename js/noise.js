// Every sound is made here with maths. No recordings.
// Each maker returns a loop (Float32Array). It ends where it starts, so it never clicks.
(function (root) {
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const TAU = Math.PI * 2;
  // blend the extra tail into the start, so the loop has no seam
  function seam(x, n) {
    const f = x.length - n, out = x.slice(0, n);
    for (let i = 0; i < f; i++) { const k = i / f; out[i] = x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k); }
    return out;
  }
  function level(x, rms) {
    let s = 0, m = 0; for (const v of x) s += v * v; s = Math.sqrt(s / x.length) || 1;
    let g = rms / s; for (const v of x) m = Math.max(m, Math.abs(v) * g); if (m > 0.95) g *= 0.95 / m;
    for (let i = 0; i < x.length; i++) x[i] *= g; return x;
  }
  // noise through a moving band filter
  function air(sr, sec, r, freq, q, amp) {
    const n = Math.round(sr * sec), x = new Float32Array(n + Math.round(sr * 0.5)); let lo = 0, bd = 0;
    for (let i = 0; i < x.length; i++) {
      const p = (i % n) / n, f = 2 * Math.sin(Math.PI * Math.min(freq(p), sr / 7) / sr);
      const hi = (r() * 2 - 1) - lo - q * bd; bd += f * hi; lo += f * bd; x[i] = bd * amp(p);
    }
    return seam(x, n);
  }
  // add a ringing note, wrapping round the end of the loop
  function ring(x, sr, at, f, len, vol, parts) {
    const n = Math.min(x.length, Math.round(len * 5 * sr)), a = Math.round(at * sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr; let v = 0;
      for (const [m, g, d] of parts) v += g * Math.sin(TAU * f * m * t) * Math.exp(-t / (len * d));
      x[(a + i) % x.length] += v * vol * Math.min(1, t / 0.004);
    }
  }
  const wave = (p, k, o) => 0.5 + 0.5 * Math.sin(TAU * (p * k + (o || 0)));
  const BELL = [[1, 1, 1], [2, .5, .6], [3.01, .22, .35], [4.2, .1, .2]], WOOD = [[1, 1, 1], [3.9, .3, .25]], SOFT = [[1, 1, 1], [2, .15, .7]];
  const MAKE = {
    wind: (sr, r) => air(sr, 8, r, p => 260 + 420 * wave(p, 1) + 160 * wave(p, 3, .3), .28, p => .45 + .55 * wave(p, 2, .1)),
    water: (sr, r) => { const a = air(sr, 8, r, p => 420 + 500 * wave(p, 2), .9, p => .15 + Math.pow(wave(p, 2), 2)), b = air(sr, 8, r, p => 2300, 1.2, p => .5 * Math.pow(wave(p, 2, -.08), 4)); return a.map((v, i) => v + b[i]); },
    bigwave: (sr, r) => { const a = air(sr, 8, r, p => 90 + 260 * wave(p, 1), .7, p => .5 + wave(p, 1)), b = air(sr, 8, r, p => 1200 + 1800 * wave(p, 1), 1.3, p => .8 * Math.pow(wave(p, 1), 3)); return a.map((v, i) => v + b[i]); },
    leaves: (sr, r) => { const x = air(sr, 6, r, p => 3400 + 900 * wave(p, 2), .9, p => .12 + .5 * Math.pow(wave(p, 3), 2)); for (let k = 0; k < 90; k++) { const a = Math.floor(r() * x.length), l = Math.floor(sr * (.006 + r() * .02)), g = .3 + r(); for (let i = 0; i < l; i++) x[(a + i) % x.length] += (r() * 2 - 1) * g * (1 - i / l); } return x; },
    sun: (sr) => { const x = new Float32Array(sr * 6); [[0, 392], [1.5, 494], [3, 587], [4.5, 494]].forEach(([t, f]) => { ring(x, sr, t, f, 1.1, .5, BELL); ring(x, sr, t, f / 2, 1.3, .35, SOFT); }); return x; },
    stars: (sr, r) => { const x = new Float32Array(sr * 6), s = [1568, 1760, 2093, 2349, 2637, 3136]; for (let k = 0; k < 16; k++) ring(x, sr, k * .375 + r() * .12, s[Math.floor(r() * 6)], .3, .3 + r() * .4, BELL); return x; },
    wood: (sr) => { const x = new Float32Array(sr * 4); [[0, 196], [.5, 147], [1, 220], [2, 196], [2.5, 147], [3, 165]].forEach(([t, f]) => ring(x, sr, t, f, .16, .8, WOOD)); return x; },
    voice: (sr) => { // a soft "mmm-ah" hum: a buzz shaped by two mouth resonances
      const sec = 6, n = sr * sec, x = new Float32Array(n), notes = [220, 247, 262, 247, 220, 196]; let ph = 0, f = 196;
      for (let i = 0; i < n; i++) { const t = i / sr, goal = notes[Math.floor(t) % 6]; f += (goal - f) * 6 / sr; ph += f * (1 + .008 * Math.sin(TAU * 5 * t)) / sr; const open = .5 - .5 * Math.cos(TAU * t); let v = 0; for (let h = 1; h <= 12; h++) { const F = f * h, a = Math.exp(-Math.pow((F - (350 + 350 * open)) / 170, 2)) + .5 * Math.exp(-Math.pow((F - 1150) / 220, 2)) * open + (h === 1 ? .5 : 0); v += a * Math.sin(TAU * ph * h); } x[i] = v * (.25 + .75 * open); }
      return x; },
    grass: (sr, r) => { const x = air(sr, 6, r, p => 1900, 1.1, p => .10 + .14 * wave(p, 2)); for (let k = 0; k < 8; k++) for (let j = 0; j < 3; j++) { const a = Math.floor(sr * (k * .75 + j * .055)); const l = Math.floor(sr * .04); for (let i = 0; i < l; i++) x[(a + i) % x.length] += .35 * Math.sin(TAU * 4300 * i / sr) * Math.sin(Math.PI * i / l); } return x; },
    bells: (sr) => { const x = new Float32Array(sr * 6); [[0, 262], [3, 196]].forEach(([t, f]) => ring(x, sr, t, f, 1.6, .7, [[1, 1, 1], [2.76, .6, .5], [5.4, .25, .25], [.5, .4, 1.2]])); return x; },
    dark: (sr) => { const n = sr * 6, x = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; x[i] = (Math.sin(TAU * 82 * t) + .5 * Math.sin(TAU * 123 * t) + .35 * Math.sin(TAU * 164.5 * t) + .15 * Math.sin(TAU * 246 * t)) * (.6 + .4 * Math.sin(TAU * t / 3)); } return x; },
    heart: (sr) => { const x = new Float32Array(sr * 4); for (let k = 0; k < 4; k++) { ring(x, sr, k, 98, .07, 1, SOFT); ring(x, sr, k + .24, 82, .09, .7, SOFT); } return x; },
    soft: (sr) => { const x = new Float32Array(sr * 6); [[0, 659], [2, 784], [4, 587]].forEach(([t, f]) => ring(x, sr, t, f, .9, .4, SOFT)); return x; }
  };
  function make(name, sr) { return level(MAKE[name](sr, rng(7 + name.length * 31)), 0.13); }
  const api = { make, names: Object.keys(MAKE), rng };
  if (typeof module !== 'undefined') module.exports = api; else root.Noise = api;
})(this);
