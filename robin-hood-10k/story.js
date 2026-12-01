/* Sherwood Trail — characters, story scenes and post-run reactions.
   All narration is original writing for this tracker. */
(function () {
  const CHARACTERS = {
    robin: { name: 'Robin Hood', species: 'fox', colors: { main: '#c8642a', accent: '#3f7d3a' }, chapter: 1 },
    marian: { name: 'Maid Marian', species: 'vixen', colors: { main: '#d27a3e', accent: '#8a4fc4' }, chapter: 1 },
    alan: { name: 'Alan-a-Dale', species: 'rooster', colors: { main: '#c9a227', accent: '#a83a2c' }, chapter: 1 },
    littlejohn: { name: 'Little John', species: 'bear', colors: { main: '#8a5a35', accent: '#c9b48a' }, chapter: 1 },
    tuck: { name: 'Friar Tuck', species: 'badger', colors: { main: '#6d6a66', accent: '#7a5634' }, chapter: 1 },
    skippy: { name: 'Skippy', species: 'rabbit', colors: { main: '#b99a7a', accent: '#3c6db0' }, chapter: 1 },
    sheriff: { name: 'The Sheriff of Nottingham', species: 'wolf', colors: { main: '#6e6f78', accent: '#7a3b2e' }, chapter: 2 },
    kluck: { name: 'Lady Kluck', species: 'hen', colors: { main: '#e8e2d6', accent: '#2f7a4a' }, chapter: 3 },
    hiss: { name: 'Sir Hiss', species: 'snake', colors: { main: '#6f9a3a', accent: '#c9a227' }, chapter: 3 },
    trigger: { name: 'Trigger', species: 'vulture', colors: { main: '#3c46a0', accent: '#c46a4a' }, chapter: 4 },
    nutsy: { name: 'Nutsy', species: 'vulture', colors: { main: '#55525a', accent: '#d08a5a' }, chapter: 4 },
    princejohn: { name: 'Prince John', species: 'lion', colors: { main: '#d6a24a', accent: '#7a2a7a' }, chapter: 4 },
    toby: { name: 'Toby Turtle', species: 'turtle', colors: { main: '#5aa84a', accent: '#8a5a35' }, chapter: 1 },
    otto: { name: 'Otto', species: 'hound', colors: { main: '#a8582a', accent: '#c9b48a' }, chapter: 2 },
    mamabunny: { name: 'Mother Rabbit', species: 'rabbit', colors: { main: '#b99a7a', accent: '#e87ab0' }, chapter: 2 },
    sisbunny: { name: 'Sis', species: 'rabbit', colors: { main: '#d8c0a8', accent: '#c8322c' }, chapter: 2 },
    babybunny: { name: 'Tagalong', species: 'rabbit', colors: { main: '#e0c8b0', accent: '#e87ab0' }, chapter: 2 },
    stork: { name: 'A very tall stork', species: 'stork', colors: { main: '#e8e2d6', accent: '#d8a830' }, chapter: 3 },
    beggar: { name: 'A blind beggar', species: 'fox', colors: { main: '#5a4632', accent: '#3a3a3a' }, chapter: 2 },
    richard: { name: 'King Richard', species: 'lion', colors: { main: '#c98e3a', accent: '#b8282e' }, chapter: 4 },
  };

  const CHAPTERS = {
    1: { name: 'Sherwood Forest', short: 'Sherwood' },
    2: { name: 'The Town of Nottingham', short: 'Nottingham' },
    3: { name: 'Tournament of the Golden Arrow', short: 'Tournament' },
    4: { name: "Storming Prince John's Castle", short: 'The Castle' },
  };

  const SCENES = [
    { id: 'prologue', atStop: 0, chapter: 1, speaker: 'alan', title: 'A tale worth telling', lines: [
      'Gather round. Prince John has taxed Nottingham down to its last copper, and the people are tired and hungry.',
      'But two outlaws, a fox and a vixen named Robin and Marian, have sworn to run 6.2 miles to his castle gates and bring the gold home.',
      'They are not ready yet. That is the whole point of a story. Lace up, and let us begin in Sherwood.' ] },

    // Chapter I — Sherwood Forest
    { id: 'ch1-open', image: 'assets/sherwood.jpg', atStop: 1, chapter: 1, speaker: 'alan', title: 'Into the greenwood', lines: [
      'First steps under the old oaks. Nobody is timing you here but the squirrels.',
      'Chapter I is about one thing: showing up three times a week until it feels normal.' ] },
    { id: 'little-john', atStop: 3, chapter: 1, speaker: 'littlejohn', title: 'Little John joins up', lines: [
      'Three runs in! Mind if a big fella tags along? I am not fast, but I am awful hard to stop.',
      'Easy days are supposed to feel easy. If you can chat, you are doing it right.' ] },
    { id: 'tuck-blessing', atStop: 6, chapter: 1, speaker: 'tuck', title: "Friar Tuck's blessing", lines: [
      'Bless your tired legs, the pair of you. Two weeks done.',
      'Here is a friar\'s secret: rest days are not lazy days. The muscles mend while you sleep.' ] },
    { id: 'toby', atStop: 8, chapter: 1, speaker: 'toby', title: "Toby's lookout", lines: [
      'I may be slow, but I never stop. That is the secret, you know.',
      'Eight runs! Even a turtle can see you two are getting faster.' ] },
    { id: 'skippy-bow', atStop: 10, chapter: 1, speaker: 'skippy', title: "Skippy's birthday bow", lines: [
      'You gave me a bow for my birthday, so I made you a target! Ten runs! Can I come to the race?',
      'This week is a recovery week. Even outlaws take it slow sometimes.' ] },
    { id: 'ch1-close', atStop: 15, chapter: 1, speaker: 'alan', title: 'The first 5K', lines: [
      'Hear it ring through Sherwood: Robin and Marian have finished their first 5K long run!',
      'Half the distance to the castle, and the whole forest knows your names. On to Nottingham.' ] },

    // Chapter II — Nottingham
    { id: 'ch2-open', image: 'assets/nottingham.jpg', atStop: 16, chapter: 2, speaker: 'alan', title: 'The road to Nottingham', lines: [
      'The trees thin out, and there stands Nottingham: thatched roofs, empty pockets and a sheriff who never stops counting.',
      'Chapter II builds your long run toward 4.5 miles. Steady wins this town.' ] },
    { id: 'royal-carriage', atStop: 17, chapter: 2, speaker: 'littlejohn', title: 'The royal carriage', image: 'assets/carriage.jpg', lines: [
      'Here comes His Royal Greediness, rolling through Sherwood with a chest full of Nottingham\'s taxes.',
      'Two humble fortune tellers, at your service! By the time that carriage reaches town, the gold will be back where it belongs.' ] },
    { id: 'sheriff-tax', atStop: 19, chapter: 2, speaker: 'sheriff', title: 'Tax day', lines: [
      'Well, well. A runner\'s tax! One coin for every tenth of a mile you have... oh. You keep giving them back to the townsfolk.',
      'Stop that. It is very bad for business.' ] },
    { id: 'rabbit-family', atStop: 21, chapter: 2, speaker: 'mamabunny', title: 'The rabbit family', lines: [
      'The Sheriff took our last farthing, and on Skippy\'s birthday too.',
      'Then a little bag of gold turned up on our doorstep. Every mile you run, another family smiles.' ] },
    { id: 'disguises', atStop: 22, chapter: 2, speaker: 'marian', title: 'Disguises in the market', lines: [
      'A cloak, a basket and a very convincing limp. The Sheriff walked right past us.',
      'Two runs this week and nobody suspects a thing. Let us slip out of town before he counts again.' ] },
    { id: 'otto', atStop: 25, chapter: 2, speaker: 'otto', title: "Otto's forge", lines: [
      'Busted leg, but the forge is still hot. Let me look at those shoes of yours.',
      'Good shoes, good miles. Twenty-five runs! That is honest work.' ] },
    { id: 'tuck-rest', atStop: 24, chapter: 2, speaker: 'tuck', title: 'A quiet week', lines: [
      'Recovery week again. Shorter runs, longer naps, an extra bowl of stew.',
      'The ones who listen to their bodies are the ones still running in April.' ] },
    { id: 'kids-cheer', atStop: 27, chapter: 2, speaker: 'skippy', title: 'The town cheers', lines: [
      'Everybody in Nottingham is talking about you! The church bells rang when you ran past!',
      'Toby says you looked tired. I said heroes are allowed to look tired.' ] },
    { id: 'ch2-close', image: 'assets/courtyard.jpg', atStop: 30, chapter: 2, speaker: 'tuck', title: 'Out of the jail', lines: [
      'The Sheriff threw me in the jail for hiding the poor box, and you two ran the walls till the guards got dizzy!',
      '4.5 miles on your long run. Nottingham is free. Now, about this tournament...' ] },

    // Chapter III — Tournament of the Golden Arrow
    { id: 'ch3-open', image: 'assets/tournament.jpg', atStop: 31, chapter: 3, speaker: 'alan', title: 'Banners on the meadow', lines: [
      'Striped tents, trumpets, and a golden arrow waiting for the finest archer in England. It is a trap, of course. It always is.',
      'Chapter III takes your long run to 5.5 miles. This is where runners are made.' ] },
    { id: 'kluck', atStop: 33, chapter: 3, speaker: 'kluck', title: 'Lady Kluck takes the field', lines: [
      'Marian, dear, nobody runs a crowd like a lady-in-waiting. Stay behind me and keep your knees up!',
      'Robin, you too. Chop chop. These guards will not dodge themselves.' ] },
    { id: 'stork', atStop: 34, chapter: 3, speaker: 'stork', title: 'A very tall stranger', lines: [
      'Good day! Just a humble stork from, ah, far away. Here for the archery. Nothing suspicious.',
      '(The stork has a fox tail. Marian is trying very hard not to laugh.)' ] },
    { id: 'golden-arrow', atStop: 36, chapter: 3, speaker: 'alan', title: 'The Golden Arrow contest', lines: [
      'A five-mile long run! The crowd gasps. Prince John drops his grapes.',
      'The arrow flies true, and two outlaws in disguise win the day.' ] },
    { id: 'hiss-balloon', atStop: 38, chapter: 3, speaker: 'hiss', title: 'Sir Hiss in the balloon', lines: [
      'Sssire, I have been watching from my balloon, and those two keep ssshowing up. Every. Single. Week.',
      'I sssuggest we worry.' ] },
    { id: 'ch3-close', atStop: 42, chapter: 3, speaker: 'marian', title: 'We won the arrow', lines: [
      '5.5 miles, Robin. Do you remember when one mile felt long?',
      'One chapter left. The castle is just over that hill.' ] },

    // Chapter IV — The Castle
    { id: 'ch4-open', image: 'assets/castle.png', atStop: 43, chapter: 4, speaker: 'alan', title: 'The castle on the hill', lines: [
      'Moat, towers, a drawbridge with squeaky chains. Inside, a treasury full of Nottingham\'s gold.',
      'Chapter IV is the peak. Long runs of 6 and 6.5 miles, then a taper so you arrive fresh.' ] },
    { id: 'past-the-guards', atStop: 45, chapter: 4, speaker: 'trigger', title: 'Trigger and Nutsy on watch', lines: [
      'Nutsy, did you hear six miles go by? ...Nutsy?',
      'Asleep on watch again. You two may pass. Quietly.' ] },
    { id: 'treasury', atStop: 47, chapter: 4, speaker: 'littlejohn', title: 'The treasury', lines: [
      'Bags of gold as far as I can see, and every coin has a name on it. Every tenth of a mile you ran.',
      'Easy now. One big night left.' ] },
    { id: 'great-escape', image: 'assets/burning.jpg', atStop: 48, chapter: 4, speaker: 'alan', title: 'The great escape', lines: [
      'Six and a half miles! Over the wall, through the moat and out across the fields with the gold!',
      'That is your longest run of the whole plan. You are ready.' ] },
    { id: 'lying-low', atStop: 51, chapter: 4, speaker: 'tuck', title: 'Lying low', lines: [
      'Taper time. Shorter runs and plenty of sleep. You cannot get fitter in two weeks, but you can get fresher.',
      'Pack your race bag early. Lay out your outfits. Hydrate like a friar at a feast.' ] },
    { id: 'eve-of-battle', atStop: 53, chapter: 4, speaker: 'marian', title: 'The night before', lines: [
      'Every training stop is done. All that is left is the race.',
      'Early to bed, Robin. The bugle sounds at five.' ] },
    { id: 'finale', image: 'assets/celebration.jpg', atStop: 54, chapter: 4, speaker: 'richard', title: 'The king returns', lines: [
      'I have come home to find my kingdom saved, not by knights, but by two runners who would not quit.',
      'Robin Hood and Maid Marian, 6.2 miles, finishers. Ring every bell in Nottingham!' ] },
  ];

  const REACTIONS = {
    easy: {
      strong: [['littlejohn', 'Look at you two, floating along like that! Save a bit for the long run.'],
        ['skippy', 'You were so fast I could barely keep up! And I am a rabbit!']],
      steady: [['tuck', 'A good, honest run. That is how forests are crossed: one steady step after another.'],
        ['alan', 'Another stop on the trail. Nothing dramatic, and that is exactly how this works.']],
      tough: [['littlejohn', 'Rough one, huh? Those count double in my book. You still showed up.'],
        ['tuck', 'Hard days happen. Drink some water, eat something good, and sleep. Tomorrow\'s legs will thank you.']],
    },
    long: {
      strong: [['alan', 'A long run that felt strong! Write that one in the ballad.'],
        ['marian', 'That was our longest yet and we still had something left. We are getting good at this.']],
      steady: [['littlejohn', 'The long one is done. That is the run that matters most each week.'],
        ['alan', 'Long, steady and finished. The castle is a little closer than it was this morning.']],
      tough: [['tuck', 'The long run fought back today, but you finished it, and that is the training.'],
        ['marian', 'Hard, but we did it together. That is how we will get through race day too.']],
    },
    race: {
      strong: [['richard', 'A royal finish! Nottingham will be singing about this for years.']],
      steady: [['richard', 'Every mile of it, side by side. Well run, my outlaws.']],
      tough: [['richard', 'The hardest miles make the best stories. You finished. That is everything.']],
    },
    bonus: {
      strong: [['alan', 'A bonus run! The trail is done, but the outlaws keep running.']],
      steady: [['tuck', 'Extra miles in the bank. More gold for Nottingham.']],
      tough: [['littlejohn', 'Even the bonus ones count. Get some rest now.']],
    },
  };

  function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }

  function reactionFor(run, stop) {
    const kind = !stop ? 'bonus' : stop.kind;
    const feel = REACTIONS[kind][run.feel] ? run.feel : 'steady';
    const pool = REACTIONS[kind][feel];
    const [speaker, text] = pool[hash(run.id) % pool.length];
    return { speaker, text };
  }

  function scenesUnlocked(stopsDone, raceDone) {
    return SCENES.filter((s) => s.atStop === 0 || (s.atStop <= 53 && s.atStop <= stopsDone) || (s.atStop === 54 && raceDone));
  }

  const api = { CHARACTERS, CHAPTERS, SCENES, reactionFor, scenesUnlocked };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.Story = api;
})();
