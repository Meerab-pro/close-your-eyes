(function () {
  const $ = id => document.getElementById(id), ear = new Ear(), B = document.body;
  const pad = $('pad'), art = $('art'), say = $('say'), hint = $('hint');
  let k = 0, right = 0, path = [], last = -2, words = false, touched = 0, before = 0, phase = 'start', tagTimer = 0, spoken = -1, ending = false;
  const P = () => PAINTINGS[k];
  function el(tag, text, cls, click) { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; if (click) e.onclick = click; return e; }
  function panel(...kids) { say.replaceChildren(...kids); }
  function row(...kids) { const r = el('div', '', 'row'); r.append(...kids); return r; }
  function size() {
    const p = P(), maxW = Math.min(innerWidth * .82, 860), maxH = innerHeight * (innerWidth < 600 ? .42 : .52), s = Math.min(maxW / p.w, maxH / p.h);
    art.style.width = Math.round(p.w * s) + 'px'; art.style.height = Math.round(p.h * s) + 'px';
    const g = $('glow'); g.width = innerWidth; g.height = innerHeight; if (phase === 'seen') trail();
  }
  function load() { const p = P(); B.classList.remove('up'); $('pic').src = p.file; $('pic').alt = ''; $('trail').width = 1; path = []; last = -2; spoken = -1; touched = 0; $('tag').hidden = true; art.tabIndex = -1; art.removeAttribute('role'); art.removeAttribute('aria-label'); size(); }

  function hear(x, y, show) {
    const p = P(), i = Look.partAt(p.parts, x, y), part = p.parts[i]; if (!part) { ear.hush(); return; }
    ear.play(part.sound, x, (part.pitch || 1) * (1.12 - .24 * y));
    if (i !== last) { if (last !== -2) ear.tick(); last = i; if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} if (words) { clearTimeout(tagTimer); tagTimer = setTimeout(() => { if (last === i && spoken !== i) { spoken = i; ear.say(part.name); } }, 220); } }
    if (show) { const t = $('tag'); t.textContent = part.name; t.style.left = Math.min(82, Math.max(18, x * 100)) + '%'; t.style.top = Math.max(18, y * 100) + '%'; t.hidden = false; }
  }
  // ---- eyes closed ----
  function begin(withWords) {
    ear.start(); words = withWords; phase = 'shut'; ending = false; B.classList.add('shut'); say.inert = true; pad.hidden = false; hint.hidden = false; size();
    hint.textContent = 'Move your finger slowly over the whole screen'; ear.warm([...new Set(P().parts.map(p => p.sound))]);
    pad.focus({ preventScroll: true });
    ear.say(words ? P().about + ' Now move your finger, or the arrow keys, to explore it.' : k === 0 ? 'Close your eyes. Your screen is now a painting. Move your finger slowly, and listen.' : 'Close your eyes, and listen.');
  }
  function felt(x, y) {
    if (phase !== 'shut') return; const now = performance.now(); if (now - before < 400) touched += now - before; before = now;
    path.push([x, y]); hear(x, y, false); glow();
    if (touched > 2500) hint.hidden = true;
    if (touched > 9000) $('dark').hidden = false;
    if (touched > 40000 && !ending && !words) { ending = true; ear.chime(); setTimeout(() => ear.say('You can open your eyes now.'), 900); hint.textContent = 'Open your eyes, then press the button'; hint.hidden = false; }
  }
  function glow() { // only the newest part of the path shines
    const c = $('glow'), g = c.getContext('2d'), t = path.slice(-40); g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
    t.forEach(([x, y], i) => { const X = x * c.width, Y = y * c.height, k = (i + 1) / t.length, r = g.createRadialGradient(X, Y, 0, X, Y, 46); r.addColorStop(0, 'rgba(233,182,91,' + .3 * k * k + ')'); r.addColorStop(1, 'rgba(233,182,91,0)'); g.fillStyle = r; g.fillRect(X - 46, Y - 46, 92, 92); });
  }
  function wake() {
    ear.hush(); ear.quiet(); phase = 'guess'; pad.hidden = true; $('dark').hidden = true; hint.hidden = true; B.classList.remove('shut'); say.inert = false;
    if (words) return reveal(null);
    const box = el('div', '', 'picks'); P().choices.forEach((c, i) => box.append(el('button', c, '', () => reveal(i === P().answer))));
    const h = el('h2', 'What did you hear?'); h.tabIndex = -1; panel(h, box); h.focus({ preventScroll: true });
  }
  // ---- eyes open ----
  function reveal(ok) {
    const p = P(); phase = 'seen'; if (ok) right++; B.classList.add('up'); ear.chime(); $('pic').alt = p.about; art.tabIndex = 0; art.setAttribute('role', 'application'); art.setAttribute('aria-label', p.title + '. Move with a finger, a mouse or the arrow keys to hear each part.'); last = -2;
    setTimeout(trail, 700);
    const h = el('h2', ok === null ? p.title : ok ? 'Yes! You heard it.' : 'It was ' + p.short + '.'); h.tabIndex = -1;
    panel(h, el('p', (ok === null ? '' : p.title + ', ') + p.by + '. The gold line is where you moved. Touch the painting to hear each part again.'),
      row(el('button', k < PAINTINGS.length - 1 ? 'Next painting' : 'Finish', '', next)));
    h.focus({ preventScroll: true }); $('live').textContent = h.textContent + ' ' + p.about;
  }
  function trail() {
    const c = $('trail'), w = c.width = art.clientWidth * 2, h = c.height = art.clientHeight * 2, g = c.getContext('2d'); if (path.length < 2) return;
    g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ffd987d0'; g.shadowColor = '#000a'; g.shadowBlur = 8; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.stroke();
  }
  function next() {
    ear.hush(); if (k < PAINTINGS.length - 1) { const w = words; k++; phase = 'start'; load(); setTimeout(() => begin(w), 650); return; }
    phase = 'end'; B.classList.remove('up'); $('tag').hidden = true;
    const h = el('h2', words ? 'You explored all ' + PAINTINGS.length + ' paintings.' : 'You knew ' + right + ' of ' + PAINTINGS.length + ' by ear.'); h.tabIndex = -1;
    const a = el('a', 'Use your own picture', 'btn'); a.href = 'own.html';
    panel(h, el('p', 'Now turn one of your own pictures into sound, for someone who can’t see it.'), row(a, el('button', 'Play again', 'ghost', () => { k = 0; right = 0; phase = 'start'; load(); home(); }))); h.focus({ preventScroll: true });
  }
  function home() { panel(el('h1', 'Close your eyes.'), el('p', 'Move your finger over a hidden painting and listen. Can you tell what it is?'), row(el('button', 'Close my eyes', '', () => begin(false)), el('button', 'I can’t see the screen', 'ghost', () => begin(true)))); }

  follow(pad, felt, () => { ear.hush(); before = 0; last = -2; });
  follow(art, (x, y) => { if (phase === 'seen') { ear.start(); hear(x, y, true); } }, () => { ear.hush(); $('tag').hidden = true; });
  $('open').onclick = wake;
  pad.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); const p = P().parts[last]; if (p) ear.say(p.name); } if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); wake(); } });
  addEventListener('resize', size); addEventListener('pointermove', e => { if (phase === 'shut') return; $('hang').style.setProperty('--ry', (e.clientX / innerWidth - .5) * 14 + 'deg'); $('hang').style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 7 + 'deg'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ear.hush(); ear.quiet(); } });
  window.__eyes = { ear, get phase() { return phase; }, get right() { return right; }, get k() { return k; } };
  load(); home();
})();
