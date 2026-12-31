// The diagram on architecture.html. Everything it says is in the lists below: ZONES, NODES, EDGES, TRIPS and FILES.
// Positions come in pairs: d for wide screens (1100 x 640) and m for phones (400 x 900).
{
const REPO = 'https://github.com/aniyaroy/bodykingdom';
const $ = s => document.querySelector(s);

// ================= DATA =================
const ZONES = {
  work: { n: 'Workshop', c: '#b48cff', d: [8, 20, 188, 604], m: [6, 8, 388, 142] },
  hub: { n: 'GitHub', c: '#4fc6ff', d: [214, 20, 176, 604], m: [6, 166, 388, 142] },
  you: { n: 'Your browser', c: '#7fe3ff', d: [408, 20, 312, 604], m: [6, 324, 388, 258] },
  cf: { n: 'Cloudflare', c: '#ff9d3c', d: [738, 20, 172, 604], m: [6, 598, 388, 142] },
  out: { n: 'Other services', c: '#58e39b', d: [928, 20, 164, 604], m: [6, 756, 388, 136] },
};
const ICONS = {
  body: '<circle cx="12" cy="5" r="2.6"/><path d="M12 9.5v6M6.5 11.5h11M12 15.5l-3.5 6M12 15.5l3.5 6"/>',
  cell: '<circle cx="12" cy="12" r="9"/><circle cx="10" cy="11" r="3.2"/><path d="M16 14.5h.01M14 17.5h.01M16.5 9h.01"/>',
  game: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.7l-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  store: '<path d="M4 7h16v13H4zM4 7l2-3h12l2 3M9.5 11h5"/>',
  code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z"/>',
  sign: '<path d="M12 3v18M5 5h12l3 3-3 3H5zM8 21h8"/>',
  ask: '<path d="M4 5h16v11h-8l-5 4v-4H4zM9.8 8.8a2.2 2.2 0 1 1 3 2c-.6.3-.8.6-.8 1.2M12 14h.01"/>',
  friends: '<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M3 19c0-3.5 2.5-5.5 5.5-5.5S14 15.5 14 19M15.5 14.2c3 0 5 1.6 5 4.8"/>',
  db: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  spark: '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3.5M15 12v2.5"/>',
  type: '<path d="M4 19L10 5l6 14M6.2 14h7.6M18 19v-7M16.5 12h3"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5"/>',
  micro: '<path d="M9 3h4v9H9zM8 12h6M13 7c4 .5 6 3 6 6.5S16 20 12 20M5 20h14M7 16h7"/>',
  photo: '<path d="M3 7h4l2-2.5h6L17 7h4v12H3zM12 9.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z"/>',
};
// n name on the map (up to two lines), p in plain words, deep for the curious, f files, on 'friends' when it depends on a switch
const NODES = {
  model: { z: 'work', i: 'cube', n: ['3D body'], d: [102, 115], m: [58, 72], t: '3D body model', p: 'A real 3D body, built by scientists in Japan and packed for the web by an open source project. Every organ shape on the map starts here.', deep: ['The set is BodyParts3D, from the Database Center for Life Science.', 'We use the male model from the <code>open-anatomy-3d</code> package.', 'It was used once, to make the pictures. Visitors never download it.'], link: ['credits.html#anatomy', 'Who made it'] },
  pipe: { z: 'work', i: 'gear', n: ['Map maker'], d: [102, 255], m: [152, 72], t: 'Map maker', p: 'Small Python programs that turn the 3D body into a flat map: pictures to look at, outlines to click and routes to follow.', deep: ['<code>render.py</code> makes one shaded picture per system.', '<code>outlines.py</code> traces the edge of each organ.', '<code>routes.py</code> finds the middle line of blood vessels and other tubes. <code>routes2.py</code> smooths them and adds hand-placed routes.'], f: 'pipeline' },
  micro: { z: 'work', i: 'micro', n: ['Tissue', 'studio'], d: [102, 395], m: [246, 72], t: 'Tissue studio', p: 'Draws what you see when you zoom into an organ. There are 19 kinds of tissue, each with a wide view and a close-up of its cells.', deep: ['The scenes are math: formulas describe round, bumpy shapes and a graphics program lights them.', 'They are original illustrations, not photos, so colors are added and sizes are approximate.'], f: 'pipeline/micro' },
  inat: { z: 'work', i: 'photo', n: ['Animal', 'photos'], d: [102, 535], m: [342, 72], t: 'Animal photos', p: 'Photos of the animals you climb past in the level game. People took them in the wild and shared them on iNaturalist.', deep: ['50 photos, cropped to fit. Each keeps its own license and its photographer\'s name.', 'The amoeba is an original drawing, and the human is a picture of our own map.'], f: 'animals.js', link: ['credits.html#animals', 'Meet the photographers'] },
  repo: { z: 'hub', i: 'code', n: ['The code'], d: [302, 395], m: [116, 230], t: 'The code', p: 'One folder on GitHub holds the whole project: pages, pictures, facts and servers. Every change is saved, so nothing is lost and mistakes can be undone.', deep: ['Changes are made on a copy and checked. Then they are merged into the main version.', 'Claude writes most of the code. A person decides what gets built and what goes live.', 'It is public, so you can read all of it.'], f: '' },
  pages: { z: 'hub', i: 'globe', n: ['GitHub Pages'], d: [302, 215], m: [280, 230], t: 'GitHub Pages', p: 'The computer that hands the website to anyone who visits. It gives every visitor the same files and does no thinking of its own.', deep: ['This is called a static site. It is fast, simple and hard to break.', 'When the main version of the code changes, the website follows within a few minutes.'] },
  cell: { z: 'you', i: 'cell', n: ['Cell page'], d: [488, 180], m: [70, 392], t: 'Cell page', p: 'A 3D cell you can turn. It comes in three kinds: animal, plant and cancer. It has missions and a quiz of its own.', deep: ['No model files are needed. Code builds every organelle when the page opens.', 'A free library called three.js does the 3D drawing.'], f: 'cell.js', link: ['cell.html', 'Open the cell'] },
  body: { z: 'you', i: 'body', n: ['Body map'], d: [640, 180], m: [200, 392], t: 'Body map', p: 'The main page. It paints 12 picture layers on top of each other, runs lights along the routes and listens for your clicks.', deep: ['Everything is drawn on one canvas, many times a second.', 'The age slider stretches the head, trunk and legs by different amounts, along with every organ, outline and route.', 'Missions are lists of stops: which organs to light, which routes to run and what to say.', 'In the classroom, the same map runs beside a worksheet. The worksheet tells it where to go, and it reports its readings back.'], f: 'app.js', link: ['index.html', 'Open the body'] },
  sound: { z: 'you', i: 'sound', n: ['Sound'], d: [488, 335], m: [330, 392], t: 'Music and sound', p: 'There are no sound files at all. Your browser makes every note, heartbeat and gurgle while you play.', deep: ['It mixes simple waves and filtered noise with the browser\'s Web Audio tools.', 'Everything is in C major, so a click always fits the music.'], f: 'sound.js' },
  game: { z: 'you', i: 'game', n: ['Points', 'and levels'], d: [640, 395], m: [232, 506], t: 'Points and levels', p: 'Counts points for every game and moves you up through 52 levels, from an amoeba to a human.', deep: ['A play is worth 10 points, and a right answer makes it 30. A level takes 300.', 'The website and the friends server run the same rules file, so they always agree.'], f: 'game-rules.js' },
  inside: { z: 'you', i: 'micro', n: ['Animal', 'explorer'], d: [655, 535], m: [116, 506], t: 'Animal explorer', p: 'A see-through map of an animal you have reached. You can click its organs, zoom into its cells, follow missions, play for points and ask it a question.', deep: ['There are 51 animals, from an amoeba to a chimpanzee. The human is the body map.', 'Small Python programs draw them from outlines. They are original illustrations, so colors are added.', 'It reads your level from the browser memory to know which animals are open.'], f: 'animal.js', link: ['animal.html', 'Look inside'] },
  store: { z: 'you', i: 'store', n: ['Browser', 'memory'], d: [510, 520], m: [336, 506], t: 'Browser memory', p: 'A small notebook inside your own browser. It remembers your points, solved mysteries, worksheet answers and settings, even after you close the page.', deep: ['Programmers call it localStorage.', 'It stays on that one device, and clearing the browser\'s data empties it.', 'Next to it sits a copy of the pages and pictures, so the game opens without internet. When there is internet, the newest version always comes first (<code>sw.js</code>).'] },
  dns: { z: 'cf', i: 'sign', n: ['Web address'], d: [824, 115], m: [58, 662], t: 'bodykingdom.org', p: 'The signpost. When you type the address, it tells your browser which computers have the website.', deep: ['The name is registered at Cloudflare and points at GitHub Pages.', 'A security certificate gives the page its padlock.'], f: 'CNAME' },
  ask: { z: 'cf', i: 'ask', n: ['Ask server'], d: [824, 255], m: [152, 662], t: 'Ask the body server', p: 'Takes your question, adds the rules of the map and passes it to Claude. It also guards the secret key.', deep: ['It only answers our own website, up to 6 new questions a minute from each visitor and 300 letters each.', 'If someone already asked the same thing, it sends the saved answer and does not ask Claude again.', 'It gives Claude a list of the organs and routes that exist. The page checks the answer again and drops anything it does not know.', 'It also answers the space questions in Ryan\'s Universe, with rules of its own.', 'There is also a home version that runs on your own computer with Claude Code (<code>local/</code>).'], f: 'worker' },
  friends: { z: 'cf', i: 'friends', n: ['Friends', 'server'], d: [824, 395], m: [250, 662], t: 'Friends server', on: 'friends', p: 'Lets players sign in, add friends with a code and challenge each other to the same mystery organs.', deep: ['It counts the points itself and sets daily limits, so nobody can just claim a million.', 'For now, a new player needs a code from someone who already plays.', 'Two people are friends only after one has the other\'s code and the other says yes. There is no chat.'], f: 'game-server' },
  d1: { z: 'cf', i: 'db', n: ['Player list'], d: [824, 555], m: [346, 662], t: 'Player list', on: 'friends', p: 'A small database with four tables: players, sign-ins, friendships and challenges.', deep: ['Players have made-up names such as "Cosmic Otter 42", picked from a list, and a drawn picture saved as a short code.', 'It has no column for a real name, email, photo or password.', '"Delete my account" removes the player\'s records.'], f: 'game-server/schema.sql' },
  fonts: { z: 'out', i: 'type', n: ['Fonts'], d: [1010, 115], m: [70, 814], t: 'Google Fonts', p: 'Sends the two typefaces you are reading: Saira Condensed for titles and Inter for text.', deep: ['If it does not answer, the page uses a font your device already has.'] },
  claude: { z: 'out', i: 'spark', n: ['Claude'], d: [1010, 255], m: [200, 814], t: 'Claude', p: 'The AI that turns "I get stung by a bee" into a mission with 3 to 7 stops for the map to play.', deep: ['The model is Claude Sonnet 5.6, made by Anthropic.', 'It must answer in a fixed form: a title, a time, a few sentences, organs and routes for each stop.', 'AI can be wrong. Treat its missions as a good start, not the last word.'] },
  google: { z: 'out', i: 'key', n: ['Google', 'sign-in'], d: [1010, 395], m: [330, 814], t: 'Google sign-in', on: 'friends', p: 'Checks who you are, so the game never sees a password.', deep: ['Google gives the browser a signed note. The friends server checks the signature.', 'From that note, the server keeps only an account number.'] },
};
// kind decides the color. d and m bend a line: the point it leans toward.
const KIND = { make: ['Making the pictures', '#b48cff'], page: ['Pages and pictures', '#4fc6ff'], ask: ['Questions and answers', '#ff7ac8'], play: ['Points and choices', '#ffd166'], id: ['Sign-in and friends', '#58e39b'] };
const EDGES = {
  model_pipe: ['make'], pipe_repo: ['make'], micro_repo: ['make'], inat_repo: ['make', { m: [240, 165] }],
  repo_pages: ['page'], pages_cell: ['page'], pages_body: ['page', { d: [470, 60] }], dns_body: ['page'], fonts_body: ['page', { d: [840, -20], m: [10, 560] }], cell_body: ['page'],
  body_ask: ['ask'], ask_claude: ['ask'],
  body_game: ['play'], body_sound: ['play'], game_store: ['play'], game_inside: ['play'],
  game_friends: ['id'], friends_d1: ['id'], google_game: ['id', { d: [850, 510], m: [305, 660] }], google_friends: ['id'],
};
// Journeys. Each stop: part, lines to light (- in front runs it backwards), title, text.
const TRIPS = [
  { n: 'Open the site', s: [
    ['dns', ['dns_body'], 'Find the address', 'You type bodykingdom.org. The signpost tells your browser which computers to ask.'],
    ['pages', ['pages_body'], 'Send the files', 'GitHub Pages sends the page, the code and 12 picture layers. It sends the same files to everyone.'],
    ['fonts', ['fonts_body'], 'Fetch the lettering', 'The fonts arrive from Google Fonts.'],
    ['body', [], 'Wake up the body', 'Your browser paints each layer in its color, places the outlines and starts the lights. From here, most things happen on your own device.'],
    ['store', ['-game_store', '-body_game'], 'Remember you', 'The page looks in the browser\'s memory for your level, your age setting and your sound choice.']] },
  { n: 'Ask a question', s: [
    ['body', [], 'You type a question', '"I get stung by a bee." The page puts it in an envelope and sends it off.'],
    ['ask', ['body_ask'], 'The guard at the door', 'The Ask server checks that the question comes from our site, is not too long and is not one of too many. If it has a saved answer to the same question, it sends that right back. If not, it adds the rules and the secret key.'],
    ['claude', ['ask_claude'], 'Claude writes a mission', 'Claude plans 3 to 7 stops, using only organs and routes that the map really has. If you ask from inside an animal, it uses the parts of that animal. If the question is not about the body, it says so kindly.'],
    ['ask', ['-ask_claude'], 'Back through the guard', 'The answer comes back in a fixed form that a computer can read. The key stays behind.'],
    ['body', ['-body_ask'], 'The map plays it', 'The page checks every organ name once more. Then the skin lights up, signals race to the brain and your story starts.']] },
  { n: 'Zoom into a cell', s: [
    ['body', [], 'You scroll in', 'The page works out which organ is in the middle of your screen.'],
    ['pages', ['pages_body'], 'Get the close-up', 'It asks for that organ\'s tissue picture only now. This keeps the first visit quick.'],
    ['micro', ['micro_repo', 'repo_pages'], 'Drawn earlier', 'The Tissue studio made that picture long before you came. Drawing it live would be too slow for most devices.'],
    ['cell', ['-cell_body'], 'Go inside', 'Click an organelle and the Cell page opens on that part. This one is built live, in real 3D.']] },
  { n: 'Win some points', s: [
    ['body', [], 'You name the organ', 'You read a clue and click the pancreas. The outlines tell the page that you hit it.'],
    ['sound', ['body_sound'], 'A happy sound', 'The browser makes the notes on the spot. A longer streak climbs higher.'],
    ['game', ['body_game'], 'Count it', '10 points for playing, and 30 in total because you were right.'],
    ['store', ['game_store'], 'Write it down', 'The new total goes into your browser\'s memory. No account needed.']] },
  { n: 'Challenge a friend', on: 'friends', s: [
    ['google', ['google_game'], 'Show who you are', 'You sign in with Google. It gives the page a signed note, and no password.'],
    ['friends', ['game_friends', 'google_friends'], 'Check the note', 'The friends server checks Google\'s signature and gives you a player with a made-up name.'],
    ['d1', ['friends_d1'], 'Save the challenge', 'Your friend shared a code and said yes. The challenge is saved as one number that decides which organs you both get.'],
    ['game', ['-friends_d1', '-game_friends'], 'Same organs for both', 'You each play when you like. The server keeps both scores and shows who won.']] },
  { n: 'Make the body', s: [
    ['model', [], 'Start with real anatomy', 'The 3D body has a separate shape for each bone, muscle group and organ.'],
    ['pipe', ['model_pipe'], 'Flatten it', 'The Map maker looks at it from the front. It saves pictures, outlines and routes.'],
    ['repo', ['pipe_repo', 'micro_repo', 'inat_repo'], 'Collect everything', 'Pictures, tissue close-ups, animal photos and facts all land in one folder.'],
    ['pages', ['repo_pages'], 'Put it online', 'GitHub Pages copies the folder to the web.'],
    ['body', ['pages_body'], 'Bring it to life', 'Color, light and movement are added last, in your browser.']] },
];
const FILES = [
  ['index.html', 'The body map page and its styles'], ['help.html', 'Help, with our story, this page and the credits beside it'], ['privacy.html', 'What is saved, why, and who to contact'], ['app.js', 'Draws the map and runs zoom, missions, the quest and the age slider'], ['data.json', 'Outlines and routes, made by the Map maker'], ['spin.js', 'Draws the 3D body while you spin it, from spin-body.bin'], ['simple.js', 'The flat, simple look of the body'],
  ['cell.html', 'The cell page'], ['cell-model.js', 'Builds the 3D cells'], ['cell-data.js', 'Facts, missions and quiz of the cell page'], ['animal.html', 'The animal explorer'], ['inside-data.js and three more', 'Facts, missions and clues of the 51 animals'], ['sound.js', 'Music and sound effects'], ['universe', 'Ryan\'s Universe, the space game'],
  ['classroom.html', 'Student and teacher mode'], ['worksheet.html', 'One worksheet beside the live body'], ['worksheets.js', 'The questions of the 15 worksheets'], ['worksheet-keys.js', 'Their answers, for teacher mode'],
  ['mysteries.js', 'The 30 mysteries of the day'], ['organ-mysteries.js', 'Clues for the mystery organs'], ['game.js', 'Levels, animals and friends'], ['ask-report.js', 'The button to report an AI answer'], ['avatar.js', 'The profile pictures'], ['game-rules.js', 'Every point and level number'],
  ['pipeline', 'The Map maker, the Tissue studio and the animal drawings'], ['worker', 'The Ask server'], ['game-server', 'The friends server and its database'], ['local', 'Ask the body on your own computer, and a check of the worksheet answers'],
];

// ================= WHAT IS SWITCHED ON =================
// Friends are on once index.html holds the address of the friends server, so this page never needs updating for it.
const ON = { friends: false };
const isOn = x => !x.on || ON[x.on];
const WAIT = { friends: 'Built, not open yet' };
const edgeOn = id => id.split('_').every(k => isOn(NODES[k]));

// ================= DRAWING =================
const svg = $('#net'), phone = matchMedia('(max-width:860px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const hexPath = r => 'M' + [0, 60, 120, 180, 240, 300].map(a => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1))).join('L') + 'Z';
let sel = 'body', trip = null, stop = 0, lanes = [];

function draw() {
  $('#kOff').hidden = Object.values(ON).every(Boolean);
  const k = phone.matches ? 'm' : 'd', r = k === 'd' ? 33 : 27, fs = k === 'd' ? 16 : 14;
  svg.setAttribute('viewBox', k === 'd' ? '0 0 1100 640' : '0 0 400 900');
  let h = '';
  for (const z of Object.values(ZONES)) { const [x, y, w, t] = z[k]; h += `<g class="zn" style="--zc:${z.c}"><rect x="${x}" y="${y}" width="${w}" height="${t}"/><text x="${x + 11}" y="${y + 23}">${z.n}</text></g>`; }
  for (const [id, [kind, bend]] of Object.entries(EDGES)) {
    const [a, b] = id.split('_').map(n => NODES[n][k]), c = bend?.[k];
    h += `<g data-e="${id}" class="${edgeOn(id) ? '' : 'off'}" style="--c:${KIND[kind][1]}"><path class="lane" d="M${a}${c ? `Q${c} ${b}` : `L${b}`}"/>${`<circle fill="${KIND[kind][1]}"/>`.repeat(2)}</g>`;
  }
  for (const [id, n] of Object.entries(NODES)) {
    const w = Math.max(...n.n.map(s => s.length)) * fs * .56 + 10, on = isOn(n);
    h += `<g class="nd${on ? '' : ' off'}" data-n="${id}" tabindex="0" role="button" aria-label="${n.t}${on ? '' : ', ' + WAIT[n.on]}" style="--zc:${ZONES[n.z].c}" transform="translate(${n[k]})"><path class="ring" d="${hexPath(r + 7)}"/><path class="hx" d="${hexPath(r)}"/><path class="in" d="${hexPath(r - 4)}"/>
      <g class="ic" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" transform="translate(${-r * .52},${-r * .52}) scale(${r * 1.04 / 24})">${ICONS[n.i]}</g>
      <rect class="bg" x="${-w / 2}" y="${r + 3}" width="${w}" height="${n.n.length * (fs + 2) + 4}"/>${n.n.map((s, i) => `<text style="font-size:${fs}px" y="${r + 2 + (i + 1) * (fs + 1)}">${s}</text>`).join('')}</g>`;
  }
  svg.innerHTML = h;
  lanes = [...svg.querySelectorAll('[data-e]')].map((g, i) => { const p = g.querySelector('path'); return { g, p, id: g.dataset.e, len: p.getTotalLength(), dots: [...g.querySelectorAll('circle')], ph: i * .37 % 1 }; });
  light();
}
function light() { // show what is selected, or the current stop of a journey
  const s = trip && trip.s[stop], hot = new Map(), near = new Set([sel]);
  if (s) for (const e of s[1]) { const id = e.replace('-', ''); hot.set(id, e[0] === '-' ? -1 : 1); }
  else for (const id of Object.keys(EDGES)) if (id.split('_').includes(sel)) hot.set(id, 1);
  for (const id of hot.keys()) id.split('_').forEach(n => near.add(n));
  for (const l of lanes) { l.dir = hot.get(l.id) || 1; l.hot = hot.has(l.id); l.g.classList.toggle('hot', l.hot); l.g.classList.toggle('dim', !!s && !l.hot); }
  for (const g of svg.querySelectorAll('.nd')) { g.classList.toggle('sel', g.dataset.n === sel); g.classList.toggle('dim', !!s && !near.has(g.dataset.n)); }
  tick(performance.now());
}
let seen = true, raf = 0;
new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(svg);
function tick(now) {
  for (const l of lanes) l.dots.forEach((c, i) => {
    const show = l.hot || edgeOn(l.id); c.style.display = show ? '' : 'none'; if (!show) return;
    const u = (now / 1000 * (l.hot ? 150 : 55) / l.len + l.ph + i / 2) % 1, q = l.p.getPointAtLength((l.dir < 0 ? 1 - u : u) * l.len);
    c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); c.setAttribute('r', l.hot ? 5 : 3.2);
  });
}
function loop(now) { raf = 0; tick(now); go(); }
function go() { if (seen && !raf && !calm.matches) raf = requestAnimationFrame(loop); }

// ================= PANEL =================
const box = $('#dosA');
const status = n => `<span class="stat${isOn(n) ? '' : ' wait'}">${isOn(n) ? (n.z === 'work' ? 'Done ahead of time' : 'On') : WAIT[n.on]}</span>`;
const fileLink = f => `<a class="chip" href="${REPO}${f ? (/\./.test(f) || f === 'CNAME' ? '/blob/main/' : '/tree/main/') + f : ''}"><code>${f || 'aniyaroy/bodykingdom'}</code></a>`;
function panel() {
  if (trip) {
    const s = trip.s[stop], n = NODES[s[0]], last = stop === trip.s.length - 1;
    box.innerHTML = `<button id="dosX" aria-label="End journey">×</button><div class="hd">${trip.n} · Stop ${stop + 1} of ${trip.s.length}</div>${isOn(trip) ? '' : `<span class="stat wait">${WAIT[trip.on]}</span>`}<h2>${s[2]}</h2><p>${s[3]}</p><div class="chips"><span class="chip" style="--c:${ZONES[n.z].c}"><i></i>You are at: ${n.t}</span></div>
      <div class="nav"><button class="btn" id="bk"${stop ? '' : ' disabled'}>Back</button><div class="dots">${trip.s.map((_, i) => `<i class="${i <= stop ? 'on' : ''}"></i>`).join('')}</div><button class="btn pri" id="nx">${last ? 'Finish' : 'Next stop'}</button></div>`;
  } else {
    const n = NODES[sel], links = Object.keys(EDGES).map(e => e.split('_')).filter(e => e.includes(sel)).map(e => e[0] === sel ? e[1] : e[0]);
    box.innerHTML = `<button id="dosX" aria-label="Close">×</button><div class="tag" style="--c:${ZONES[n.z].c}"><i></i><span class="hd">${ZONES[n.z].n}</span></div><h2>${n.t}</h2>${status(n)}<p>${n.p}</p><div class="hd">Look closer</div><ul>${n.deep.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="hd">Connected to</div><div class="chips">${links.map(l => `<button class="chip" data-go="${l}" style="--c:${ZONES[NODES[l].z].c}"><i></i>${NODES[l].t}</button>`).join('')}</div>${n.f !== undefined || n.link ? `<div class="chips">${n.link ? `<a class="chip" href="${n.link[0]}">${n.link[1]}</a>` : ''}${n.f !== undefined ? fileLink(n.f) : ''}</div>` : ''}`;
  }
  box.scrollTop = 0;
}
function pick(id, open = true) { trip = null; sel = id; if (open) document.body.classList.add('open'); show(); }
function play(t, i = 0) { trip = t; stop = i; sel = t.s[i][0]; document.body.classList.add('open'); show();
  if (phone.matches) { const b = svg.querySelector('.nd.sel').getBoundingClientRect(); scrollBy({ top: b.top - innerHeight * .28, behavior: calm.matches ? 'auto' : 'smooth' }); } }
function show() { for (const b of $('#tripRow').children) b.classList.toggle('on', TRIPS[b.dataset.t] === trip); panel(); light(); }

$('#tripRow').innerHTML = TRIPS.map((t, i) => `<button class="ms" data-t="${i}">${t.n}</button>`).join('');
$('#tripRow').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { play(TRIPS[b.dataset.t]); b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } };
$('#key').innerHTML = Object.values(KIND).map(([n, c]) => `<span style="--c:${c}"><i></i>${n}</span>`).join('') + '<span id="kOff"><i class="d"></i>Not open yet</span>';
$('#files').innerHTML = FILES.map(([f, t]) => `<li><a href="${REPO}/${/\./.test(f) ? 'blob' : 'tree'}/main/${f}"><code>${f}</code></a>${t}</li>`).join('');
svg.onclick = e => { const n = e.target.closest('.nd'); if (n) pick(n.dataset.n); };
svg.onkeydown = e => { const n = e.target.closest('.nd'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(n.dataset.n); } };
box.onclick = e => {
  const g = e.target.closest('[data-go]'); if (g) return pick(g.dataset.go);
  if (e.target.id === 'dosX') { trip = null; document.body.classList.remove('open'); show(); }
  if (e.target.id === 'bk') play(trip, stop - 1);
  if (e.target.id === 'nx') { if (stop < trip.s.length - 1) play(trip, stop + 1); else { const end = sel; if (phone.matches) document.body.classList.remove('open'); pick(end, false); } }
  if (e.target.id === 'nx' || e.target.id === 'bk') $('#nx')?.focus({ preventScroll: true });
};
addEventListener('keydown', e => { if (e.key === 'Escape') { trip = null; document.body.classList.remove('open'); show(); } });
phone.addEventListener('change', draw);
panel(); draw(); go();
fetch('index.html').then(r => r.text()).then(t => {
  const m = new DOMParser().parseFromString(t, 'text/html').querySelector('meta[name="bk-game"]');
  if (/^https:/.test(m?.content || '')) { ON.friends = true; draw(); panel(); }
}).catch(() => { /* offline copy: friends stay marked as not open */ });

// ================= THE FOUR PICTURES =================
const figs = [...document.querySelectorAll('#steps canvas')], S = 1.5; // 400 x 980 map units on 600 x 1470 pixels
const SHOW = ['integumentary', 'skeletal', 'respiratory', 'digestive', 'urinary', 'circulatory', 'nervous'];
const LANE = { art: '#ff4d61', ven: '#6d8dff', pul: '#6d8dff', air: '#4fc6ff', food: '#ff9d3c', nutri: '#ff9d3c', uri: '#ffd166', nrv: '#b48cff', lym: '#2fd6c3', hrm: '#58e39b', imm: '#c6f25a', mar: '#e8e2d4' };
const steps = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return; steps.disconnect();
  try {
    const data = await (await fetch('data.json')).json(), outs = Object.values(data.outlines), routes = Object.entries(data.routes);
    $('#nOut').textContent = outs.length; $('#nRt').textContent = routes.length;
    BODY.draw(figs[0], SHOW, false); BODY.draw(figs[1], SHOW, true);
    const o = figs[2].getContext('2d'); o.scale(S, S); o.lineWidth = .9;
    for (const p of outs) if (p.d && p.g !== 'muscular') { o.strokeStyle = BODY.colors[p.g] === '#1c4668' ? '#7fe3ff' : BODY.colors[p.g] || '#fff'; o.fillStyle = o.strokeStyle + '14'; const q = new Path2D(p.d); if (p.g !== 'integumentary') o.fill(q); o.stroke(q); }
    const skin = new Path2D(data.outlines.skin.d), x = figs[3].getContext('2d'), still = document.createElement('canvas'); still.width = 600; still.height = 1470;
    const b = still.getContext('2d'); b.scale(S, S); b.lineWidth = 1.3; b.strokeStyle = 'rgba(127,227,255,.35)'; b.stroke(skin);
    const run = routes.map(([k, p], i) => { const c = LANE[k.split('_')[0]] || '#fff'; b.strokeStyle = c + '88'; b.beginPath(); p.forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](u, v)); b.stroke();
      const at = [0]; for (let j = 1; j < p.length; j++) at.push(at[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); return { p, at, c, len: at.at(-1), ph: i * .31 % 1 }; });
    let vis = true, on = 0;
    const paint = t => { x.clearRect(0, 0, 600, 1470); x.drawImage(still, 0, 0);
      for (const r of run) { x.fillStyle = r.c; const n = Math.max(1, Math.round(r.len / 90)); for (let i = 0; i < n; i++) { const s = ((t / 1000 * 45 / r.len + r.ph + i / n) % 1) * r.len; let j = 1; while (j < r.at.length - 1 && r.at[j] < s) j++; const f = (s - r.at[j - 1]) / (r.at[j] - r.at[j - 1] || 1), [a, c] = r.p[j - 1], [d, g] = r.p[j]; x.beginPath(); x.arc((a + (d - a) * f) * S, (c + (g - c) * f) * S, 3.6, 0, 7); x.fill(); } } };
    const again = t => { on = 0; paint(t); next(); }, next = () => { if (vis && !on && !calm.matches) on = requestAnimationFrame(again); };
    paint(0); new IntersectionObserver(v => { vis = v[0].isIntersecting; next(); }).observe(figs[3]);
  } catch (err) { console.warn('The step pictures could not be drawn', err); }
}, { rootMargin: '300px' });
steps.observe($('#steps'));
}
