# Draws the circulatory system with only the main vessels: img/circulatory.webp (heart and arteries),
# img/veins.webp, and their outlines in data.json. Run spin/bake.mjs first, it writes vessels.json.
#   python3 vessels.py vessels.json
import sys, json, os, numpy as np, cv2
from PIL import Image
from render import render, W, H, SC, S
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
raw = json.load(open(sys.argv[1]))
# map units back to the model's metres, which is what render() takes. Flipping y swaps two corners.
M = {}
for k, m in raw.items():
    p = np.array(m['pos'], float).reshape(-1, 3)
    M[k] = (np.c_[(p[:, 0] - 200) / S, (970 - p[:, 1]) / S, p[:, 2] / S], np.array(m['idx']).reshape(-1, 3)[:, [0, 2, 1]])
keys = list(M)
vein = lambda k: k.startswith(('vein', 'vena', 'jugular'))
im, own = render(keys, M, True)
veins = np.isin(own, [i for i, k in enumerate(keys) if vein(k)]).astype(np.uint8)
arts = ((own >= 0) & (veins == 0)).astype(np.uint8)
near = lambda m: cv2.dilate(m, np.ones((3, 3), np.uint8))
for name, mine, other in (('circulatory', arts, veins), ('veins', veins, arts)):
    o = im.copy(); o[..., 3] = np.where(near(mine) & ~(other & (1 - mine)) & 1, o[..., 3], 0)
    f = f'{root}/img/{name}.webp'; Image.fromarray(o, 'RGBA').save(f, quality=82, method=6); print(name, os.path.getsize(f) // 1024, 'KB')
# click outlines, a little wider than the thin vessels so they are easy to hit
D = json.load(open(f'{root}/data.json')); out = D['outlines']
LABEL = {'jugular': 'Jugular Vein', 'veins_kidney': 'Renal Vein', 'arteries_kidney': 'Renal Artery', 'carotid': 'Carotid Artery'}
for k in [k for k in out if k.startswith(('arteries_', 'veins_', 'carotid_')) and k not in M]: del out[k]
for k in keys:
    if not (k.startswith(('arteries_', 'veins_', 'carotid_', 'jugular_', 'pulmonary_'))): continue
    v, t = M[k]; m = np.zeros((H, W), np.uint8)
    p = np.c_[(200 + v[:, 0] * S) * SC, (970 - v[:, 1] * S) * SC]
    for q in p[t]: cv2.fillConvexPoly(m, np.round(q).astype(np.int32), 1)
    m = cv2.dilate(m, np.ones((3, 3), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    d = ''; area = 0
    for c in cs:
        area += cv2.contourArea(c) / SC ** 2
        d += 'M' + ' '.join(f'{x / SC:g} {y / SC:g}' for x, y in cv2.approxPolyDP(c, 1, True)[:, 0]) + 'Z'
    # the label points at the middle of the vessel itself
    ys, xs = np.nonzero(m); cy = np.median(ys) if 'arm' not in k and 'leg' not in k else np.percentile(ys, 60 if k[0] == 'a' else 45); cx = np.median(xs[np.abs(ys - cy) < 2])
    if k == 'pulmonary_vessels': out[k].update(d=d, area=round(area, 1), cx=round(cx / SC, 1), cy=round(cy / SC, 1)); continue
    base, side = k.rsplit('_', 1)
    out[k] = {'g': 'circulatory', 'label': f'{LABEL[base]} ({side.upper()})' if base in LABEL else out[k]['label'], 'd': d, 'cx': round(cx / SC, 1), 'cy': round(cy / SC, 1), 'area': round(area, 1)}
json.dump(D, open(f'{root}/data.json', 'w'), separators=(',', ':'), ensure_ascii=False)
