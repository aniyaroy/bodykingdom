# Body Kingdom anatomy pipeline

Source: npm package `open-anatomy-3d` 0.1.0 (models/anatomy-male.glb), CC BY 4.0
(BodyParts3D © DBCLS). Credit line must stay in the app.

1. Decompress: `gltf-transform copy anatomy-male.glb raw.glb && gltf-transform dequantize raw.glb m.glb && gltf-transform flatten m.glb male-flat.glb`
2. `project.py male-flat.glb` -> meshes.npy (world-space meshes per structure)
3. `render.py` -> img/<system>.webp (R=diffuse, G=rim, B=specular, A=coverage; tinted in the browser)
4. `outlines.py` -> outlines.json (front-view 2D outlines for clicking)
5. `routes.py` then `routes2.py` -> routes (vessel centerlines by skeletonizing masks, plus hand-placed routes)
   Then `separate.py` moves each arm and leg artery beside its vein, `spin/bake.mjs` writes `vessels.json` (see below), and `vessels.py vessels.json` draws `img/circulatory.webp` and `img/veins.webp` with only the main vessels, and their click outlines in `data.json`. Edit `MAIN` in `spin/bake.mjs` to add or drop a vessel
6. `micro/bake.mjs` -> img/micro/ (tissue and cell close-ups, original 3D scenes in `micro/scenes.mjs`, not from BodyParts3D). `micro/heroes.mjs` picks the cell that is cut open in each close-up and places its organelles (`micro/organelles.glsl`). `at` and `close` there must match `at` and `cl` in `MICRO` in app.js. `VIEW=cells` bakes only the close-ups
World units: 400 x 980, x = 200 + X*560, y = 970 - Y*560 (metres, front view, +Z toward viewer).

## Inside the animals

`animals/` draws the see-through animals and their cell close-ups for `animal.html`. They are original illustrations, made from outlines in code.

- `paint.py`: turns an outline into a round, lit shape.
- `kit.py`: the shared pieces, such as a backbone, a pair of lungs or a coiled gut.
- `animals.py`, `mammals.py`, `birds.py`, `herps.py`, `bugs.py`, `soft.py`: one function per animal, with a layer for each body system and the lines its blood, food, air and nerve signals follow.
- `cells.py`: the cell close-ups and their labels.
- `bake.py`: writes the pictures to `img/inside/<animal>/`, with the outlines in `map.json` beside them. The cell labels are in `img/inside/cells/map.json`.
- `catalog.mjs`: writes `worker/src/animals.json`, the list of parts the Ask server uses. Run it with `node pipeline/animals/catalog.mjs` after changing an animal's words or parts, then deploy the Ask server again.

```
pip install numpy scipy opencv-python-headless pillow
cd pipeline/animals && python3 bake.py          # everything, several minutes
python3 bake.py ant airtube                     # only these
```

To change an animal, edit its drawing and bake it, and edit its words in the `inside-*.js` files. Every drawn part needs a question (`q`) and three clues (`m`) for the games.

## The body that spins

`spin/bake.mjs` turns the same `anatomy-male.glb` into `spin-body.bin` (under 1 MB): fewer triangles, in the units of the flat map, plus a depth for every route in `data.json`. Run it again after changing `data.json`. The model has no nerves below the head and only the top of the spinal cord, so the spinal cord, the nerves and the lymph nodes are added by the script and are approximate.
