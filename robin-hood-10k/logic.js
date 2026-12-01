/* Sherwood Trail — training plan, progress and badges (pure logic). */
(function () {
  const RACE_DATE = '2027-04-10';
  const WEEK1 = '2026-12-07';

  // [easy, easy, long] per week; chapter per spec table.
  const RAW = [
    [1.5, 1.5, 2.5, 1], [1.5, 2.0, 2.75, 1], [2.0, 2.0, 3.0, 1], [1.5, 1.5, 2.5, 1, 'recovery'], [2.0, 2.5, 3.1, 1, 'first 5K'],
    [2.0, 2.5, 3.5, 2], [2.5, 2.5, 4.0, 2], [2.0, 2.0, 3.0, 2, 'recovery'], [2.5, 3.0, 4.25, 2], [2.5, 3.0, 4.5, 2],
    [3.0, 3.0, 4.75, 3], [3.0, 3.0, 5.0, 3], [2.5, 2.5, 4.0, 3, 'recovery'], [3.0, 3.5, 5.5, 3],
    [3.0, 3.5, 6.0, 4], [3.0, 3.5, 6.5, 4, 'peak'], [3.0, 3.0, 4.0, 4, 'taper'], [2.0, 1.5, 6.2, 4, 'race'],
  ];

  function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function todayLocal(d) {
    d = d || new Date();
    const p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDays(s, k) { const d = parseDate(s); d.setDate(d.getDate() + k); return todayLocal(d); }
  function daysUntil(target, today) { return Math.round((parseDate(target) - parseDate(today)) / 864e5); }
  function mondayOf(s) { const d = parseDate(s); const wd = (d.getDay() + 6) % 7; return addDays(s, -wd); }

  const PLAN = RAW.map((r, i) => {
    const week = i + 1;
    const runs = [
      { kind: 'easy', miles: r[0] },
      { kind: 'easy', miles: r[1], label: week === 18 ? 'shakeout' : undefined },
      { kind: week === 18 ? 'race' : 'long', miles: r[2], label: r[4] && r[4] !== 'race' ? r[4] : undefined },
    ];
    return { week, monday: addDays(WEEK1, i * 7), chapter: r[3], note: r[4], runs };
  });

  const STOPS = [];
  PLAN.forEach((w) => w.runs.forEach((r) => STOPS.push({
    index: STOPS.length + 1, week: w.week, chapter: w.chapter, kind: r.kind, miles: r.miles, label: r.label,
  })));
  const TRAINING_STOPS = 53;
  const CHAPTER_END = { 1: 15, 2: 30, 3: 42 };

  function weekForDate(s) {
    const d = daysUntil(s, WEEK1);
    if (d < 0) return 0;
    const w = Math.floor(d / 7) + 1;
    return w > 18 ? 19 : w;
  }

  function parseDuration(str) {
    const s = String(str || '').trim();
    let m;
    let sec = null;
    if (/^\d+(\.\d+)?$/.test(s)) sec = Math.round(parseFloat(s) * 60);
    else if ((m = s.match(/^(\d+):(\d{1,2})$/))) { if (+m[2] < 60) sec = +m[1] * 60 + +m[2]; }
    else if ((m = s.match(/^(\d+):(\d{2}):(\d{2})$/))) { if (+m[2] < 60 && +m[3] < 60) sec = +m[1] * 3600 + +m[2] * 60 + +m[3]; }
    return sec && sec > 0 ? sec : null;
  }

  function formatPace(secPerMile) {
    const t = Math.round(secPerMile);
    return Math.floor(t / 60) + "'" + String(t % 60).padStart(2, '0') + '"';
  }
  function formatDuration(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = (x) => String(x).padStart(2, '0');
    return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
  }

  const BADGES = [
    { id: 'first-run', name: 'Into the Greenwood', desc: 'Logged your first run together' },
    { id: 'first-5k', name: 'The 5K Arrow', desc: 'Ran 3.1 miles or more in one go' },
    { id: 'ten-runs', name: 'Full Quiver', desc: '10 runs logged' },
    { id: 'full-week', name: 'Merry Week', desc: 'All 3 runs in one calendar week' },
    { id: 'streak-4', name: 'Band of Outlaws', desc: '4 full weeks in a row' },
    { id: 'early-bird', name: 'Before the Bugle', desc: 'Started a run before 7am — race day starts at 5' },
    { id: 'chapter-1', name: 'Hero of Sherwood', desc: 'Finished Chapter I: Sherwood Forest' },
    { id: 'chapter-2', name: 'Friend of Nottingham', desc: 'Finished Chapter II: Nottingham' },
    { id: 'chapter-3', name: 'Golden Arrow', desc: 'Finished Chapter III: the Tournament' },
    { id: 'chapter-4', name: 'The Castle Falls', desc: 'Stormed Prince John\'s castle' },
    { id: 'ten-k-ready', name: '6.2 Ready', desc: 'Ran 6.2 miles or more' },
    { id: 'finisher', name: 'Robin Hood 10K Finisher', desc: 'Crossed the finish line on April 10' },
  ];

  function computeState(runs, today) {
    const sorted = runs.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.createdAt || 0) - (b.createdAt || 0)));
    let stopsDone = 0, raceDone = false, bonusRuns = 0, totalMiles = 0, coins = 0;
    const assignments = [];
    for (const r of sorted) {
      totalMiles += r.miles;
      coins += Math.floor(r.miles * 10 + 1e-9);
      if (r.race && r.date >= RACE_DATE && !raceDone) {
        raceDone = true; assignments.push({ runId: r.id, stopIndex: 54, bonus: false });
      } else if (stopsDone < TRAINING_STOPS) {
        stopsDone++; assignments.push({ runId: r.id, stopIndex: stopsDone, bonus: false });
      } else {
        bonusRuns++; assignments.push({ runId: r.id, stopIndex: null, bonus: true });
      }
    }
    totalMiles = Math.round(totalMiles * 100) / 100;
    const currentStop = raceDone ? null : (stopsDone < TRAINING_STOPS ? STOPS[stopsDone] : STOPS[53]);
    const chapter = raceDone ? 4 : currentStop.chapter;

    // calendar weeks
    const perWeek = {};
    for (const r of sorted) { const k = mondayOf(r.date); perWeek[k] = (perWeek[k] || 0) + 1; }
    const fullWeeks = new Set(Object.keys(perWeek).filter((k) => perWeek[k] >= 3));
    let bestStreak = 0;
    for (const k of fullWeeks) {
      if (fullWeeks.has(addDays(k, -7))) continue;
      let len = 0, w = k;
      while (fullWeeks.has(w)) { len++; w = addDays(w, 7); }
      bestStreak = Math.max(bestStreak, len);
    }
    const thisMon = mondayOf(today);
    let streakWeeks = 0, w = fullWeeks.has(thisMon) ? thisMon : addDays(thisMon, -7);
    while (fullWeeks.has(w)) { streakWeeks++; w = addDays(w, -7); }

    const has = (f) => sorted.some(f);
    const badges = [];
    const add = (id, cond) => { if (cond) badges.push(id); };
    add('first-run', sorted.length >= 1);
    add('first-5k', has((r) => r.miles >= 3.1));
    add('ten-runs', sorted.length >= 10);
    add('full-week', fullWeeks.size >= 1);
    add('streak-4', bestStreak >= 4);
    add('early-bird', has((r) => typeof r.startHour === 'number' && r.startHour < 7));
    add('chapter-1', stopsDone >= CHAPTER_END[1]);
    add('chapter-2', stopsDone >= CHAPTER_END[2]);
    add('chapter-3', stopsDone >= CHAPTER_END[3]);
    add('chapter-4', raceDone);
    add('ten-k-ready', has((r) => r.miles >= 6.2));
    add('finisher', raceDone);

    const timed = sorted.filter((r) => r.seconds > 0 && r.miles > 0);
    const records = {
      longest: sorted.reduce((m, r) => Math.max(m, r.miles), 0),
      fastestPace: timed.length ? Math.min(...timed.map((r) => r.seconds / r.miles)) : null,
    };

    const wk = weekForDate(today);
    const planWeek = PLAN[Math.min(Math.max(wk, 1), 18) - 1];
    const weekCard = {
      week: wk, monday: thisMon, planned: planWeek.runs, note: planWeek.note,
      doneCount: perWeek[thisMon] || 0,
    };

    return {
      stopsDone, raceDone, raceUnlocked: today >= RACE_DATE, currentStop, chapter, bonusRuns,
      totalMiles, coins, arrows: sorted.length, badges, records, weekCard, streakWeeks, assignments,
      daysToRace: daysUntil(RACE_DATE, today),
    };
  }

  const api = {
    PLAN, STOPS, RACE_DATE, TRAINING_STOPS, CHAPTER_END, BADGES, todayLocal, parseDuration, formatPace,
    formatDuration, daysUntil, weekForDate, mondayOf, computeState,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.Trail = api;
})();
