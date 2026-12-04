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
      g.cinematic = null;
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
  for (const file of ['verses.js', 'world.js', 'scenes\\bedroom.js', 'scenes\\stairwell.js', 'scenes\\street.js', 'scenes\\market.js', 'scenes\\tower.js', 'scenes\\school.js']) {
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
    if (id === 'tower') {
      for (const hotspot of ['foot', 'bench', 'canal', 'tickets', 'potatoes', 'tickets', 'lift']) use('tower', hotspot);
      if (g.cinematic) { g.scenes.observation.update(g, 5); drain(); }
      use('observation', 'view');
    }
    if (id === 'bedroom') {
      g.goto('bedroom', 300); drain();
      if (!g.flag('light')) use('bedroom', 'string');
      for (const hotspot of ['poster', 'tv', 'tv', 'tv', 'calendar']) use('bedroom', hotspot);
    }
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

test('bedroom, mandatory tower and every pair of other leads restore identity before a deliberate meeting', () => {
  const ids = ['call', 'letter', 'neighbors', 'register'];
  for (const towerFirst of [true, false]) for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
    const run = game();
    assert.equal(run.g.flag('quest_bedroom'), true);
    run.use('school', 'girl');
    assert.equal(run.g.flag('hesitated'), true);
    assert.ok(!run.g.cinematic);
    const chosen = [ids[a], ids[b]];
    if (towerFirst) run.finish('tower');
    run.finish(chosen[0]);
    assert.match(run.g.world.journal(run.g)[0].text.en, /1 more outdoor lead/);
    run.use('school', 'girl');
    assert.equal(run.g.flag('courage'), false);
    assert.equal(run.g.flag('identityRemembered'), false);
    assert.ok(!run.g.cinematic);
    run.finish(chosen[1]);
    if (!towerFirst) {
      run.use('school', 'girl');
      assert.equal(run.g.flag('courage'), false, 'two other leads must not bypass the tower');
      assert.ok(!run.g.cinematic, 'she cannot be approached before the tower');
      run.finish('tower');
    }
    assert.equal(run.g.flag('courage'), true, 'bedroom, tower and any two other leads must be sufficient');
    assert.equal(run.g.flag('identityRemembered'), true);
    assert.equal(run.g.has('identity'), true);
    assert.match(run.dialogue.map(line => line.zh).join(' '), /木于丁。我叫木于丁。/);
    assert.ok(!run.g.cinematic, 'the meeting must not start remotely');
    for (const skipped of ids.filter(id => !chosen.includes(id))) assert.equal(run.g.flag('quest_' + skipped), false);
    run.use('school', 'girl');
    assert.equal(run.g.cinematic.stage, 'opening');
    run.g.scenes.school.update(run.g, 3.1);
    run.drain();
    const lines = run.dialogue.map(line => line.zh);
    assert.ok(lines.indexOf('我叫木于丁，你叫什么名字？') < lines.indexOf('我叫于欠。'));
    assert.ok(lines.includes('我叫木于丁，你叫什么名字？'));
    assert.ok(lines.includes('我叫于欠。'));
    assert.ok(lines.some(line => line.includes('隔着许多年的玻璃')));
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

test('other leads cannot replace either mandatory quest, and progress caps at four', () => {
  const run = game({ scene: 'bedroom', x: 300, flags: { introDone: true }, clues: [] });
  run.use('bedroom', 'string'); run.use('bedroom', 'sewing');
  for (const id of ['call', 'letter', 'neighbors', 'register']) run.finish(id);
  assert.equal(run.g.world.count(run.g), 4);
  assert.equal(run.g.flag('identityRemembered'), false);
  assert.equal(run.g.flag('courage'), false);
  assert.equal(run.g.world.ready(run.g), false);
  assert.match(run.g.world.journal(run.g)[1].text.en, /Journey 2\/4/);
  run.finish('tower');
  assert.equal(run.g.world.count(run.g), 5);
  assert.equal(run.g.flag('identityRemembered'), false);
  assert.equal(run.g.world.ready(run.g), false, 'the tower and all other leads cannot replace the bedroom');
  assert.match(run.g.world.journal(run.g)[1].text.en, /Journey 3\/4/);
  run.finish('bedroom');
  assert.equal(run.g.world.count(run.g), 6);
  assert.equal(run.g.flag('identityRemembered'), true);
  assert.equal(run.g.world.ready(run.g), true);
  assert.match(run.g.world.journal(run.g)[1].text.en, /Journey 4\/4/);
});

test('tower search, cash change and ticket gate the lift, while the view completes the quest', () => {
  const run = game();
  run.use('market', 'towerRoad');
  assert.equal(run.g.state.scene, 'tower');
  run.use('tower', 'lift');
  assert.equal(run.g.state.scene, 'tower');
  run.use('tower', 'foot'); run.use('tower', 'foot'); run.use('tower', 'bench');
  assert.equal(run.g.flag('towerSearched'), false, 'repeat visits do not replace the canal');
  run.use('tower', 'canal');
  assert.equal(run.g.flag('towerSearched'), true);
  run.use('tower', 'lift');
  assert.equal(run.g.state.scene, 'tower', 'a search is not a ticket');
  run.use('tower', 'tickets'); run.use('tower', 'tickets');
  assert.equal(run.g.flag('towerTicket'), false, 'five yuan cannot be used without change');
  assert.match(run.dialogue.map(l => l.en).join(' '), /pay with my phone/);
  run.use('tower', 'potatoes'); run.use('tower', 'tickets');
  assert.equal(run.g.flag('towerTicket'), true);
  run.use('tower', 'lift');
  assert.equal(run.g.state.scene, 'observation');
  assert.equal(run.g.cinematic.stage, 'towerLift');
  run.g.scenes.observation.update(run.g, 4.9);
  assert.equal(run.g.flag('towerReached'), false);
  assert.ok(!(run.g.state.verses || []).includes('skyline'));
  run.g.scenes.observation.update(run.g, 0.1); run.drain();
  assert.ok(run.g.state.verses.includes('skyline'), 'the poem is kept on arrival, before examining the window');
  assert.equal(run.queue.length, 0, 'arrival poetry must not open a blocking dialogue');
  assert.equal(run.g.thoughts.active.id, 'towerVista');
  assert.equal(run.g.flag('quest_tower'), false, 'arrival alone is not the encounter');
  run.use('observation', 'view');
  assert.equal(run.g.flag('quest_tower'), true);
  assert.equal(run.g.flag('courage'), false, 'the tower cannot replace two other leads');
  run.use('observation', 'down'); run.use('tower', 'marketRoad');
  assert.equal(run.g.state.scene, 'market');
  for (const id of ['towerEmpty', 'towerTicket', 'quest_tower']) {
    assert.equal(run.g.state.clues.filter(c => c.id === id).length, 1);
  }
});

test('drawer cash is taken once with the key and an empty pocket cannot buy a ticket', () => {
  const run = game({ scene: 'bedroom', x: 300, flags: { introDone: true, light: true }, clues: [] });
  run.use('tower', 'foot'); run.use('tower', 'bench'); run.use('tower', 'canal');
  run.use('tower', 'tickets'); run.use('tower', 'potatoes'); run.use('tower', 'tickets');
  assert.equal(run.g.flag('towerChange'), false);
  assert.equal(run.g.flag('towerTicket'), false);
  assert.match(run.g.world.towerHint(run.g).en, /sewing-machine drawer/);
  run.use('bedroom', 'sewing');
  assert.equal(run.g.flag('key'), true);
  assert.equal(run.g.flag('cashTaken'), true);
  run.use('tower', 'potatoes'); run.use('tower', 'tickets');
  run.use('bedroom', 'sewing'); run.use('bedroom', 'sewing');
  assert.equal(run.g.state.clues.filter(c => c.id === 'cash').length, 1);
  assert.equal(run.g.flag('towerTicket'), true, 'reopening the drawer cannot reset spent money');
});

test('tower puzzle and interrupted viewing survive reloads without duplicate purchases or credit', () => {
  let run = game();
  for (const id of ['potatoes', 'tickets', 'foot', 'canal', 'bench', 'tickets', 'lift']) {
    run.use('tower', id);
    run = game(JSON.parse(JSON.stringify(run.g.state)));
  }
  assert.equal(run.g.state.scene, 'observation');
  run.g.scenes.observation.onEnter(run.g);
  assert.equal(run.g.cinematic.stage, 'towerLift', 'interrupted lift replays on arrival');
  run.g.scenes.observation.update(run.g, 5); run.drain();
  run.g.scenes.observation.hotspots.find(h => h.id === 'view').use(run.g);
  assert.equal(run.g.flag('quest_tower'), false);
  run = game(JSON.parse(JSON.stringify(run.g.state)));
  run.g.scenes.observation.onEnter(run.g);
  assert.ok(!run.g.cinematic, 'completed lift does not replay');
  run.use('observation', 'view');
  for (let i = 0; i < 2; i++) {
    run.use('observation', 'down'); run.use('tower', 'tickets'); run.use('tower', 'potatoes');
    run.use('tower', 'lift'); run.use('observation', 'view');
  }
  assert.equal(run.g.state.clues.filter(c => c.id === 'quest_tower').length, 1);
  assert.equal(run.g.state.clues.filter(c => c.id === 'towerTicket').length, 1);
  assert.equal(run.g.world.outdoorCount(run.g), 0);
  assert.equal(run.g.state.verses.filter(id => id === 'skyline').length, 1);
});

test('walking thoughts expire without dialogue or quest credit and stay read across saves', () => {
  const run = game();
  const h = run.g.thoughts;
  h.update(run.g, 4, false);
  assert.equal(h.active, null, 'standing still must not start a traversal thought');
  run.g.player.walking = true;
  h.update(run.g, 1.3, false);
  assert.equal(h.active.id, 'journey');
  assert.equal(run.queue.length, 0);
  assert.equal(run.g.flag('thought_journey'), false, 'do not record an unread caption');
  assert.equal(run.g.flag('courage'), false);
  h.update(run.g, h.active.duration, false);
  assert.equal(h.active, null);
  assert.equal(run.g.flag('thought_journey'), true);
  const resumed = game(JSON.parse(JSON.stringify(run.g.state)));
  resumed.g.player.walking = true;
  resumed.g.thoughts.update(resumed.g, 15, false);
  assert.equal(resumed.g.thoughts.active, null, 'a completed thought must not repeat after reload');
  assert.equal(resumed.g.world.count(resumed.g), 1, 'only the bedroom is complete');
});

test('thoughts pause for overlays and scene changes discard unfinished captions without marking them read', () => {
  const run = game();
  const h = run.g.thoughts;
  run.g.player.walking = true;
  h.update(run.g, 4, false);
  const duration = h.active.duration;
  h.update(run.g, duration + 5, true);
  assert.equal(h.active.elapsed, 0, 'overlay time must not consume reading time');
  run.g.goto('market', 65);
  h.update(run.g, 0, true);
  assert.equal(h.active, null, 'the previous room must not leak its caption through the fade');
  assert.equal(run.g.flag('thought_journey'), false);
  run.drain(); run.g.goto('street', 120); run.drain();
  h.update(run.g, 4, false);
  assert.equal(h.active.id, 'journey', 'an interrupted thought remains available');
});

test('older observation saves gain the new poem once, without replaying the lift or completing the quest', () => {
  const run = game({
    scene: 'observation', x: 165,
    flags: { introDone: true, key: true, towerReached: true, towerTicket: true },
    clues: [], verses: [],
  });
  run.g.scenes.observation.onEnter(run.g);
  assert.ok(!run.g.cinematic);
  assert.equal(run.queue.length, 0);
  assert.equal(run.g.thoughts.active.id, 'towerVista');
  run.g.thoughts.update(run.g, run.g.thoughts.active.duration, false);
  run.g.scenes.observation.onEnter(run.g);
  assert.equal(run.g.thoughts.active, null);
  assert.equal(run.g.state.verses.filter(id => id === 'skyline').length, 1);
  assert.equal(run.g.flag('quest_tower'), false);
});

test('older courage saves must visit the tower but keep their identity and drawer cash', () => {
  const run = game({
    scene: 'school', x: 700,
    flags: { introDone: true, key: true, courage: true, quest_call: true, quest_letter: true },
    clues: [],
  });
  assert.equal(run.g.flag('cashTaken'), true);
  assert.equal(run.g.flag('identityRemembered'), true);
  run.use('school', 'girl'); run.use('school', 'girl');
  assert.ok(!run.g.cinematic);
  assert.doesNotMatch(run.dialogue.map(l => l.en).join(' '), /own name feels hidden/);
  run.finish('tower');
  assert.equal(run.g.flag('courage'), true);
  assert.match(run.g.state.clues.find(c => c.id === 'alone').text.en, /ask her name/);
  assert.doesNotMatch(run.dialogue.map(l => l.en).join(' '), /My name is Mu Yuding/);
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
  run.use('bedroom', 'sewing');
  const cash = run.g.flag('cashTaken');
  run.use('street', 'dance');
  assert.match(run.dialogue.map(l => l.en).join(' '), /friend did not come/);
  assert.equal(run.g.flag('cashTaken'), cash);
  assert.equal(run.g.flag('towerChange'), false, 'the dance hall must not spend or break the tower fare');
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
  run.finish('tower');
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
    for (const [id, value] of Object.entries(flags)) {
      if (id !== 'courage') assert.equal(run.g.state.flags[id], value);
    }
    assert.equal(run.g.flag('identityRemembered'), !!(flags.courage || flags.met));
    assert.equal(run.g.flag('courage'), !!flags.met, 'unfinished older games must complete the tower, without losing their name');
    if (flags.courage || flags.met) assert.equal(run.g.has('identity'), true);
    const restored = game(JSON.parse(JSON.stringify(run.g.state)));
    assert.equal(restored.g.state.clues.filter(clue => clue.id === 'quest_bedroom').length, 1);
  }
});

test('optional quests after memory returns do not make him forget his name again', () => {
  const run = game();
  run.finish('tower');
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
  for (const scene of ['stairwell', 'street', 'market', 'school', 'tower', 'observation']) {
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
