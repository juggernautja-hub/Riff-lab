# Sherwood Trail: Robin Hood 10K Training Tracker — Design

Date: 2026-12-01
Status: awaiting approval

## Intent and why

The user and their wife have just started running again and are training together
for the Robin Hood–themed runDisney Springtime Surprise 10K at Walt Disney
World: **Saturday, April 10, 2027, 5:00 AM ET** (the weekend was moved up a
week; older pages saying April 15–18 are stale). The race features Robin Hood,
Prince John and Sir Hiss.

They want an interactive 3D tracker that keeps them motivated across ~18 weeks
by turning training into a story journey. The user is **Robin Hood**, their wife is **Maid
Marian**. The journey has four chapters, in this order (user's words):
Sherwood Forest → the town of Nottingham → the Tournament of the Golden Arrow →
storming Prince John's castle. They asked for additional story elements and
characters from Disney's *Robin Hood* (1973) to keep them motivated.

This is a standalone project, unrelated to the rest of the Riff-lab repo.

### Where they are now (from their watch screenshots, late Nov 2026)

Runs of 0.98–2.62 mi, paces 11:46–14:54 /mi. runDisney requires a 16:00 /mi
average, so pace is already fine; the gap is **distance and durability**.

## Goals

- One shared 3D trail: Robin and Marian walk it side by side. They **always run
  together**, so each run is logged once for both of them.
- Logging a run (from the Apple Watch summary, typed in by hand) moves them
  along the trail and unlocks story moments.
- A built-in 18-week plan that safely takes them from ~2.5 mi to a comfortable
  6.2 mi by race day, mapped onto the four chapters.
- Run history is stored safely on claude.ai (not just in one browser), and a
  "Share progress" picture lets the user send their wife updates.
- Feels like a little adventure, not a spreadsheet: characters, narration,
  rewards, a countdown to race day.

## Non-goals

- No automatic Apple Watch / Health / Strava sync. Manual entry only.
- No separate progress per person.
- No coaching for injuries or pain beyond a generic "rest and see a
  professional if it hurts" note.
- No accounts, sharing beyond the private link, or social features.

## Anti-goals (would be a failure even if it "works")

- Losing their run history (e.g. data only in one phone's browser).
- Logging being fiddly on a phone, so they stop doing it.
- A 3D scene that is so heavy it stutters or drains a phone, or that hides the
  basic info (next run, countdown, miles) behind navigation.
- Copying Disney's artwork, logos or song lyrics. Characters appear as
  **original low-poly stylized models** (fox in a green cap, etc.) using the
  characters' names and roles; narration is original writing.
- A plan that ramps too fast and gets them hurt.

## Constraints

- **Access (decided):** the user's wife has no claude.ai account, so only the
  user opens and logs in the tracker. She sees it on the user's phone, and a
  **"Share progress" button** saves a progress picture (trail position,
  chapter, miles, countdown, latest badge) that the user can text her. The
  shared database is still used, so history survives phone resets and works
  from any device the user signs in on. If she gets an account later, she can
  be invited with no rebuild.
- Delivered as a **private claude.ai Artifact page** (approach chosen by the
  user), using the page's shared **database capability** for run storage so both
  phones see the same data. Source also committed to this repo in its own
  folder (`robin-hood-10k/`) as a backup.
- Phone-first (they'll log right after runs, on iPhone Safari). Must work at
  phone width with no horizontal scroll; light/dark aware.
- External scripts only from allowed CDNs (cdnjs preferred) with pinned
  versions, e.g. Three.js r160-era from cdnjs.
- Race date fixed: April 10, 2027. Today: Dec 1, 2026.

## Approaches considered

1. **Private Artifact page with shared storage — CHOSEN.** Both phones see the
   same trail; no setup; data survives phone resets. Trade-off: lives on
   claude.ai rather than as a file they own (mitigated by committing source).
2. Single HTML file with browser storage — rejected: only one phone sees it,
   and clearing the browser loses 18 weeks of history.
3. Self-hosted site (e.g. GitHub Pages) — rejected: needs a separate storage
   backend for shared data; more setup and more to break.

## Decided by the user

- Robin Hood = the user, Maid Marian = the user's wife.
- Chapter order: Sherwood Forest → Nottingham → Tournament of the Golden Arrow →
  Storming Prince John's castle.
- Include extra story elements and characters from Disney's *Robin Hood*.
- They always run together → one shared log.
- Approach 1 (Artifact + shared storage).
- Wife has no claude.ai account: user logs; share-a-picture button for her.

## Proposed (Claude's calls, user may correct)

### Training plan — 18 weeks, 3 runs/week

Week 1 starts **Mon Dec 7, 2026**; week 18 is race week (Apr 5–11, 2027).
The current partial week (Dec 1–6) is a "Prologue" where any runs logged still
count toward total miles. Each week: two easy runs + one long run (usually the
weekend). Recovery weeks at 4, 8, 13; taper at 17–18. Distances in miles:

| Wk | Dates (Mon) | Easy | Easy | Long | Chapter |
|----|-------------|------|------|------|---------|
| 1 | Dec 7  | 1.5 | 1.5 | 2.5 | I Sherwood Forest |
| 2 | Dec 14 | 1.5 | 2.0 | 2.75 | I |
| 3 | Dec 21 | 2.0 | 2.0 | 3.0 | I |
| 4 | Dec 28 | 1.5 | 1.5 | 2.5 (recovery) | I |
| 5 | Jan 4  | 2.0 | 2.5 | 3.1 (first 5K!) | I |
| 6 | Jan 11 | 2.0 | 2.5 | 3.5 | II Nottingham |
| 7 | Jan 18 | 2.5 | 2.5 | 4.0 | II |
| 8 | Jan 25 | 2.0 | 2.0 | 3.0 (recovery) | II |
| 9 | Feb 1  | 2.5 | 3.0 | 4.25 | II |
| 10 | Feb 8 | 2.5 | 3.0 | 4.5 | II |
| 11 | Feb 15 | 3.0 | 3.0 | 4.75 | III Tournament |
| 12 | Feb 22 | 3.0 | 3.0 | 5.0 | III |
| 13 | Mar 1 | 2.5 | 2.5 | 4.0 (recovery) | III |
| 14 | Mar 8 | 3.0 | 3.5 | 5.5 | III |
| 15 | Mar 15 | 3.0 | 3.5 | 6.0 | IV Castle |
| 16 | Mar 22 | 3.0 | 3.5 | 6.5 (peak) | IV |
| 17 | Mar 29 | 3.0 | 3.0 | 4.0 (taper) | IV |
| 18 | Apr 5 | 2.0 | 1.5 shakeout | **RACE 6.2 — Sat Apr 10** | IV Finale |

Easy runs are conversational; walk breaks are always allowed (runDisney's
16:00/mi limit leaves lots of room).

### How progress works (Claude's calls after the builder check)

- The trail has **54 stops** (18 × 3 planned workouts) plus a final **Race Day**
  stop. Progress follows **the order of runs, not the calendar**: every logged
  run completes the next unfinished stop, so a missed day never breaks
  anything, and a 4th run in a week simply catches them up. Only after all 54
  stops are done do further runs become "bonus runs" (miles + gold, no step).
- The Race Day stop **unlocks on April 10, 2027 no matter how many stops are
  done**; logging the race plays the ending. Unfinished stops are skipped then.
- A run shorter than planned still completes its stop; the log keeps the real
  miles.
- **Story scenes fire on stops** (stop N reached). **Badges fire on actual
  miles/behavior** (e.g. "First 5K" fires on the first run ≥ 3.1 mi, whichever
  stop it lands on).
- The weekly card shows the **calendar week's** planned runs as guidance and
  ticks off runs logged that week; the 4-week streak badge counts calendar weeks
  with ≥ 3 runs.
- The Sheriff's "taxes" are **story only** and never remove coins, badges or
  progress (anti-goal: nothing punishing).
- The plan lives **in code** (a data table), not editable in the app; Claude
  changes it on request.
- If a run already exists for the same date, the form asks "Already logged a
  run today — add another?" to avoid duplicates.

### Run entry (phone form)

Date (defaults to today), miles, time (mm:ss or h:mm:ss), optional calories and
heart rate, optional note, and a "how did it feel" pick (Strong / Steady /
Tough). Pace is computed. Editable and deletable afterwards (mistyped runs
happen).

### The 3D world

One continuous low-poly world, viewed from above at an angle, with a winding
path through four zones. The camera glides to wherever Robin and Marian are
standing; they can drag/pinch to look around and tap glowing markers.

- **I. Sherwood Forest** — tall trees, a campfire hideout, a river with a log
  bridge, an archery stump.
- **II. Nottingham** — timber houses, the church, the market, tax collector's
  cart, the jail.
- **III. Tournament of the Golden Arrow** — striped tents, banners, the archery
  range with targets, the royal viewing box.
- **IV. Prince John's Castle** — moat, drawbridge, towers, the treasury; the
  finish line banner at the very end.

Completed stops glow gold; the next stop pulses. Zones not yet reached are
misty/desaturated and "reveal" when entered.

All characters are original low-poly models built from simple shapes (no
imported Disney art):

| Character | Model | Role in the tracker |
|-----------|-------|---------------------|
| Robin Hood (the user) | fox, green cap with red feather, bow | player |
| Maid Marian (the user's wife) | vixen, blue/purple gown or running outfit | player |
| Alan-a-Dale | rooster with lute | **narrator** — introduces every chapter and comments on runs |
| Little John | bear | joins in Ch. I; encouragement after tough runs |
| Friar Tuck | badger | Ch. I/II; rest-day / recovery-week wisdom |
| Skippy & kids | rabbits | Ch. I/II; cheer at milestones |
| Lady Kluck | hen | Ch. III; Marian's companion, cheers "Marian" moments |
| Sheriff of Nottingham | wolf | Ch. II antagonist; "taxes" = missed weeks |
| Trigger & Nutsy | vultures | Ch. II/IV castle guards |
| Sir Hiss | snake | Ch. III/IV comic rival |
| Prince John | lion, oversized crown | final boss of Ch. IV |
| King Richard | lion | appears at the finish / race-day ending |

### Story beats (narrated by Alan-a-Dale, original text)

Each chapter has an opening scene (on entering), 2–3 mid-chapter scenes tied to
specific stops, and a closing scene. Examples:

- **Prologue**: Alan-a-Dale introduces the couple's quest: Prince John has taxed
  Nottingham dry; only by running the 6.2 miles to the castle can they win it
  back.
- **Ch. I**: Little John joins (first run); Friar Tuck's blessing; Skippy's
  birthday bow; **first 5K** at week 5 (big celebration).
- **Ch. II**: the Sheriff's tax collection; disguises in the market; freeing
  Friar Tuck from jail (end of chapter).
- **Ch. III**: Lady Kluck and Marian; the Golden Arrow archery contest (first
  5-miler); Sir Hiss's balloon spying.
- **Ch. IV**: sneaking past Trigger & Nutsy; the treasury raid; peak 6.5-mile
  long run = "the great escape"; taper = "lying low"; race day = return of
  King Richard and the wedding-style ending celebrating the two of them.

### Motivation features

- **Race countdown** (days to April 10) always visible.
- **Gold coins**: 1 coin per 0.1 mi, framed as gold returned to the people of
  Nottingham; a running total ("4,210 coins returned").
- **Arrows in the quiver**: one per completed run; the streak of weeks with all
  3 runs done.
- **Merry Men badges** (achievements), e.g. First Run, First 5K, 10 Runs,
  Longest Run, Full Week, 4-Week Streak, Early Bird (logged before 7am — the
  race starts at 5:00 AM), Chapter Complete ×4, 6.2 Mile Ready, Race Finisher.
- **Personal records**: longest run, fastest pace, total miles.
- **Weekly card**: this week's 3 runs with check marks and what's next.
- After each logged run, a short line from a character reacting to it (keyed to
  the "how did it feel" pick and whether it was a long run).

## Left to the builder

- Exact low-poly modeling, colors, lighting, camera curves and animation.
- Exact wording of narration and character lines (original writing, in the
  spirit of the film; no song lyrics).
- Data shape in the shared database (runs as records: date, miles, seconds,
  feel, note, optional calories/HR; derived state computed client-side).
- Screen layout details, as long as next run + countdown + log button are
  visible without scrolling on a phone.
- Graceful fallback if WebGL is unavailable (2D trail map).

## Update 2026-12-01: pixel-art restyle (user request)

The user supplied their own pixel art (a character sheet and four scenes) and asked for the world to be
reworked into that style, giving permission to reproduce it and to make new scenes and characters.

- The 3D world is replaced by a 2D pixel-art storybook map. Each chapter is one scene with the trail's
  stops drawn as gold coins along its paths: Sherwood (forest camp), Nottingham (town), Tournament
  (archery field), and a new castle scene painted to match. The carriage scene illustrates a new story
  moment, "The royal carriage" (stop 17).
- Character sprites are cut from the user's sheet. New sprites made to match: Trigger, Nutsy (vulture
  guards) and King Richard (recolored from Prince John).
- The HUD in the user's art became live: hearts = this week's runs, slots = latest badges, gems = gold
  coins, blue bar = progress to the castle. Chapters can be browsed with arrows; unreached chapters
  are veiled as locked.
- Everything else (plan, progress rules, storage, badges, share picture) is unchanged.

### Update: second art pack

- Trigger, Nutsy and King Richard now use the user's own sprites (replacing the ones painted to match).
- New characters from the user's second sheet: Toby (Sherwood), Mother Rabbit, Sis, Tagalong, Otto and the
  blind-beggar disguise (Nottingham), and the stork disguise (Tournament). New story scenes: Toby's lookout
  (stop 8), The rabbit family (21), Otto's forge (25), A very tall stranger (34).
- Scene art: the night courtyard illustrates freeing Friar Tuck (stop 30), the burning castle illustrates
  the great escape (48), and the campfire celebration illustrates the finale (54) and becomes an Epilogue
  map that unlocks after the race.
