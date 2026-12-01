const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

let n = 0;
const run = (date, miles, extra = {}) => ({
  id: 'r' + (++n), date, miles, seconds: Math.round(miles * 800), feel: 'steady',
  createdAt: n, ...extra,
});
// consecutive dates starting 2026-12-07
const dateAt = (i) => {
  const d = new Date(2026, 11, 7 + i);
  return L.todayLocal(d);
};
const many = (k) => Array.from({ length: k }, (_, i) => run(dateAt(i), 2));

test('plan shape matches the spec', () => {
  assert.equal(L.PLAN.length, 18);
  assert.equal(L.PLAN[0].monday, '2026-12-07');
  assert.equal(L.PLAN[17].monday, '2027-04-05');
  assert.equal(L.PLAN[15].runs[2].miles, 6.5);
  assert.equal(L.PLAN[4].runs[2].miles, 3.1);
  assert.equal(L.STOPS.length, 54);
  assert.equal(L.STOPS[53].kind, 'race');
  assert.equal(L.STOPS[53].miles, 6.2);
  assert.equal(L.STOPS[0].chapter, 1);
  assert.equal(L.STOPS[15].chapter, 2);
  assert.equal(L.STOPS[30].chapter, 3);
  assert.equal(L.STOPS[42].chapter, 4);
  assert.equal(L.RACE_DATE, '2027-04-10');
});

test('parseDuration accepts watch-style times and rejects junk', () => {
  assert.equal(L.parseDuration('26:50'), 1610);
  assert.equal(L.parseDuration('1:05:30'), 3930);
  assert.equal(L.parseDuration('26.5'), 1590);
  assert.equal(L.parseDuration('26'), 1560);
  assert.equal(L.parseDuration(' 26:50 '), 1610);
  assert.equal(L.parseDuration('abc'), null);
  assert.equal(L.parseDuration(''), null);
  assert.equal(L.parseDuration('5:75'), null);
  assert.equal(L.parseDuration('0'), null);
});

test('a two-digit decimal like 26.50 is ambiguous (watch shows 26:50), so it is rejected', () => {
  assert.equal(L.parseDuration('26.50'), null);
  assert.equal(L.parseDuration('26.5'), 1590);
});

test('formatPace', () => {
  assert.equal(L.formatPace(803), "13'23\"");
  assert.equal(L.formatPace(706), "11'46\"");
});

test('todayLocal uses the local calendar day', () => {
  assert.equal(L.todayLocal(new Date(2026, 11, 7, 23, 30)), '2026-12-07');
});

test('weekForDate and daysUntil', () => {
  assert.equal(L.weekForDate('2026-12-01'), 0);
  assert.equal(L.weekForDate('2026-12-07'), 1);
  assert.equal(L.weekForDate('2026-12-13'), 1);
  assert.equal(L.weekForDate('2026-12-14'), 2);
  assert.equal(L.weekForDate('2027-04-10'), 18);
  assert.equal(L.weekForDate('2027-04-12'), 19);
  assert.equal(L.daysUntil('2027-04-10', '2026-12-01'), 130);
});

test('empty state', () => {
  const s = L.computeState([], '2026-12-01');
  assert.equal(s.stopsDone, 0);
  assert.equal(s.chapter, 1);
  assert.equal(s.coins, 0);
  assert.equal(s.raceUnlocked, false);
  assert.equal(s.currentStop.index, 1);
  assert.deepEqual(s.badges, []);
});

test('entry order does not change the trail', () => {
  const a = run('2026-12-08', 1.5), b = run('2026-12-10', 1.5), c = run('2026-12-12', 2.5);
  const s1 = L.computeState([a, b, c], '2026-12-13');
  const s2 = L.computeState([c, a, b], '2026-12-13');
  assert.deepEqual(s1.assignments, s2.assignments);
  assert.equal(s1.assignments.find(x => x.runId === c.id).stopIndex, 3);
});

test('chapter advances after 15 stops', () => {
  const s = L.computeState(many(16), '2027-01-10');
  assert.equal(s.stopsDone, 16);
  assert.equal(s.chapter, 2);
  assert.ok(s.badges.includes('chapter-1'));
  assert.ok(!s.badges.includes('chapter-2'));
});

test('first 5K badge fires on actual miles', () => {
  const s = L.computeState([run('2026-12-08', 3.1)], '2026-12-08');
  assert.ok(s.badges.includes('first-run'));
  assert.ok(s.badges.includes('first-5k'));
});

test('coins and arrows', () => {
  const s = L.computeState([run('2026-12-08', 2.62)], '2026-12-08');
  assert.equal(s.coins, 26);
  assert.equal(s.arrows, 1);
  assert.equal(s.totalMiles, 2.62);
});

test('runs past 53 stops become bonus runs', () => {
  const s = L.computeState(many(60), '2027-03-01');
  assert.equal(s.stopsDone, 53);
  assert.equal(s.bonusRuns, 7);
  assert.equal(s.currentStop.kind, 'race');
});

test('race unlocks on race day and does not use a training stop', () => {
  assert.equal(L.computeState([], '2027-04-10').raceUnlocked, true);
  const s = L.computeState([run('2027-04-08', 2), run('2027-04-10', 6.2, { race: true })], '2027-04-10');
  assert.equal(s.raceDone, true);
  assert.equal(s.stopsDone, 1);
  assert.ok(s.badges.includes('finisher'));
  assert.ok(s.badges.includes('ten-k-ready'));
  assert.ok(s.badges.includes('chapter-4'));
  assert.equal(s.currentStop, null);
});

test('a race flag before race day is just a training run', () => {
  const s = L.computeState([run('2027-03-01', 6, { race: true })], '2027-03-01');
  assert.equal(s.raceDone, false);
  assert.equal(s.stopsDone, 1);
});

test('deleting a run reflows', () => {
  const rs = [run('2026-12-08', 1.5), run('2026-12-10', 1.5), run('2026-12-12', 2.5)];
  const s = L.computeState([rs[0], rs[2]], '2026-12-13');
  assert.equal(s.stopsDone, 2);
  assert.equal(s.assignments.find(x => x.runId === rs[2].id).stopIndex, 2);
});

test('early bird', () => {
  assert.ok(L.computeState([run('2026-12-08', 2, { startHour: 6 })], '2026-12-08').badges.includes('early-bird'));
  assert.ok(!L.computeState([run('2026-12-08', 2, { startHour: 7 })], '2026-12-08').badges.includes('early-bird'));
});

test('full week and 4-week streak', () => {
  const rs = [];
  for (let w = 0; w < 4; w++) for (const d of [1, 3, 5]) rs.push(run(dateAt(w * 7 + d), 2));
  const s = L.computeState(rs, dateAt(27));
  assert.ok(s.badges.includes('full-week'));
  assert.ok(s.badges.includes('streak-4'));
  assert.equal(s.streakWeeks, 4);
  const s3 = L.computeState(rs.slice(0, 9), dateAt(27));
  assert.ok(!s3.badges.includes('streak-4'));
});

test('week card follows the calendar', () => {
  const s = L.computeState([run('2026-12-08', 1.5)], '2026-12-09');
  assert.equal(s.weekCard.week, 1);
  assert.equal(s.weekCard.planned.length, 3);
  assert.equal(s.weekCard.doneCount, 1);
  const p = L.computeState([], '2026-12-01');
  assert.equal(p.weekCard.week, 0);
});

test('records', () => {
  const s = L.computeState([
    { id: 'a', date: '2026-12-08', miles: 2, seconds: 1610, feel: 'steady', createdAt: 1 },
    { id: 'b', date: '2026-12-09', miles: 0.98, seconds: 698, feel: 'strong', createdAt: 2 },
  ], '2026-12-09');
  assert.equal(s.records.longest, 2);
  assert.equal(Math.round(s.records.fastestPace), 712);
});

test('every badge id is defined', () => {
  const ids = L.BADGES.map(b => b.id);
  for (const id of ['first-run', 'first-5k', 'ten-runs', 'full-week', 'streak-4', 'early-bird',
    'chapter-1', 'chapter-2', 'chapter-3', 'chapter-4', 'ten-k-ready', 'finisher']) assert.ok(ids.includes(id), id);
});
