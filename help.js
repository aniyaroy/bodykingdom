// help.html: the tour of the map and the list of body systems.
{
const $ = s => document.querySelector(s);
// The picture is img/help-map.webp, 1440 x 860. Take a new one when the map changes, and move the numbers: x, y in percent.
const TOUR = [
  [26, 85.5, 'Body systems', 'Click Body systems to open this list of all 13. Click a name to look at one system by itself. The eye switches a system on or off. The arrow on the edge tucks the list away.'],
  [47, 28, 'The body', 'Drag it sideways to spin it around, or press See the back. Scroll or pinch to zoom, then drag to move. Click any organ to open its card. Zoom far enough from the front and you reach tissue, then cells.'],
  [1.6, 95, 'Show connections', 'See how the systems trade oxygen, food, signals and hormones.'],
  [30, 9.3, 'Age', 'Slide from newborn to 90 and watch the body change.'],
  [39, 85.5, 'Mystery of the day', 'The body is doing something. Read the clues and guess what. There is a new one every day.'],
  [50.4, 85.5, 'Mystery organs', '"Who am I?" Read a clue, then click the organ. Stuck? You get four choices.'],
  [59.8, 85.5, 'Organ quest', 'Ten questions. Answer by clicking the body, and keep your streak alive.'],
  [74.8, 85.5, 'Missions', 'Follow one event through the body, such as eating pizza, sprinting or getting scared. Slide sideways for more.'],
  [23.7, 95, 'Ask the body', 'Type anything that can happen to a body. AI turns it into a mission on the map.'],
  [65, 9.3, 'Your level', 'Every game earns points. Click here to see the 52 animals you climb past, from amoeba to human, to look inside the ones you have reached, and to find your friends.'],
  [71.6, 9.3, 'Help', 'Brings you back here, to our story and to the credits.'],
  [76.2, 5.2, 'Body or cell', 'Switch to a 3D cell that you can turn and open up.'],
  [79.8, 9.3, 'Class', '15 worksheets that you answer by using the body. Teachers get the answer keys. On a small screen, look for Classroom in the row of missions.'],
  [84.5, 9.3, 'Simple look', 'On when you arrive. Turn it off to see the detailed body.'],
  [89.5, 9.3, 'Sound', 'Turn the music and the sound effects on or off.'],
  [94.8, 9.3, 'Speed', 'Pause the flows, or run them three times as fast.'],
  [97.4, 81.6, 'Zoom buttons', 'Zoom in, zoom out, or show the whole body again.'],
];
let at = 1;
const shot = $('#shot'), tip = $('#tip');
shot.insertAdjacentHTML('beforeend', TOUR.map(([x, y, n], i) => `<button style="left:${x}%;top:${y}%" data-i="${i}" aria-label="${i + 1}: ${n}">${i + 1}</button>`).join(''));
function show(i) {
  at = (i + TOUR.length) % TOUR.length; const [, , n, t] = TOUR[at];
  tip.innerHTML = `<div class="hd">${at + 1} of ${TOUR.length}</div><h2>${n}</h2><p>${t}</p><div class="nav"><button class="btn" data-d="-1">Back</button><button class="btn pri" data-d="1">Next</button></div>`;
  for (const b of shot.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.i === at);
}
shot.onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
tip.onclick = e => { const d = e.target.dataset.d; if (d) { show(at + +d); tip.querySelector(`[data-d="${d}"]`).focus({ preventScroll: true }); } };
show(at);

// name, color, in the Texas list, what it does, icon (the same words and icons as SYS in app.js)
const SYSTEMS = [
 ["Circulatory","#ff4d61",1,"Heart and blood vessels deliver oxygen, food and hormones to every cell, and carry waste away.","<path d=\"M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z\"/>"],
 ["Respiratory","#4fc6ff",1,"Lungs pull in oxygen and push out carbon dioxide, about 20,000 breaths a day.","<path d=\"M12 4v8M12 12c-1 0-2 1-3 1M12 12c1 0 2 1 3 1M9 8c-3 0-5 4-5 8 0 2 1 3 2.5 3S9 17 9 15V8zM15 8c3 0 5 4 5 8 0 2-1 3-2.5 3S15 17 15 15V8z\"/>"],
 ["Digestive","#ff9d3c",1,"Breaks food into nutrients small enough to pass into the blood.","<path d=\"M9 3v4c0 2 1 3 3 3h2a4 4 0 0 1 0 8h-1c-2 0-3 1-3 3\"/><path d=\"M14 10c3 0 4 2 4 4\"/>"],
 ["Nervous","#b48cff",1,"Brain, spinal cord and nerves send fast electrical signals to control the body.","<circle cx=\"12\" cy=\"7\" r=\"3.5\"/><path d=\"M12 10.5V21M12 14l-5 4M12 14l5 4M12 18l-3 3M12 18l3 3\"/>"],
 ["Sensory","#e6f0ff",0,"Eyes, tongue, ears, nose and skin turn the outside world into nerve signals.","<path d=\"M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>"],
 ["Endocrine","#58e39b",1,"Glands release hormones, slow chemical messages that travel in the blood.","<path d=\"M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z\"/><circle cx=\"10.5\" cy=\"13\" r=\"1\"/><circle cx=\"13.5\" cy=\"15.5\" r=\"1\"/>"],
 ["Immune","#c6f25a",1,"White blood cells, spleen and thymus find and destroy germs.","<path d=\"M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z\"/><path d=\"M9 12l2 2 4-4\"/>"],
 ["Lymphatic","#2fd6c3",0,"Lymph vessels and nodes drain extra fluid and carry immune cells back to the blood.","<circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"9\" r=\"2\"/><circle cx=\"9\" cy=\"18\" r=\"2\"/><path d=\"M7.5 7.5l.8 8.6M8 6.5l8 2M10.7 17l6-6.5\"/>"],
 ["Urinary","#ffd166",1,"Kidneys filter the blood and make urine; the bladder stores it.","<path d=\"M8 4c-3 0-4 3-4 6s1 6 4 6c2 0 2-2 2-3s-1-1-1-3 1-2 1-3-0-3-2-3zM16 4c3 0 4 3 4 6s-1 6-4 6c-2 0-2-2-2-3s1-1 1-3-1-2-1-3 0-3 2-3z\"/><path d=\"M10 13l2 5 2-5\"/>"],
 ["Skeletal","#e8e2d4",1,"206 bones hold you up, protect organs and make new blood cells in the marrow.","<path d=\"M7 4a2 2 0 0 0-1 3.7L16.3 18a2 2 0 1 0 3 .7 2 2 0 1 0-.7-3L8.3 5.4A2 2 0 1 0 7 4z\"/>"],
 ["Muscular","#f0806a",1,"More than 600 muscles pull on bones to move you, and keep your heart beating.","<path d=\"M5 15c0-5 3-9 7-10 1 2 0 4-2 5 3 0 6 1 8 4 1 2 0 5-3 5H8c-2 0-3-2-3-4z\"/>"],
 ["Integumentary","#d7ae86",1,"Skin, hair and nails protect you, sense touch and control temperature.","<path d=\"M3 9c3-2 6-2 9 0s6 2 9 0M3 14c3-2 6-2 9 0s6 2 9 0M3 19c3-2 6-2 9 0s6 2 9 0\"/>"],
 ["Reproductive","#ff7ac8",1,"Makes the cells and hormones that allow new life, and drives growth in puberty.","<circle cx=\"9\" cy=\"12\" r=\"4.5\"/><circle cx=\"15\" cy=\"12\" r=\"4.5\"/>"]
];
$('#tx').innerHTML = SYSTEMS.map(([n, c, tx, job, ic]) => `<li style="--c:${c}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></i><span><b>${n} <em${tx ? '' : ' class="plus"'}>${tx ? 'TX' : 'Added'}</em></b>${job}</span></li>`).join('');
}
