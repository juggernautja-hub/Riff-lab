# Sherwood Trail

A 3D training tracker for the Robin Hood 10K (runDisney Springtime Surprise, Saturday April 10, 2027).
Robin Hood and Maid Marian walk one shared trail through Sherwood Forest, Nottingham, the Tournament of
the Golden Arrow and Prince John's castle as runs are logged.

- `logic.js` – the 18-week plan (starts Mon Dec 7, 2026), trail stops, coins, badges, records
- `story.js` – characters, Alan-a-Dale's narration, post-run reactions (original writing)
- `pixelworld.js` – the 2D pixel-art storybook map (canvas): chapter scenes, trail coins, sprites, walking animation
- `assets/` – the user's own pixel art (scenes, character sprites cut from their character sheet), plus a castle scene,
  vulture guards (Trigger, Nutsy) and King Richard painted to match it
- `index.html` – the app page, published as a claude.ai Artifact with `db` (runs) and `downloads` (share picture)

Tests: `node --test robin-hood-10k/test/*.test.js`

Runs live in the Artifact's `runs` collection: `{date, miles, seconds, feel, note?, calories?, hr?, startHour?, race, createdAt}`.
