const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'scenes', 'bedroom.js'), 'utf8');

function bedroom(state = { flags: {}, clues: [] }, reducedMotion = false) {
  const queue = [], cards = [], sounds = [];
  const g = {
    state, scenes: {}, time: 0, fade: { a: 1, target: 1 },
    fadeTo(target) { g.fade.target = target; },
    L: (zh, en) => ({ zh, en }),
    flag: id => !!g.state.flags[id],
    set: (id, value = true) => { g.state.flags[id] = value; },
    has: id => g.state.clues.some(entry => entry.id === id),
    save() {},
    say: (lines, done) => queue.push({ lines, done }),
    showCard: (lines, done) => { cards.push(lines); done(); },
    addClue(id, text) {
      if (g.has(id)) return;
      g.state.clues.push({ id, text });
      g.scenes.bedroom.onClue(g, id);
    },
  };
  const context = vm.createContext({
    G: g, A: {}, AU: { play: name => sounds.push(name) },
    window: { matchMedia: () => ({ matches: reducedMotion }) },
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'verses.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'world.js'), 'utf8'), context);
  vm.runInContext(source, context);
  const scene = g.scenes.bedroom;
  const dialogue = [];
  function use(id) {
    scene.hotspots.find(h => h.id === id).use(g);
    drain();
  }
  function drain() {
    while (queue.length) {
      const { lines, done } = queue.shift();
      for (const line of lines) {
        if (typeof line === 'function') line(g);
        else dialogue.push(line);
      }
      if (done) done();
    }
  }
  return { g, scene, use, drain, cards, sounds, dialogue };
}

test('waking alternates darkness and increasingly clear glimpses before dialogue and control', () => {
  for (const reduced of [false, true]) {
    const b = bedroom(undefined, reduced);
    b.scene.intro(b.g);
    assert.equal(b.scene.wakingView(b.g).darkness, 1);
    assert.ok(b.scene.wakingView(b.g).caption.lines.length, 'the epigraph opens in darkness');
    b.scene.update(b.g, 8);
    const hazy = b.scene.wakingView(b.g);
    assert.ok(hazy.blur >= 10 && hazy.darkness < 0.5);
    b.scene.update(b.g, 2.3);
    assert.equal(b.scene.wakingView(b.g).darkness, 1);
    b.scene.update(b.g, 3.8);
    const focused = b.scene.wakingView(b.g);
    assert.ok(focused.blur < hazy.blur && focused.darkness < hazy.darkness);
    assert.equal(b.g.flag('introDone'), false);
    b.scene.update(b.g, 4.4);
    assert.equal(b.g.cinematic, null);
    assert.equal(b.scene.wakingView(b.g), null);
    assert.equal(b.g.flag('introDone'), false, 'quitting before the intro dialogue ends must replay the opening');
    b.drain();
    assert.equal(b.g.flag('introDone'), true);
    assert.equal(b.g.has('wake'), true);
    const count = b.dialogue.length;
    b.scene.update(b.g, 20); b.drain();
    assert.equal(b.dialogue.length, count, 'the opening dialogue must run only once');
  }
});

test('TV cycles and persists channels; only all three yield the contemporary-TV clue', () => {
  const first = bedroom();
  first.use('tv');
  assert.equal(first.g.state.flags.tvChannel, 0);
  assert.equal(first.g.has('tv'), false);
  const resumed = bedroom(JSON.parse(JSON.stringify(first.g.state)));
  resumed.use('tv');
  assert.equal(resumed.g.state.flags.tvChannel, 1);
  assert.equal(resumed.g.has('tv'), false);
  resumed.use('tv');
  assert.equal(resumed.g.state.flags.tvChannel, 2);
  assert.equal(resumed.g.has('tv'), true);
  assert.match(resumed.dialogue.map(line => line.en).join(' '), /Nothing contemporary/);
  resumed.use('tv');
  assert.equal(resumed.g.state.flags.tvChannel, 0);
  assert.equal(resumed.g.state.clues.filter(entry => entry.id === 'tv').length, 1);
  assert.equal(resumed.sounds.join(','), 'tv,tv,tv');
});

test('date reveal requires all stations and works regardless of clue discovery order', () => {
  for (const order of [
    ['poster', 'calendar', 'tv'], ['poster', 'tv', 'calendar'],
    ['calendar', 'poster', 'tv'], ['calendar', 'tv', 'poster'],
    ['tv', 'poster', 'calendar'], ['tv', 'calendar', 'poster'],
  ]) {
    const b = bedroom();
    b.use('string');
    for (const id of order) {
      b.use(id);
      if (id === 'tv') {
        assert.equal(b.g.flag('revealed'), false);
        b.use('tv');
        assert.equal(b.g.flag('revealed'), false);
        b.use('tv');
      }
    }
    assert.equal(b.g.flag('revealed'), true);
    assert.equal(b.cards.length, 1);
    assert.equal(b.cards[0][0].en, 'The clues suggest December 1991');
    assert.equal(b.g.flag('quest_bedroom'), true);
    assert.equal(b.g.world.count(b.g), 1);
    assert.equal(b.g.flag('identityRemembered'), false);
    assert.equal(b.g.flag('courage'), false, 'the room is a hypothesis, not acceptance');
    assert.match(b.dialogue.map(line => line.en).join(' '), /One room proves nothing/);
    b.use('calendar');
    assert.equal(b.cards.length, 1);
  }
});

test('light toggles repeatedly and darkness still gates the calendar and key', () => {
  const b = bedroom();
  b.use('calendar'); b.use('sewing');
  assert.equal(b.g.has('calendar'), false);
  assert.equal(b.g.flag('key'), false);
  b.use('string');
  assert.equal(b.g.flag('light'), true);
  b.use('calendar');
  assert.equal(b.g.has('calendar'), true);
  b.use('string');
  assert.equal(b.g.flag('light'), false);
  assert.equal(b.scene.lightLevel(b.g), 0);
  b.use('sewing');
  assert.equal(b.g.flag('key'), false);
  b.use('string'); b.use('sewing'); b.use('string');
  assert.equal(b.g.flag('key'), true);
  assert.equal(b.g.has('calendar'), true);
  assert.equal(b.sounds.filter(name => name === 'click').length, 4);
});

test('quitting at the date card or disbelief dialogue resumes the unfinished bedroom quest', () => {
  for (const closeCard of [false, true]) {
    const b = bedroom();
    let close;
    b.g.showCard = (lines, done) => { close = done; };
    for (const id of ['string', 'poster', 'tv', 'tv', 'tv', 'calendar']) b.use(id);
    assert.equal(typeof close, 'function');
    if (closeCard) close();
    assert.equal(b.g.flag('revealed'), false);
    assert.equal(b.g.flag('quest_bedroom'), false);
    const resumed = bedroom(JSON.parse(JSON.stringify(b.g.state)));
    resumed.scene.onEnter(resumed.g); resumed.drain();
    assert.equal(resumed.g.flag('revealed'), true);
    assert.equal(resumed.g.flag('quest_bedroom'), true);
    assert.equal(resumed.g.flag('identityRemembered'), false);
    resumed.scene.onEnter(resumed.g); resumed.drain();
    assert.equal(resumed.cards.length, 1, 'a completed deduction must not replay');
  }
});

test('light has a gentle bounded dip, or stays steady with reduced motion', () => {
  const b = bedroom();
  b.use('string');
  const levels = [];
  for (let t = 0; t < 34; t += 0.05) {
    b.g.time = t;
    levels.push(b.scene.lightLevel(b.g));
  }
  assert.ok(Math.max(...levels) - Math.min(...levels) > 0.25);
  assert.ok(Math.min(...levels) >= 0.6);
  assert.ok(Math.max(...levels) <= 1);
  assert.ok(levels.every((level, i) => !i || Math.abs(level - levels[i - 1]) < 0.04));
  const calm = bedroom({ flags: { light: true }, clues: [] }, true);
  calm.g.time = 6.5;
  assert.equal(calm.scene.lightLevel(calm.g), 1);
});

test('phone and unusable computer discoveries are bilingual, repeatable, and optional', () => {
  const b = bedroom();
  b.use('phone'); b.use('computer'); b.use('phone'); b.use('computer');
  assert.equal(b.g.state.clues.length, 2);
  assert.match(b.g.state.clues.find(entry => entry.id === 'phone').text.en, /no cellphone/i);
  assert.match(b.g.state.clues.find(entry => entry.id === 'computer').text.zh, /中华学习机/);
  assert.match(b.dialogue.map(line => line.en).join(' '), /power adapter is missing/);
  assert.equal(b.g.flag('revealed'), false);
});

test('older saves update the timeline without discarding keys or completed reveals', () => {
  const b = bedroom({
    flags: { introDone: true, light: true, key: true, tv: true, revealed: true },
    clues: [
      { id: 'calendar', text: { zh: '一月', en: 'January' } },
      { id: 'tv', text: { zh: '渴望', en: 'Yearnings' } },
      { id: 'reveal', text: { zh: '1991年1月', en: 'January 1991' } },
    ],
  });
  b.scene.onEnter(b.g);
  assert.equal(b.g.flag('key'), true);
  assert.equal(b.g.flag('revealed'), true);
  assert.equal(b.g.has('tv'), false);
  assert.match(b.g.state.clues.find(entry => entry.id === 'reveal').text.en, /December 1991/);
  b.use('tv'); b.use('tv'); b.use('tv');
  assert.equal(b.g.has('tv'), true);
  assert.equal(b.cards.length, 0);
});
