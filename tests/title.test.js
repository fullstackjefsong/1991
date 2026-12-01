const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'engine.js'), 'utf8');
const key = 'yijiujiuyi-save-v1';

function title(saved) {
  const storage = new Map(saved ? [[key, JSON.stringify(saved)]] : []);
  const element = () => ({ hidden: false, events: {}, addEventListener(name, fn) { this.events[name] = fn; } });
  const canvas = { ...element(), getContext: () => ({}) };
  const restart = element(), guide = element(), events = {};
  const window = { addEventListener: (name, fn) => { events[name] = fn; } };
  vm.runInNewContext(source, {
    window, console, Image: class {}, requestAnimationFrame() {},
    document: { getElementById: id => ({ game: canvas, 'new-game-button': restart, 'walkthrough-link': guide })[id] },
    localStorage: { getItem: id => storage.get(id) || null, setItem: (id, value) => storage.set(id, value) },
    AU: { init() {} },
  });
  const g = window.G;
  let intros = 0;
  g.scenes.bedroom = { startX: 300, intro() { intros++; } };
  g.scenes.street = {};
  g.boot();
  const press = (code, target = canvas) => events.keydown({ code, target, preventDefault() {} });
  return { g, restart, storage, press, intros: () => intros };
}

const saved = {
  lang: 'en',
  state: { scene: 'street', x: 820, flags: { introDone: true, quest_letter: true }, clues: [] },
};

test('opening stays on the title; the default action resumes saved progress', () => {
  const run = title(saved);
  assert.equal(run.g.mode, 'title');
  assert.equal(run.restart.hidden, false);
  assert.match(run.restart.textContent, /New game/);
  assert.deepEqual(JSON.parse(run.storage.get(key)), saved);
  run.press('Enter');
  assert.equal(run.g.state.scene, 'street');
  assert.equal(run.g.player.x, 820);
  assert.equal(run.g.flag('quest_letter'), true);
  assert.equal(run.restart.hidden, true);
  assert.equal(run.intros(), 0);
});

test('the new-game button and R restart instead of resuming', () => {
  for (const action of ['button', 'shortcut']) {
    const run = title(saved);
    if (action === 'button') {
      run.press('Enter', run.restart);
      assert.equal(run.g.mode, 'title', 'native button activation must not also continue the save');
      run.restart.events.click();
    } else run.press('KeyR');
    assert.equal(run.g.state.scene, 'bedroom');
    assert.equal(run.g.flag('quest_letter'), false);
    assert.equal(run.intros(), 1);
    assert.equal(JSON.parse(run.storage.get(key)).state.scene, 'bedroom');
  }
});

test('without resumable progress, starting begins the intro', () => {
  for (const save of [undefined, { state: { scene: 'bedroom', flags: {}, clues: [] } }]) {
    const run = title(save);
    assert.equal(run.restart.hidden, true);
    run.press('Enter');
    assert.equal(run.g.state.scene, 'bedroom');
    assert.equal(run.intros(), 1);
  }
});
