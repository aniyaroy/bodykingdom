// Points, levels and streaks. The website and the game server (game-server/) both run this exact file,
// so change the numbers here and nowhere else.
globalThis.BKRULES = (() => {
  // play  points just for playing
  // A right answer is worth 4x that when you needed little help, and 3x otherwise (the total, play points included).
  // once  counts one time per day for each thing (ref); cap is how many plays a day earn points
  const KINDS = {
    daily:   { name: "Mystery of the day", play: 50, once: true, cap: 1 },
    organ:   { name: "Mystery organ", play: 10, cap: 50 },
    past:    { name: "Earlier mystery", play: 10, once: true, cap: 6 },
    quest:   { name: "Organ quest question", play: 5, cap: 50 },
    mission: { name: "Mission finished", play: 20, once: true, cap: 15 },
  };
  const DUEL = { win: 100, tie: 50, lose: 25 };
  const STREAK = 10, STREAK_MAX = 100; // bonus for each extra day in a row, up to the maximum
  // Each level costs 10% more than the one before.
  const LEVELS = 52, FIRST = 50, GROW = 1.1;
  const need = [0];
  for (let i = 1; i < LEVELS; i++) need.push(need[i - 1] + Math.round(FIRST * GROW ** (i - 1) / 5) * 5);

  const levelOf = pts => { let l = 1; while (l < LEVELS && pts >= need[l]) l++; return l; };
  const worth = (kind, r) => { const k = KINDS[kind]; return r ? k.play * (r === 2 ? 3 : 2) : k.play; }; // what a win adds on top of play
  const weekOf = day => Math.floor((day + 3) / 7); // weeks start on Monday
  const fresh = () => ({ pts: 0, wk: 0, wkPts: 0, day: 0, c: {}, streak: 0, last: 0 });
  const roll = (s, day) => { // start a new day or week when it is time
    if (day > s.day) { s.day = day; s.c = {}; }
    const w = weekOf(s.day); if (w !== s.wk) { s.wk = w; s.wkPts = 0; }
  };
  const add = (s, n) => { s.pts += n; s.wkPts += n; return n; };

  // One thing happened: { k: kind, ref, r } where r is 0 played, 1 right, 2 right with little help.
  // Changes the player's state s and returns { gain, bonus }.
  function apply(s, ev, day) {
    const k = Object.hasOwn(KINDS, ev.k) && KINDS[ev.k], ref = String(ev.ref ?? "");
    if (!k || ![0, 1, 2].includes(ev.r) || !/^[A-Za-z0-9]{0,20}$/.test(ref)) return { gain: 0, bonus: 0 };
    roll(s, day); day = s.day;
    if (ev.k === "daily" && +ref !== day) return { gain: 0, bonus: 0 };
    if (ev.k === "past" && !(+ref < day && +ref >= day - 6)) return { gain: 0, bonus: 0 };
    if (ev.k === "mission" && ev.r) return { gain: 0, bonus: 0 };
    const id = k.once ? ev.k + ":" + ref : ev.k, c = s.c, n = x => c[x] || 0;
    if (!ev.r) {
      if (k.once ? n(id) || n(ev.k + "#") >= k.cap : n(id) >= k.cap) return { gain: 0, bonus: 0 };
      c[id] = n(id) + 1; if (k.once) c[ev.k + "#"] = n(ev.k + "#") + 1;
      return { gain: add(s, worth(ev.k, 0)), bonus: 0 };
    }
    if (n(id + "+") >= n(id)) return { gain: 0, bonus: 0 }; // a win needs a play first
    c[id + "+"] = n(id + "+") + 1;
    let bonus = 0;
    if (ev.k === "daily" && s.last !== day) {
      s.streak = s.last === day - 1 ? s.streak + 1 : 1; s.last = day;
      bonus = Math.min(STREAK_MAX, STREAK * (s.streak - 1));
    }
    return { gain: add(s, worth(ev.k, ev.r) + bonus), bonus };
  }
  const streakNow = (s, day) => (s.last >= day - 1 ? s.streak : 0);
  const weekNow = (s, day) => (weekOf(day) === s.wk ? s.wkPts : 0);

  // Player names are always built from these lists, so nobody types a real name (or a rude one).
  const FIRSTS = "Amber Brave Bright Calm Clever Cosmic Crimson Curious Daring Electric Emerald Fearless Fuzzy Gentle Giant Golden Happy Hidden Indigo Jolly Kind Lucky Lunar Mighty Misty Neon Nimble Polar Purple Quick Quiet Rapid Royal Ruby Silver Sleepy Solar Sneaky Speedy Starry Sunny Swift Tiny Turbo Velvet Violet Wild Zippy".split(" ");
  const LASTS = "Atom Axon Beetle Bison Bobcat Comet Condor Coral Cosmos Cricket Dingo Falcon Fern Gecko Glacier Heron Iguana Jaguar Koala Lemur Llama Lynx Mammoth Meteor Moose Narwhal Nebula Neuron Newt Ocelot Orca Otter Panda Panther Pelican Penguin Photon Puffin Quasar Rocket Shark Sloth Tapir Tiger Toucan Tundra Walrus Wombat Yak Zebra".split(" ");
  const makeName = (rnd = Math.random) => `${FIRSTS[Math.floor(rnd() * FIRSTS.length)]} ${LASTS[Math.floor(rnd() * LASTS.length)]} ${10 + Math.floor(rnd() * 90)}`;
  const nameOk = n => { const p = String(n).split(" "); return p.length === 3 && FIRSTS.includes(p[0]) && LASTS.includes(p[1]) && /^[1-9]\d$/.test(p[2]); };

  return { KINDS, DUEL, STREAK, STREAK_MAX, LEVELS, need, levelOf, worth, weekOf, fresh, roll, add, apply, streakNow, weekNow, makeName, nameOk, ORGANS_PER_ROUND: 5 };
})();
