// The ear: turns "which sound, how loud, left or right" into real audio.
(function (root) {
  const RATE = 22050;
  class Ear {
    constructor() { this.on = {}; this.ctx = null; this.level = {}; this.voiceOn = 'speechSynthesis' in root; }
    start() {
      if (this.ctx) { this.ctx.resume(); return; }
      const C = root.AudioContext || root.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C(); c.resume();
      this.pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      this.out = c.createGain(); this.out.gain.value = .9;
      const comp = c.createDynamicsCompressor(); this.pan.connect(this.out); this.out.connect(comp); comp.connect(c.destination);
    }
    channel(name) {
      if (this.on[name]) return this.on[name];
      const c = this.ctx, x = Noise.make(name, RATE), b = c.createBuffer(1, x.length, RATE); b.getChannelData(0).set(x);
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.pan); s.start();
      return this.on[name] = { g, s };
    }
    warm(names) { if (this.ctx) names.forEach(n => this.channel(n)); }
    // name = sound to hear, x = 0 (left ear) to 1 (right ear), pitch = 1 is normal
    play(name, x, pitch) {
      if (!this.ctx) return; const t = this.ctx.currentTime;
      if (name) { const ch = this.channel(name); ch.s.playbackRate.setTargetAtTime(pitch || 1, t, .08); }
      for (const n in this.on) { const v = n === name ? 1 : 0; if (this.level[n] !== v) { this.on[n].g.gain.setTargetAtTime(v, t, v ? .05 : .09); this.level[n] = v; } }
      if (this.pan.pan && x != null) this.pan.pan.setTargetAtTime((x - .5) * 1.5, t, .04);
    }
    hush() { this.play(null); }
    tick() { this.note(1100, .035, .1); }
    note(f, len, vol, at) {
      if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + .02);
    }
    chime() { [523, 659, 784].forEach((f, i) => this.note(f, 1.1, .2, i * .14)); }
    say(text, done) {
      if (!this.voiceOn) { if (done) setTimeout(done, 900); return; }
      const s = speechSynthesis; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .95;
      let fin = false; const end = () => { if (fin) return; fin = true; if (this.out) this.out.gain.setTargetAtTime(.9, this.ctx.currentTime, .15); if (done) done(); };
      if (this.out) this.out.gain.setTargetAtTime(.25, this.ctx.currentTime, .05); // duck the sounds under the voice
      u.onend = u.onerror = end; setTimeout(end, 1500 + text.length * 90); s.speak(u);
    }
    quiet() { if (this.voiceOn) speechSynthesis.cancel(); }
  }
  // Follows one finger, mouse or the arrow keys over a box. Tells you 0..1 positions.
  function follow(el, move, stop) {
    let p = { x: .5, y: .5 }, held = {}, raf = 0, idle = 0;
    const at = e => { const r = el.getBoundingClientRect(); p = { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; move(p.x, p.y); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.focus({ preventScroll: true }); try { el.setPointerCapture(e.pointerId); } catch (_) {} at(e); });
    el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) at(e); });
    el.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') stop(); });
    el.addEventListener('pointercancel', stop); el.addEventListener('pointerleave', stop);
    const K = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = () => { let dx = 0, dy = 0; for (const k in held) { dx += K[k][0]; dy += K[k][1]; } if (!dx && !dy) { raf = 0; idle = setTimeout(stop, 1500); return; } p = { x: Math.min(1, Math.max(0, p.x + dx * .006)), y: Math.min(1, Math.max(0, p.y + dy * .008)) }; move(p.x, p.y); raf = requestAnimationFrame(step); };
    el.addEventListener('keydown', e => { if (K[e.key]) { e.preventDefault(); clearTimeout(idle); held[e.key] = 1; if (!raf) raf = requestAnimationFrame(step); } });
    el.addEventListener('keyup', e => { delete held[e.key]; }); el.addEventListener('blur', () => { held = {}; });
  }
  root.Ear = Ear; root.follow = follow;
})(this);
