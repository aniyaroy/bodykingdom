// Lists on credits.html. The animal photos come straight from animals.js, so a new animal is credited here by itself.
{
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NCSA = '<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>';
// name, address, what we used it for, terms
const SOURCES = [
  ['Anatomy and Physiology 2e, OpenStax', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/1-introduction', 'The main reference for organs, body systems, missions, tissues and organelles, and for the age slider. By J. Gordon Betts and co-authors, Rice University. Access for free at openstax.org. None of its pictures are used.', NCSA],
  ['Texas science standards (TEKS)', 'https://tea.texas.gov/system/files/science-grade-7_0.pdf', 'Which body systems a seventh grader learns (7.13A) and which cell parts an eighth grader learns (8.13A). They carry the TX mark.', 'State standards'],
  ['CDC growth charts', 'https://www.cdc.gov/growthcharts/cdc-charts.htm', 'Average heights of children for the age slider, rounded.', 'US government'],
  ['National Cancer Institute', 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer', 'What cancer is and how a cancer cell differs from a healthy one.', 'US government'],
  ['American Cancer Society', 'https://www.cancer.org/cancer/understanding-cancer.html', 'The cancer cell, how tumors grow and how treatment helps.', 'Used as a reference'],
  ['Molecular Biology of the Cell', 'https://www.ncbi.nlm.nih.gov/books/NBK26882/', 'How cells get energy from sugar, step by step. Read on the NCBI Bookshelf.', 'Used as a reference'],
  ['BioNumbers, Harvard', 'https://bionumbers.hms.harvard.edu', 'Counts and sizes of things inside cells.', 'Used as a reference'],
  ['Wikipedia: animals by number of neurons', 'https://en.wikipedia.org/wiki/List_of_animals_by_number_of_neurons', 'Nerve cell counts on the animal cards.', '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>'],
  ['Biology 2e, OpenStax', 'https://openstax.org/books/biology-2e/pages/28-1-phylum-porifera', 'How a sponge is built and how it feeds, for the animal explorer. Facts only, no text or pictures.', 'Used as a reference'],
  ['UC Museum of Paleontology, Berkeley', 'https://ucmp.berkeley.edu/cnidaria/scyphozoa.html', 'The parts of a jellyfish.', 'Used as a reference'],
  ['Jellyfish nerve nets, eLife', 'https://elifesciences.org/articles/50084', 'How a moon jelly sends the signal for a swim stroke.', 'Open research article'],
  ['Ant eyes, Scientific Reports', 'https://www.nature.com/articles/s41598-018-23652-4', 'The small lenses in an ant eye.', 'Open research article'],
  ['Wikipedia', 'https://en.wikipedia.org/wiki/Insect_physiology', 'Insect organs, and the pages on the amoeba, stinging cells, ants, frogs, the monarch butterfly, American alligator, elephants, sea otter, axolotl, great horned owl, box turtles, cuttlefish, earthworms, garden snail and manta rays.', 'Used as a reference'],
  ['Horseshoe crab anatomy, Maryland DNR', 'https://dnr.maryland.gov/ccs/Pages/horseshoecrab-anatomy.aspx', 'Eyes, gills and legs of a horseshoe crab.', 'Used as a reference'],
  ['National Geographic', 'https://www.nationalgeographic.com/science/article/the-mantis-shrimp-has-the-worlds-fastest-punch', 'How fast a mantis shrimp punches, and how its spring works.', 'Used as a reference'],
  ['Nine things about seahorses, The Conversation', 'https://theconversation.com/nine-things-you-dont-know-about-seahorses-165650', 'Fins, eyes, tail and young of a seahorse.', 'Used as a reference'],
  ['Space maps and heights in Ryan\'s Universe', 'universe/', 'Planet pictures and mountain heights from NASA, USGS and others. The full list, with every name and license, is at the end of the Logbook in the game. Some pictures are from <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (colors adjusted).', 'Public domain and <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>'],
  ['Hedgehog hibernation, Wildlife Online', 'https://www.wildlifeonline.me.uk/animals/article/european-hedgehog-hibernation', 'Heartbeat and body heat of a sleeping hedgehog.', 'Used as a reference'],
];
const LIC = { 'CC0': ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], 'CC-BY': ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], 'CC-BY-SA': ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'] };
$('#src').innerHTML = SOURCES.map(([n, u, t, l]) => `<li><a href="${u}"><b>${n}</b></a><p>${t}</p><span>${l}</span></li>`).join('');
$('#zoo').innerHTML = ANIMALS.map((a, i) => a.photo ? `<li><i style="background-position:${i % 8 / 7 * 100}% ${Math.floor(i / 8) / 6 * 100}%"></i><span><b>${esc(a.n)}</b><a href="https://www.inaturalist.org/photos/${a.photo}">${esc(a.by)}</a>, <a href="${LIC[a.lic][1]}">${LIC[a.lic][0]}</a></span></li>` : '').join('');

// The body at the top, with a line from each label to the part it talks about (data-to is in percent of the body).
const who = $('#who'), cv = who.querySelector('canvas'), svg = who.querySelector('svg');
function lines() {
  const w = who.getBoundingClientRect(), c = cv.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${w.width} ${w.height}`);
  svg.innerHTML = [...who.querySelectorAll('a')].map(a => { const r = a.getBoundingClientRect(), [x, y] = a.dataset.to.split(',').map(v => v / 100), left = r.left < c.left + c.width / 2, X = c.left - w.left + x * c.width, Y = c.top - w.top + y * c.height;
    return `<line x1="${(left ? r.right : r.left) - w.left}" y1="${r.top - w.top + r.height / 2}" x2="${X}" y2="${Y}"/><circle cx="${X}" cy="${Y}" r="4" fill="${a.style.getPropertyValue('--c')}"/>`; }).join('');
}
const watch = new ResizeObserver(lines); watch.observe(who);
BODY.draw(cv, ['integumentary', 'skeletal', 'respiratory', 'digestive', 'urinary', 'reproductive', 'circulatory', 'nervous', 'sensory'], true).catch(() => { /* the labels still work without the picture */ });
}
