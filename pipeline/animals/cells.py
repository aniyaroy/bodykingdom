"""Cell close-ups for the see-through animals, 1600 x 1000. Each returns the picture and its labels: (name, x, y, text)."""
from paint import *
W, H = 1600, 1000

def scene(top, bottom, seed=1, order=()):
    P = Picture(W, H, ['far', 'back', 'mid', 'front', *order]); y = np.linspace(0, 1, H)[:, None, None]; bg = hexc(top) * (1 - y) + hexc(bottom) * y
    P.bg = np.clip(np.broadcast_to(bg, (H, W, 3)) * (1 + .45 * noise(H, W, 260, seed))[..., None], 0, 1).astype(np.float32); P.r = np.random.default_rng(seed); return P

def cell(P, layer, shape, color, nuc=None, ncol='#5d3aa6', specks=0, speck='#f3e0a8', key=None, R=None, **k):
    """A cell with a nucleus and a few organelles."""
    opt = dict(bump=1.6, grain=16, gloss=.6); opt.update(k); m = P.add(layer, key, shape, color, R=R, **opt); d = edt(m > .5)
    ys, xs = np.where(d > 12)
    for i in range(specks if len(ys) else 0):
        j = P.r.integers(len(ys)); q = P.r.uniform(3, 6); P.add(layer, None, oval(xs[j], ys[j], q * P.r.uniform(1, 2), q, P.r.uniform(0, 180)), speck, shadow=.2)
    if nuc: x, y, a, b = nuc[:4]; P.add(layer, None, oval(x, y, a, b, nuc[4] if len(nuc) > 4 else 0, .05), ncol, bump=1.6, grain=9, core='#8a63d8', gloss=.8); P.add(layer, None, oval(x - a * .2, y + b * .1, a * .27, a * .25), '#3d2280', shadow=.1)
    return m

def rowcells(P, layer, x0, x1, n, top, bot, color, nucy=.68, hair=0, seed=2, specks=5, alt=None, hairc='#ffd9a0', speck='#ffe2a0'):
    """A row of tall cells side by side, like the lining of a gut. hair: length of the tiny fingers on top."""
    r = np.random.default_rng(seed); xs = np.linspace(x0, x1, n + 1) + np.r_[0, r.uniform(-6, 6, n - 1), 0]; out = []
    for i in range(n):
        a, b = xs[i] + 2, xs[i + 1] - 2; t0, t1 = top(a), top(b); b0, b1 = bot(a), bot(b); w = b - a; mx = (a + b) / 2; c = alt[1] if alt and i % alt[0] == alt[0] // 2 else color
        if hair:
            P.add(layer, None, [tube([(x, top(x) + 6, 3.4), (x + r.uniform(-2, 2), top(x) - hair * r.uniform(.85, 1.08), 2.6)]) for x in np.arange(a + 3, b - 1, 5.2)], hairc, shadow=.2, gloss=.6)
        q = np.array([(a, t0 + 9), (a + w * .2, t0 + 1), (mx, (t0 + t1) / 2 - 3), (b - w * .2, t1 + 1), (b, t1 + 9), (b + 1, (t1 + b1) / 2), (b, b1 - 9), (mx, (b0 + b1) / 2), (a, b0 - 9), (a - 1, (t0 + b0) / 2)])
        ny = (t0 + t1) / 2 + ((b0 + b1) / 2 - (t0 + t1) / 2) * (nucy + r.uniform(-.05, .05)); s = min(w * .3, 30)
        cell(P, layer, curve(q), c, (mx, ny, s, s * 1.25), specks=specks, R=min(34, w * .45), speck=speck); out.append((mx, (t0 + t1) / 2, ny, (b0 + b1) / 2))
    return out

def finish(P, dim=1.0):
    im = P.flat(P.bg); g = blur(np.clip(im - .72, 0, 1), 14); im = im + g * .55
    y, x = np.mgrid[0:H, 0:W]; v = 1 - .42 * np.clip(np.hypot((x - W / 2) / (W * .62), (y - H / 2) / (H * .68)) - .45, 0, 1); return np.clip(im * v[..., None] * dim, 0, 1)

def specksof(P, n, col, rad, layer='far', alpha=.7):
    for i in range(n): q = P.r.uniform(*rad); P.add(layer, None, oval(P.r.uniform(0, W), P.r.uniform(0, H), q, q * P.r.uniform(.6, 1), P.r.uniform(0, 180), .15), col, alpha=alpha, shadow=0)

# ---------------- amoeba
def foodbubble():
    P = scene('#16483f', '#0a2226', 3); specksof(P, 90, '#5f9a86', (12, 46)); P.soften('far', 5, .7)
    P.add('back', None, oval(790, 510, 400, 372, 0, .02), '#f0d9a0', alpha=.34, gloss=1, R=150, rim='#fff4d0', rimk=1.2); P.add('back', None, tube(oval(790, 510, 400, 372, 0, .02, seed=1), 15), '#f5d58e', alpha=.9, gloss=1)
    sh = curve([(545, 430), (600, 350), (720, 335), (850, 380), (965, 470), (1030, 575), (1010, 640), (930, 650), (800, 610), (700, 640), (600, 600), (545, 520)])
    a = P.mask(sh); hair = []
    for x, y in sh[::3]:
        u, v = x - 780, y - 500; L = np.hypot(u, v); hair.append(tube([(x, y, 3), (x + u / L * 26 + 6, y + v / L * 26, 1.5)]))
    P.add('mid', None, hair, '#cfe6a0', shadow=0); P.add('mid', None, sh, '#9fc25c', bump=4, grain=18, alpha=.93, core='#c4dc7c')
    P.add('mid', None, oval(770, 480, 70, 42, 25), '#6a9440', bump=2, gloss=.8); P.add('mid', None, oval(920, 575, 30, 28), '#d8efb0', gloss=1); P.add('mid', None, oval(630, 450, 27, 26), '#d8efb0', gloss=1)
    for i in range(34): t = P.r.uniform(0, 6.28); q = P.r.uniform(.55, .9); P.add('mid', None, oval(790 + np.cos(t) * 390 * q, 510 + np.sin(t) * 360 * q, P.r.uniform(6, 20), P.r.uniform(5, 13), P.r.uniform(0, 180), .25), '#b9cf6d', bump=1, shadow=.2)
    for t in np.arange(0, 6.28, .62):
        x, y = 790 + np.cos(t) * 455, 510 + np.sin(t) * 425; P.add('front', None, oval(x, y, 40, 38, 0, .06), '#e8609a', gloss=1, bump=1, core='#ff93bf')
        for k in range(5): P.add('front', None, oval(790 + np.cos(t + P.r.uniform(-.07, .07)) * (380 - k * 22), 510 + np.sin(t + P.r.uniform(-.07, .07)) * (350 - k * 20), 5, 5), '#ffa8cc', shadow=0)
    for x, y, a in [(150, 220, 30), (1430, 260, -40), (1460, 760, 20), (140, 800, -30)]:
        P.add('front', None, oval(x, y, 82, 38, a), '#e8704a', gloss=.9, bump=1); P.add('front', None, oval(x, y, 68, 27, a), '#b8442c', lines=17, linedir=(np.cos(np.radians(a)), np.sin(np.radians(a))), shadow=0)
    return P, [('Food bubble', 520, 245, 'A bubble of water and prey pinched off from the skin of the amoeba'), ('Prey', 780, 420, 'A smaller single-celled swimmer that got surrounded'), ('Lysosome', 1136, 232, 'A small sac that empties digestive juice into the bubble'), ('Mitochondria', 1450, 770, 'Turn the food into energy the cell can use')]

# ---------------- sponge
def collar():
    P = scene('#0d3f5c', '#061a2e', 5); specksof(P, 26, '#3a8fa8', (16, 34)); P.soften('far', 7, .6)
    base = lambda x: 930 - 150 * np.sin(np.pi * x / W); P.add('back', None, curve([(-60, 1100), (-60, 880), (300, 770), (800, 725), (1300, 770), (1660, 880), (1660, 1100)]), '#c9813d', bump=4, grain=26, core='#dc9a55')
    for i in range(9): # back row
        x = 60 + i * 185; y = base(x) - 150; P.add('back', None, tube([(x, y, 12), (x + 26, y - 130, 8), (x - 16, y - 260, 5)]), '#9fe6dc', alpha=.8); P.add('back', None, oval(x, y + 20, 62, 82), '#2f9c93', bump=2)
    P.soften('back', 3.2, .72)
    for i, x in enumerate(np.linspace(150, 1450, 6)):
        y = base(x) - 145; a = (x - 800) / 800 * 16
        w = [(x + a * 1.2 + 34 * np.sin(t * 7 + i * 1.3) * t ** .6, y - 60 - 400 * t, 9 - 5 * t) for t in np.linspace(0, 1, 9)]; P.add('mid', None, tube(w), '#d9fff6', gloss=1)
        n = 15
        for k in range(n):  # the collar: a ring of thin fingers
            t = -1 + 2 * k / (n - 1); P.add('mid', None, tube([(x + t * 46, y - 62, 5), (x + t * 66 + a * .7, y - 150 + 12 * (1 - t * t), 4.4), (x + t * 80 + a, y - 235 + 18 * (1 - t * t), 3.4)]), '#7fe9da', gloss=.9, shadow=.15)
        P.add('mid', None, tube([(x - 73 + a * .85, y - 196, 4), (x + a * .85, y - 180, 4), (x + 73 + a * .85, y - 196, 4)]), '#bffaf0', shadow=0, alpha=.7)
        cell(P, 'mid', oval(x, y + 22, 82, 100, 0, .03), '#36b3a6', (x + 6, y + 48, 32, 31), specks=9, speck='#ffb27a', core='#5ed3c4')
        for k in range(4): P.add('front', None, oval(x + P.r.uniform(-95, 95), y - P.r.uniform(80, 240), 13, 7, P.r.uniform(0, 180)), '#ffd166', gloss=1)
        P.add('front', None, oval(x - 34, y - 8, 16, 14), '#ffe3a0', alpha=.6); P.add('front', None, oval(x - 34, y - 8, 9, 5, 30), '#e0a92f')
    return P, [('Whip', 938, 330, 'One long flagellum per cell. All of them together pump the water'), ('Collar', 648, 470, 'A ring of tiny fingers that catches food from the water'), ('Bacteria', 1100, 480, 'Food small enough for one cell to swallow'), ('Nucleus', 1196, 740, 'Holds the DNA'), ('Collar cell', 330, 640, 'Its science name is choanocyte')]

def spongewall():
    P = scene('#0c3a5a', '#7a4520', 8); specksof(P, 30, '#4da0c4', (4, 12))
    top = lambda x: 215 + 16 * np.sin(x / 190); bot = lambda x: 850 + 14 * np.sin(x / 150 + 1)
    jelly = curve([(-60, 230), (400, 235), (800, 218), (1200, 230), (1660, 225), (1660, 860), (800, 860), (-60, 860)]); P.add('back', None, jelly, '#d99a55', R=400, bump=5, grain=60, gloss=.25, alpha=.95, core='#e6b06d')
    for i in range(60): x, y = P.r.uniform(0, W), P.r.uniform(280, 800); a = P.r.uniform(-.3, .3); P.add('back', None, tube([(x - 70, y - 70 * a, 2), (x, y + 6, 3), (x + 70, y + 70 * a, 2)]), '#f4d4a0', alpha=.5, shadow=0)
    pore = P.mask(tube([(760, 120, 110), (775, 300, 74), (765, 560, 70), (775, 960, 100)])); P.add('mid', None, tube([(760, 170, 178), (775, 300, 128), (765, 560, 120), (775, 900, 160)]), '#f0a24a', bump=1.6, gloss=.8, cut=pore); P.add('back', None, pore, '#123f63', R=30, gloss=.2, shadow=0)
    for i, x in enumerate(range(-40, 1700, 160)):
        if 620 < x < 920: continue
        for f, s in ((top, 1), (bot, -1)): y = f(x); cell(P, 'mid', curve([(x - 84, y), (x - 40, y - 12), (x, y - 26 * s - 4), (x + 40, y - 12), (x + 84, y), (x + 50, y + 17), (x, y + 24 * s + 6), (x - 50, y + 17)]), '#e8b25c', (x, y, 24, 13), gloss=.8)
    def spike(x, y, a, L, w=26):
        for q in (a, a + 120, a + 240): c, s = np.cos(np.radians(q)), np.sin(np.radians(q)); P.add('mid', None, tube([(x, y, w), (x + c * L * .5, y + s * L * .5, w * .7), (x + c * L, y + s * L, 3)]), '#e9f3ff', gloss=1.6, rimk=.9)
    spike(330, 470, 20, 190); spike(1130, 640, 75, 180); spike(1400, 400, 40, 160)
    for x, y in [(520, 690), (1050, 400), (160, 720), (1420, 690)]: cell(P, 'front', oval(x, y, 92, 62, P.r.uniform(-20, 20), .3, 11, seed=int(x)), '#a37be0', (x, y, 27, 24), specks=9, speck='#ffd166')
    cell(P, 'front', curve([(215, 420), (250, 370), (330, 372), (360, 420), (330, 462), (250, 465)]), '#7cc7ee', (285, 418, 22, 20), alpha=.93)
    for y in range(60, 960, 95): P.add('front', None, oval(770 + P.r.uniform(-20, 20), y, 11, 7, 40), '#ffd166', gloss=1)
    return P, [('Pore cell', 700, 420, 'A tube-shaped cell. It can close to stop the water'), ('Skin cell', 1185, 222, 'Flat cells cover the outside and line the canals'), ('Wandering cell', 1050, 400, 'Carries food around and can turn into any other kind of cell'), ('Glassy spike', 1130, 640, 'A spicule. It holds the sponge up and makes it a bad snack'), ('Spike maker', 285, 420, 'A cell that builds a spicule'), ('Jelly', 560, 560, 'The filling between the two layers')]

# ---------------- jellyfish
def sting():
    P = scene('#123a70', '#0a1430', 9); specksof(P, 26, '#7a9fe0', (6, 24)); P.soften('far', 6, .7)
    top = lambda x: 520 + 10 * np.sin(x / 130)
    P.add('back', None, curve([(-60, 900), (400, 880), (900, 895), (1660, 880), (1660, 1100), (-60, 1100)]), '#a8d4f5', alpha=.5, R=80, bump=3, grain=40)
    xs = [(-30, 0), (130, 0), (300, 1), (480, 0), (660, 2), (850, 0), (1040, 1), (1230, 0), (1400, 1), (1570, 0)]
    for x, k in xs:
        if k == 0: cell(P, 'mid', curve([(x - 84, 545), (x - 45, 525), (x + 45, 525), (x + 84, 545), (x + 80, 740), (x + 62, 905), (x, 920), (x - 62, 905), (x - 80, 740)]), '#d58fd6', (x, 800, 32, 38), specks=6)
    for x, k in xs:
        if not k: continue
        cell(P, 'mid', curve([(x - 92, 560), (x - 50, 512), (x + 50, 512), (x + 92, 560), (x + 106, 720), (x + 72, 900), (x, 925), (x - 72, 900), (x - 106, 720)]), '#5aa9ea', (x + 6, 868, 40, 26), core='#8cc8f7', alpha=.92)
        P.add('mid', None, tube([(x + 58, 530, 8), (x + 66, 480, 6), (x + 70, 430, 3)]), '#ffe07a', gloss=1)
        c = oval(x, 685, 70, 128); P.add('mid', None, c, '#fff0c8', alpha=.6, gloss=1.4, rim='#ffffff', rimk=1); P.add('mid', None, tube(oval(x, 685, 70, 128), 9), '#ffd98a', gloss=1)
        if k == 1:
            P.add('mid', None, tube([(x, 575, 15), (x, 640, 18), (x, 700, 10)]), '#ff8a5c', gloss=1)
            t = np.linspace(0, 1, 70); P.add('front', None, tube(np.c_[x + np.sin(t * 44) * 48 * np.sin(np.pi * (.15 + .75 * t)), 640 + t * 145, np.full(70, 6)]), '#ff6d4a', gloss=1)
            for s in (-1, 1): P.add('front', None, tube([(x, 610, 5), (x + s * 14, 640, 3)]), '#ffe3b0')
            P.add('mid', None, oval(x, 556, 36, 13), '#ffc45c', gloss=1)
        else:
            P.add('front', None, tube([(x, 640, 22), (x, 560, 22), (x, 470, 20), (x + 4, 400, 13), (x + 26, 290, 9), (x - 20, 190, 8), (x + 32, 90, 6), (x + 10, -20, 5)]), '#ff6d4a', gloss=1)
            for y in range(400, 500, 24):
                for s in (-1, 1): P.add('front', None, tube([(x, y, 7), (x + s * 34, y + 22, 2)]), '#ffe3b0', gloss=1)
            P.add('front', None, tube([(x - 40, 552, 12), (x - 84, 480, 9), (x - 60, 438, 7)]), '#ffc45c', gloss=1)
    return P, [('Loaded stinger', 300, 690, 'A capsule under high pressure with a coiled thread inside'), ('Trigger hair', 1109, 440, 'One touch with the right smell sets it off'), ('Fired', 664, 420, 'The barbed thread shoots out and brings venom'), ('Coiled thread', 1400, 720, 'Hollow, and folded inside out until it fires'), ('Skin cell', 850, 720, 'Ordinary cells in between')]

def jelly():
    P = scene('#173c74', '#0c1a3c', 12); specksof(P, 20, '#8fb8f0', (5, 18), alpha=.5); P.soften('far', 5, .7)
    P.add('back', None, curve([(-60, 250), (800, 235), (1660, 250), (1660, 740), (800, 755), (-60, 740)]), '#9ccbf5', R=300, alpha=.5, bump=2, grain=90, gloss=.5)
    for i in range(120): x, y = P.r.uniform(-40, W), P.r.uniform(270, 720); a = P.r.uniform(-.9, .9); P.add('back', None, tube([(x - 90, y - 90 * a, 2), (x, y + P.r.uniform(-12, 12), 3), (x + 90, y + 90 * a, 2)]), '#d7ecff', alpha=.45, shadow=0)
    for x in range(-20, 1700, 150): cell(P, 'mid', curve([(x - 73, 215), (x, 190), (x + 73, 215), (x + 72, 262), (x, 276), (x - 72, 262)]), '#c58fe0', (x, 234, 26, 17))
    rowcells(P, 'mid', -30, 1640, 15, lambda x: 735, lambda x: 885, '#f0a45a', .45, specks=6)
    P.add('front', None, [tube([(x, 905, 24), (x + 160, 899, 24), (x + 330, 905, 22)]) for x in range(-60, 1640, 345)], '#e0605c', lines=15, linedir=(1, 0), gloss=.8, bump=.5)
    for x in range(130, 1660, 300):  # little whips on the lining cells reach into the canal
        P.add('front', None, tube([(x, 742, 6), (x + 14, 690, 4), (x - 6, 640, 3)]), '#ffe0b0')
    for x, y in [(330, 480), (820, 560), (1220, 420)]: cell(P, 'mid', oval(x, y, 64, 34, P.r.uniform(-20, 20), .35, 10, seed=x), '#76d0c0', (x, y, 20, 16), alpha=.95)
    return P, [('Outer skin', 730, 230, 'One thin layer of cells'), ('Jelly', 560, 400, 'Mesoglea. Mostly water, with springy fibers. It has few cells or none'), ('Inner lining', 960, 800, 'One layer of cells that digests food'), ('Muscle', 1130, 902, 'Thin muscle fibers pull the bell closed, then the jelly springs back')]

def nervenet():
    P = scene('#2a1f5e', '#0b0d28', 14); r = P.r; nodes = [(190, 250), (520, 160), (860, 280), (1210, 170), (1470, 340), (300, 560), (680, 540), (1060, 580), (1400, 690), (170, 850), (520, 850), (880, 860), (1230, 900)]
    for i in range(9): x, y = r.uniform(0, W), r.uniform(0, H); P.add('far', None, oval(x, y, 38, 30, 0, .3), '#7a5fd0'); P.add('far', None, [tube([(x, y, 12), (x + 160 * np.cos(a), y + 150 * np.sin(a), 6), (x + 330 * np.cos(a + .3), y + 320 * np.sin(a + .3), 4)]) for a in r.uniform(0, 6.28, 3)], '#7a5fd0')
    P.soften('far', 8, .55); links = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (1, 6), (2, 6), (2, 7), (3, 7), (4, 8), (5, 6), (6, 7), (7, 8), (5, 9), (6, 10), (6, 11), (7, 11), (8, 12), (9, 10), (10, 11), (11, 12), (5, 10), (7, 12)]
    for a, b in links:
        p, q = np.array(nodes[a], float), np.array(nodes[b], float); d = q - p; nrm = np.array([-d[1], d[0]]) * r.uniform(-.14, .14); m1, m2 = p + d * .33 + nrm, p + d * .66 + nrm * .8
        P.add('mid', None, tube([(*p, 26), (*m1, 13), (*m2, 11), (*(q - d / np.hypot(*d) * 66), 20)]), '#a883ee', bump=.7, gloss=.9); e = q - d / np.hypot(*d) * 62; P.add('front', None, oval(*e, 19, 17), '#ffcf6b', gloss=1)
        for t in (.35, .6): P.glow('front', oval(*(p + d * t + nrm), 9, 8), '#ffe9a0', 9, 1.0)
    for x, y in nodes: cell(P, 'mid', oval(x, y, 62, 52, r.uniform(0, 90), .2, 10, seed=x), '#b793f7', (x, y, 24, 22), specks=6)
    return P, [('Nerve cell', 680, 540, 'Its arms reach out in every direction'), ('Signal', 865, 565, 'It can travel both ways through the net'), ('Meeting point', 1003, 575, 'Here one nerve cell passes the message to the next')]

# ---------------- insects
def eyefacets(shade='#4fc4a8'):
    P = scene('#123c4a', '#070f22', 16); c = np.array([800, 2350.]); R0 = 2150; n = 11; r = P.r
    for i in range(n):
        a = np.radians(-90 + (i - (n - 1) / 2) * 3.95); u = np.array([np.cos(a), np.sin(a)]); v = np.array([-u[1], u[0]]); at = lambda q, s=0: c + u * q + v * s
        quad = lambda q0, w0, q1, w1: np.array([at(q0, -w0), at(q0, w0), at(q1, w1), at(q1, -w1)])
        P.add('back', None, quad(2000, 70, 1290, 45), '#3b2238', R=22, bump=1.6, grain=12)
        P.add('mid', None, curve([at(1960, -44), at(1960, 44), at(1840, 24), at(1770, 5), at(1770, -5), at(1840, -24)]), '#ffe3a6', alpha=.85, gloss=1.4, rim='#ffffff', rimk=.9)
        for s in (-30, -15, 0, 15, 30): P.add('mid', None, tube([(*at(1765, s * .35), 9), (*at(1640, s), 14), (*at(1330, s * .8), 10)]), shade, gloss=.8, bump=.6)
        P.add('mid', None, tube([(*at(1765), 9), (*at(1340), 9)]), '#ffd6ef', gloss=1.2)
        for s in (-22, 22): P.add('mid', None, oval(*at(1700, s), 10, 15), '#5d3aa6', shadow=.2)
        P.add('mid', None, tube([(*at(1330), 8), (*at(1180), 7)]), '#b793f7')
        P.add('front', None, curve([at(1970, -70), at(1970, 70), at(2020, 66), at(2052, 36), at(2060, 0), at(2052, -36), at(2020, -66)]), '#bfeaff', alpha=.72, gloss=1.8, rim='#ffffff', rimk=1)
    for i in (3, 5, 7):
        a = np.radians(-90 + (i - 5) * 3.95); u = np.array([np.cos(a), np.sin(a)]); P.glow('front', tube([(*(c + u * 2420), 6), (*(c + u * 1500), 5)]), '#fff3b8', 5, .55)
    return P, [('Lens', 800, 312, 'Every tiny window has its own lens'), ('Crystal cone', 948, 475, 'Funnels the light down'), ('Light-sensing cells', 700, 760, 'They turn light into nerve signals'), ('Dark wall', 1010, 700, 'Keeps light from leaking into the next window')]

def scales():
    P = scene('#3a1c0c', '#120a10', 18); r = P.r
    for j in range(9):
        for i in range(-1, 13):
            x = i * 136 + (68 if j % 2 else 0) + r.uniform(-6, 6); y = 40 + j * 118; k = noise(20, 20, 9, j, 1)[j % 20, abs(i) % 20]
            col = '#1e171c' if x + y * .8 > 1720 + 60 * np.sin(y / 90) else ['#f08a24', '#e87a1a', '#f79b3a'][r.integers(3)]
            if np.hypot(x - 1500, y - 330) < 120: col = '#f3ece0'
            s = curve([(x - 20, y - 60), (x - 62, y + 20), (x - 66, y + 130), (x - 44, y + 172), (x - 24, y + 160), (x, y + 182), (x + 24, y + 160), (x + 44, y + 172), (x + 66, y + 130), (x + 62, y + 20), (x + 20, y - 60)]) + 0
            P.add('mid', None, s, col, R=15, lines=8.5, linedir=(1, 0), gloss=.55, bump=.8, grain=30, shadow=.75, rimk=.6)
    return P, [('Scale', 470, 420, 'A flat flake grown by a single cell. A finished wing has thousands and thousands'), ('Ridges', 742, 640, 'Fine lines run along every scale'), ('Black scales', 1310, 905, 'Colored by the same kind of pigment as dark hair, melanin'), ('Orange scales', 250, 700, 'Each scale has just one color, like a pixel')]

def flightmuscle():
    P = scene('#4a1420', '#16060f', 20); r = P.r
    for i, y in enumerate([40, 235, 430, 625, 820, 1000]):
        for s in (0, 1, 2):
            yy = y + s * 46 - 46; P.add('mid', None, tube([(-60, yy + 14, 44), (500, yy, 46), (1100, yy + 8, 46), (1680, yy - 8, 44)]), ['#d2584f', '#dc675c', '#c74d49'][s], lines=27, linedir=(1, .02), gloss=.6, core='#ee8a7a')
            for x in range(-40, 1660, 54): P.add('mid', None, tube([(x + s * 9, yy - 18), (x + s * 9, yy + 18)], 4), '#7c2030', shadow=0, alpha=.7)
        if i < 5:
            for x in range(-30, 1650, 104): P.add('mid', None, oval(x + r.uniform(-12, 12), y + 92, 48, 20, r.uniform(-6, 6)), '#f0a24a', gloss=.9, lines=13, linedir=(1, .3), core='#ffc070')
    P.add('front', None, tube([(-40, 300, 62), (300, 330, 56), (560, 300, 46), (800, 330, 34)]), '#8fd6ff', lines=13, linedir=(1, .1), gloss=1.2, core='#c8ecff', bump=.3)
    for q in [[(780, 326, 30), (950, 250, 20), (1200, 230, 11), (1500, 140, 6)], [(780, 332, 30), (980, 420, 21), (1180, 520, 13), (1440, 540, 8), (1640, 610, 5)], [(1180, 520, 12), (1290, 640, 8), (1380, 760, 5)], [(540, 310, 28), (640, 450, 18), (700, 610, 11), (860, 720, 7), (900, 860, 4)], [(1200, 230, 9), (1340, 300, 6), (1480, 330, 4)]]: P.add('front', None, tube(q), '#8fd6ff', gloss=1.2, core='#c8ecff')
    cell(P, 'front', oval(300, 720, 120, 32, 3), '#d8737a', (300, 720, 60, 21), alpha=.6)
    return P, [('Muscle fiber', 1180, 855, 'Striped, like the muscles in your arm'), ('Mitochondria', 1090, 717, 'Packed in rows, because flying needs a huge amount of energy'), ('Air tube', 300, 330, 'Brings air right to the muscle. Blood does not carry the oxygen here'), ('Finest branch', 1440, 540, 'So thin that oxygen passes straight into the cell'), ('Nucleus', 300, 720, 'Holds the DNA')]

def insectgut(col='#e79a48', beads='#ffe08a'):
    P = scene('#5a3410', '#1a0d14', 22); r = P.r; top = lambda x: 470 + 46 * np.sin(x / 210); bot = lambda x: 850 + 12 * np.sin(x / 260)
    specksof(P, 60, beads, (7, 24), 'back', .85); P.soften('back', 1.5, .9)
    for x in range(-40, 1660, 170): P.add('back', None, tube([(x, bot(x) + 62), (x + 170, bot(x + 170) + 62)], 34), '#c84f4c', lines=16, linedir=(1, 0))
    rowcells(P, 'mid', -40, 1640, 14, top, bot, col, .66, 66, specks=14, speck='#ff8d5c')
    for x in range(20, 1660, 180): cell(P, 'front', oval(x, bot(x) + 62, 46, 40), '#d2605a', (x, bot(x) + 62, 16, 15), lines=0)
    for i in range(26): x = r.uniform(0, W); q = r.uniform(8, 19); P.add('front', None, oval(x, r.uniform(60, top(x) - 90), q, q), beads, gloss=1.4, alpha=.9)
    return P, [('Food', 700, 230, 'Already broken into tiny pieces'), ('Brush', 1000, 440, 'Thousands of tiny fingers soak up the food'), ('Lining cell', 560, 620, 'Makes digestive juice and takes food in'), ('Nucleus', 854, 715, 'Holds the DNA'), ('Muscle', 1280, 905, 'Squeezes the food along')]

def tubule():
    P = scene('#33400f', '#0c1410', 24); r = P.r; c = (800, 520); n = 8
    specksof(P, 26, '#b7a24a', (10, 30)); P.soften('far', 7, .6)
    P.add('back', None, oval(*c, 470, 430), '#c8c24e', R=60); P.add('mid', None, oval(*c, 215, 195), '#241f10', gloss=.2)
    for i in range(n):
        a0, a1 = 2 * np.pi * i / n + .015, 2 * np.pi * (i + 1) / n - .015; t = np.linspace(a0, a1, 7)
        P.add('mid', None, [tube([(c[0] + np.cos(q) * 262, c[1] + np.sin(q) * 240, 5), (c[0] + np.cos(q) * 206, c[1] + np.sin(q) * 188, 4)]) for q in np.linspace(a0, a1, 24)], '#f3f0a0', shadow=.2)
        s = np.r_[np.c_[c[0] + np.cos(t) * 462, c[1] + np.sin(t) * 422], np.c_[c[0] + np.cos(t[::-1]) * 252, c[1] + np.sin(t[::-1]) * 230]]; am = (a0 + a1) / 2
        cell(P, 'mid', s, '#d3cf58', (c[0] + np.cos(am) * 372, c[1] + np.sin(am) * 340, 46, 42), specks=16, speck='#ff9a5c', R=34)
    for i in range(42): a, q = r.uniform(0, 6.28), 160 * np.sqrt(r.random()); w = r.uniform(7, 16); P.add('front', None, np.array(oval(c[0] + np.cos(a) * q, c[1] + np.sin(a) * q * .9, w, w, 0, .25, 6)), '#fff6d8', gloss=1.5)
    for x, y in [(150, 300), (1440, 250), (1460, 800), (140, 780)]: cell(P, 'front', oval(x, y, 78, 60, 20, .1), '#9adbc4', (x, y, 27, 24), specks=6, alpha=.92)
    return P, [('Tubule wall', 1165, 620, 'Pulls waste out of the blood around it'), ('Waste crystals', 800, 520, 'Uric acid. It leaves the body almost dry, which saves water'), ('Blood cell', 1440, 250, 'Floats in the clear blood outside the tube')]

def hemolymph():
    P = scene('#1c4a52', '#0a1a26', 26); specksof(P, 26, '#7fd6c0', (18, 50)); P.soften('far', 9, .6); specksof(P, 90, '#d8f5c8', (2, 6), 'back')
    for x, y, a, b, q, c in [(320, 300, 120, 98, 10, '#8edcc4'), (830, 250, 104, 90, 0, '#8edcc4'), (1290, 330, 128, 104, -20, '#a8e6b4'), (600, 700, 122, 100, 30, '#a8e6b4'), (190, 760, 92, 82, 0, '#8edcc4')]:
        for t in np.arange(0, 6.28, .5): P.add('mid', None, tube([(x + np.cos(t) * a * .85, y + np.sin(t) * b * .85, 10), (x + np.cos(t + .1) * a * 1.22, y + np.sin(t + .1) * b * 1.24, 3)]), c, shadow=.15)
        cell(P, 'mid', oval(x, y, a, b, q, .05, seed=x), c, (x, y, 44, 38), specks=15, speck='#ffcf7a')
    x, y = 1090, 730; cell(P, 'mid', curve([(x - 210, y), (x - 120, y - 105), (x + 40, y - 120), (x + 190, y - 70), (x + 250, y - 105), (x + 268, y - 60), (x + 200, y + 20), (x + 262, y + 82), (x + 220, y + 122), (x + 120, y + 96), (x - 60, y + 110), (x - 170, y + 80)]), '#f0b45c', (x - 60, y + 6, 52, 44), specks=22, speck='#fff0b0')
    for i, a in enumerate([10, 60, -30]): P.add('front', None, oval(1330 + i * 62, 716 + (i % 2) * 40 - 14, 26, 11, a), '#ef5f8c', gloss=1)
    return P, [('Blood cell', 830, 250, 'Blood cells like this fight germs and patch wounds'), ('Eating a germ', 1240, 690, 'This cell is wrapping itself around bacteria'), ('Clear blood', 830, 480, 'Carries food and messages. It has no red cells, because air tubes bring the oxygen')]

def airtube():
    P = scene('#12365c', '#070f20', 28); specksof(P, 26, '#c0606a', (26, 60)); P.soften('far', 10, .45)
    def pipe(q, w=9): P.add('mid', None, tube(q), '#6fc3f2', gloss=1.1, core='#b9e6ff', bump=.3); c = curve(q, False, 3); d = np.gradient(c[:, :2], axis=0); d /= np.hypot(*d.T)[:, None]; L = 0; P.add('mid', None, [tube([(c[i, 0] - d[i, 1] * c[i, 2] * .48 - d[i, 0] * 5, c[i, 1] + d[i, 0] * c[i, 2] * .48 - d[i, 1] * 5), (c[i, 0] + d[i, 0] * 5, c[i, 1] + d[i, 1] * 5), (c[i, 0] + d[i, 1] * c[i, 2] * .48 - d[i, 0] * 5, c[i, 1] - d[i, 0] * c[i, 2] * .48 - d[i, 1] * 5)], max(2, c[i, 2] * .045)) for i in range(2, len(c) - 2, max(3, int(c[:, 2].mean() / 26)))], '#e6f8ff', gloss=1, shadow=.35)
    pipe([(-60, 560, 330), (300, 520, 300), (620, 500, 250)]); pipe([(600, 470, 180), (850, 330, 140), (1120, 250, 100)]); pipe([(600, 540, 180), (860, 660, 140), (1120, 720, 95)])
    for q in [[(1100, 252, 92), (1300, 160, 40), (1640, 90, 14)], [(1100, 260, 80), (1320, 340, 34), (1640, 370, 12)], [(1100, 718, 86), (1300, 640, 36), (1640, 590, 12)], [(1100, 724, 86), (1290, 820, 36), (1620, 930, 12)]]: P.add('mid', None, tube(q), '#8fd6ff', gloss=1.1, core='#c8ecff')
    for x, y in [(1470, 220), (1480, 480), (1460, 740)]: cell(P, 'front', oval(x, y, 104, 66, 8, .08), '#d8636a', (x + 10, y, 32, 27), specks=12, speck='#ffc070', alpha=.9)
    cell(P, 'front', oval(330, 372, 118, 34, -6), '#9fdcf5', (330, 370, 44, 20), alpha=.9)
    P.glow('front', [oval(x, y, 6, 6) for x, y in [(120, 560), (240, 500), (380, 560), (520, 480), (700, 420), (840, 340), (760, 610), (930, 690), (1010, 290), (1200, 205), (1230, 670)]], '#ffffff', 5, 1.2)
    return P, [('Air tube', 430, 600, 'A trachea. It carries air, not blood'), ('Spiral ring', 610, 385, 'Keeps the tube from collapsing, like the wire in a vacuum hose'), ('Tube wall cell', 330, 372, 'The tube is made by a thin layer of cells'), ('Finest tubes', 1300, 640, 'Tracheoles end right beside the cells that need oxygen'), ('Body cell', 1480, 480, 'Takes oxygen in and gives carbon dioxide back')]

def fatcells():
    P = scene('#5c4413', '#1a1010', 30); r = P.r; pts = [(200, 220), (560, 180), (930, 230), (1300, 190), (1560, 400), (60, 560), (380, 540), (760, 560), (1140, 560), (1500, 760), (220, 880), (600, 890), (980, 900), (1340, 900)]
    for x, y in pts:
        a, b = r.uniform(180, 200), r.uniform(165, 185); m = cell(P, 'mid', oval(x, y, a, b, 0, .07, 9), '#f0dc9a', None, alpha=.94, gloss=.8); q0 = []
        P.add('mid', None, oval(x + 6, y - 4, 40, 36, 0, .06), '#5d3aa6', core='#8a63d8', bump=1.5)
        for k in range(60):
            t, u = r.uniform(0, 6.28), r.uniform(.3, .85); R_ = r.uniform(16, 42); X, Y = x + np.cos(t) * a * u, y + np.sin(t) * b * u
            if np.hypot(X - x - 6, Y - y + 4) < 46 + R_ or any(np.hypot(X - i, Y - j) < (R_ + s) * .96 for i, j, s in q0) or np.hypot((X - x) / a, (Y - y) / b) > .97 - R_ / 200: continue
            q0.append((X, Y, R_)); P.add('mid', None, oval(X, Y, R_, R_), '#ffc93f', gloss=1.6, core='#ffe07a', alpha=.96)
    return P, [('Fat drop', 480, 600, 'Stored energy for flying, for winter or for making eggs'), ('Nucleus', 766, 556, 'Holds the DNA'), ('Fat body cell', 1140, 700, 'It also does jobs that your liver does')]

def nervecells(col='#a883ee'):
    P = scene('#2c1c62', '#0b0b26', 32); r = P.r
    for i in range(16): x, y = r.uniform(0, W), r.uniform(0, H); P.add('far', None, oval(x, y, 56, 50), '#7a5fd0')
    P.soften('far', 9, .5)
    for i, (x, y) in enumerate([(130, 160), (330, 110), (540, 170), (230, 330), (450, 330), (120, 500), (340, 520), (180, 700), (120, 880), (330, 850)]):
        yy = 250 + i * 55; P.add('back', None, tube([(x, y, 30), (x + 210, y + (yy - y) * .3, 17), (900, yy, 13), (1200, yy + 20 * np.sin(i), 11), (1660, yy - 60 + i * 14, 9)]), ['#a883ee', '#8f9af5', '#c08aee'][i % 3], gloss=.9, bump=.5)
        w = curve([(900, yy), (1200, yy + 20 * np.sin(i)), (1660, yy - 60 + i * 14)], False); P.glow('front', [oval(*w[int(len(w) * ((i * .37 + t) % .9))], 14, 9) for t in (.05, .5)], '#ffe9a0', 9, 1.3); sig = w[int(len(w) * .05)] if i == 0 else sig
        for k in range(3):
            x0 = 820 + k * 200 + (i % 3) * 40; s = 1 if (i + k) % 2 else -1; P.add('back', None, tube([(x0, yy, 8), (x0 + 40, yy + s * 34, 6), (x0 + 88, yy + s * 44, 4)]), '#b99af5'); P.add('mid', None, oval(x0 + 90, yy + s * 45, 13, 11), '#ffcf6b', gloss=1)
    for i, (x, y) in enumerate([(130, 160), (330, 110), (540, 170), (230, 330), (450, 330), (120, 500), (340, 520), (180, 700), (120, 880), (330, 850)]): cell(P, 'mid', oval(x, y, 98, 88, 0, .06), col, (x, y, 46, 43), specks=9, core='#c6a6ff')
    return P, [('Nerve cell', 340, 520, 'The cell bodies sit in a rind on the outside of the brain'), ('Wiring', 1150, 520, 'Long threads run through the middle and meet there'), ('Meeting point', 1108, 698, 'A synapse. It passes the signal to the next cell'), ('Signal', int(sig[0]), int(sig[1]), 'A tiny electric pulse')]

def eggs():
    P = scene('#5a1c44', '#190a1c', 34); r = P.r; specksof(P, 22, '#e08ab8', (16, 44)); P.soften('far', 9, .5)
    P.add('back', None, tube([(-60, 560, 90), (250, 540, 150), (640, 510, 250), (1150, 480, 390), (1660, 470, 440)]), '#f0a6cc', alpha=.4, R=70, gloss=.8)
    for x, y, a, b in [(60, 552, 55, 40), (330, 535, 92, 62), (740, 505, 150, 104), (1270, 475, 235, 172)]:
        cell(P, 'mid', oval(x, y, a, b, -3), '#ffe0a0', (x - a * .3, y - b * .1, a * .19, a * .18), specks=0, bump=.8)
        for k in range(int(a / 1.9)): t, u = r.uniform(0, 6.28), np.sqrt(r.random()) * .8; X, Y = x + np.cos(t) * a * u, y + np.sin(t) * b * u; q = a * .055 * r.uniform(.6, 1.4); P.add('mid', None, oval(X, Y, q, q), '#ffb83f', gloss=1.3) if np.hypot(X - x + a * .3, Y - y + b * .1) > a * .24 else 0
        n = int(a / 5.2)
        for k in range(n): t = 2 * np.pi * k / n; w = np.pi * a / n * .88; cell(P, 'mid', oval(x + np.cos(t) * (a + w * .6), y + np.sin(t) * (b + w * .6), w, w * .82, np.degrees(t) + 90), '#ee79b4', (x + np.cos(t) * (a + w * .6), y + np.sin(t) * (b + w * .6), w * .4, w * .36), bump=.5)
    for x, y, s in [(560, 500, .6), (500, 548, .55), (500, 470, .5), (985, 480, .9), (960, 560, .85), (965, 408, .8)]: cell(P, 'front', oval(x, y, 62 * s, 52 * s), '#a883ee', (x, y, 31 * s, 28 * s))
    return P, [('Growing egg', 1330, 500, 'Eggs mature one after another, like beads on a string'), ('Yolk', 1390, 560, 'Food for the young animal inside'), ('Helper cells', 1290, 268, 'A layer of cells builds the egg shell'), ('Nurse cells', 975, 480, 'Sister cells that pump food into the egg')]

def antennahairs():
    P = scene('#0f4a48', '#07141f', 36); r = P.r; specksof(P, 40, '#ffd166', (3, 8), 'back')
    P.add('back', None, curve([(-60, 620), (400, 590), (800, 580), (1200, 590), (1660, 620), (1660, 720), (800, 684), (-60, 720)]), '#b5673a', R=40, bump=2, gloss=.9, core='#d1824c')
    for x in range(40, 1640, 116): cell(P, 'back', oval(x, 742, 54, 40), '#59c3b0', (x, 742, 18, 16))
    for i, x in enumerate([150, 370, 600, 830, 1060, 1290, 1500]):
        h = [330, 250, 380, 270, 350, 240, 330][i]; k = (x - 800) / 800 * 50
        P.add('mid', None, oval(x, 598, 40, 20), '#8a4a26'); P.add('mid', None, tube([(x, 600, 44), (x + k * .5, 600 - h * .55, 32), (x + k + 16, 600 - h, 11)]), '#f0b978', alpha=.62, gloss=1.3, rim='#ffffff', rimk=.9)
        for s in (-7, 7): P.add('mid', None, tube([(x + s, 850, 16), (x + s * .8, 640, 8), (x + k * .5 + s * .6, 600 - h * .55, 5), (x + k + 12, 625 - h, 3)]), '#b793f7', gloss=.8)
        for t in np.linspace(.12, .9, 9):
            for s in (-1, 1): w = (44 - 30 * t) / 2; P.add('front', None, oval(x + (k * t) + 8 * t * t + s * w * .8, 600 - h * t, 3.4, 3.4), '#5b2d14', shadow=0)
        for s in (-26, 26): cell(P, 'front', oval(x + s, 872, 38, 54, -s * .3), '#a883ee', (x + s, 878, 18, 20)); P.add('front', None, tube([(x + s, 915, 14), (x + s * .4 + 20, 1020, 9)]), '#b793f7')
    for i in range(38): P.add('front', None, oval(r.uniform(0, W), r.uniform(40, 520), 9, 9), ['#ffd166', '#ff9a6b', '#9bf0a0'][i % 3], gloss=1.3)
    return P, [('Smell hair', 600, 420, 'A hollow hair full of nerve endings'), ('Tiny holes', 1072, 420, 'Smells drift in through pores in the hair'), ('Smell', 940, 200, 'Bits of scent in the air'), ('Smell nerve cell', 830, 880, 'Tells the brain which smell it is')]

def venomcells():
    P = scene('#1f4a16', '#0a160e', 38); r = P.r; top = lambda x: 430 + 60 * np.sin(x / 240 + .6); bot = lambda x: 800 + 40 * np.sin(x / 240 + .6)
    P.add('back', None, curve([(-60, -60), (1660, -60), (1660, 420), (1200, 400), (800, 480), (300, 430), (-60, 420)]), '#a6e25c', alpha=.55, R=120, gloss=.9, bump=1)
    for i in range(34): x = r.uniform(0, W); q = r.uniform(8, 26); P.add('back', None, oval(x, r.uniform(30, 370), q, q), '#d8ff9a', alpha=.7, gloss=1.5)
    P.add('mid', None, tube([(x, top(x) - 10) for x in range(-60, 1700, 80)], 20), '#e8c27a', gloss=1)
    rowcells(P, 'mid', -40, 1640, 10, top, bot, '#4fae6a', .72, 0, specks=18, speck='#d8ff7a')
    for x in range(40, 1640, 168): P.add('front', None, tube([(x, top(x) + 130, 12), (x + 8, top(x) + 50, 8), (x, top(x) - 24, 7)]), '#f3ffd0', gloss=1); P.glow('front', oval(x, top(x) - 34, 8, 8), '#eaff9a', 7, 1)
    return P, [('Venom', 620, 220, 'Stored until it is needed'), ('Lining', 1040, 440, 'A tough layer protects the animal from its own venom'), ('Gland cell', 560, 640, 'Makes the venom'), ('Tiny duct', 1048, 500, 'Carries venom out of the cell')]

# ---------------- frog
def frogblood():
    P = scene('#5c0f20', '#1c060f', 40); r = P.r
    for i in range(16): P.add('far', None, oval(r.uniform(0, W), r.uniform(0, H), 95, 52, r.uniform(0, 180)), '#b8283a')
    P.soften('far', 9, .55)
    for x, y, a, f in [(230, 210, 25, 1), (620, 150, -20, .8), (1010, 240, 40, 1), (1400, 170, -10, 1), (420, 470, -35, 1), (820, 500, 8, 1), (1260, 520, -50, .7), (180, 740, 60, .8), (580, 800, 15, 1), (1010, 830, -20, 1), (1470, 640, 65, 1)]:
        cell(P, 'mid', oval(x, y, 168, 98 * f, a), '#dc3f45', None, bump=.6, gloss=.9, R=54); c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); P.add('mid', None, oval(x, y, 56, 36 * f, a), '#7a3fae', bump=1.6, grain=9, gloss=.9, core='#a45fd8', shadow=.3)
    x, y = 1390, 860; cell(P, 'front', oval(x, y, 122, 112, 0, .06), '#ece3f5', None, specks=20, speck='#c79ae0'); [P.add('front', None, oval(x + i, y + j, 34, 30), '#6b41b8', core='#9268dc') for i, j in ((-36, -14), (14, -30), (32, 22))]
    return P, [('Red blood cell', 820, 500, 'Oval, with a nucleus. Yours are round and lose their nucleus'), ('Nucleus', 420, 470, 'Frogs, fish, birds and reptiles keep it. Mammals do not'), ('White blood cell', 1390, 860, 'Fights germs, like yours')]

def frogskin():
    P = scene('#0f4a40', '#2a1018', 42); r = P.r; top = lambda x: 210 + 8 * np.sin(x / 130)
    P.add('back', None, curve([(-60, 380), (800, 372), (1660, 380), (1660, 1100), (-60, 1100)]), '#c9776e', R=200, bump=4, grain=50, gloss=.3)
    P.add('front', None, curve([(-60, 192), (400, 176), (900, 186), (1300, 174), (1660, 190), (1660, 214), (-60, 214)]), '#bff5ea', alpha=.6, gloss=1.8, rim='#ffffff')
    for x in range(-30, 1680, 128): cell(P, 'mid', curve([(x - 62, top(x) + 4), (x, top(x) - 8), (x + 62, top(x) + 4), (x + 60, top(x) + 34), (x, top(x) + 42), (x - 60, top(x) + 34)]), '#8fd05c', (x, top(x) + 17, 22, 9))
    for j in range(2):
        for x in range(-60, 1700, 108): xx = x + 54 * j; y = 284 + j * 62; cell(P, 'mid', oval(xx, y, 56, 36, 0, .06, 10), ['#7cc24e', '#6bb347'][j], (xx, y, 20, 17))
    for gx, w, c, n in [(420, 1, '#e7b1dc', 'm'), (1090, 1.25, '#f0b04c', 'g')]:
        P.add('mid', None, oval(gx, 640, 170 * w, 160 * w), c, alpha=.95); 
        for t in np.arange(0, 6.28, .42): x, y = gx + np.cos(t) * 134 * w, 640 + np.sin(t) * 126 * w; cell(P, 'mid', oval(x, y, 35 * w, 33 * w), c, (x + np.cos(t) * 8, y + np.sin(t) * 8, 13, 12), bump=.8)
        P.add('mid', None, oval(gx, 640, 96 * w, 90 * w), '#fbe6ff' if n == 'm' else '#ffe08a', gloss=1.3, bump=1); P.add('mid', None, tube([(gx, 560, 46), (gx + 4, 420, 34), (gx, 190, 30)]), '#fbe6ff' if n == 'm' else '#ffe08a', gloss=1.2)
    for q in [[(-90, 470, 48), (90, 440, 44), (215, 480, 40)], [(620, 500, 46), (740, 470, 48), (860, 490, 44)], [(1360, 470, 46), (1500, 450, 46), (1690, 470, 46)]]:
        P.add('mid', None, tube(q), '#d63446', gloss=1); c = curve(q, False, 60)
        for x, y, _ in c[::1]: P.add('front', None, oval(x, y, 24, 14, 5), '#f0585a', gloss=.9); P.add('front', None, oval(x, y, 8, 5), '#7a3fae', shadow=0)
    for i, x in enumerate([700, 1560, 80]): P.glow('front', tube([(x, 150, 7), (x + 8, 390, 7)]), '#a8ecff', 5, .8)
    for x in (640, 840, 1420, 90): P.add('front', None, [oval(x, 412, 26, 13)] + [tube([(x, 412, 13), (x + a * .5, 412 + b, 9), (x + a, 408 + b * 1.4, 5)]) for a, b in ((-72, 6), (-50, -10), (48, -11), (74, 5), (20, 14))], '#34306b', bump=.6, core='#4d47a0')
    return P, [('Slime', 830, 192, 'Keeps the skin wet, so air can pass through'), ('Slime gland', 420, 640, 'Makes the mucus'), ('Poison gland', 1090, 640, 'Makes chemicals that taste bad or fight germs'), ('Blood vessel', 740, 474, 'Picks up oxygen right through the skin'), ('Skin cells', 640, 300, 'Only a few layers, much thinner than yours'), ('Color cell', 640, 412, 'Holds the pigment that colors the skin')]

# ---------------- feather, gill, blue blood, color cells, toe hairs
def feather():
    P = scene('#2a4a6e', '#0b1424', 50); specksof(P, 20, '#9fc4e8', (14, 40)); P.soften('far', 9, .5)
    P.add('back', None, tube([(-60, 890, 170), (500, 800, 160), (1100, 770, 150), (1660, 790, 140)]), '#e8d9bd', gloss=1, bump=.6, core='#fff4dc')
    B = [((180 + i * 235, 800 - i * 12), (430 + i * 235, -60)) for i in range(-2, 7)]
    for i, (a, b) in enumerate(B):
        a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a))
        for t in np.linspace(.08, .95, 22):
            p = a + (b - a) * t; P.add('mid', None, tube([(*p, 7), (p[0] + 80, p[1] - 14, 6), (p[0] + 178, p[1] + 30, 4)]), '#7fb0dc', shadow=.35, gloss=.7)
            P.add('mid', None, tube([(*p, 7), (p[0] - 60, p[1] - 50, 5), (p[0] - 118, p[1] - 70, 3)]), '#a8cdec', shadow=.35, gloss=.7)
            for k in (.55, .75, .95): x, y = p[0] + 178 * k, p[1] - 14 + 44 * k; P.add('front', None, tube([(x, y, 4), (x + 4, y + 13, 4), (x - 5, y + 18, 3)]), '#fff0c8', shadow=.2)
        P.add('mid', None, tube([(*a, 40), (*((a + b) / 2), 30), (*b, 20)]), '#4f86bd', gloss=1.1, bump=.5, core='#79aede')
    return P, [('Shaft', 900, 790, 'The stiff main stem of the feather. It is light, because it is not solid'), ('Branch', 762, 480, 'A barb. Hundreds of them grow from the shaft'), ('Tiny branch', 940, 330, 'A barbule. It reaches over to the next branch'), ('Hooks', 672, 488, 'Tiny hooks zip the branches together. A bird zips them up again with its beak')]

def gill():
    P = scene('#0d3a5c', '#07101f', 52); specksof(P, 26, '#8fd0f0', (8, 26)); P.soften('far', 6, .6)
    for j, y in enumerate((230, 560, 890)):
        for i in range(19):
            x = 40 + i * 86; s = 1 if j % 2 == 0 else 1
            for d in (-1, 1):
                q = curve([(x - 24, y + d * 30), (x - 30, y + d * 90), (x - 12, y + d * 142), (x + 14, y + d * 140), (x + 26, y + d * 88), (x + 24, y + d * 30)]); P.add('mid', None, q, '#ff97a0', alpha=.86, gloss=1, bump=.6)
                for k in range(4): P.add('mid', None, oval(x - 4 + (k % 2) * 10, y + d * (48 + k * 24), 12, 8, 20 * k), '#d2283c', gloss=.9, shadow=.2); P.add('front', None, oval(x - 4 + (k % 2) * 10, y + d * (48 + k * 24), 4, 3), '#6a35a0', shadow=0)
        P.add('mid', None, tube([(-60, y - 14, 34), (1660, y - 14, 34)]), '#e2404f', gloss=.9); P.add('mid', None, tube([(-60, y + 16, 32), (1660, y + 16, 32)]), '#5f7fe0', gloss=.9)
    r = P.r
    for y in (394, 724, 60): P.glow('front', [oval(r.uniform(0, W), y + r.uniform(-16, 16), 7, 7) for _ in range(20)], '#c8f6ff', 6, 1.1)
    return P, [('Gill leaf', 742, 330, 'A thin fold where water and blood almost touch'), ('Blood with oxygen', 420, 216, 'Leaves the gill bright red'), ('Blood that needs oxygen', 1100, 576, 'Comes in from the body'), ('Water', 900, 394, 'Flows between the leaves, the opposite way to the blood. That is how the gill catches so much oxygen')]

def bluecells():
    P = scene('#123f86', '#081230', 54); r = P.r; specksof(P, 30, '#5a9af0', (18, 60)); P.soften('far', 10, .7)
    for i in range(420): q = r.uniform(4, 8); x, y = r.uniform(0, W), r.uniform(0, H); P.add('back', None, oval(x, y, q, q), '#6fb4ff', gloss=1.4, shadow=.2)
    for x, y, a, b in [(330, 280, 135, 118), (900, 240, 120, 108), (1330, 560, 150, 126), (640, 660, 140, 124), (180, 780, 118, 104), (1080, 860, 126, 104)]:
        for t in np.arange(0, 6.28, .7): P.add('mid', None, tube([(x + np.cos(t) * a * .8, y + np.sin(t) * b * .8, 16), (x + np.cos(t + .15) * a * 1.25, y + np.sin(t + .15) * b * 1.28, 4)]), '#d8d2f2', shadow=.15)
        cell(P, 'mid', oval(x, y, a, b, 0, .06), '#d8d2f2', (x - 10, y + 4, 50, 42), specks=20, speck='#ffcf7a')
    return P, [('Oxygen carrier', 760, 430, 'Hemocyanin. It carries oxygen with copper and turns blue. It floats free in the blood, not inside cells'), ('Blood cell', 640, 660, 'Fights germs and closes wounds. It does not carry oxygen'), ('Nucleus', 1320, 564, 'Holds the DNA')]

def colorcells():
    P = scene('#3c3350', '#100d1c', 56); r = P.r; pts = []
    for j in range(5):
        for i in range(12): P.add('back', None, oval(i * 145 + 72 * (j % 2), 100 + j * 205, 66, 88, 0, .05), ['#7fe0d0', '#9fc0ff', '#c8f0c0'][(i + j) % 3], alpha=.6, gloss=1.6)
    for i, (x, y, big) in enumerate([(300, 260, 1), (760, 210, .4), (1190, 280, 1.1), (1500, 640, .45), (560, 620, 1.15), (1010, 660, .5), (180, 800, .4), (1320, 860, .9), (820, 900, .42)]):
        c, k = [('#e8902a', '#ffc05a'), ('#b8322a', '#ec6a4a'), ('#5a2f1c', '#8f5230')][i % 3]; R_ = 128 * big
        for t in np.arange(0, 6.28, 6.283 / 14): P.add('mid', None, tube([(x + np.cos(t) * R_ * .8, y + np.sin(t) * R_ * .8, 18), (x + np.cos(t) * (R_ + 40), y + np.sin(t) * (R_ + 40), 13), (x + np.cos(t) * 205, y + np.sin(t) * 205, 5)]), '#e2756a', lines=7, linedir=(np.cos(t), np.sin(t)), gloss=.6)
        P.add('front', None, oval(x, y, R_, R_, 0, .07, 18), c, gloss=1.2, core=k, bump=3, grain=9)
        P.add('front', None, tube([(x + 150, y + 190, 6), (x + 90, y + 100, 5), (x + R_ * .7 + 14, y + R_ * .7 + 10, 5)]), '#b99af5')
    return P, [('Open color sac', 560, 620, 'The muscles pull the bag of color wide, and a big spot appears'), ('Closed color sac', 1010, 660, 'The muscles let go, and it shrinks to a dot'), ('Muscles', 405, 725, 'A ring of tiny muscles pulls on every sac'), ('Nerve', 680, 780, 'Each spot has its own wire from the brain. That is why the skin can change so fast'), ('Mirror cells', 1240, 510, 'Lower down, these bounce light back and add greens and blues')]

def toehairs():
    P = scene('#3a5a6a', '#0c141c', 58); r = P.r; P.add('back', None, curve([(-60, -60), (1660, -60), (1660, 150), (800, 190), (-60, 150)]), '#8fa9b8', R=90, bump=3, grain=30, gloss=.6)
    P.add('back', None, curve([(-60, 880), (1660, 880), (1660, 1060), (-60, 1060)]), '#bfe6f2', alpha=.6, gloss=1.8, R=30)
    for i in range(12):
        x = 40 + i * 140; b = [(x, 130), (x + 26, 420), (x + 70, 640)]; P.add('mid', None, tube([(*b[0], 58), (*b[1], 42), (*b[2], 30)]), '#d9a05a', gloss=.9, core='#f0c27c')
        for k in range(5):
            e = (b[2][0] - 74 + k * 37, 760); P.add('mid', None, tube([(*b[2], 18), (*e, 11)]), '#e8b872', shadow=.3)
            for m in range(4): f = (e[0] - 15 + m * 10, 858); P.add('front', None, tube([(*e, 6), (*f, 3)]), '#ffdca0', shadow=.2); P.add('front', None, oval(f[0] + 1, 866, 6, 4), '#fff0c8', gloss=1.2, shadow=.2)
    return P, [('Toe pad', 800, 110, 'The skin under a toe is folded into soft ridges'), ('Toe hair', 626, 420, 'A seta. It is thinner than a human hair, and a gecko has millions'), ('Split ends', 800, 760, 'Every hair divides into hundreds of finer tips'), ('Flat tips', 740, 862, 'So small that they stick by the weak pull between molecules. No glue is needed'), ('Glass', 1300, 940, 'Even glass gives them enough to hold on to')]

ALL = dict(feather=feather, gill=gill, bluecells=bluecells, colorcells=colorcells, toehairs=toehairs, foodbubble=foodbubble, collar=collar, spongewall=spongewall, sting=sting, jelly=jelly, nervenet=nervenet, eyefacets=eyefacets, scales=scales, flightmuscle=flightmuscle, insectgut=insectgut, tubule=tubule,
           hemolymph=hemolymph, airtube=airtube, fatcells=fatcells, nervecells=nervecells, eggs=eggs, antennahairs=antennahairs, venomcells=venomcells, frogblood=frogblood, frogskin=frogskin)
