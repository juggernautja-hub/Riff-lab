const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../story.js');

test('characters are all defined', () => {
  for (const id of ['robin', 'marian', 'alan', 'littlejohn', 'tuck', 'skippy', 'kluck', 'sheriff',
    'trigger', 'nutsy', 'hiss', 'princejohn', 'richard']) {
    assert.ok(S.CHARACTERS[id], id);
    assert.ok(S.CHARACTERS[id].name && S.CHARACTERS[id].species);
  }
});

test('new characters from the second sheet are defined', () => {
  for (const id of ['toby', 'otto', 'mamabunny', 'sisbunny', 'babybunny', 'stork', 'beggar']) assert.ok(S.CHARACTERS[id], id);
});

test('every scene picture and every speaker sprite exists', () => {
  const fs = require('node:fs'), path = require('node:path');
  for (const sc of S.SCENES) {
    if (sc.image) assert.ok(fs.existsSync(path.join(__dirname, '..', sc.image)), sc.image);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', sc.speaker + '.png')), sc.speaker);
  }
  for (const id of ['ch2-close', 'great-escape', 'finale']) assert.ok(S.SCENES.find((x) => x.id === id).image, id + ' has art');
});

test('every chapter has an opener and a closer', () => {
  const at = new Set(S.SCENES.map(s => s.atStop));
  for (const n of [0, 1, 15, 16, 30, 31, 42, 43, 53, 54]) assert.ok(at.has(n), 'scene at ' + n);
});

test('scene stops are unique, in range, and speakers exist', () => {
  const stops = S.SCENES.map(s => s.atStop);
  assert.equal(new Set(stops).size, stops.length);
  for (const s of S.SCENES) {
    assert.ok(s.atStop >= 0 && s.atStop <= 54);
    assert.ok(S.CHARACTERS[s.speaker], s.speaker);
    assert.ok(s.lines.length >= 1 && s.title);
  }
  for (const ch of [1, 2, 3, 4]) {
    assert.ok(S.SCENES.filter(s => s.chapter === ch).length >= 4, 'chapter ' + ch + ' has mid scenes');
  }
});

test('scenesUnlocked', () => {
  const p = S.scenesUnlocked(0, false);
  assert.equal(p.length, 1);
  assert.equal(p[0].atStop, 0);
  assert.equal(S.scenesUnlocked(53, true).length, S.SCENES.length);
  assert.ok(!S.scenesUnlocked(53, false).some(s => s.atStop === 54));
});

test('reactionFor is deterministic and covers every case', () => {
  const base = { id: 'abc', miles: 2, seconds: 1600, feel: 'steady', date: '2026-12-08' };
  assert.deepEqual(S.reactionFor(base, { kind: 'easy' }), S.reactionFor(base, { kind: 'easy' }));
  for (const feel of ['strong', 'steady', 'tough']) {
    for (const stop of [{ kind: 'easy' }, { kind: 'long' }, { kind: 'race' }, null]) {
      const r = S.reactionFor({ ...base, feel }, stop);
      assert.ok(S.CHARACTERS[r.speaker]);
      assert.ok(r.text.length > 10);
    }
  }
});

test('no song lyrics', () => {
  const all = JSON.stringify(S).toLowerCase();
  assert.ok(!all.includes('oo-de-lally'));
  assert.ok(!all.includes('not in nottingham'));
  assert.ok(!all.includes('phony king'));
});
