// Procedural audio (Web Audio API): an original, minimal 90s-Mandopop-flavoured loop + short SFX.
(function () {
  const PREF = 'yijiujiuyi-audio';
  const AU = (window.AU = { music: true, sfx: true });
  try { const p = JSON.parse(localStorage.getItem(PREF)); if (p) { AU.music = p.music !== false; AU.sfx = p.sfx !== false; } } catch (e) {}
  const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify({ music: AU.music, sfx: AU.sfx })); } catch (e) {} };

  const MUSIC_VOL = 0.32, SFX_VOL = 0.7, BPM = 64, BEAT = 60 / BPM, BAR = BEAT * 4;
  let mood = 'winter';
  const musicLevel = () => MUSIC_VOL * (mood === 'alone' ? 0.65 : 1);
  let ac, master, musicBus, sfxBus, rev, delayIn, wobble, noiseBuf;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function impulse(sec, decay) {
    const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  AU.init = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); AU.ctx = ac;
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination); AU.out = master;
    rev = ac.createConvolver(); rev.buffer = impulse(3.5, 2.6);
    const revOut = ac.createGain(); revOut.gain.value = 0.4; rev.connect(revOut); revOut.connect(master);

    // Music bus: warm low-pass like an old cassette, plus reverb send.
    musicBus = ac.createGain(); musicBus.gain.value = AU.music ? musicLevel() : 0;
    const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 2600;
    musicBus.connect(warm); warm.connect(master); warm.connect(rev);
    // Dotted-eighth echo for the melody.
    delayIn = ac.createDelay(2); delayIn.delayTime.value = BEAT * 0.75;
    const fb = ac.createGain(); fb.gain.value = 0.33;
    const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 1700;
    delayIn.connect(dlp); dlp.connect(fb); fb.connect(delayIn); dlp.connect(musicBus);
    // Slow tape wow shared by all melodic oscillators.
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.45;
    wobble = ac.createGain(); wobble.gain.value = 7; lfo.connect(wobble); lfo.start();
    // Faint tape hiss (part of the music, so it mutes with it).
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const hiss = ac.createBufferSource(); hiss.buffer = noiseBuf; hiss.loop = true;
    const hhp = ac.createBiquadFilter(); hhp.type = 'bandpass'; hhp.frequency.value = 5000; hhp.Q.value = 0.5;
    const hg = ac.createGain(); hg.gain.value = 0.025;
    hiss.connect(hhp); hhp.connect(hg); hg.connect(musicBus); hiss.start();

    sfxBus = ac.createGain(); sfxBus.gain.value = AU.sfx ? SFX_VOL : 0;
    sfxBus.connect(master);
    const sRev = ac.createGain(); sRev.gain.value = 0.25; sfxBus.connect(sRev); sRev.connect(rev);

    nextBar = ac.currentTime + 0.3;
    setInterval(schedule, 80);
  };

  AU.setMusic = on => { AU.music = on; savePref(); if (musicBus) musicBus.gain.setTargetAtTime(on ? musicLevel() : 0, ac.currentTime, 0.4); };
  AU.setSfx = on => { AU.sfx = on; savePref(); if (sfxBus) sfxBus.gain.setTargetAtTime(on ? SFX_VOL : 0, ac.currentTime, 0.05); };
  // Let the score melt away into the final whiteout; the next mood change restores it.
  AU.dissolve = sec => {
    if (!musicBus) return;
    const t = ac.currentTime;
    pad(t, [48, 55, 64, 67, 71, 76], sec);
    musicBus.gain.setTargetAtTime(0.0001, t + sec * 0.3, sec / 4);
    mood = 'dissolved';
  };
  AU.setMood = value => {
    if (!['winter', 'alone', 'meeting'].includes(value)) throw new Error('Unknown musical mood: ' + value);
    if (mood === value) return;
    mood = value;
    if (!musicBus) return;
    musicBus.gain.setTargetAtTime(AU.music ? musicLevel() : 0, ac.currentTime, 1.2);
    if (mood === 'meeting') {
      const t = ac.currentTime + 0.05;
      pad(t, [48, 55, 60, 64, 67, 74], 8);
      [72, 76, 79, 83].forEach((m, i) => ep(t + 0.7 + i * BEAT, m, 3, 0.07));
    }
  };

  // ---------- instruments ----------
  function env(g, t, a, peak, dur, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(0.0001, t + dur, rel);
  }
  // Soft electric-piano tine (simple FM).
  function ep(t, m, dur, vel) {
    const f = mtof(m), car = ac.createOscillator(), mod = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
    car.frequency.value = f; mod.frequency.value = f * 2;
    mg.gain.setValueAtTime(f * 1.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.6);
    mod.connect(mg); mg.connect(car.frequency);
    wobble.connect(car.detune); car.onended = () => wobble.disconnect(car.detune);
    env(g, t, 0.008, vel, Math.min(dur, 0.5), dur * 0.6 + 0.3);
    car.connect(g); g.connect(musicBus); g.connect(delayIn);
    const end = t + dur + 3;
    car.start(t); mod.start(t); car.stop(end); mod.stop(end);
  }
  function pad(t, notes, dur) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 850;
    const g = ac.createGain(); env(g, t, 1.6, 0.05, dur - 0.6, 1.2);
    lp.connect(g); g.connect(musicBus);
    for (const m of notes) for (const d of [-8, 8]) {
      const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = d;
      wobble.connect(o.detune); o.onended = () => wobble.disconnect(o.detune);
      o.connect(lp); o.start(t); o.stop(t + dur + 5);
    }
  }
  function bass(t, m, dur) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = mtof(m);
    env(g, t, 0.05, 0.11, dur - 0.4, 0.5); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 3);
  }

  // IV–V–iii–vi "royal road" turn common in 90s Mandopop/J-pop ballads, in C.
  const CHORDS = [
    { b: 41, n: [53, 57, 60, 64] }, // Fmaj7
    { b: 43, n: [55, 59, 62, 64] }, // G6
    { b: 40, n: [52, 55, 59, 62] }, // Em7
    { b: 45, n: [55, 57, 60, 64] }, // Am7
    { b: 38, n: [53, 57, 60, 62] }, // Dm7
    { b: 40, n: [52, 55, 59, 62] }, // Em7
    { b: 41, n: [53, 57, 60, 64] }, // Fmaj7
    { b: 43, n: [55, 60, 62] },     // Gsus4
  ];
  // Original pentatonic melody: [bar, beat, midi, beats]
  const MEL = [
    [0, 0, 76, 1.5], [0, 1.5, 74, 0.5], [0, 2, 72, 2],
    [1, 0.5, 74, 1], [1, 1.5, 76, 0.5], [1, 2, 79, 2],
    [2, 0, 76, 1.5], [2, 2, 74, 1], [2, 3, 71, 1],
    [3, 0, 72, 3],
    [4, 0, 69, 1], [4, 1, 72, 1], [4, 2, 74, 2],
    [5, 0.5, 76, 1], [5, 1.5, 79, 0.5], [5, 2, 76, 2],
    [6, 0, 81, 1.5], [6, 1.5, 79, 0.5], [6, 2, 76, 1], [6, 3, 74, 1],
    [7, 0, 74, 3.5],
  ];

  let nextBar = 0, bar = 0;
  function schedule() {
    if (!ac || ac.state !== 'running') return;
    if (nextBar < ac.currentTime) nextBar = ac.currentTime + 0.1; // recover after tab sleep
    while (nextBar < ac.currentTime + 0.6) {
      const i = bar % 8, loop = Math.floor(bar / 8), ch = CHORDS[i], t = nextBar;
      pad(t, mood === 'meeting' ? [48, 55, 60, 64, 71] : ch.n, BAR + 0.4);
      bass(t, mood === 'meeting' ? 36 : ch.b, BAR);
      // Loop 0 is pads only; then alternate full and sparse melody so it never nags.
      if (mood === 'meeting') {
        [72, 76, 79, 83].forEach((m, k) => ep(t + k * BEAT, m, 2 * BEAT, 0.06));
      } else if (loop > 0) {
        const sparse = mood === 'alone' || loop % 2 === 0;
        for (const [b, beat, m, d] of MEL) {
          if (b !== i || (sparse && beat % 2 !== 0) || (sparse && Math.random() < 0.35)) continue;
          ep(t + beat * BEAT + (Math.random() - 0.5) * 0.02, m, d * BEAT, 0.09 + Math.random() * 0.03);
        }
      }
      nextBar += BAR; bar++;
    }
  }

  // ---------- SFX ----------
  function tone(t, f, dur, { type = 'sine', vol = 0.1, to, a = 0.005, out = sfxBus } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, a, vol, dur * 0.3, dur * 0.35);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 1);
  }
  function noise(t, dur, { vol = 0.1, type = 'bandpass', f = 1000, to, q = 1, a = 0.005 } = {}) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, a, vol, dur * 0.4, dur * 0.3);
    s.connect(fl); fl.connect(g); g.connect(sfxBus);
    s.start(t, Math.random()); s.stop(t + dur + 1);
  }

  const FX = {
    talk: t => { tone(t, 230, 0.12, { type: 'triangle', vol: 0.025 }); tone(t + 0.07, 290, 0.13, { type: 'triangle', vol: 0.02 }); },
    dial: t => {
      [697, 770, 852, 697].forEach((f, i) => {
        tone(t + i * 0.15, f, 0.08, { vol: 0.025 });
        tone(t + i * 0.15, 1209, 0.08, { vol: 0.02 });
      });
    },
    unavailable: t => {
      [0, 0.45, 0.9].forEach(d => {
        tone(t + d, 450, 0.22, { vol: 0.03 });
        tone(t + d, 480, 0.22, { vol: 0.02 });
      });
    },
    meeting: t => [60, 67, 72, 76, 79].forEach((m, i) => tone(t + i * 0.24, mtof(m), 3, { vol: 0.025, a: 0.2 })),
    examine: t => { noise(t, 0.04, { vol: 0.12, f: 1800, q: 4 }); tone(t, 330, 0.1, { type: 'triangle', vol: 0.05 }); },
    paper: t => { noise(t, 0.18, { vol: 0.08, f: 3200, to: 1800, q: 1.2, a: 0.03 }); noise(t + 0.16, 0.22, { vol: 0.06, f: 2600, to: 1400, q: 1.2, a: 0.03 }); },
    click: t => { noise(t, 0.015, { vol: 0.35, type: 'highpass', f: 2500 }); tone(t + 0.06, 100, 0.8, { vol: 0.02, a: 0.2 }); tone(t + 0.06, 200, 0.8, { vol: 0.008, a: 0.2 }); },
    tv: t => { tone(t, 55, 0.25, { vol: 0.08 }); noise(t + 0.05, 0.9, { vol: 0.045, type: 'highpass', f: 1500, a: 0.02 }); tone(t + 0.1, 15000, 0.9, { vol: 0.004 }); },
    tape: t => { noise(t, 0.05, { vol: 0.25, type: 'lowpass', f: 900 }); tone(t, 160, 0.08, { type: 'triangle', vol: 0.08 }); noise(t + 0.15, 0.8, { vol: 0.03, type: 'highpass', f: 4000, a: 0.1 }); },
    drawer: t => { noise(t, 0.35, { vol: 0.14, f: 700, to: 300, q: 2, a: 0.03 }); tone(t + 0.34, 110, 0.12, { vol: 0.1 }); },
    key: t => { [2500, 3300, 2900].forEach((f, i) => tone(t + i * 0.07, f, 0.25, { vol: 0.035 })); },
    locked: t => { [0, 0.11].forEach(d => { noise(t + d, 0.05, { vol: 0.2, f: 600, q: 3 }); tone(t + d, 140, 0.06, { type: 'triangle', vol: 0.06 }); }); },
    door: t => { noise(t, 0.08, { vol: 0.25, type: 'lowpass', f: 500 }); tone(t, 90, 0.15, { vol: 0.12 });
      const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t + 0.3); o.frequency.linearRampToValueAtTime(140, t + 1.3);
      fl.type = 'bandpass'; fl.frequency.value = 900; fl.Q.value = 8; env(g, t + 0.3, 0.2, 0.03, 0.6, 0.3);
      o.connect(fl); fl.connect(g); g.connect(sfxBus); o.start(t + 0.3); o.stop(t + 2.5); },
    glass: t => { tone(t, 1900, 0.35, { vol: 0.04 }); tone(t + 0.12, 2650, 0.3, { vol: 0.025 }); },
    metal: t => { tone(t, 880, 0.5, { type: 'triangle', vol: 0.05 }); tone(t, 1390, 0.35, { vol: 0.025 }); },
    cloth: t => noise(t, 0.3, { vol: 0.12, type: 'lowpass', f: 700, a: 0.04 }),
    ceramic: t => { tone(t, 1480, 0.3, { vol: 0.05 }); tone(t, 2230, 0.2, { vol: 0.03 }); },
    // brass hand bell, one muffled swing
    bell: t => [0, 0.32].forEach((d, i) => { tone(t + d, 1245, 1.6, { type: 'triangle', vol: 0.035 - i * 0.012 }); tone(t + d, 3010, 0.9, { vol: 0.012 - i * 0.004 }); }),
    // distant tinny march fragment from a schoolyard horn speaker (original, not a real anthem)
    speaker: t => {
      noise(t, 2.6, { vol: 0.02, f: 2200, q: 0.8, a: 0.2 });
      [67, 67, 72, 72, 76, 74, 72, 67].forEach((m, i) => tone(t + 0.3 + i * 0.26, mtof(m), 0.22, { type: 'square', vol: 0.006 }));
    },
    // someone beating a carpet in the courtyard
    thump: t => [0, 0.55, 1.1, 1.9, 2.45].forEach(d => { noise(t + d, 0.09, { vol: 0.09, type: 'lowpass', f: 260 }); tone(t + d, 70, 0.1, { vol: 0.04 }); }),
    clue: t => { tone(t, mtof(79), 0.9, { vol: 0.045 }); tone(t + 0.14, mtof(84), 1.2, { vol: 0.04 }); },
    reveal: t => { tone(t, mtof(36), 3, { vol: 0.12, a: 1.5 }); tone(t, mtof(43), 3, { vol: 0.07, a: 1.8 });
      [84, 88, 91].forEach((m, i) => tone(t + 1.2 + i * 0.35, mtof(m), 2.5, { vol: 0.03 })); },
  };
  AU.play = name => {
    if (!ac || !AU.sfx || !FX[name]) return;
    if (ac.state === 'suspended') ac.resume();
    FX[name](ac.currentTime + 0.01);
  };
})();
