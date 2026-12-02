const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function game(saved, random = () => 0) {
  const queue = [], dialogue = [], sounds = [];
  const g = {
    state: saved || { scene: 'street', x: 120, flags: { introDone: true, key: true, revealed: true }, clues: [] },
    player: { x: 120 }, scenes: {}, keys: {}, mode: 'play',
    L: (zh, en) => ({ zh, en }),
    flag: id => !!g.state.flags[id],
    set: (id, value = true) => { g.state.flags[id] = value; },
    has: id => g.state.clues.some(clue => clue.id === id),
    save() {},
    say: (lines, done) => queue.push({ lines, done }),
    showCard: (lines, done) => done(),
    addClue(id, text) {
      if (g.has(id)) return;
      g.state.clues.push({ id, text });
      const scene = g.scenes[g.state.scene];
      if (scene && scene.onClue) scene.onClue(g, id);
    },
    goto(id, x) {
      g.state.scene = id; g.state.x = x; g.player.x = x;
      if (g.scenes[id].onEnter) g.scenes[id].onEnter(g);
      g.world.onEnter(g);
    },
    end() { g.set('finished'); g.mode = 'end'; },
  };
  const context = vm.createContext({
    G: g, A: {}, AU: { play: name => sounds.push(name), setMood() {}, dissolve() {} },
    window: { matchMedia: () => ({ matches: false }) },
  });
  for (const file of ['verses.js', 'world.js', 'scenes\\bedroom.js', 'scenes\\stairwell.js', 'scenes\\street.js', 'scenes\\market.js', 'scenes\\school.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
  }
  g.world.init(g, random);
  function drain() {
    let safety = 100;
    while (queue.length) {
      assert.ok(--safety, 'dialogue queue must finish');
      const { lines, done } = queue.shift();
      for (const line of lines) {
        if (typeof line === 'function') line(g);
        else {
          assert.ok(line.zh && line.en, 'all story lines must be bilingual');
          dialogue.push(line);
        }
      }
      if (done) done();
    }
  }
  function use(scene, id) {
    const hotspot = g.scenes[scene].hotspots.find(h => h.id === id);
    assert.ok(hotspot && (!hotspot.visible || hotspot.visible(g)), 'hotspot must be available');
    hotspot.use(g);
    drain();
  }
  function finish(id) {
    if (id === 'bedroom') for (const hotspot of ['string', 'poster', 'tv', 'tv', 'tv', 'calendar']) use('bedroom', hotspot);
    if (id === 'call') use(g.state.flags.phoneLocation, 'businessman');
    if (id === 'letter') { use('street', 'post'); use('street', 'map'); use('street', 'post'); }
    if (id === 'neighbors') { use('market', 'regular'); use('market', 'tofu'); use('market', 'regular'); }
    if (id === 'register') { use('school', 'caretaker'); use('school', 'register'); }
  }
  return { g, queue, dialogue, sounds, drain, use, finish };
}

test('phone owner occupies exactly one randomized location, retained on re-entry and reload', () => {
  for (const [seed, expected] of [[0, 'street'], [0.999, 'market']]) {
    const run = game(undefined, () => seed);
    assert.equal(run.g.state.flags.phoneLocation, expected);
    const visible = ['street', 'market'].filter(scene =>
      run.g.scenes[scene].hotspots.find(h => h.id === 'businessman').visible(run.g));
    assert.deepEqual(visible, [expected]);
    run.g.goto('market', 65); run.drain();
    run.g.goto('street', 895); run.drain();
    const resumed = game(JSON.parse(JSON.stringify(run.g.state)), () => { throw Error('Must not reroll'); });
    assert.equal(resumed.g.state.flags.phoneLocation, expected);
  }
});

test('brick-phone quest tries both numbers, records failure, and cannot be farmed', () => {
  const run = game();
  run.finish('call');
  assert.equal(run.sounds.filter(name => name === 'dial').length, 2);
  assert.equal(run.sounds.filter(name => name === 'unavailable').length, 2);
  assert.match(run.dialogue.map(line => line.en).join(' '), /home number/);
  assert.match(run.dialogue.map(line => line.en).join(' '), /Eleven digits[\s\S]*here have six[\s\S]*cities have seven/);
  assert.equal(run.g.world.count(run.g), 2);
  run.finish('call');
  assert.equal(run.g.world.count(run.g), 2);
  assert.equal(run.sounds.filter(name => name === 'dial').length, 2);
});

test('multi-stop quests require follow-ups and preserve partial steps across saves', () => {
  const run = game();
  run.use('street', 'post'); run.use('street', 'post');
  run.use('market', 'regular'); run.use('market', 'tofu');
  assert.equal(run.g.world.count(run.g), 1);
  const resumed = game(JSON.parse(JSON.stringify(run.g.state)));
  resumed.use('street', 'post');
  assert.equal(resumed.g.flag('quest_letter'), false);
  resumed.use('street', 'map'); resumed.use('street', 'post');
  resumed.use('market', 'regular');
  assert.equal(resumed.g.world.count(resumed.g), 3);
  resumed.use('school', 'register');
  assert.equal(resumed.g.flag('quest_register'), false);
  resumed.use('school', 'caretaker');
  assert.equal(resumed.g.flag('quest_register'), true);
});

test('bedroom plus every pair of outdoor quests restores identity before a deliberate meeting', () => {
  const ids = ['call', 'letter', 'neighbors', 'register'];
  for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
    const run = game();
    assert.equal(run.g.flag('quest_bedroom'), true);
    run.use('school', 'girl');
    assert.equal(run.g.flag('hesitated'), true);
    assert.equal(run.g.cinematic, undefined);
    const chosen = [ids[a], ids[b]];
    run.finish(chosen[0]);
    assert.match(run.g.world.journal(run.g)[0].text.en, /1 more outdoor lead/);
    run.use('school', 'girl');
    assert.equal(run.g.flag('courage'), false);
    assert.equal(run.g.flag('identityRemembered'), false);
    assert.equal(run.g.cinematic, undefined);
    run.finish(chosen[1]);
    assert.equal(run.g.flag('courage'), true, 'the bedroom and any two outdoor quests must be sufficient');
    assert.equal(run.g.flag('identityRemembered'), true);
    assert.equal(run.g.has('identity'), true);
    assert.match(run.dialogue.map(line => line.zh).join(' '), /木于丁。我叫木于丁。/);
    assert.equal(run.g.cinematic, undefined, 'the meeting must not start remotely');
    for (const skipped of ids.filter(id => !chosen.includes(id))) assert.equal(run.g.flag('quest_' + skipped), false);
    run.use('school', 'girl');
    assert.equal(run.g.cinematic.stage, 'opening');
    run.g.scenes.school.update(run.g, 3.1);
    run.drain();
    const lines = run.dialogue.map(line => line.zh);
    assert.ok(lines.indexOf('我叫木于丁，你叫什么名字？') < lines.indexOf('我叫于欠。'));
    assert.ok(lines.includes('我叫木于丁，你叫什么名字？'));
    assert.ok(lines.includes('我叫于欠。'));
    assert.ok(lines.some(line => line.includes('我醒来的时候，也不知道自己为什么会在这里')));
    assert.ok(!lines.some(line => line.includes('于倩')));
    assert.equal(run.g.flag('met'), true);
    run.g.scenes.school.update(run.g, 20);
    assert.equal(run.g.mode, 'play', 'the whiteout must unfold slowly, not cut to the ending');
    assert.equal(run.g.scenes.school.glare(run.g), 1);
    for (let i = 0; i < 60 && run.g.mode !== 'end'; i++) run.g.scenes.school.update(run.g, 1);
    assert.equal(run.g.mode, 'end');
    assert.equal(run.g.flag('finished'), true);
    const after = [...run.g.scenes.school.afterglow, ...run.g.world.endText].flatMap(l => [l.zh, l.en]).join('\n');
    assert.doesNotMatch(after, /木于丁|于欠|Mu Yuding|Yu Qian/, 'names are not repeated after the exchange');
  }
});

test('outdoor quests cannot replace the bedroom, and journal progress caps at the requirement', () => {
  const run = game({ scene: 'bedroom', x: 300, flags: { introDone: true }, clues: [] });
  for (const id of ['call', 'letter', 'neighbors', 'register']) run.finish(id);
  assert.equal(run.g.world.count(run.g), 4);
  assert.equal(run.g.flag('identityRemembered'), false);
  assert.equal(run.g.flag('courage'), false);
  assert.equal(run.g.world.ready(run.g), false);
  assert.match(run.g.world.journal(run.g)[1].text.en, /Journey 2\/3/);
  run.finish('bedroom');
  assert.equal(run.g.world.count(run.g), 5);
  assert.equal(run.g.flag('identityRemembered'), true);
  assert.equal(run.g.world.ready(run.g), true);
  assert.match(run.g.world.journal(run.g)[1].text.en, /Journey 3\/3/);
});

test('verses are gathered once each, and moments resolve to notebook entries', () => {
  const run = game();
  for (const id of ['queue', 'fish', 'record', 'queue', 'fish']) run.use('market', id);
  for (const id of ['kids', 'fort', 'snowbed']) run.use('school', id);
  assert.equal(run.g.cinematic.stage, 'beach');
  run.g.scenes.school.update(run.g, 9); run.drain();
  assert.equal(run.g.cinematic, null);
  run.use('school', 'snowbed');
  assert.deepEqual([...run.g.state.verses].sort(), ['beach', 'fish', 'fort', 'kids', 'queue', 'record']);
  assert.equal(run.g.flag('queueSmile'), true);
  for (const id of run.g.state.verses) assert.ok(run.g.verseText(id).zh.length > 4);
});

test('dance hall reveals the stranger in sequence, then keeps its optional verse once', () => {
  const run = game();
  run.use('street', 'dance');
  const shot = run.g.cinematic;
  assert.equal(shot.stage, 'dance');
  assert.equal(shot.beat, 'edge');
  run.g.scenes.street.update(run.g, 1);
  assert.equal(run.queue.length, 0, 'allow a quiet look before the dialogue');
  run.g.scenes.street.update(run.g, 0.6);
  run.g.scenes.street.update(run.g, 1);
  assert.equal(run.queue.length, 1, 'do not enqueue the encounter again while speaking');
  const encounter = run.queue.shift();
  const beats = [];
  for (const line of encounter.lines) {
    if (typeof line === 'function') { line(run.g); beats.push(shot.beat); }
    else {
      assert.ok(line.zh && line.en);
      assert.equal(run.g.flag('danceSeen'), false);
      assert.ok(!(run.g.state.verses || []).includes('dance'), 'poem follows the recognition');
    }
  }
  assert.deepEqual(beats, ['noticed', 'standing', 'mirror']);
  encounter.done();
  assert.equal(run.g.cinematic, null);
  assert.equal(run.g.flag('danceSeen'), true);
  assert.deepEqual([...run.g.state.verses], ['dance']);
  assert.equal(run.g.world.count(run.g), 1, 'only the bedroom counts; dance hall must not count toward courage');
  run.use('street', 'dance');
  assert.equal(run.g.cinematic, null);
  assert.deepEqual([...run.g.state.verses], ['dance']);
});

test('quitting during the realization does not permanently lock the finale', () => {
  const run = game();
  run.finish('letter');
  run.g.world.complete(run.g, 'register');
  assert.equal(run.g.flag('courage'), false);
  assert.equal(run.g.flag('identityRemembered'), false, 'memory is not committed until the reflection finishes');
  const resumed = game(JSON.parse(JSON.stringify(run.g.state)));
  resumed.g.world.onEnter(resumed.g);
  resumed.drain();
  assert.equal(resumed.g.flag('courage'), true);
  assert.equal(resumed.g.flag('identityRemembered'), true);
  assert.equal(resumed.g.state.clues.filter(clue => clue.id === 'alone').length, 1);
  resumed.g.world.onEnter(resumed.g);
  assert.equal(resumed.queue.length, 0, 'completed memory must not replay');
});

test('older saves keep quest progress and ending state while gaining the bedroom and memory records', () => {
  for (const flags of [
    { revealed: true, quest_call: true },
    { courage: true, quest_call: true, quest_letter: true, quest_neighbors: true },
    { met: true, finished: true },
  ]) {
    const run = game({ scene: 'school', x: 700, flags: { introDone: true, ...flags }, clues: [] });
    assert.equal(run.g.flag('quest_bedroom'), true);
    assert.equal(run.g.flag('revealed'), true, 'backfilled room progress must keep the bedroom door usable');
    for (const [id, value] of Object.entries(flags)) assert.equal(run.g.state.flags[id], value);
    assert.equal(run.g.flag('identityRemembered'), !!(flags.courage || flags.met));
    if (flags.courage || flags.met) assert.equal(run.g.has('identity'), true);
    const restored = game(JSON.parse(JSON.stringify(run.g.state)));
    assert.equal(restored.g.state.clues.filter(clue => clue.id === 'quest_bedroom').length, 1);
  }
});

test('optional quests after memory returns do not make him forget his name again', () => {
  const run = game();
  run.finish('letter'); run.finish('neighbors');
  assert.equal(run.g.flag('identityRemembered'), true);
  run.dialogue.length = 0;
  run.finish('call'); run.finish('register');
  const text = run.dialogue.map(line => line.en).join(' ');
  assert.doesNotMatch(text, /own name is still missing|cannot even say my own name/);
  assert.match(text, /My memory has returned/);
  assert.equal(run.g.state.clues.filter(clue => clue.id === 'identity').length, 1);
});

test('map routes have valid interior spawn points, including the return from the market', () => {
  const run = game();
  run.g.scenes.bedroom = { minX: 70, maxX: 920 };
  for (const scene of ['stairwell', 'street', 'market', 'school']) {
    for (const exit of Object.values(run.g.scenes[scene].exits)) {
      const next = run.g.scenes[exit.to];
      assert.ok(next, 'exit destination must exist');
      assert.ok(exit.x > next.minX && exit.x < next.maxX, 'spawns must not immediately trigger another edge transition');
    }
  }
  run.use('street', 'schoolGate'); run.drain();
  assert.equal(run.g.state.scene, 'school');
  run.use('school', 'gate'); run.drain();
  assert.equal(run.g.state.scene, 'street');
  assert.equal(run.g.state.x, 650);
  run.use('street', 'home');
  assert.equal(run.g.state.scene, 'stairwell');
  run.use('stairwell', 'up');
  assert.equal(run.g.state.scene, 'bedroom');
});

test('winter-storage clue needs three different cabbage sightings, not repeats', () => {
  const run = game();
  run.use('stairwell', 'cabbage'); run.use('stairwell', 'understairs'); run.use('street', 'balconies');
  assert.equal(run.g.has('winterStore'), false);
  run.use('market', 'granny');
  assert.equal(run.g.has('winterStore'), true);
});
