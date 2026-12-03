const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('the title links to a guide with working local navigation and screenshots', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const guideLink = index.match(/<a\b[^>]*id="walkthrough-link"[^>]*>/);
  assert.ok(guideLink && /href="walkthrough\.html"/.test(guideLink[0]));

  const guide = fs.readFileSync(path.join(root, 'walkthrough.html'), 'utf8');
  assert.equal(Array.from(guide.matchAll(/<section\b[^>]*id="stairwell"/g)).length, 1, 'stairwell section should appear once');
  const allIds = Array.from(guide.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  const ids = new Set(allIds);
  assert.equal(ids.size, allIds.length, 'walkthrough sections and headings must have unique IDs');
  const references = Array.from(guide.matchAll(/\b(?:href|src)="([^"]+)"/g), match => match[1]);
  assert.ok(references.filter(ref => ref.startsWith('assets/walkthrough/')).length >= 5);
  for (const ref of references) {
    if (ref.startsWith('#')) assert.ok(ids.has(ref.slice(1)), `Missing section: ${ref}`);
    else assert.ok(fs.existsSync(path.resolve(root, ref)), `Missing local asset: ${ref}`);
  }
});

test('the poems are shown without poet or collection credit', () => {
  for (const file of ['walkthrough.html', 'index.html', 'js/engine.js', 'js/verses.js']) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    assert.ok(!text.includes('纷飞的岁月中'), `Collection title shown in ${file}`);
  }
});
