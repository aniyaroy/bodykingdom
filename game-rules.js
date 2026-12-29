// Points, levels and streaks. The website and the game server (game-server/) both run this exact file,
// so change the numbers here and nowhere else.
globalThis.BKRULES = (() => {
  // Every play earns PLAY points, and a right answer makes it RIGHT points in total. A level costs PER_LEVEL right
  // answers, so 10 plays when all are right, and up to 30 when all are wrong.
  // stars: what a right answer is worth in total with 1, 2 or 3 stars left, so every extra clue costs points
  // once  counts one time per day for each thing (ref); cap is how many plays a day earn points
  const PLAY = 10, RIGHT = 30, PER_LEVEL = 10;
  const KINDS = {
    daily:   { name: "Mystery of the day", once: true, cap: 1 },
    organ:   { name: "Mystery organ", cap: 50, stars: [15, 20, RIGHT] },
    past:    { name: "Earlier mystery", once: true, cap: 6 },
    quest:   { name: "Organ quest question", cap: 50 },
    mission: { name: "Mission finished", once: true, cap: 15 },
  };
  const DUEL = { win: 30, tie: 20, lose: 10 };
  const STREAK = 5, STREAK_MAX = 30; // bonus for each extra day in a row, up to the maximum
  const LEVELS = 52, need = Array.from({ length: LEVELS }, (_, i) => i * PER_LEVEL * RIGHT); // points to reach each level

  const levelOf = pts => { let l = 1; while (l < LEVELS && pts >= need[l]) l++; return l; };
  const weekOf = day => Math.floor((day + 3) / 7); // weeks start on Monday
  const fresh = () => ({ pts: 0, wk: 0, wkPts: 0, day: 0, c: {}, streak: 0, last: 0 });
  const roll = (s, day) => { // start a new day or week when it is time
    if (day > s.day) { s.day = day; s.c = {}; }
    const w = weekOf(s.day); if (w !== s.wk) { s.wk = w; s.wkPts = 0; }
  };
  const add = (s, n) => { s.pts += n; s.wkPts += n; return n; };

  // One thing happened: { k: kind, ref, r } where r is 0 played, 1 right, 2 right with little help
  // (for a kind with stars, r is the number of stars).
  // Changes the player's state s and returns { gain, bonus }.
  function apply(s, ev, day) {
    const k = Object.hasOwn(KINDS, ev.k) && KINDS[ev.k], ref = String(ev.ref ?? "");
    if (!k || !Number.isInteger(ev.r) || ev.r < 0 || ev.r > (k.stars ? k.stars.length : 2) || !/^[A-Za-z0-9]{0,20}$/.test(ref)) return { gain: 0, bonus: 0 };
    roll(s, day); day = s.day;
    if (ev.k === "daily" && +ref !== day) return { gain: 0, bonus: 0 };
    if (ev.k === "past" && !(+ref < day && +ref >= day - 6)) return { gain: 0, bonus: 0 };
    if (ev.k === "mission" && ev.r) return { gain: 0, bonus: 0 };
    const id = k.once ? ev.k + ":" + ref : ev.k, c = s.c, n = x => c[x] || 0;
    if (!ev.r) {
      if (k.once ? n(id) || n(ev.k + "#") >= k.cap : n(id) >= k.cap) return { gain: 0, bonus: 0 };
      c[id] = n(id) + 1; if (k.once) c[ev.k + "#"] = n(ev.k + "#") + 1;
      return { gain: add(s, PLAY), bonus: 0 };
    }
    if (n(id + "+") >= n(id)) return { gain: 0, bonus: 0 }; // a win needs a play first
    c[id + "+"] = n(id + "+") + 1;
    let bonus = 0;
    if (ev.k === "daily" && s.last !== day) {
      s.streak = s.last === day - 1 ? s.streak + 1 : 1; s.last = day;
      bonus = Math.min(STREAK_MAX, STREAK * (s.streak - 1));
    }
    return { gain: add(s, (k.stars ? k.stars[ev.r - 1] : RIGHT) - PLAY + bonus), bonus };
  }
  const streakNow = (s, day) => (s.last >= day - 1 ? s.streak : 0);
  const weekNow = (s, day) => (weekOf(day) === s.wk ? s.wkPts : 0);

  // Player names are always built from these lists, so nobody types a real name (or a rude one).
  const FIRSTS = "Amber Brave Bright Calm Clever Cosmic Crimson Curious Daring Electric Emerald Fearless Fuzzy Gentle Giant Golden Happy Hidden Indigo Jolly Kind Lucky Lunar Mighty Misty Neon Nimble Polar Purple Quick Quiet Rapid Royal Ruby Silver Sleepy Solar Sneaky Speedy Starry Sunny Swift Tiny Turbo Velvet Violet Wild Zippy".split(" ");
  const LASTS = "Atom Axon Beetle Bison Bobcat Comet Condor Coral Cosmos Cricket Dingo Falcon Fern Gecko Glacier Heron Iguana Jaguar Koala Lemur Llama Lynx Mammoth Meteor Moose Narwhal Nebula Neuron Newt Ocelot Orca Otter Panda Panther Pelican Penguin Photon Puffin Quasar Rocket Shark Sloth Tapir Tiger Toucan Tundra Walrus Wombat Yak Zebra".split(" ");
  const makeName = (rnd = Math.random) => `${FIRSTS[Math.floor(rnd() * FIRSTS.length)]} ${LASTS[Math.floor(rnd() * LASTS.length)]} ${10 + Math.floor(rnd() * 90)}`;
  const nameOk = n => { const p = String(n).split(" "); return p.length === 3 && FIRSTS.includes(p[0]) && LASTS.includes(p[1]) && /^[1-9]\d$/.test(p[2]); };

  // Profile pictures are a code with one letter or digit for each of these, in this order. The number is how many choices there are.
  // avatar.js draws them.
  const LOOK = { skin: 8, face: 8, hair: 34, hairColor: 12, top: 36, topColor: 14, legs: 12, legColor: 14, shoes: 8, hat: 18, hatColor: 14, extra: 12, back: 10 };
  const LOOK_SECONDS = 90; // how long a player has to make one
  const lookOk = c => typeof c === "string" && c.length === Object.keys(LOOK).length && Object.values(LOOK).every((n, i) => /[0-9a-z]/.test(c[i]) && parseInt(c[i], 36) < n);

  // Making a picture is one timed turn. The next turn comes with the next level (at the top level, on another day).
  const lookReady = (s, day) => !lookOk(s.look) || levelOf(s.pts) > (s.lookLv || 0) || (s.lookLv >= LEVELS && day > (s.lookDay || 0));
  const wear = (s, look, day) => { s.look = look; s.lookLv = levelOf(s.pts); s.lookDay = day; };

  return { KINDS, PLAY, RIGHT, PER_LEVEL, DUEL, STREAK, STREAK_MAX, LEVELS, need, levelOf, weekOf, fresh, roll, add, apply, streakNow, weekNow, makeName, nameOk, LOOK, LOOK_SECONDS, lookOk, lookReady, wear, FIRSTS, LASTS, ORGANS_PER_ROUND: 5 };
})();
