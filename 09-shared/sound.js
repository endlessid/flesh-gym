// The Flesh, round 09: sounds made in code. Nothing plays before the first tap; every page calls sound.wake() from its buttons.
export const sound = (() => {
  let ac = null, hiss = null, out = null, air = null, low = null;
  const rnd = (a, b) => a + (b - a) * Math.random();
  // one sound: noise through a band, or a pure tone when pure is set. f to `to` in d seconds, g loud, at seconds from now
  const tone = ({ f = 200, to = f, d = 0.3, g = 0.2, pure = false, wave = 'sine', q = 1, at = 0, rise = 0.012 }) => {
    if (!ac) return; const t = ac.currentTime + at, o = ac.createGain(); o.gain.setValueAtTime(0.0001, t); o.gain.linearRampToValueAtTime(g, t + rise); o.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(d, rise + 0.02)); o.connect(out); let s;
    if (pure) { s = ac.createOscillator(); s.type = wave; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(o); }
    else { s = ac.createBufferSource(); s.buffer = hiss; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b).connect(o); }
    s.start(t); s.stop(t + d + 0.05);
  };
  const bed = (f, q, type) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return g; };
  const to = (g, v, d) => { if (g) g.gain.setTargetAtTime(v, ac.currentTime, d); };
  return {
    tone, get on() { return !!ac; },
    wake() { if (ac) { ac.resume?.(); return; } try { ac = new AudioContext(); } catch { return; } out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination); hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; air = bed(420, 0.4, 'bandpass'); low = bed(70, 0.7, 'lowpass'); },
    air(v, d = 0.6) { to(air, 0.030 * v, d); },          // the breath of the room, 0 .. 1. Taking it away is a sign of its own
    rumble(v, d = 0.3) { to(low, 0.55 * v, d); },         // under everything, 0 .. 1
    quiet(d = 0.05) { to(air, 0, d); to(low, 0, d); },
    chop(wet = 1) { tone({ f: 120, to: 48, d: 0.20, g: 0.34, pure: true }); tone({ f: 900, to: 220, d: 0.12, g: 0.20 * wet, q: 1.4 }); },
    knock(k = 1) { tone({ f: 340, to: 150, d: 0.07, g: 0.30 * k, pure: true, wave: 'triangle' }); tone({ f: 2400, to: 900, d: 0.04, g: 0.14 * k, q: 2 }); },   // the blade bounces off
    wrench(k = 1) { for (let i = 0; i < 4; i++) tone({ f: rnd(500, 900), to: 240, d: 0.09, g: 0.09 * k, q: 6, at: i * 0.09 }); },                          // and is pulled free
    groan(k = 0) { tone({ f: 54 + 6 * k, to: 36, d: 1.5, g: 0.12 + 0.12 * k, pure: true }); for (const t of [0.05, 0.22]) tone({ f: 520, to: 210, d: 0.10, g: 0.06 + 0.05 * k, q: 9, at: t }); tone({ f: 4200, to: 2600, d: 0.7, g: 0.035, q: 1.5, at: 0.1 }); },
    creak(k = 0.5) { const n = 9 + 6 * k; for (let i = 0; i < n; i++) tone({ f: rnd(230, 310) * (1 + 0.5 * i / n), to: 190, d: 0.035, g: 0.05 + 0.07 * k, pure: true, wave: 'sawtooth', at: i * rnd(0.045, 0.075), rise: 0.004 }); },
    rattle(k = 0.5) { for (let i = 0; i < 6 + 10 * k; i++) tone({ f: rnd(1500, 4200), to: 1200, d: 0.05, g: 0.03 + 0.06 * k, q: 14, at: rnd(0, 0.45) }); },
    trickle(k = 0.5) { tone({ f: 5200, to: 3000, d: 0.9, g: 0.03 + 0.03 * k, q: 0.8, rise: 0.08 }); },
    drip(k = 0.5) { tone({ f: rnd(900, 1300), to: 1900, d: 0.05, g: 0.05 * k, pure: true }); },
    sizzle(k = 0.5, d = 1.4) { tone({ f: 6400, to: 3600, d, g: 0.035 + 0.05 * k, q: 0.6, rise: 0.1 }); },
    squelch(k = 0.5) { tone({ f: 420, to: 130, d: 0.22, g: 0.10 + 0.12 * k, q: 3, rise: 0.03 }); tone({ f: 1500, to: 380, d: 0.14, g: 0.05 + 0.05 * k, q: 5, at: 0.04 }); },
    crack(k = 1) { tone({ f: 1800, to: 500, d: 0.07, g: 0.34 * k, q: 1.2, rise: 0.003 }); tone({ f: 260, to: 80, d: 0.16, g: 0.26 * k, pure: true, wave: 'triangle' }); },
    slam(k = 1) { tone({ f: 74, to: 26, d: 1.1, g: 0.75 * k, pure: true, rise: 0.004 }); tone({ f: 260, to: 60, d: 0.55, g: 0.45 * k, q: 0.8, rise: 0.004 }); tone({ f: 900, to: 160, d: 0.35, g: 0.28 * k, q: 1.5, at: 0.03 }); },
    ring(d = 4) { tone({ f: 5600, to: 5500, d, g: 0.012, pure: true, rise: 0.2 }); },
    step(k = 0.5) { tone({ f: 190, to: 80, d: 0.09, g: 0.10 * k, q: 1.2 }); },
  };
})();
