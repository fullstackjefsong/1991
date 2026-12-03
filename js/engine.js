// Core loop: input, walking, dialogue, notebook, cards, fades, save/load.
(function () {
  'use strict';
  const W = 960, H = 540, KEY = 'yijiujiuyi-save-v1';
  const cv = document.getElementById('game'), c = cv.getContext('2d');
  const walkthroughLink = document.getElementById('walkthrough-link');
  const newGameButton = document.getElementById('new-game-button');
  let resumeAvailable = false;
  const titleLogo = new Image();
  titleLogo.onerror = () => console.error('Unable to load title emblem: assets/songlabslogo.png');
  titleLogo.src = 'assets/songlabslogo.png';
  let dpr = 1;
  const resize = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; };
  resize(); window.addEventListener('resize', resize);

  const G = (window.G = {
    W, H, scenes: {}, lang: 'zh', mode: 'title', time: 0, state: null,
    queue: [], card: null, notebook: false, notePage: 0, notePages: 1, toast: null, mouse: { x: -1, y: -1 }, keys: {},
    fade: { a: 1, target: 1, cb: null },
    player: { x: 300, target: null, action: null, walking: false, phase: 0, facing: 1 },
  });
  const P = G.player;
  let wakingFrames = null;

  G.L = (zh, en) => ({ zh, en });
  G.t = s => (s == null ? '' : typeof s === 'string' ? s : s[G.lang] || s.zh);
  const scene = () => G.scenes[G.state.scene];
  G.flag = k => !!G.state.flags[k];
  G.set = (k, v = true) => { G.state.flags[k] = v; G.save(); };
  G.has = id => G.state.clues.some(x => x.id === id);
  G.addClue = (id, text) => {
    if (G.has(id)) return;
    G.state.clues.push({ id, text });
    G.toast = { text: G.L('笔记已更新  [N]', 'Notebook updated  [N]'), t: 2.5 };
    AU.play('clue');
    G.save();
    const s = scene(); if (s.onClue) s.onClue(G, id);
  };

  // Lines are {zh,en} objects; functions in the list run when reached.
  G.say = (lines, done) => G.queue.push({ lines: lines.slice(), i: 0, shown: 0, len: 1e9, done });
  G.showCard = (lines, done) => { G.card = { lines, t: 0, done }; };
  G.fadeTo = (target, cb) => { G.fade.target = target; G.fade.cb = cb || null; };
  G.goto = (id, x) => G.fadeTo(1, () => {
    if (!G.scenes[id]) throw new Error('Unknown scene: ' + id);
    G.state.scene = id; G.state.x = x; P.x = x; P.target = null; P.action = null; G.keys = {};
    G.cinematic = null; G.save();
    const s = scene(); if (s.onEnter) s.onEnter(G);
    if (G.world) G.world.onEnter(G);
    G.fadeTo(0);
  });
  // light: arrive in the ending directly (e.g. out of a whiteout) instead of through black.
  G.end = light => {
    G.set('finished');
    if (light) { G.mode = 'end'; G.cinematic = null; G.endAt = G.time; return; }
    G.fadeTo(1, () => { G.mode = 'end'; G.cinematic = null; G.endAt = null; G.fade.a = 0; G.fadeTo(0); });
  };

  G.save = () => { try { localStorage.setItem(KEY, JSON.stringify({ state: G.state, lang: G.lang })); } catch (e) {} };
  const loadSave = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };

  function start(reset) {
    const sv = reset ? null : loadSave();
    walkthroughLink.hidden = true;
    newGameButton.hidden = true;
    G.queue = []; G.card = null; G.notebook = false; G.notePage = 0; G.cinematic = null; G.keys = {}; G.mode = 'play';
    if (G.thoughts) G.thoughts.reset();
    if (sv && sv.state && sv.state.flags.introDone) {
      G.state = sv.state; P.x = G.state.x || 300; P.facing = 1;
      if (G.world) G.world.init(G);
      if (scene().onEnter) scene().onEnter(G);
      if (G.world) G.world.onEnter(G);
      G.fade.a = 1; G.fadeTo(0);
      if (G.flag('finished') || G.flag('met')) { G.mode = 'end'; G.queue = []; G.fade.a = 0; G.fadeTo(0); }
    } else {
      G.state = { scene: 'bedroom', x: 300, flags: {}, clues: [], verses: [] };
      const s = G.scenes.bedroom; P.x = s.startX; P.facing = 1;
      if (G.world) G.world.init(G);
      G.fade.a = 1; G.fade.target = 1; G.save();
      s.intro(G);
    }
    P.target = null; P.action = null;
  }

  const blocked = () => G.mode !== 'play' || G.queue.length || G.notebook || G.card || G.cinematic || G.fade.target === 1 || G.fade.a > 0.05;
  const visibleHotspots = () => scene().hotspots.filter(h => !h.visible || h.visible(G));
  const hit = (x, y) => visibleHotspots().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  const walkXOf = h => Math.max(scene().minX, Math.min(scene().maxX, h.walkX != null ? h.walkX : h.x + h.w / 2));
  const nearest = () => {
    let best = null, bd = 70;
    for (const h of visibleHotspots()) { const d = Math.abs(walkXOf(h) - P.x); if (d < bd) { bd = d; best = h; } }
    return best;
  };
  function use(h) {
    const cx = h.x + h.w / 2;
    if (Math.abs(cx - P.x) > 4) P.facing = cx > P.x ? 1 : -1;
    // h.sfx: name, function(G) -> name, or null for silence; default is a soft tap.
    const fx = typeof h.sfx === 'function' ? h.sfx(G) : h.sfx === undefined ? 'examine' : h.sfx;
    if (fx) AU.play(fx);
    h.use(G);
  }
  function walkTo(x, action) {
    const s = scene();
    P.target = Math.max(s.minX, Math.min(s.maxX, x)); P.action = action || null;
  }
  function advance() {
    const d = G.queue[0]; if (!d) return;
    if (d.shown < d.len) { d.shown = d.len; return; }
    d.i++; d.shown = 0; d.len = 1e9;
    if (d.i >= d.lines.length) { G.queue.shift(); if (d.done) d.done(); }
  }
  function closeCard() {
    const cd = G.card; if (!cd || cd.t < 1.2) return;
    G.card = null; if (cd.done) cd.done();
  }

  const UI = {
    music: { x: W - 388, y: 12, w: 92, h: 30 },
    sfx: { x: W - 292, y: 12, w: 92, h: 30 },
    note: { x: W - 196, y: 12, w: 92, h: 30 },
    lang: { x: W - 96, y: 12, w: 84, h: 30 },
  };
  const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const updateTitleControls = () => {
    newGameButton.hidden = G.mode !== 'title' || !resumeAvailable;
    newGameButton.textContent = G.t(G.L('重新开始 · R', 'New game · R'));
  };
  const toggleLang = () => { G.lang = G.lang === 'zh' ? 'en' : 'zh'; updateTitleControls(); if (G.state) G.save(); else saveLangOnly(); };
  const saveLangOnly = () => { const sv = loadSave(); if (sv) { sv.lang = G.lang; localStorage.setItem(KEY, JSON.stringify(sv)); } };
  newGameButton.addEventListener('click', () => { AU.init(); start(true); });

  function click(x, y) {
    AU.init();
    if (inR(UI.music, x, y)) { AU.setMusic(!AU.music); return; }
    if (inR(UI.sfx, x, y)) { AU.setSfx(!AU.sfx); return; }
    if (G.mode === 'title') { start(false); return; }
    if (G.mode === 'end') return;
    if (inR(UI.lang, x, y)) { toggleLang(); return; }
    if (G.cinematic && G.cinematic.stage === 'waking') return;
    if (inR(UI.note, x, y)) { G.notebook = !G.notebook; return; }
    if (G.notebook) {
      if (G.notePages > 1 && y >= H - 100 && y < H - 75) {
        G.notePage = Math.max(0, Math.min(G.notePages - 1, G.notePage + (x < W / 2 ? -1 : 1)));
      } else G.notebook = false;
      return;
    }
    if (G.card) { closeCard(); return; }
    if (G.queue.length) { advance(); return; }
    if (blocked()) return;
    const h = hit(x, y);
    if (h) walkTo(walkXOf(h), () => use(h));
    else walkTo(x);
  }

  const toLocal = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener('pointermove', e => { G.mouse = toLocal(e); });
  cv.addEventListener('pointerdown', e => { const p = toLocal(e); G.mouse = p; click(p.x, p.y); });
  cv.addEventListener('pointerleave', () => { G.mouse = { x: -1, y: -1 }; });

  window.addEventListener('keydown', e => {
    if ((e.target === walkthroughLink || e.target === newGameButton) && (e.code === 'Enter' || e.code === 'Space')) return;
    const k = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
    if (e.repeat && !['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) return;
    G.keys[k] = true;
    AU.init();
    if (k === 'KeyL') { toggleLang(); return; }
    if (k === 'KeyM') { AU.setMusic(!AU.music); return; }
    if (k === 'KeyS') { AU.setSfx(!AU.sfx); return; }
    if (G.mode === 'title') {
      if (k === 'KeyR') start(true);
      else if (k === 'Enter' || k === 'Space' || k === 'KeyE') start(false);
      return;
    }
    if (G.mode === 'end') { if (k === 'KeyR') start(true); return; }
    if (G.cinematic && G.cinematic.stage === 'waking') return;
    if (k === 'KeyN') { G.notebook = !G.notebook; return; }
    if (k === 'Escape') { G.notebook = false; return; }
    if (G.notebook && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      G.notePage = Math.max(0, Math.min(G.notePages - 1, G.notePage + (k === 'ArrowLeft' ? -1 : 1)));
      return;
    }
    if (k === 'Space' || k === 'Enter' || k === 'KeyE') {
      if (G.notebook) G.notebook = false;
      else if (G.card) closeCard();
      else if (G.queue.length) advance();
      else if (!blocked()) { const h = nearest(); if (h) { P.target = null; use(h); } }
    }
  });
  window.addEventListener('keyup', e => { G.keys[e.code] = false; });
  window.addEventListener('blur', () => { G.keys = {}; });

  // ---------- update ----------
  let saveTimer = 0;
  function update(dt) {
    G.time += dt;
    const f = G.fade;
    if (f.a !== f.target) {
      f.a += Math.sign(f.target - f.a) * dt * 1.4;
      if (Math.abs(f.a - f.target) < dt * 1.4) f.a = f.target;
      if (f.a === f.target && f.cb) { const cb = f.cb; f.cb = null; cb(); }
    }
    if (G.toast && (G.toast.t -= dt) <= 0) G.toast = null;
    if (G.card) G.card.t += dt;
    const d = G.queue[0];
    if (d) {
      while (d.i < d.lines.length && typeof d.lines[d.i] === 'function') { d.lines[d.i](G); d.i++; }
      if (d.i >= d.lines.length) { G.queue.shift(); if (d.done) d.done(); }
      else d.shown += dt * (G.lang === 'zh' ? 32 : 60);
    }
    if (G.mode !== 'play') return;
    const left = G.keys.ArrowLeft || G.keys.KeyA, right = G.keys.ArrowRight || G.keys.KeyD;
    const s = scene(), speed = 130;
    if (s.update) s.update(G, dt);
    const dir = blocked() ? 0 : (right ? 1 : 0) - (left ? 1 : 0);
    P.walking = false;
    if (dir) {
      P.target = null; P.action = null; P.facing = dir;
      P.x = Math.max(s.minX, Math.min(s.maxX, P.x + dir * speed * dt)); P.walking = true;
    } else if (P.target != null && !blocked()) {
      const dx = P.target - P.x;
      if (Math.abs(dx) <= speed * dt) {
        P.x = P.target; P.target = null;
        const a = P.action; P.action = null; if (a) a();
      } else { P.facing = Math.sign(dx); P.x += P.facing * speed * dt; P.walking = true; }
    }
    if (P.walking) P.phase += dt * 7.5;
    G.state.x = P.x;
    if (P.walking && !blocked() && s.exits) {
      const exit = P.x <= s.minX ? s.exits.left : P.x >= s.maxX ? s.exits.right : null;
      if (exit && (!exit.enabled || exit.enabled(G))) G.goto(exit.to, exit.x);
    }
    if (G.thoughts) G.thoughts.update(G, dt, !!blocked());
    if ((saveTimer += dt) > 3) { saveTimer = 0; G.save(); }
  }

  // ---------- render ----------
  const font = (size, bold) => `${bold ? 'bold ' : ''}${size}px ${A.FONT}`;
  function wrap(text, maxW) {
    const out = [];
    for (const para of text.split('\n')) {
      const toks = G.lang === 'en' ? para.split(/(\s+)/) : Array.from(para);
      let cur = '';
      for (const t of toks) {
        const test = cur + t;
        if (c.measureText(test).width > maxW && cur.trim()) { out.push(cur.trimEnd()); cur = t.trimStart(); }
        else cur = test;
      }
      out.push(cur);
    }
    return out;
  }
  function panel(x, y, w, h, fill, stroke) {
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
  }
  function label(str, x, y) {
    c.font = font(17); const w = c.measureText(str).width + 18;
    x = Math.max(6, Math.min(W - w - 6, x - w / 2));
    panel(x, y - 22, w, 28, 'rgba(15,10,6,0.78)');
    A.text(c, '#f1e3c4', str, x + 9, y - 2, 17);
  }

  function drawPrompts() {
    if (blocked()) return;
    const h = hit(G.mouse.x, G.mouse.y);
    cv.style.cursor = h ? 'pointer' : 'default';
    if (h) { label(G.t(h.name), G.mouse.x, G.mouse.y - 14); return; }
    const n = nearest();
    if (n && P.target == null) label('[E] ' + G.t(n.name), P.x, scene().floorY - 222);
  }
  function toggleBtn(r, on, zh, en) {
    panel(r.x, r.y, r.w, r.h, 'rgba(15,10,6,0.6)');
    A.text(c, on ? '#e8d6b0' : '#7a6a52', G.t(G.L(zh, en)) + (on ? '' : ' ✕'), r.x + r.w / 2, r.y + 21, 15, 'center');
    if (!on) { c.strokeStyle = 'rgba(122,106,82,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(r.x + 12, r.y + 15); c.lineTo(r.x + r.w - 12, r.y + 15); c.stroke(); }
  }
  function drawAudioUI() {
    toggleBtn(UI.music, AU.music, '♪ 音乐 M', '♪ Music M');
    toggleBtn(UI.sfx, AU.sfx, '音效 S', 'Sound S');
  }
  function drawUI() {
    if (scene().name) A.text(c, '#e8d6b0', G.t(scene().name), 18, 32, 19);
    drawAudioUI();
    panel(UI.note.x, UI.note.y, UI.note.w, UI.note.h, 'rgba(15,10,6,0.6)');
    A.text(c, '#e8d6b0', G.t(G.L('笔记 N', 'Notes N')) + ' ' + G.state.clues.length, UI.note.x + UI.note.w / 2, UI.note.y + 21, 15, 'center');
    panel(UI.lang.x, UI.lang.y, UI.lang.w, UI.lang.h, 'rgba(15,10,6,0.6)');
    A.text(c, '#e8d6b0', G.lang === 'zh' ? 'EN  L' : '中文  L', UI.lang.x + UI.lang.w / 2, UI.lang.y + 21, 15, 'center');
  }
  function drawDialogue() {
    const d = G.queue[0]; if (!d || d.i >= d.lines.length || typeof d.lines[d.i] === 'function') return;
    const bx = 60, by = H - 128, bw = W - 120, bh = 110;
    panel(bx, by, bw, bh, 'rgba(14,10,7,0.86)', 'rgba(190,155,105,0.6)');
    c.font = font(22);
    const lines = wrap(G.t(d.lines[d.i]), bw - 60);
    d.len = lines.reduce((n, l) => n + Array.from(l).length, 0);
    let n = Math.floor(d.shown);
    lines.slice(0, 3).forEach((ln, k) => {
      const chars = Array.from(ln);
      A.text(c, '#f3e6c8', chars.slice(0, Math.max(0, n)).join(''), bx + 30, by + 42 + k * 30, 22);
      n -= chars.length;
    });
    if (d.shown >= d.len && Math.floor(G.time * 2.5) % 2) A.text(c, '#d8b878', '▼', bx + bw - 34, by + bh - 16, 16);
  }
  function drawThought() {
    const thought = G.thoughts && G.thoughts.active;
    if (!thought || blocked()) return;
    c.font = font(19);
    const lines = wrap(G.t(thought.text), W - 100);
    c.save();
    c.globalAlpha = Math.min(1, thought.elapsed, thought.duration - thought.elapsed);
    panel(25, H - 65 - (lines.length - 1) * 25, W - 50, 30 + (lines.length - 1) * 25, 'rgba(14,15,13,0.65)');
    lines.forEach((ln, i) => A.text(c, '#e8dfcb', ln, W / 2, H - 48 - (lines.length - 1 - i) * 25, 19, 'center'));
    c.restore();
  }
  function drawNotebook() {
    const x = 150, y = 50, w = W - 300, h = H - 100;
    panel(x, y, w, h, '#e6d8b8', '#9a7b55');
    c.strokeStyle = 'rgba(120,90,60,0.25)'; c.lineWidth = 1;
    for (let ly = y + 70; ly < y + h - 30; ly += 28) { c.beginPath(); c.moveTo(x + 24, ly); c.lineTo(x + w - 24, ly); c.stroke(); }
    A.text(c, '#5a3320', G.t(G.L('笔记', 'Notebook')), x + w / 2, y + 44, 26, 'center');
    c.font = font(18);
    const rows = [];
    const entries = G.world ? [...G.world.journal(G), ...G.state.clues] : G.state.clues;
    for (const cl of entries) {
      for (const [i, ln] of wrap(G.t(cl.text), w - 80).entries()) {
        rows.push({ text: (i ? '   ' : '· ') + ln, color: cl.id === 'reveal' ? '#9a2a1a' : '#3a2a1c' });
      }
    }
    const pageSize = 10;
    // 拾遗: gathered verse lines start on their own page.
    const verses = G.verses ? (G.state.verses || []).filter(id => G.verses[id]) : [];
    if (verses.length) {
      while (rows.length % pageSize) rows.push({ text: '', color: '#3a2a1c' });
      rows.push({ text: G.t(G.L(`—— 拾遗  ${verses.length} / ${Object.keys(G.verses).length} ——`, `— Gathered verses  ${verses.length} / ${Object.keys(G.verses).length} —`)), color: '#7a4a2a' });
      for (const id of verses) {
        for (const [i, ln] of wrap(G.t(G.verseText(id)), w - 100).entries()) rows.push({ text: (i ? '     ' : '  ') + ln, color: '#4e3f5c' });
      }
    }
    G.notePages = Math.max(1, Math.ceil(rows.length / pageSize));
    G.notePage = Math.min(G.notePage, G.notePages - 1);
    rows.slice(G.notePage * pageSize, (G.notePage + 1) * pageSize).forEach((row, i) => {
      A.text(c, row.color, row.text, x + 34, y + 92 + i * 28, 18);
    });
    if (G.notePages > 1) A.text(c, '#7a6040', `←   ${G.notePage + 1} / ${G.notePages}   →`, x + w / 2, y + h - 40, 16, 'center');
    A.text(c, '#7a6040', G.t(G.L('按 N 或点击关闭', 'Press N or click to close')), x + w / 2, y + h - 18, 14, 'center');
  }
  function drawCard() {
    const cd = G.card; if (!cd) return;
    const a = Math.min(1, cd.t / 1.2);
    c.fillStyle = `rgba(0,0,0,${0.85 * a})`; c.fillRect(0, 0, W, H);
    c.globalAlpha = a;
    cd.lines.forEach((l, i) => A.text(c, i ? '#c9b48a' : '#f2e2bd', G.t(l), W / 2, H / 2 - 10 + i * 48, i ? 24 : 44, 'center'));
    if (cd.t > 1.2 && Math.floor(G.time * 2) % 2) A.text(c, '#9b8660', '▼', W / 2, H / 2 + 110, 16, 'center');
    c.globalAlpha = 1;
  }
  function drawToast() {
    if (!G.toast) return;
    c.globalAlpha = Math.min(1, G.toast.t);
    label(G.t(G.toast.text), W / 2, 40);
    c.globalAlpha = 1;
  }
  function drawTitle() {
    c.fillStyle = '#0d0a08'; c.fillRect(0, 0, W, H);
    if (titleLogo.complete && titleLogo.naturalWidth) {
      c.save();
      c.beginPath(); c.arc(W / 2, 112, 43, 0, Math.PI * 2); c.clip();
      c.drawImage(titleLogo, W / 2 - 43, 69, 86, 86);
      c.restore();
    }
    const fl = 0.85 + Math.sin(G.time * 1.3) * 0.1;
    c.globalAlpha = fl; A.text(c, '#e9d6ae', '一九九一', W / 2, 230, 72, 'center'); c.globalAlpha = 1;
    A.text(c, '#a8916a', '1991', W / 2, 280, 26, 'center');
    A.text(c, '#c9b48a', G.t(resumeAvailable
      ? G.L('点击或按回车继续', 'Click or press Enter to continue')
      : G.L('点击或按回车开始', 'Click or press Enter to begin')), W / 2, 370, 20, 'center');
    A.text(c, '#7d6a4c', G.t(G.L('L 切换语言 · English', 'L to switch language · 中文')), W / 2, 500, 14, 'center');
    A.text(c, '#5e5038', G.t(G.L('建议佩戴耳机', 'Best with headphones')), W / 2, 522, 12, 'center');
    A.post(c, W, H);
    drawAudioUI();
  }
  function drawEnd() {
    const light = G.world && G.world.endLight;
    c.fillStyle = light ? '#fcf8ee' : '#0d0a08'; c.fillRect(0, 0, W, H);
    const s = G.world ? G.world.endText : G.scenes.bedroom.endText;
    const since = G.endAt == null ? 1e9 : G.time - G.endAt;
    s.forEach((l, i) => {
      c.globalAlpha = light ? Math.max(0, Math.min(1, (since - 1.5 - i * 2.2) / 2.5)) : 1;
      const ink = light ? (i ? '#7d6a50' : '#4a3a26') : (i ? '#b8a27a' : '#efdcb4');
      A.text(c, ink, G.t(l), W / 2, 210 + i * 46, i ? 22 : 34, 'center');
    });
    c.globalAlpha = 1;
    if (!light) A.post(c, W, H);
    drawAudioUI();
  }

  function render() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (G.mode === 'title') drawTitle();
    else if (G.mode === 'end') drawEnd();
    else {
      const s = scene();
      const waking = s.wakingView ? s.wakingView(G) : null;
      if (!waking) wakingFrames = null;
      c.save();
      s.draw(c, G);
      A.player(c, P.x, s.floorY, P.facing, P.phase, P.walking);
      if (s.front) s.front(c, G);
      if (s.light) s.light(c, G);
      A.post(c, W, H);
      c.restore();
      if (waking) {
        if (!wakingFrames || wakingFrames.shot !== G.cinematic || wakingFrames.sharp.width !== cv.width || wakingFrames.sharp.height !== cv.height) {
          // Cache the two glimpses instead of blurring the full scene every frame.
          const capture = blur => {
            const frame = document.createElement('canvas');
            frame.width = cv.width; frame.height = cv.height;
            const ctx = frame.getContext('2d');
            ctx.filter = `blur(${blur * dpr}px)`; ctx.drawImage(cv, 0, 0);
            return frame;
          };
          wakingFrames = { shot: G.cinematic, sharp: capture(0), hazy: capture(14), focused: capture(5) };
        }
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
        c.drawImage(waking.blur > 5 ? wakingFrames.hazy : wakingFrames.focused, 0, 0, W, H);
        if (waking.blur <= 5) {
          c.globalAlpha = 1 - waking.blur / 5;
          c.drawImage(wakingFrames.sharp, 0, 0, W, H); c.globalAlpha = 1;
        }
        c.fillStyle = `rgba(0,0,0,${waking.darkness})`; c.fillRect(0, 0, W, H);
        const cap = waking.caption;
        if (cap && cap.alpha > 0) {
          c.globalAlpha = cap.alpha;
          const y0 = H / 2 - (cap.lines.length - 1) * 22;
          cap.lines.forEach((l, i) => A.text(c, i === 0 && cap.stamp ? '#8c7a5a' : '#cdb98f', G.t(l), W / 2, y0 + i * 44, i === 0 && cap.stamp ? 18 : 23, 'center'));
          c.globalAlpha = 1;
        }
        drawAudioUI();
      } else {
        if (s.over) s.over(c, G);
        drawPrompts();
        const glare = s.glare ? s.glare(G) : 0;
        c.globalAlpha = 1 - 0.75 * glare; drawUI(); c.globalAlpha = 1;
      }
    }
    if (G.fade.a > 0) { c.fillStyle = `rgba(0,0,0,${G.fade.a})`; c.fillRect(0, 0, W, H); }
    if (G.mode === 'play') { drawThought(); drawCard(); drawDialogue(); if (G.notebook) drawNotebook(); drawToast(); }
  }

  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    update(dt); render();
    requestAnimationFrame(frame);
  }
  G.boot = () => {
    const sv = loadSave(); if (sv && sv.lang) G.lang = sv.lang;
    resumeAvailable = !!(sv && sv.state && sv.state.flags.introDone);
    updateTitleControls();
    G.fade.a = 0; G.fade.target = 0;
    requestAnimationFrame(frame);
  };
})();
