# Body Kingdom

An interactive, game-style map of the human body. Switch 13 body systems on and off, watch blood, air, food, nerve signals and hormones flow between organs, click any organ for facts, play missions, and test yourself with the Organ quest.

**Play it:** https://bodykingdom.org/

## What you can do

- **Explore 13 systems**: the 11 in the Texas grade 7 science standards (TEKS 7.13A), plus lymphatic and sensory. The list is tucked away at first. The Body systems button opens it, and the arrow on its edge closes it.
- **Only the main vessels and nerves**: arteries are red and veins are blue. The hundreds of smaller vessels in the source model are left out on purpose, to keep the map easy to read.
- **Simple look**: the site opens with a clean, flat diagram that is easy to read. The Simple button in the top bar switches to the detailed 3D body and back. Clicking, missions, the quest, the age slider and the zoom into tissues work in both looks, and the browser remembers your choice. The cell page has the same button, with flat versions of all three cells.
- **Spin the body**: drag it sideways, or press See the back. It turns in 3D, so you can click what the front hides, such as the shoulder blades, hamstrings and sciatic nerve. Blood, air and food keep flowing. Games and missions turn it to the front again.
- **Show connections** to see how the systems trade oxygen, food, signals and hormones.
- **Missions** follow the body through one event, stop by stop: Eat pizza, Sprint, Catch a cold, Drink water, Fall asleep, Cut a finger, Candy rush, Get scared, Hold your breath, Break a bone and Growth spurt.
- **Mystery of the day**: the body does something, and you guess what is happening. Clues light up the organs one at a time, and you type a guess or ask for choices. Fewer clues earn more stars. There is one mystery a day (30 in all, in `mysteries.js`), and you can go back and play the last 6 days.
- **Mystery organs**: "Who am I?" Read a clue and click the organ. Five organs in a round, and fewer clues earn more stars and points. After two wrong answers or extra clues, four choices appear (23 organs, in `organ-mysteries.js`).
- **Points and levels**: every game gives points for playing, and three times as many for a right answer (less in Mystery organs when you use extra clues). Ten right answers make a level (30 plays if every answer is wrong), and there are 52 levels to climb, from an amoeba past 50 animals to a human. Each animal has a photo and facts about its brain and body. The numbers are in `game-rules.js`, the animals in `animals.js`.
- **Inside an animal** (`animal.html`): click an animal you have reached and look inside it. The skin wipes away, organs can be clicked and compared with yours, blood, food, air and nerve signals move, and you can zoom into the cells and follow short missions. All 51 animals before the human have one (the human is the body map). Each has its own Organ quest and Mystery organs, which give the same points as on the body, and its own Ask box. You get there from the level button at the top of the body map. The words are in the `inside-*.js` files and the pictures come from `pipeline/animals/`. Link straight to one with `animal.html#ant`.
- **Friends** (needs the server in [`game-server/`](game-server/README.md)): sign in with Google, add friends by code, see their animal, streak and points, and challenge them to the same mystery organs.
- **Ask the body anything**: type what happens ("I get stung by a bee") and an AI builds a mission for it on the map. To try it on your own computer with your Claude subscription, run `node local/serve.mjs` (see [`local/`](local/README.md)). For the public site, it needs the small server in [`worker/`](worker/README.md). Without either one, the Ask bar uses the built-in missions.
- **Classroom** (`classroom.html`): 15 worksheets, 5 each at DOK 1, 2 and 3. In **student mode** a worksheet opens beside the live body, with buttons that jump to the right place and live readings to record. In **teacher mode** the same worksheets come with answer keys, scoring notes, TEKS codes, print buttons and links to share. Questions are in `worksheets.js` and answers in `worksheet-keys.js`. After changing a card, a mission or a worksheet, run `node local/check-worksheets.mjs`. Answers students type stay in their browser. Teacher mode has no password, and the keys are public in this repository.
- **Age slider**: make the body younger or older, from newborn to 90. Proportions, height, heart rate and breathing change, growth plates glow in children, and a card explains what is different at each stage.
- **Zoom to tissues and cells**: point at any organ and keep zooming in. The map opens the organ's tissue, then its cells, with labels, facts and a scale bar. In each cells view one cell is cut open to show its organelles, and each organelle links to the cell page. There are 19 kinds of tissue, from villi to rods and cones.
- **Inside a cell** (`cell.html`): a 3D animal cell, plant cell and cancer cell, cut open, with a switch between them. The cancer cell also shows the tumor cells, blood vessel and killer T cell around it. Turn it, zoom in, click the parts, read how to spot each one in a quiz, follow four missions for each kind (make a protein, how cancer starts, a cold virus breaks in, make sugar from sunlight, wilt and recover and more) and play the Organelle quest. Link straight to a cell or a part with `cell.html#mitochondria`, `cell.html#plant`, `cell.html#cancer` or `cell.html#plant-mitochondria`. "Normal vs cancer cell" puts a healthy cell next to the cancer cell and walks through the differences.
- **Music and sounds**: calm thumb piano music, a sound for each body system (the heart beats, the stomach gurgles), notes that climb as you zoom in, and happy sounds for right answers, points and new levels. The speaker button in the top bar turns music and effects on or off. All of it is made in code by `sound.js`, so there are no audio files.
- **Home screen app**: phones and computers can install the site. It gets its own icon, opens full screen and works offline, except Ask and Friends. `manifest.webmanifest` holds the name and icons (made by `pipeline/icon/icon.py`), `sw.js` keeps the offline copy, and `install.js` and `install.css` hold the install offer and the room for notches. The network always comes first, so updates show up as before. A new page needs the same head tags, `install.css` last, `install.js`, and its name in `PAGES` in `sw.js`. The Android and iPhone apps around the site are in `android/` and `ios/`.
- **Help** (`help.html`, behind the ? button): a numbered tour of the map, what to try first, and the Texas list. **Our story** (`story.html`) tells how the game was made, in drawings from `story.js`.
- **Ryan's Universe** (`universe/`): a 3D space game by Ryan, who was inspired by this one. The Saturn in the menu of the help pages and a button in Our story lead there. Its ask box uses the same server in `worker/`. The files are the game's own, except `site.js`, `site.css` and parts of `index.html`, so to update it copy the newer files over and keep those three. If `data.js` or `stage.js` changed, run `node pipeline/space/catalog.mjs` and deploy the worker.
- **Privacy** (`privacy.html`): what is saved, why, for how long, and who to contact. Update it whenever that changes
- **How it works** (`architecture.html`): a clickable diagram of every part of the project and what travels between them, with journeys that follow a question or a click from stop to stop. The parts, lines and journeys are lists at the top of `architecture.js`. **Credits** (`credits.html`) names every source, and says which parts have none yet.
- **Organ quest**: 10 questions, click the answer on the body, and build a streak.

## Run it locally

It is a plain static site with no build step:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How the anatomy was made

The organ shapes come from real 3D anatomy. They were projected to a 2D front view and rendered into one shaded layer per system. Clickable outlines and flow routes were then traced from those layers. The scripts are in [`pipeline/`](pipeline/). When you spin the body, `spin.js` draws the same 3D anatomy from `spin-body.bin` (made by `pipeline/spin/bake.mjs`), which loads only on the first spin.

The simple cells are in `cell-simple.js`. The simple body is hand-placed in `simple.js` on the same map, so its organs sit roughly where the real ones do. Shapes and sizes are simplified.

The cell is different: its shapes are generated in the browser by `cell-model.js`, so it needs no model files. It is drawn by hand from textbook descriptions and is not to scale.

## Credits and licenses

- Anatomy: **BodyParts3D © The Database Center for Life Science (DBCLS)**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Obtained via the [`open-anatomy-3d`](https://www.npmjs.com/package/open-anatomy-3d) package. The images in `img/` and the shapes in `data.json` are adapted from it and stay under CC BY 4.0.
- Tissue and cell close-ups in `img/micro/` are original illustrations, rendered from the scenes in `pipeline/micro/`. Colors are added and sizes are approximate.
- Animal photos in `img/animals/` come from [iNaturalist open data](https://github.com/inaturalist/inaturalist-open-data). They are cropped, and each stays under its own license (CC0, CC BY 4.0 or CC BY-SA 4.0). The photographer, license and link are in `animals.js` and under each photo in the game. The amoeba is an original drawing.
- Nerve cell counts: [Wikipedia's list of animals by number of neurons](https://en.wikipedia.org/wiki/List_of_animals_by_number_of_neurons).
- Facts are based on OpenStax *Anatomy and Physiology 2e*. The book is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Its pictures are not used here. Access for free at https://openstax.org/books/anatomy-and-physiology-2e/pages/1-introduction.
- Heights for the age slider: [CDC growth charts](https://www.cdc.gov/growthcharts/cdc-charts.htm).
- Not checked against a source yet: the mystery clues and the animal facts other than nerve cell counts.
- 3D drawing: [three.js](https://threejs.org) r184, MIT License, bundled in `vendor/three/`.
- Cancer cell facts: the [National Cancer Institute](https://www.cancer.gov/about-cancer/understanding/what-is-cancer) and the [American Cancer Society](https://www.cancer.org/cancer/understanding-cancer.html).
- Cell counts and sizes: OpenStax chapter 3 and the [BioNumbers](https://bionumbers.hms.harvard.edu) database.
- Planet maps and heights in `universe/`: the full list is `CREDITS` in `universe/data.js`, also shown in the game's Logbook. It has its own copy of three.js, also under the MIT License.
- Code: MIT License (see `LICENSE`).
