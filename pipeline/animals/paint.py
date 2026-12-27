"""Paints organs and cells from simple outlines, with light, shine and shadow as if they were solid.

A shape is a list of points. curve() makes it smooth, tube() turns a line into a pipe.
Picture.add() inflates the shape (the farther from its edge, the higher), lights it from the
upper left and paints it on a layer. Shapes that share a key become one clickable organ.
"""
import cv2, numpy as np
from scipy.ndimage import distance_transform_edt as edt

S = 2  # masks are drawn this many times larger, for smooth edges
rng = np.random.default_rng(7)

def hexc(c):
    if not isinstance(c, str): return np.array(c, np.float32)
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)

def curve(p, closed=True, step=7):
    """Smooth line through the points (Catmull-Rom). Extra numbers per point, such as a width, are smoothed too."""
    p = np.array(p, float); n = len(p); out = []
    at = (lambda i: p[i % n]) if closed else (lambda i: p[min(max(i, 0), n - 1)])
    for i in range(n if closed else n - 1):
        a, b, c, e = at(i - 1), at(i), at(i + 1), at(i + 2); k = max(1, int(np.hypot(*(c - b)[:2]) / step))
        for j in range(k):
            t = j / k; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3))
    if not closed: out.append(p[-1])
    return np.array(out)

def oval(cx, cy, rx, ry, rot=0, wob=0, n=14, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rng
    a = np.arange(n) * 2 * np.pi / n; k = 1 + wob * r.uniform(-1, 1, n)
    x, y = np.cos(a) * rx * k, np.sin(a) * ry * k; c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot))
    return curve(np.c_[cx + x * c - y * s, cy + x * s + y * c], step=4)

def flip(p, cx): q = np.array(p, float).copy(); q[:, 0] = 2 * cx - q[:, 0]; return q

class Tube:  # a line with a width at each point
    def __init__(self, p, w=None, smooth=True):
        p = [tuple(q) + ((w,) if len(q) == 2 else ()) for q in p]; self.p = curve(p, False, 3) if smooth else np.array(p, float)
def tube(p, w=None): return Tube(p, w)

def noise(h, w, scale, seed=0, octaves=3):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1
    for o in range(octaves):
        s = max(2, scale / 2 ** o); g = r.random((int(h / s) + 3, int(w / s) + 3)).astype(np.float32)
        out += amp * (cv2.resize(g, (int(g.shape[1] * s) + 1, int(g.shape[0] * s) + 1), interpolation=cv2.INTER_CUBIC)[:h, :w] - .5); amp *= .5
    return out

blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), max(.3, s))

K = 1  # pictures are baked this many times larger than the numbers in animals.py
px = lambda v: int(v * K)
dist = lambda m: edt(m > .5) / K  # how far inside a mask each spot is

class Picture:
    def __init__(self, w, h, order=()):
        self.where = {}; self.w, self.h, self.layers, self.keys, self.order = px(w), px(h), {}, {}, list(order)
    def layer(self, n):
        if n not in self.layers:
            self.layers[n] = np.zeros((self.h, self.w, 4), np.float32)
            if n not in self.order: self.order.append(n)
        return self.layers[n]
    def mask(self, shapes):
        if not isinstance(shapes, list) or (shapes and not isinstance(shapes[0], (Tube, np.ndarray))): shapes = [np.array(shapes, float) if not isinstance(shapes, Tube) else shapes]
        lo = np.floor(np.min([(s.p[:, :2] - s.p[:, 2:].max() if isinstance(s, Tube) else s).min(0) for s in shapes], 0) * K).astype(int) - 3
        hi = np.ceil(np.max([(s.p[:, :2] + s.p[:, 2:].max() if isinstance(s, Tube) else s).max(0) for s in shapes], 0) * K).astype(int) + 3
        (x0, y0), (x1, y1) = np.clip(lo, 0, (self.w - 1, self.h - 1)), np.clip(hi, 1, (self.w, self.h)); x1, y1 = max(x1, x0 + 1), max(y1, y0 + 1); self.bb = (y0, y1, x0, x1); full = np.zeros((self.h, self.w), np.float32)
        m = np.zeros(((y1 - y0) * S, (x1 - x0) * S), np.uint8); o = np.array([x0, y0]) / K
        for s in shapes:
            if isinstance(s, Tube):
                q = s.p
                for a, b in zip(q[:-1], q[1:]): cv2.line(m, tuple(np.int32((a[:2] - o) * S * K * 16)), tuple(np.int32((b[:2] - o) * S * K * 16)), 255, max(1, int(round((a[2] + b[2]) / 2 * S * K))), cv2.LINE_AA, 4)
            else: cv2.fillPoly(m, [np.int32((s - o) * S * K * 16)], 255, cv2.LINE_AA, 4)
        full[y0:y1, x0:x1] = cv2.resize(m, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; return full
    def add(self, layer, key, shapes, color, R=None, bump=0, grain=14, gloss=.5, alpha=1, rim='#bfe6ff', rimk=.35, shadow=.45, tex=None,
            lines=0, linedir=(1, 0), core=None, edge=None, clip=None, flat=0, seed=1, cut=None):
        """R: how round the edge is. bump, grain: rough surface. lines: stripes this far apart across linedir (muscle).
        core: color of the middle. edge: color of a thin outline. clip, cut: masks to stay inside or outside of. tex(x, y): colors."""
        L = self.layer(layer); self.bb = (0, self.h, 0, self.w); m = shapes if isinstance(shapes, np.ndarray) and shapes.shape == (self.h, self.w) else self.mask(shapes); b = self.bb
        if clip is not None: m = m * clip
        if cut is not None: m = m * (1 - cut)
        R, bump, grain, lines = (R or 0) * K, bump * K, grain * K, lines * K
        if key:
            self.where[key] = layer
            if key not in self.keys: self.keys[key] = np.zeros_like(m)
            k = self.keys[key][b[0]:b[1], b[2]:b[3]]; np.maximum(k, m[b[0]:b[1], b[2]:b[3]], out=k)
        ys, xs = np.where(m[b[0]:b[1], b[2]:b[3]] > .01); ys, xs = ys + b[0], xs + b[2]
        if not len(ys): return m
        pad = px(26); y0, y1, x0, x1 = max(0, ys.min() - pad), min(self.h, ys.max() + pad), max(0, xs.min() - pad), min(self.w, xs.max() + pad)
        mm = m[y0:y1, x0:x1]; h_, w_ = mm.shape; d = edt(np.pad(mm > .5, 1, mode='edge'))[1:-1, 1:-1].astype(np.float32)
        R = R or max(3, d.max()); t = np.minimum(d / R, 1); h = R * np.sqrt(np.maximum(0, 1 - (1 - t) ** 2)); h = blur(h, max(.8, R * .09))
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        if bump: h = h + bump * noise(h_, w_, grain, seed)
        if lines: h = h + .16 * lines * np.sin((gx * linedir[0] + gy * linedir[1]) * 2 * np.pi / lines + 2 * noise(h_, w_, 60 * K, seed + 5))
        ny, nx = np.gradient(h); k = 1 - flat; nx, ny = -nx * k, -ny * k; nz = 1 / np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx * nz, ny * nz
        lit = np.clip(nx * -.46 + ny * -.62 + nz * .64, -1, 1); dif = np.clip(lit * .75 + .3, 0, 1.1)
        base = np.broadcast_to(hexc(color), (h_, w_, 3)).copy() if tex is None else tex(gx / K, gy / K).astype(np.float32)
        if core is not None: c = np.clip(t, 0, 1)[..., None] ** 1.5; base = base * (1 - c) + hexc(core) * c
        if bump: base *= (1 + .22 * noise(h_, w_, grain * 2, seed + 9))[..., None]
        dark = base ** 1.35 * np.array([.30, .26, .42], np.float32)
        col = dark + (base * 1.12 - dark) * dif[..., None]
        spec = np.clip(nx * -.26 + ny * -.36 + nz * .9, 0, 1) ** 60 * gloss; col += spec[..., None]
        col += hexc(rim) * (((1 - nz) ** 2) * rimk * np.clip(.6 + nx * .5 + ny * .5, 0, 1))[..., None]
        if edge is not None: e = np.clip(1 - np.abs(d / K - 1.6) / 1.8, 0, 1)[..., None] * .85; col = col * (1 - e) + hexc(edge) * e
        a = mm * alpha
        if isinstance(alpha, float) and alpha < .95: a = np.clip(a + mm * (1 - nz) * .55 + mm * spec * .6, 0, 1)
        Lc = L[y0:y1, x0:x1]
        if shadow:
            s = blur(cv2.warpAffine(mm, np.float32([[1, 0, 3 * K], [0, 1, 5 * K]]), (w_, h_), borderMode=cv2.BORDER_REPLICATE), 6 * K) * shadow * min(1, a.max()); Lc[..., :3] *= (1 - s)[..., None]
        Lc[..., :3] = Lc[..., :3] * (1 - a[..., None]) + np.clip(col, 0, 1.4) * a[..., None]; Lc[..., 3] = Lc[..., 3] * (1 - a) + a
        return m
    def glow(self, layer, shapes, color, s=10, k=.6):
        L = self.layer(layer); g = (blur(self.mask(shapes), s * K) * k)[..., None]; L[..., :3] += hexc(color) * g; L[..., 3:] = np.maximum(L[..., 3:], g * .8)
    def glass(self, layer, m, color='#7fd8ff', R=26):
        """See-through body: a bright rim and a faint fill, like the human outline on the map."""
        L = self.layer(layer); d = dist(m).astype(np.float32); t = np.minimum(d / R, 1); rim = (1 - t) ** 2.4 * m; line = np.clip(1 - np.abs(d - 1.5) / 1.7, 0, 1) * m
        a = np.clip(.07 * m + .42 * rim + .6 * line, 0, 1); c = hexc(color) * (.75 + .5 * line[..., None])
        L[..., :3] = L[..., :3] * (1 - a[..., None]) + c * a[..., None]; L[..., 3] = L[..., 3] * (1 - a) + a
    def soften(self, layer, s, k=1):  # out of focus, and darker
        L = self.layers[layer]; self.layers[layer] = blur(L, s * K) * np.array([k, k, k, 1], np.float32)
    def save(self, layer, path, q=84):
        from PIL import Image
        L = np.clip(self.layers[layer], 0, 1); a = L[..., 3:]; rgb = np.where(a > .002, L[..., :3] / np.maximum(a, .002), 0)
        Image.fromarray((np.clip(np.concatenate([rgb, a], 2), 0, 1) * 255).astype(np.uint8)).save(path, quality=q, alpha_quality=80, method=6)
    def flat(self, bg):
        out = bg.copy()
        for n in self.order:
            if n not in self.layers: continue
            L = self.layers[n]; out = out * (1 - L[..., 3:]) + L[..., :3]
        return out
    def outline(self, key, eps=.8):
        """Outline of one organ as an SVG path, with its middle, box and area."""
        m = (self.keys[key] > .4).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        cs, _ = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); d = ''
        if not cs: return print('nothing visible of', key)
        for c in cs:
            if cv2.contourArea(c) < 14 * K * K: continue
            c = cv2.approxPolyDP(c, eps * K, True)[:, 0] / K; d += 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in c) + 'Z'
        ys, xs = np.where(m); big = max(cs, key=cv2.contourArea); dt = np.zeros_like(m); cv2.drawContours(dt, [big], -1, 1, -1); dt = dt * m
        y, x = np.unravel_index(np.argmax(cv2.distanceTransform(np.pad(dt, 1), cv2.DIST_L2, 5)), (self.h + 2, self.w + 2))
        return dict(d=d, at=[int(x / K), int(y / K)], box=[int(v / K) for v in (xs.min(), ys.min(), xs.max(), ys.max())], area=int(m.sum() / K / K), on=self.where.get(key, ''))
