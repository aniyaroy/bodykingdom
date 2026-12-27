"""Bakes the see-through animals and their cells: python3 bake.py [names]
For each animal: img/inside/<animal>/<layer>.webp and map.json (outlines and flow lines).
For the cells: img/inside/cells/<cell>.webp and one map.json with their labels.
Needs numpy, scipy, opencv-python-headless and pillow. A full bake takes a few minutes on 4 cores, so name the animals you changed."""
import json, os, sys, shutil
import numpy as np
from multiprocessing import Pool
from PIL import Image
import paint, animals, mammals, birds, herps, bugs, soft, cells

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'img', 'inside'); CELLS = os.path.join(OUT, 'cells', 'map.json')
FILES = {animals: 'amoeba sponge jellyfish butterfly ant frog', mammals: 'wolf fox cat raccoon otter horse cow pig hedgehog rabbit squirrel elephant macaque gorilla chimp orangutan', birds: 'chicken owl parrot raven bat',
         herps: 'gecko alligator axolotl snake turtle goldfish manta seahorse dolphin', bugs: 'grasshopper bee dragonfly ladybug spider crab mantisshrimp horseshoe', soft: 'seastar anemone flatworm earthworm snail octopus cuttlefish'}
ANIMALS = {n: getattr(m, n) for m, ns in FILES.items() for n in ns.split()}

def bake(job):
    kind, n = job
    if kind == 'cell':
        paint.K = 1; P, labels = cells.ALL[n](); Image.fromarray((cells.finish(P) * 255).astype(np.uint8)).save(f'{OUT}/cells/{n}.webp', quality=82, method=6)
        return kind, n, [list(l) for l in labels]
    paint.K = 1.6; P, flows = ANIMALS[n](); os.makedirs(f'{OUT}/{n}', exist_ok=True)
    a = np.maximum.reduce([L[..., 3] for L in P.layers.values()]); ys, xs = np.where(a > .02); m = 20
    x0, y0 = max(0, xs.min() - m), max(0, ys.min() - m); x1, y1 = min(P.w, xs.max() + m), min(P.h, ys.max() + m); q = lambda v: round(float(v) / paint.K, 1)
    for l in P.layers: P.layers[l] = P.layers[l][y0:y1, x0:x1]; P.save(l, f'{OUT}/{n}/{l}.webp', 80)
    json.dump(dict(box=[q(x0), q(y0), q(x1 - x0), q(y1 - y0)], layers=[l for l in P.order if l in P.layers and l != 'outside'], organs={k: o for k in P.keys if (o := P.outline(k))},
                         flows={k: [[[round(float(x)), round(float(y))] for x, y in paint.curve([p[:2] for p in f], False, 14)] for f in v] for k, v in flows.items() if v}), open(f'{OUT}/{n}/map.json', 'w'), separators=(',', ':'))
    return kind, n, None

if __name__ == '__main__':
    os.makedirs(f'{OUT}/cells', exist_ok=True); want = sys.argv[1:]; jobs = [('animal', n) for n in ANIMALS] + [('cell', n) for n in cells.ALL]
    if want: jobs = [j for j in jobs if j[1] in want]
    data = json.load(open(CELLS)) if os.path.exists(CELLS) else {}
    with Pool(4) as p:
        for kind, n, d in p.imap_unordered(bake, jobs):
            if d: data[n] = d
            print(n, flush=True)
    json.dump(dict(sorted(data.items())), open(CELLS, 'w'), separators=(',', ':'))
