// The page a friend receives: one file with the picture, its names and all the sounds inside.
(function (root) {
  const SOUND_WORDS = { water: 'sea ocean water river lake rain pool swimming fish boat beach', leaves: 'tree trees forest plant bush leaf leaves garden', grass: 'grass field park lawn farm', wind: 'sky cloud clouds snow air mountain mountains', sun: 'sun sunset lamp light fire candle gold', stars: 'stars star night moon sparkle lights', voice: 'mum mom dad me friend friends girl boy man woman baby face brother sister grandma grandpa people person family teacher', heart: 'dog cat pet horse heart love bird rabbit animal', wood: 'house table chair door wood bed box desk floor', bells: 'church school flower flowers cake gift present', dark: 'shadow cave road car wall background', soft: 'paper dress shirt cup plate window' };
  const LABEL = { water: 'Water', leaves: 'Leaves', grass: 'Grass', wind: 'Wind', sun: 'Warm bells', stars: 'Twinkle', voice: 'Voice', heart: 'Heartbeat', wood: 'Wood', bells: 'Big bell', dark: 'Low hum', soft: 'Soft notes' };
  function guess(name) { const w = name.toLowerCase().split(/[^a-z]+/); for (const s in SOUND_WORDS) { const L = SOUND_WORDS[s].split(' '); if (w.some(q => q && L.includes(q))) return s; } return 'soft'; }
  function overview(parts) { if (!parts.length) return 'Nothing in this picture has a name yet. You will hear its colours.'; const l = parts.map(p => p.name + ', ' + Look.where(p.cx, p.cy)); return 'In this picture: ' + l.join('. ') + '.'; }
  // sound + words for one point of any picture
  function at(data, w, h, parts, x, y) {
    const i = Look.partAt(parts, x, y); if (i >= 0) return { key: 'p' + i, name: parts[i].name, sound: parts[i].sound, pitch: 1 };
    const c = Look.colour(...Look.patch(data, w, h, x, y, Math.max(2, Math.round(w / 90)))); return { key: c.name, name: c.name, sound: c.sound, pitch: .8 + c.l * .5 };
  }
  function show(D) { // runs only inside the saved file
    const d = document, ear = new Ear(), img = new Image(), pad = d.getElementById('pad'), go = d.getElementById('go'), txt = overview(D.parts); let data, w, h, key, timer;
    d.getElementById('about').textContent = txt; img.onload = () => { const c = d.createElement('canvas'); w = c.width = img.width; h = c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); data = g.getImageData(0, 0, w, h).data; go.disabled = false; }; img.src = D.img; d.getElementById('pic').src = D.img;
    go.onclick = () => { ear.start(); d.body.classList.add('on'); pad.hidden = false; pad.focus(); ear.say(txt + ' Now move your finger, or the arrow keys.'); };
    follow(pad, (x, y) => { const p = at(data, w, h, D.parts, x, y); ear.play(p.sound, x, p.pitch); if (p.key !== key) { ear.tick(); key = p.key; clearTimeout(timer); timer = setTimeout(() => ear.say(p.name), 250); } }, () => { ear.hush(); key = null; clearTimeout(timer); });
  }
  function file(D, code) {
    const j = JSON.stringify(D).replace(/</g, '\\u003c');
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A picture you can hear</title><style>*{box-sizing:border-box;margin:0}body{background:#0d0b10;color:#f6f1e7;font:20px/1.5 -apple-system,Arial,sans-serif;min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px}main{display:grid;gap:20px;justify-items:center;max-width:36em}h1{font-size:40px;line-height:1.1;letter-spacing:-.03em}button{font:600 24px Arial;padding:24px 40px;border:0;border-radius:99px;background:#e9b65b;color:#20160a}#pic{max-width:100%;max-height:45vh;border-radius:12px}#pad{position:fixed;inset:0;touch-action:none}.on #pic{position:fixed;inset:0;width:100%;height:100%;max-height:none;border-radius:0}.on h1,.on p,.on button{visibility:hidden}</style><main><h1>A picture you can hear</h1><img id="pic" alt=""><p id="about"></p><button id="go" disabled>Start listening</button></main><div id="pad" tabindex="0" role="application" aria-label="Picture. Move with a finger or the arrow keys to hear it." hidden></div><script>' + code.replace(/<\/script/gi, '<\\/script') + '\nFriend.show(' + j + ');</' + 'script></html>';
  }
  const api = { guess, overview, at, show, file, LABEL }; if (typeof module !== 'undefined') module.exports = api; else root.Friend = api;
})(this);
