# Body Kingdom anatomy pipeline

Source: npm package `open-anatomy-3d` 0.1.0 (models/anatomy-male.glb), CC BY 4.0
(BodyParts3D © DBCLS). Credit line must stay in the app.

1. Decompress: `gltf-transform copy anatomy-male.glb raw.glb && gltf-transform dequantize raw.glb m.glb && gltf-transform flatten m.glb male-flat.glb`
2. `project.py male-flat.glb` -> meshes.npy (world-space meshes per structure)
3. `render.py` -> img/<system>.webp (R=diffuse, G=rim, B=specular, A=coverage; tinted in the browser)
4. `outlines.py` -> outlines.json (front-view 2D outlines for clicking)
5. `routes.py` then `routes2.py` -> routes (vessel centerlines by skeletonizing masks, plus hand-placed routes)
6. `micro/bake.mjs` -> img/micro/ (tissue and cell close-ups, original 3D scenes in `micro/scenes.mjs`, not from BodyParts3D). `micro/heroes.mjs` picks the cell that is cut open in each close-up and places its organelles (`micro/organelles.glsl`). `at` and `close` there must match `at` and `cl` in `MICRO` in app.js. `VIEW=cells` bakes only the close-ups
World units: 400 x 980, x = 200 + X*560, y = 970 - Y*560 (metres, front view, +Z toward viewer).

## Inside the animals

`animals/` draws the see-through animals and their cell close-ups for `animal.html`. They are original illustrations, made from outlines in code.

- `paint.py`: turns an outline into a round, lit shape.
- `animals.py`: one function per animal, with a layer for each body system and the lines its blood, food, air and nerve signals follow.
- `cells.py`: the cell close-ups and their labels.
- `bake.py`: writes the pictures to `img/inside/` and the outlines to `inside-map.json`.

```
pip install numpy scipy opencv-python-headless pillow
cd pipeline/animals && python3 bake.py          # everything, under 2 minutes
python3 bake.py ant airtube                     # only these
```

To add an animal: draw it in `animals.py`, bake it, write its words in `inside-data.js`, and add its key to `INSIDE_READY` in `animals.js`.
