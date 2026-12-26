"""Bakes the see-through animals and their cells: python3 bake.py [names]
Writes img/inside/<animal>/<layer>.webp, img/inside/cells/<cell>.webp and inside-map.json (outlines, flow lines, cell labels).
Needs numpy, scipy, opencv-python-headless and pillow. A full bake takes about a minute on 4 cores."""
import json, os, sys, shutil
import numpy as np
from multiprocessing import Pool
from PIL import Image
import paint, animals, cells

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'img', 'inside'); MAP = os.path.join(ROOT, 'inside-map.json')
ANIMALS = ['amoeba', 'sponge', 'jellyfish', 'butterfly', 'ant', 'frog']

def bake(job):
    kind, n = job
    if kind == 'cell':
        paint.K = 1; P, labels = cells.ALL[n](); Image.fromarray((cells.finish(P) * 255).astype(np.uint8)).save(f'{OUT}/cells/{n}.webp', quality=82, method=6)
        return kind, n, [list(l) for l in labels]
    paint.K = 1.6; P, flows = getattr(animals, n)(); os.makedirs(f'{OUT}/{n}', exist_ok=True)
    a = np.maximum.reduce([L[..., 3] for L in P.layers.values()]); ys, xs = np.where(a > .02); m = 20
    x0, y0 = max(0, xs.min() - m), max(0, ys.min() - m); x1, y1 = min(P.w, xs.max() + m), min(P.h, ys.max() + m); q = lambda v: round(float(v) / paint.K, 1)
    for l in P.layers: P.layers[l] = P.layers[l][y0:y1, x0:x1]; P.save(l, f'{OUT}/{n}/{l}.webp', 82)
    return kind, n, dict(box=[q(x0), q(y0), q(x1 - x0), q(y1 - y0)], layers=[l for l in P.order if l in P.layers and l != 'outside'], organs={k: o for k in P.keys if (o := P.outline(k))},
                         flows={k: [[[round(float(x)), round(float(y))] for x, y in paint.curve([p[:2] for p in f], False, 14)] for f in v] for k, v in flows.items() if v})

if __name__ == '__main__':
    os.makedirs(f'{OUT}/cells', exist_ok=True); want = sys.argv[1:]; jobs = [('animal', n) for n in ANIMALS] + [('cell', n) for n in cells.ALL]
    if want: jobs = [j for j in jobs if j[1] in want]
    data = json.load(open(MAP)) if os.path.exists(MAP) else {'animals': {}, 'cells': {}}
    with Pool(4) as p:
        for kind, n, d in p.imap_unordered(bake, jobs): data[kind + 's'][n] = d; print(n, flush=True)
    data = {k: dict(sorted(v.items())) for k, v in data.items()}; json.dump(data, open(MAP, 'w'), separators=(',', ':'))
