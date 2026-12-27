"""Shared parts for the animals with a backbone. A Frame maps places in a body (u from chest to hip, v from back to belly)
to the picture, so one layout of organs fits a mouse-sized hedgehog and an elephant alike. mammals.py, birds.py and so on use it."""
from animals import *
import cv2

FUR = dict()
def L2(a, b, t): return np.array(a, float) * (1 - t) + np.array(b, float) * t
def along(p, t):  # the point a share t of the way down a line
    p = np.array(p, float)[:, :2]; d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; return np.array([np.interp(t * d[-1], d, p[:, i]) for i in (0, 1)])

class Frame:
    def __init__(self, top, bottom): self.t, self.b = curve(top, False, 4), curve(bottom, False, 4)
    def __call__(self, u, v): return tuple(L2(along(self.t, u), along(self.b, u), v))
    def h(self, u): return float(np.hypot(*(along(self.t, u) - along(self.b, u))))
    def pts(self, q): return [self(*p[:2]) + tuple(p[2:]) for p in q]
    def blob(self, q): return curve(self.pts(q), True, 4)
    def poly(self): return np.r_[self.t, self.b[::-1]]

class Head:  # a runs from the back of the skull (0) to the nose (1), b is up; both in head lengths
    def __init__(self, at, L, ang=0, face=-1): self.o, self.L, self.a, self.f = np.array(at, float), L, np.radians(ang), face
    def __call__(self, a, b):
        x, y = a * self.L * self.f, -b * self.L; c, s = np.cos(self.a * self.f), np.sin(self.a * self.f); return (self.o[0] + x * c - y * s, self.o[1] + x * s + y * c)
    def pts(self, q): return [self(*p[:2]) + tuple(p[2:]) for p in q]
    def blob(self, q): return curve(self.pts(q), True, 4)

def join(P, shapes, s=9):
    """One smooth silhouette from many shapes: the corners where they meet are rounded off."""
    m = np.maximum.reduce([P.mask(q) for q in shapes]); b = blur(m, s * K); return np.maximum(np.clip((b - .5) * s * K * .9 + .5, 0, 1), m).astype(np.float32)

def fur(col, belly=None, frame=None, streak=1, spots=None, seed=3, ang=.25, scale=1):
    """Color of a coat: short streaks of light and dark, and a paler belly."""
    c1 = hexc(col); r = noise(1400, 1800, 7, seed, 2); r = cv2.resize(r, (int(1800 * 5 * scale), 1400), interpolation=cv2.INTER_LINEAR)[:, :1800] if streak else r
    M = cv2.getRotationMatrix2D((900, 700), np.degrees(-ang), 1.2); r = cv2.warpAffine(r, M, (1800, 1400), borderMode=cv2.BORDER_REFLECT)
    big = noise(1400, 1800, 160, seed + 1)
    def tex(x, y):
        xi, yi = np.clip(x.astype(int), 0, 1799), np.clip(y.astype(int), 0, 1399); c = np.broadcast_to(c1, x.shape + (3,)).copy()
        if belly: q = y - np.interp(x, *frame); k = (np.clip(q / 60, 0, 1) * np.clip((150 - q) / 60, 0, 1))[..., None]; c = c * (1 - k) + hexc(belly) * k
        if spots: c = spots(x, y, c)
        return c * (1 + .34 * r[yi, xi] + .22 * big[yi, xi])[..., None]
    return tex

def coil(F, box, rows=4, w=None):
    """Small intestine: rows of soft waves that fill a part of the frame (u0, u1, v0, v1)."""
    u0, u1, v0, v1 = box; q = []; pitch = (v1 - v0) / rows; n = 9
    for i in range(rows):
        us = np.linspace(u0, u1, n)
        for j in (range(n) if i % 2 == 0 else range(n)[::-1]): q.append((us[j], v0 + pitch * (i + .5) + pitch * .2 * np.sin(j * 1.7)))
    return F.pts([(u, v, (w or pitch * .84) * F.h(u)) for u, v in q])

def bone(P, pts, w, key='bones', far=0):
    q = [(x, y, w * (1.45 if i in (0, len(pts) - 1) else 1)) for i, (x, y) in enumerate([p[:2] for p in pts])]
    a, b = q[0], q[-1]; m = L2(a[:2], b[:2], .5); q = [a, (*L2(a[:2], m, .5), w), (*m, w * .85), (*L2(m, b[:2], .5), w), b] if len(q) == 2 else q
    P.add('skeletal', key, tube(q), BONE if not far else '#8f979f', gloss=.6, shadow=.35)

def spine(P, line, w=16, n=30, ends=(1, 1), key='bones', spike=0, side=-1):
    line = curve([p[:2] for p in line], False, 3)
    for i in range(n):
        t = i / (n - 1); x, y = along(line, t); x2, y2 = along(line, min(1, t + .01)); x1, y1 = along(line, max(0, t - .01)); an = np.degrees(np.arctan2(y2 - y1, x2 - x1)); k = w * (ends[0] + (ends[1] - ends[0]) * t)
        L = np.hypot(*np.diff(line, axis=0).T).sum() / n
        if spike: nx, ny = np.sin(np.radians(an)), -np.cos(np.radians(an)); h = spike(t) if callable(spike) else spike; P.add('skeletal', key, tube([(x, y, k * .7), (x + nx * h + (x2 - x1) * .4, y + ny * h, k * .35)]), BONE, gloss=.4, shadow=.2)
        P.add('skeletal', key, oval(x, y, L * .43, k * .62, an), BONE, gloss=.6, shadow=.3)

def ribs(P, F, u0=.1, u1=.52, n=11, w=6, v0=.09, v1=.84, lean=.1, key='bones', back=.0):
    for i in range(n):
        t = i / (n - 1); u = u0 + (u1 - u0) * t; d = v1 - .34 * max(0, t - .55) / .45 * 1.1
        P.add('skeletal', key, tube(F.pts([(u, v0, w), (u + lean * .55, v0 + (d - v0) * .3, w * .95), (u + lean * .6, v0 + (d - v0) * .7, w * .9), (u + lean * .1, d, w * .7)])), BONE, alpha=.8, gloss=.4, shadow=.2)

def guts(P, F, o):
    """The soft organs of a mammal seen from its left side. o changes or removes parts for one animal."""
    H = F.h(.5); dg = 'digestive'; g = lambda k, d: o.get(k, d)
    if g('windpipe', 1): P.add('respiratory', 'windpipe', tube([p + (H * .055,) for p in o['throat']] + F.pts([(.06, .42, H * .06), (.2, .42, H * .055)])), '#6cc4f2', lines=max(5, H * .03), linedir=(1, .2), gloss=.8)
    P.add('respiratory', 'lungs', F.blob(g('lungs', [(.07, .5), (.13, .28), (.24, .15), (.38, .13), (.5, .17), (.48, .33), (.4, .55), (.33, .74), (.24, .76), (.13, .68)])), '#5ab2ea', bump=3, grain=16, gloss=.6, core='#86d0f7', alpha=.86)
    P.add('respiratory', 'diaphragm', tube(F.pts([(.53, .13, H * .02), (.44, .4, H * .028), (.38, .66, H * .028), (.4, .93, H * .02)])), '#d9707c', lines=5, linedir=(.3, 1))
    P.add(dg, 'gullet', tube([p + (H * .045,) for p in o['gulp']] + F.pts([(.08, .34, H * .045), (.25, .33, H * .045), (.42, .36, H * .045), (.53, .42, H * .05)])), '#f2b45c')
    if 'colon' in o: P.add(dg, 'colon', tube(F.pts([(u, v, w * H) for u, v, w in o['colon']])), '#b8763c', bump=2.2, grain=16, gloss=.7)
    else: P.add(dg, 'colon', tube(F.pts([(.66, .66, H * .1), (.62, .42, H * .1), (.72, .33, H * .1), (.84, .34, H * .09), (.95, .33, H * .08), (1.0, .3, H * .06)])), '#b8763c', bump=1.6, grain=14)
    if 'cecum' in o: P.add(dg, 'cecum', tube(F.pts([(u, v, w * H) for u, v, w in o['cecum']])), '#c98a48', bump=2.4, grain=18, gloss=.8)
    P.add(dg, 'gut', tube(coil(F, g('gut', (.57, .9, .48, .95)), g('rows', 4), g('gutw', None))), '#f0a650', gloss=.9, bump=.8)
    P.add('excretory', 'kidneys', F.blob([(u * g('kid', 1) + .68, v * g('kid', 1) + .2) for u, v in [(-.055, 0), (-.03, -.075), (.03, -.075), (.055, 0), (.03, .07), (0, .035), (-.03, .07)]]), '#a8483c', gloss=1)
    P.add('excretory', 'bladder', tube(F.pts([(.69, .23, H * .018), (.8, .36, H * .018), (.915, .62, H * .02)])), '#e0c257'); P.add('excretory', 'bladder', oval(*F(.93, .7), H * .075, H * .085, 20), '#f2e27a', alpha=.8, gloss=1.2, rim='#ffffff')
    P.add(dg, 'pancreas', tube(F.pts([(.56, .47, H * .05), (.63, .43, H * .06), (.7, .46, H * .035)])), '#f6cf8a', bump=3, grain=8)
    if 'stomachs' in o:
        for k, q, c in o['stomachs']: P.add(dg, k, F.blob(q), c, bump=1.6, grain=22, gloss=.8)
    else: P.add(dg, 'stomach', F.blob(g('stomach', [(.52, .4), (.57, .33), (.64, .4), (.66, .5), (.62, .66), (.55, .78), (.5, .74), (.53, .6)])), '#ec9a47', bump=1, grain=18, gloss=.8, core='#f5b264')
    if g('spleen', 1): P.add('circulatory', 'spleen', F.blob(g('spl', [(.63, .3), (.67, .33), (.68, .5), (.66, .64), (.635, .52)])), '#8f1f3c', gloss=1)
    P.add(dg, 'liver', F.blob(g('liver', [(.475, .25), (.53, .3), (.54, .5), (.53, .72), (.49, .9), (.43, .88), (.405, .7), (.43, .48)])), '#9c4a30', gloss=.9, bump=.8)
    if g('gall', 1): P.add(dg, 'gallbladder', oval(*F(.515, .77), H * .035, H * .05, 20), '#3fae62', gloss=1.6)
    x, y = F(*g('heart', (.235, .66))); r = H * g('hr', .135); C = 'circulatory'
    P.add(C, 'heart', curve([(x - r * .8, y - r * .5), (x, y - r * .9), (x + r * .9, y - r * .55), (x + r * .95, y + r * .2), (x + r * .45, y + r * 1.15), (x - r * .4, y + r * .8), (x - r * .95, y + r * .15)]), '#c93a55', gloss=1, bump=.8, core='#e35a6e')
    P.add(C, 'heart', oval(x - r * .5, y - r * .7, r * .5, r * .38, -20), '#6f86e8', gloss=1); P.add(C, 'heart', oval(x + r * .55, y - r * .7, r * .45, r * .36, 20), '#f0626c', gloss=1)
    return (x, y, r)

def pipes(P, F, heart, neck, legs, tail=None, w=1.0, extra=()):
    """Main arteries (red), veins (blue), spinal cord, nerves, and the lines the lights follow."""
    x, y, r = heart; H = F.h(.5); a = H * .034 * w; C = 'circulatory'
    ao = [(x + r * .1, y - r * .6), (x + r * .15, y - r * 1.5)] + [F(u, .2) for u in (.3, .45, .6, .78, .9)]; hd = [(x, y - r * 1.4)] + neck
    P.add(C, 'vessels', [tube([(q[0], q[1], a * (1.25 - .7 * i / len(ao))) for i, q in enumerate(ao)]), tube([(q[0], q[1], a * .75) for q in hd])], RED, gloss=.7)
    vc = [(x - r * .4, y - r * .5)] + [F(u, v) for u, v in ((.34, .52), (.46, .36), (.62, .27), (.78, .27), (.9, .28))]
    P.add(C, 'vessels', [tube([(q[0], q[1], a * (1.05 - .5 * i / len(vc))) for i, q in enumerate(vc)]), tube([(q[0] + a * 1.4, q[1] + a * 1.2, a * .6) for q in hd])], '#5f8dff', gloss=.6)
    fl = dict(blood=[ao, hd, vc[::-1]], food=[], air=[], nerve=[]); q0 = [F(u, .065) for u in (.02, .25, .5, .75, .98)]; cord_ = neck[::-1][:1] + [L2(neck[len(neck) // 2], F(.02, .06), .55)] + q0
    for i, l in enumerate(legs):
        root = F(.12, .32) if i == 0 else F(.9, .24); s = root if i else (x, y - r); L = [s] + [p[:2] for p in l[1:]]
        P.add(C, 'vessels', tube([(q[0], q[1], a * (.62 - .4 * j / len(L))) for j, q in enumerate(L)]), RED, gloss=.6); P.add(C, 'vessels', tube([(q[0] + a * 1.1, q[1] + 2, a * (.5 - .3 * j / len(L))) for j, q in enumerate(L)]), '#5f8dff', gloss=.6)
        nv = [q0[1] if i == 0 else q0[-2]] + [(p[0] - a * 1.2, p[1]) for p in l[1:]]; P.add('nervous', 'cord', tube([(q[0], q[1], a * (.5 - .32 * j / len(nv))) for j, q in enumerate(nv)]), '#b99af5', shadow=.25)
        fl['blood'].append(ao[:2] + L[1:] if i == 0 else ao + L[1:]); fl['nerve'].append(cord_[:3 if i == 0 else 6] + nv[1:])
    return fl, cord_

class Axis:
    """A body seen from above: points along its middle, each with half its width. u runs from front to back, v from side (-1) to side (1)."""
    def __init__(self, p): self.p = curve(p, False, 3); d = np.r_[0, np.cumsum(np.hypot(*np.diff(self.p[:, :2], axis=0).T))]; self.d = d / d[-1]; self.L = d[-1]
    def at(self, u): return np.array([np.interp(u, self.d, self.p[:, i]) for i in range(3)])
    def ang(self, u): a, b = self.at(max(0, u - .01)), self.at(min(1, u + .01)); return np.arctan2(b[1] - a[1], b[0] - a[0])
    def __call__(self, u, v=0): x, y, w = self.at(np.clip(u, 0, 1)); a = self.ang(np.clip(u, 0, 1)); e = (u - np.clip(u, 0, 1)) * self.L; return (x - np.sin(a) * w * v + np.cos(a) * e, y + np.cos(a) * w * v + np.sin(a) * e)
    def pts(self, q): return [self(*p[:2]) + tuple(p[2:]) for p in q]
    def blob(self, q): return curve(self.pts(q), True, 4)
    def tube(self, q, k=1): return tube([self(u, v) + (w * k,) for u, v, w in q])
    def poly(self): us = np.linspace(0, 1, 90); return np.array([self(u, -1) for u in us] + [self(u, 1) for u in us[::-1]])

def scales(P, m, col, dark, size=16, seed=1, layer='outside', key=None, spots=None, bump=.8, k=.55, R=70, gloss=.45):
    """A skin of small scales, with an optional pattern."""
    c1, c2 = hexc(col), hexc(dark); big = noise(1500, 1900, 90, seed)
    def tex(x, y):
        a = (x / size + (np.floor(y / size * 1.15) % 2) * .5) % 1 - .5; b = (y / size * 1.15) % 1 - .5; e = np.clip((np.maximum(np.abs(a), np.abs(b)) - .34) * 6, 0, 1)[..., None]
        c = np.broadcast_to(c1, x.shape + (3,)) * (1 + .5 * big[np.clip(y.astype(int), 0, 1499), np.clip(x.astype(int), 0, 1899)])[..., None]
        if spots: c = spots(x, y, c)
        return c * (1 - e * k) + c2 * e * k
    return P.add(layer, key, m, col, tex=tex, R=R, bump=bump, grain=size, gloss=gloss, shadow=0)

def dirs(f): return lambda x, y, c: (lambda k: c * (1 - k[0]) + hexc(k[1]) * k[0])(((lambda z: z[..., None])(f[0](x, y)), f[1]))
def seen(P, m, col='#8fdcff', R=26): P.glass('glass', m, col, R=R)
def stomachlike(P, key, q, c, layer='digestive', **k): P.add(layer, key, q, c, **(dict(bump=1.2, grain=18, gloss=.8) | k))
def heartat(P, x, y, r, layer='circulatory', two=1):
    P.add(layer, 'heart', oval(x, y, r, r * 1.15, 12), '#c93a55', gloss=1, bump=.8, core='#e35a6e'); P.add(layer, 'heart', oval(x - r * .55, y - r * .85, r * .55, r * .45), '#6f86e8', gloss=1)
    if two: P.add(layer, 'heart', oval(x + r * .55, y - r * .85, r * .5, r * .42), '#f0626c', gloss=1)
def vessels(P, reds, blues, w, key='vessels', cr=RED, cb='#5f8dff'):
    f = lambda ls, k: [tube([(p[0], p[1], w * k * (1 - .6 * i / max(1, len(l) - 1))) for i, p in enumerate(l)]) for l in ls]
    if reds: P.add('circulatory', key, f(reds, 1), cr, gloss=.7)
    if blues: P.add('circulatory', key, f(blues, .85), cb, gloss=.7)
def eyeat(P, x, y, r, iris, slit=0, layer='sensory', white='#e9f6f3', rot=0):
    P.add(layer, 'eye', oval(x, y, r * 1.3, r * 1.3), white, gloss=1.3); P.add(layer, 'eye', oval(x, y, r, r), iris, gloss=1.6, shadow=0); P.add(layer, None, oval(x, y, r * (.22 if slit else .45), r * (.8 if slit else .45), rot), '#060405', gloss=1.4, shadow=0)
SOFT = ['far', 'glass', 'muscular', 'skeletal', 'fat', 'excretory', 'digestive', 'reproductive', 'respiratory', 'circulatory', 'nervous', 'glands', 'sensory', 'outside']
