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
