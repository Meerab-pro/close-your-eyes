(function () {
  const $ = id => document.getElementById(id), ear = new Ear(), art = $('art'), pic = $('pic'), ink = $('ink'), now = $('now');
  let data, parts = [], drawing = false, ring = [], key, chosen, timer;
  const tell = t => { now.hidden = false; now.textContent = t; };
  function use(img) {
    const s = Math.min(1, 1000 / Math.max(img.width, img.height)); pic.width = ink.width = Math.round(img.width * s); pic.height = ink.height = Math.round(img.height * s);
    const g = pic.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, pic.width, pic.height); data = g.getImageData(0, 0, pic.width, pic.height).data;
    parts = []; drawing = false; $('name').textContent = 'Circle a thing'; $('frame').hidden = $('tools').hidden = false; size(); list(); tell('Move over it. You can hear the colours.');
  }
  function size() { if (!data) return; const W = Math.min(innerWidth - 84, 820), H = innerHeight * .6, s = Math.min(W / pic.width, H / pic.height); art.style.width = pic.width * s + 'px'; art.style.height = pic.height * s + 'px'; }
  function open(src, free) { const i = new Image(); i.onload = () => { use(i); if (free) URL.revokeObjectURL(src); }; i.onerror = () => tell('That file isn’t a picture I can open. Try a JPG or PNG.'); i.src = src; }
  function list() {
    $('list').replaceChildren(...parts.map((p, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = p.name + '  ×'; b.setAttribute('aria-label', 'Remove ' + p.name); b.onclick = () => { parts.splice(i, 1); list(); }; return b; }));
    const g = ink.getContext('2d'); g.clearRect(0, 0, ink.width, ink.height); parts.forEach(p => line(p.shapes[0], true));
  }
  function line(r, close) { const g = ink.getContext('2d'); g.lineWidth = Math.max(3, ink.width / 200); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#ffd987'; g.shadowColor = '#000'; g.shadowBlur = 6; g.beginPath(); r.forEach(([x, y], i) => i ? g.lineTo(x * ink.width, y * ink.height) : g.moveTo(x * ink.width, y * ink.height)); if (close) g.closePath(); g.stroke(); }
  function ended() {
    if (ring.length < 8) { ring = []; return; } const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
    if (Math.max(...xs) - Math.min(...xs) < .03 && Math.max(...ys) - Math.min(...ys) < .03) { ring = []; list(); tell('That circle is too small. Draw a bigger one.'); return; }
    line(ring, true); $('what').value = ''; pick('soft', false); $('ask').returnValue = ''; $('ask').showModal(); $('what').focus();
  }
  function pick(s, hear) { chosen = s; [...$('sounds').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s)); if (hear) { ear.start(); ear.play(s, .5, 1); clearTimeout(timer); timer = setTimeout(() => ear.hush(), 1800); } }
  let byHand = false;
  for (const s in Friend.LABEL) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.s = s; b.textContent = Friend.LABEL[s]; b.onclick = () => { byHand = true; pick(s, true); }; $('sounds').append(b); }
  $('what').oninput = () => { if (!byHand) pick(Friend.guess($('what').value), false); };
  $('ask').addEventListener('close', () => {
    ear.hush(); byHand = false; const n = $('what').value.trim(); if ($('ask').returnValue === 'ok' && ring.length) { const c = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]); parts.push({ name: n || 'Something', sound: chosen, shapes: [ring], cx: c[0], cy: c[1] }); tell(parts.length === 1 ? 'Added. Touch it to hear it.' : parts.length + ' things have names.'); }
    ring = []; drawing = false; $('name').textContent = parts.length ? 'Circle another thing' : 'Circle a thing'; list();
  });
  follow(art, (x, y) => {
    if (!data) return; ear.start(); if (drawing) return; const p = Friend.at(data, pic.width, pic.height, parts, x, y); ear.play(p.sound, x, p.pitch); if (p.key !== key) { key = p.key; ear.tick(); }
    const t = $('tag'); t.textContent = p.name; t.style.left = Math.min(82, Math.max(18, x * 100)) + '%'; t.style.top = Math.max(18, y * 100) + '%'; t.hidden = false;
  }, () => { ear.hush(); $('tag').hidden = true; key = null; });
  const pt = e => { const r = art.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  let down = false;
  art.addEventListener('pointerdown', e => { if (drawing) { down = true; ring = [pt(e)]; } });
  art.addEventListener('pointermove', e => { if (drawing && down) { ring.push(pt(e)); line(ring); } });
  art.addEventListener('pointerup', () => { if (drawing && down) { down = false; ended(); } });
  $('name').onclick = () => { drawing = !drawing; ear.hush(); $('tag').hidden = true; $('name').textContent = drawing ? 'Stop' : 'Circle a thing'; if (drawing) tell('Draw a ring around one thing.'); };
  $('choose').onclick = () => $('file').click(); $('file').onchange = e => { const f = e.target.files[0]; if (f) open(URL.createObjectURL(f), true); e.target.value = ''; };
  $('example').onclick = () => open('art/pearl.jpg');
  $('save').onclick = async () => {
    try { const code = (await Promise.all(['noise', 'look', 'ear', 'friend'].map(n => fetch('js/' + n + '.js').then(r => { if (!r.ok) throw 0; return r.text(); })))).join('\n');
      const html = Friend.file({ img: pic.toDataURL('image/jpeg', .82), parts }, code), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'picture-you-can-hear.html'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); window.__saved = html; tell('Saved. Send the file to your friend.'); } catch (_) { tell('It didn’t save. Check your internet and try again.'); }
  };
  addEventListener('resize', size); window.__own = { ear, get parts() { return parts; } };
})();
