# In the arms and legs, moves each artery route beside its vein so the two can be told apart.
# (In the traced routes one often hides the other.) Changes data.json; safe to run again.
import json, os, numpy as np
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data.json')
D = json.load(open(f)); R = D['routes']; GAP = 5.5
def walk(p, n=300):
    p = np.array(p, float); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    p = np.c_[np.interp(np.linspace(0, l[-1], n), l, p[:, 0]), np.interp(np.linspace(0, l[-1], n), l, p[:, 1])]
    k = np.hanning(17); k /= k.sum(); q = np.pad(p, ((8, 8), (0, 0)), 'edge')
    q = np.c_[np.convolve(q[:, 0], k, 'valid'), np.convolve(q[:, 1], k, 'valid')]; q[0], q[-1] = p[0], p[-1]; return q
for limb, lo, hi in (('hand', 215, 260), ('foot', 440, 490)):
    for s, m in (('l', 1), ('r', -1)):
        a, v = walk(R[f'art_{limb}_{s}']), walk(R[f'ven_{limb}_{s}'][::-1])
        d = np.gradient(v, axis=0); d /= np.hypot(*d.T)[:, None] + 1e-9
        beside = v + np.c_[-d[:, 1], d[:, 0]] * GAP * m  # toward the middle of the body
        out = []
        for p in a:
            far = abs(p[0] - 200) > 60 if limb == 'hand' else True
            t = np.clip((p[1] - lo) / (hi - lo), 0, 1) * far; t = t * t * (3 - 2 * t)
            out.append(p * (1 - t) + beside[np.argmin(np.abs(v[:, 1] - p[1]) + 1e3 * (abs(v[:, 0] - 200) < 60) * (limb == 'hand'))] * t)
        R[f'art_{limb}_{s}'] = [[round(float(c), 1) for c in p] for p in out[::2] + out[-1:]]
json.dump(D, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
