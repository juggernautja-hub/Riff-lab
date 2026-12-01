# Sherwood Trail (Robin Hood 10K Tracker) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first 3D training tracker, published as a private claude.ai Artifact, that walks Robin and Marian through four story chapters as runs are logged toward the April 10, 2027 Robin Hood 10K.

**Architecture:** Pure logic (plan, progress, badges, story) lives in plain-JS files that run both in the browser and under `node --test`. A Three.js file builds the low-poly world and exposes a small API. `index.html` wires UI, the Artifact `db` capability (run storage), and `downloads` (share picture). Published as a multi-file Artifact.

**Tech Stack:** Vanilla JS (no build), Three.js 0.160.0 from cdnjs (`https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js`), Node 18+ `node:test` for logic tests, Playwright (preinstalled) for a smoke screenshot.

**Spec:** `docs/superpowers/specs/2026-12-01-robin-hood-10k-tracker-design.md`

## Global Constraints

- All files under `robin-hood-10k/`. Nothing else in the repo changes.
- Race: Saturday **2027-04-10**, 5:00 AM ET. Week 1 starts Monday **2026-12-07**.
- Dates are local calendar strings `YYYY-MM-DD`; never parse them as UTC.
- Characters are original low-poly models from primitives; no Disney art, logos or song lyrics. Narration is original.
- Phone width works with 16px gutter, no horizontal scroll; next run, countdown and Log button visible without scrolling at 390×844.
- Colors as CSS tokens on `:root`, dark mode via `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])` and `:root[data-theme="dark"]`; `body` has explicit background.
- Nothing punishing: no action removes coins, badges or progress except deleting a run.
- Logic files end with `if (typeof module !== 'undefined') module.exports = {...}; else window.X = {...}` so they load in both environments.

**Spec clarification (builder call):** Week 18's third workout *is* the race, so the trail is **53 training stops + 1 Race stop = 54**. Only a run dated 2027-04-10 (or later, flagged race) fills the Race stop; training runs never do. The Race stop is reachable whether or not all 53 are done.

## Review Focus

1. Time typed as `26:50`, `1:05:30`, `26.5`, `26` or junk: accept the first four (mm:ss, h:mm:ss, decimal minutes, whole minutes), reject junk with a message. Tested in Task 1.
2. Runs backdated or entered out of order: stops are assigned by sorting runs by (date, createdAt), so the trail is the same regardless of entry order. Tested in Task 1.
3. Deleting or editing a run reflows stops/badges with no gaps. Tested in Task 1 (pure recompute from the run list).
4. Signed-out / `db` unavailable / slow: page still renders the world and plan with a clear "Can't reach your saved runs" banner after 10s; never fabricates runs. Checked in Task 4.
5. Logging late at night (11:30 PM) records today's local date, not tomorrow's UTC date. Tested in Task 1 (`todayLocal(new Date(2026,11,7,23,30))` → `"2026-12-07"`).

---

### Task 1: Plan + progress logic

**Files:**
- Create: `robin-hood-10k/logic.js`
- Test: `robin-hood-10k/test/logic.test.js`

**Interfaces:**
- Produces:
  - `PLAN: Array<{week:number, monday:string, chapter:1|2|3|4, runs:[{kind:'easy'|'long'|'race', miles:number, label?:string}]}>` — 18 weeks, values exactly from the spec table (wk18 = easy 2.0, easy 1.5 "shakeout", race 6.2).
  - `STOPS: Array<{index:number(1..54), week, chapter, kind, miles}>` flattened from PLAN.
  - `RACE_DATE = '2027-04-10'`
  - `todayLocal(d?:Date): string`
  - `parseDuration(s:string): number|null` (seconds)
  - `formatPace(secPerMile:number): string` → `"13'23\""`
  - `daysUntil(dateStr, today:string): number`
  - `weekForDate(dateStr): number` (0 = prologue before 2026-12-07, 1..18, 19 = after race)
  - `computeState(runs:Run[], today:string): State` where `Run = {id, date, miles, seconds, feel:'strong'|'steady'|'tough', note?, calories?, hr?, race?:boolean, createdAt:number}` and `State = {stopsDone:number(0..53), raceDone:boolean, raceUnlocked:boolean, currentStop:Stop|null, chapter:1..4, bonusRuns:number, totalMiles:number, coins:number, arrows:number, badges:string[], records:{longest:number, fastestPace:number|null}, weekCard:{week:number, planned:Array<{kind,miles}>, doneCount:number}, streakWeeks:number, assignments:Array<{runId, stopIndex:number|null, bonus:boolean}>}`. Callers diff `badges`/`stopsDone` against the previous State to celebrate.
  - `BADGES: Array<{id, name, desc}>` ids: `first-run, first-5k, ten-runs, full-week, streak-4, early-bird, chapter-1, chapter-2, chapter-3, chapter-4, ten-k-ready (a run ≥ 6.2), finisher (raceDone)`.

- [ ] **Step 1: Write failing tests** in `test/logic.test.js` covering:
  - `PLAN.length === 18`, `PLAN[0].monday === '2026-12-07'`, `PLAN[17].monday === '2027-04-05'`, `PLAN[15].runs[2].miles === 6.5`, `STOPS.length === 54`, `STOPS[53].kind === 'race'`.
  - `parseDuration('26:50') === 1610`, `('1:05:30') === 3930`, `('26.5') === 1590`, `('26') === 1560`, `('abc') === null`, `('') === null`, `('5:75') === null`.
  - `formatPace(803) === "13'23\""`.
  - `todayLocal(new Date(2026,11,7,23,30)) === '2026-12-07'`.
  - `weekForDate('2026-12-01') === 0`, `('2026-12-07') === 1`, `('2027-04-10') === 18`.
  - `computeState([], '2026-12-01')`: stopsDone 0, chapter 1, coins 0, raceUnlocked false.
  - 3 runs entered out of date order → same `assignments` stop order as sorted.
  - 16 runs → `chapter === 2`, badge `chapter-1` present.
  - run of 3.1 mi as first run → badges include `first-run` and `first-5k`.
  - run of 2.62 mi → coins 26 (1 per full 0.1 mi), arrows 1.
  - 60 training runs → stopsDone 53, bonusRuns 7.
  - `computeState([], '2027-04-10').raceUnlocked === true`; a run dated 2027-04-10 with `race:true` → `raceDone`, badge `finisher`, and it does not consume a training stop.
  - deleting the 2nd of 3 runs (recompute with 2) → stopsDone 2.
  - `early-bird`: a run with `startHour: 6` → badge present; `startHour: 7` → absent. (`Run.startHour?:number`, 0–23.)
  - `streak-4`: four consecutive calendar weeks each with ≥3 runs.

- [ ] **Step 2:** Run `node --test robin-hood-10k/test/` → FAIL (module missing).
- [ ] **Step 3:** Implement `logic.js`. Coins = `Math.floor(miles*10 + 1e-9)` summed per run. Records ignore runs with seconds 0.
- [ ] **Step 4:** Run `node --test robin-hood-10k/test/` → all PASS.
- [ ] **Step 5:** Commit `feat(robin-hood-10k): training plan and progress logic`.

### Task 2: Story and character lines

**Files:**
- Create: `robin-hood-10k/story.js`
- Test: `robin-hood-10k/test/story.test.js`

**Interfaces:**
- Consumes: `STOPS`, `State` from Task 1.
- Produces:
  - `CHARACTERS: {[id]: {name, species, colors:{main, accent}, chapter:1..4}}` for robin, marian, alan, littlejohn, tuck, skippy, kluck, sheriff, trigger, nutsy, hiss, princejohn, richard.
  - `SCENES: Array<{id, atStop:number(0..54), chapter, title, speaker:CharacterId, lines:string[]}>` — `atStop 0` = Prologue; chapter openers at stops 1, 16, 31, 43; closers at 15, 30, 42, 53; race finale at 54; at least 2 mid-chapter scenes per chapter (spec beats: Little John joins, Friar Tuck's blessing, Skippy's bow, first 5K long run at stop 15; Sheriff's tax, market disguises, freeing Tuck; Lady Kluck, Golden Arrow contest, Hiss's balloon; past Trigger & Nutsy, treasury, great escape at stop 48 (wk16 long), lying low, King Richard).
  - `scenesUnlocked(stopsDone:number, raceDone:boolean): Scene[]`
  - `reactionFor(run:Run, stop:Stop|null): {speaker, text}` — deterministic by run.id hash; pools keyed by feel × (long|easy|race|bonus).
- [ ] **Step 1:** Tests: every chapter has an opener and closer; scene `atStop` values are unique and within 0..54; `scenesUnlocked(0,false)` returns only the prologue; `scenesUnlocked(53,true).length === SCENES.length`; `reactionFor` returns the same text for the same run id and a non-empty string for every feel × kind; no line contains the strings "Oo-de-lally" or "Not in Nottingham" (no lyrics).
- [ ] **Step 2:** `node --test robin-hood-10k/test/` → FAIL.
- [ ] **Step 3:** Write `story.js` with original narration (Alan-a-Dale voice: warm, wry, 1–3 short lines each).
- [ ] **Step 4:** Tests PASS.
- [ ] **Step 5:** Commit `feat(robin-hood-10k): story scenes and character reactions`.

### Task 3: 3D world

**Files:**
- Create: `robin-hood-10k/world.js`

**Interfaces:**
- Consumes: global `THREE` (r160), `STOPS`, `CHARACTERS`.
- Produces: `createWorld(container:HTMLElement, opts:{onStopTap(stopIndex), onCharacterTap(characterId)}) → {setProgress(stopsDone:number, raceDone:boolean, animate:boolean), focusStop(index), resize(), dispose()}`; returns `null` if WebGL is unavailable.

- [ ] **Step 1:** Build: a CatmullRom path through 54 stop positions winding through four zones laid out along the path (Sherwood: cone/cylinder trees, campfire, river + log bridge; Nottingham: box houses with pitched roofs, church, market stalls, jail; Tournament: striped cone tents, banners, targets, royal box; Castle: moat ring, drawbridge, cylinder towers with crenellations, finish banner). Stop markers: small discs, gold when done, pulsing when next. Unreached zones lower saturation + fog.
- [ ] **Step 2:** Characters from primitives: shared `makeAnimal({species, main, accent, outfit})` — fox (pointed ears, long tail) for Robin (green tunic, cap with red feather) and Marian (vixen, blue/purple gown); bear, badger, rabbit, hen, rooster with lute, wolf, vulture, snake, lion with oversized crown, lion king. Robin & Marian stand side by side at the current stop with a small bob; other characters placed in their chapter's zone.
- [ ] **Step 3:** Camera: angled orbit following the current stop, eased glide in `setProgress(…, true)`; touch drag rotates, pinch zooms (clamped); raycast taps call callbacks. Cap pixel ratio at 2, ≤ ~300 meshes, shadows off on phones.
- [ ] **Step 4:** Verify with a throwaway `robin-hood-10k/dev.html` that loads three + logic + story + world with fake progress; Playwright screenshot at 390×844 for stops 0, 20, 53. Expected: path, zones, characters visible; no console errors. Delete nothing; keep `dev.html` out of the publish set.
- [ ] **Step 5:** Commit `feat(robin-hood-10k): low-poly 3D world`.

### Task 4: App page, storage, share picture, publish

**Files:**
- Create: `robin-hood-10k/index.html`
- Create: `robin-hood-10k/README.md` (how to republish; plan dates)

**Interfaces:**
- Consumes: everything above; Artifact capabilities `db`, `user`, `downloads`.
- Produces: the published Artifact.

- [ ] **Step 1:** Layout (phone): top bar (title "Sherwood Trail", countdown "N days to the Golden Arrow 10K"); 3D canvas (~55vh); bottom sheet with chapter name, next run card ("Week 6 · Long run · 3.5 mi"), big **Log a run** button, stats row (miles · coins · arrows), tabs: This Week / Story / Badges / Runs. Story tab lists unlocked scenes (tap to replay as a dialog with speaker). Runs tab lists runs with edit/delete.
- [ ] **Step 2:** Log form dialog: date (default `todayLocal()`), start time (default now → `startHour`), miles (decimal), time (`parseDuration`, error text "Use minutes:seconds, like 26:50"), feel (3 buttons), optional calories / heart rate / note, "This is the race" checkbox shown only when date ≥ 2027-04-10. Same-date warning confirm. Shows computed pace live.
- [ ] **Step 3:** Storage: `db = await claude.use('db')`; runs at collection `runs`, doc id = `crypto.randomUUID()`; subscribe once with `onSnapshot`; 10s timer → banner if no data/error; when `db` is null show banner "Sign in to claude.ai to load your saved runs" and disable Log. Declare capabilities `{db:{rules:[{path:'runs',read:'view',write:'interact'}]}, user:{}, downloads:true}` (owner has full access). On each snapshot: `computeState` → diff badges/stopsDone vs previous → `world.setProgress(…, true)`, toast new badges, then show the reaction, then any newly unlocked scene dialog (first load: no celebrations, just state).
- [ ] **Step 4:** Share picture: draw a 1080×1350 canvas (world snapshot via `renderer.domElement.toDataURL` after a render, plus parchment panel: chapter, stop N/54, total miles, coins, days to race, latest badge) → Blob → `downloads.save({filename:'sherwood-trail-YYYY-MM-DD.png', data})`; if downloads null, open image in a new tab for long-press save.
- [ ] **Step 5:** WebGL fallback: if `createWorld` returns null, render a 2D SVG trail with the four chapter labels and the current stop.
- [ ] **Step 6:** Local check: serve `robin-hood-10k/` with `python3 -m http.server`, open with Playwright at 390×844 (db is null locally → banner path), screenshot, confirm no console errors and Log button visible without scrolling.
- [ ] **Step 7:** Publish via Artifact tool: `file_path robin-hood-10k/index.html`, `files {logic.js, story.js, world.js}`, `icon: "map"`, capabilities above. Then `ArtifactData list` of `runs` (expect empty) as the functional pass.
- [ ] **Step 8:** Commit + push `feat(robin-hood-10k): app page and publish`.
