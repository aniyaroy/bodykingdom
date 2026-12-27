"""Reptiles and the axolotl from above, and the animals that swim: goldfish, seahorse, manta ray and dolphin."""
from kit import *
from mammals import patch, both, below, mammal

def herp(s):
    P = Picture(*s.get('size', (1600, 1200)), SOFT); T = Axis(s['trunk']); W = T.at(.4)[2]; o = 'outside'; hd = s['head']; tail = Axis(s['tail']) if 'tail' in s else None
    legs = s.get('legs', []); toes = s.get('toes', []); skull = curve(hd, True, 4); C, D = s['col'], s['dark']; sz = s.get('scale', 15)
    parts = [T.poly(), skull] + ([tail.poly()] if tail else []) + ([tube(s['neck'])] if 'neck' in s else [])
    body = join(P, parts, 12); lm = [tube(l) for l in legs]; tm = [tube(t) for t in toes]; pads = [oval(t[-1][0], t[-1][1], t[-1][2] * s.get('pad', .6), t[-1][2] * s.get('pad', .6)) for t in toes]; full = np.maximum.reduce([body] + [P.mask(q) for q in lm + tm + pads])
    ey = s['eyes']; er = s.get('er', 20)
    if 'pre' in s: s['pre'](P, o, T)
    for q in tm + pads: P.add(o, None, q, s.get('foot', C), gloss=.4)
    limb = P.mask(lm) if lm else None
    if lm: scales(P, limb, C, D, sz, spots=s.get('spots'), R=40)
    scales(P, body, C, D, sz, spots=s.get('spots'), R=s.get('R', 90), key='skin', gloss=s.get('gloss', .4), k=s.get('k', .5)); P.keys['skin'] = full
    if 'post' in s: s['post'](P, o, T, tail)
    for x, y in ey: P.add(o, 'eye', oval(x, y, er, er * 1.1, s.get('eyerot', 0)), s['iris'], gloss=1.7); P.add(o, None, oval(x, y, er * (.25 if s.get('slit') else .55), er * (.95 if s.get('slit') else .55), s.get('eyerot', 0)), '#070505', shadow=0, gloss=1.5)
    seen(P, full, s.get('tint', '#9fe6c0')); ci = np.clip((dist(body) - 6) / 2, 0, 1).astype(np.float32); bw = W * .085 * s.get('bw', 1)
    # muscle, bones
    for l in legs: P.add('muscular', 'muscle', [tube([(*L2(a[:2], b[:2], .05), a[2] * .25), (*L2(a[:2], b[:2], .5), (a[2] + b[2]) * .32), (*L2(a[:2], b[:2], .95), b[2] * .25)]) for a, b in zip(l[:-1], l[1:])], '#cb5049', lines=7, linedir=(.7, .5), core='#e2756a')
    if tail: P.add('muscular', 'tailmuscle' if s.get('tailkey') else 'muscle', [tail.tube([(.02, v, tail.at(.02)[2] * .55), (.45, v, tail.at(.45)[2] * .6), (.92, v, 4)]) for v in (-.48, .48)], '#c04b48', lines=9, linedir=(.6, .8), core='#dc6a60', alpha=.8)
    P.add('skeletal', 'bones', curve(np.mean(hd, 0) + (np.array(hd) - np.mean(hd, 0)) * .88, True, 4), BONE, alpha=.55, gloss=.5, cut=P.mask([oval(x, y, er * 1.2, er * 1.2) for x, y in ey]))
    if s.get('ribs', 1):
        for i in range(s.get('nr', 13)):
            u = .06 + (s.get('ru', .72)) * i / (s.get('nr', 13) - 1)
            for q in (-1, 1): P.add('skeletal', 'bones', T.tube([(u, 0, bw * .8), (u + s.get('rl', .03), q * .45, bw * .75), (u + s.get('rl', .03) * 2, q * .84, bw * .5)]), BONE, alpha=.6, gloss=.4, shadow=.2)
    sp = [tuple(np.mean(hd, 0))] + [T(u) for u in np.linspace(0, 1, s.get('n', 9))]; spine(P, sp, bw * 2, s.get('nv', 24)); 
    if tail: spine(P, [tail(u) for u in np.linspace(0, .97, 9)], bw * 1.7, s.get('nt', 22), (1, .25))
    for l in legs: [bone(P, (a, b), bw * (1.25 - .2 * i)) for i, (a, b) in enumerate(zip(l[:-1], l[1:]))]
    for t in toes: P.add('skeletal', 'bones', tube([(x, y, max(3, bw * .5)) for x, y, w in t]), BONE)
    # soft parts, from a table of (organ, layer, outline in the trunk, color)
    dg = 'digestive'; mouth = s['mouth']; pipe = s.get('pipe', .1)
    if s.get('lungs', 1): P.add('respiratory', 'windpipe', tube([(*mouth, bw * 1.4), *[(*T(u, pipe), bw * 1.4) for u in np.linspace(0, s.get('fork', .14), 3 if s.get('n', 9) < 20 else 9)]]), '#6cc4f2', lines=max(5, bw), linedir=s.get('ringdir', (1, 0)))
    P.add(dg, 'gullet', tube([(*mouth, bw * 1.5), (*T(0, -pipe), bw * 1.5)] + T.pts([(u, v, bw * k) for u, v, k in s.get('gulp', [(.15, -.2, 1.5), (.3, -.35, 1.6)])])), '#f2b45c')
    colr = dict(lungs='#5ab2ea', liver='#9c4a30', stomach='#ec9a47', kidneys='#a8483c', bladder='#f2e27a', gallbladder='#3fae62', pancreas='#f6cf8a', spleen='#8f1f3c', testes='#f6d9a8', fat='#f4c93f', ovary='#ffcc3d', thyroid=GREEN); lay = dict(lungs='respiratory', kidneys='excretory', bladder='excretory', spleen='circulatory', testes='reproductive', ovary='reproductive', fat='fat')
    for kind, q in s['organs']:
        if kind == 'gut': P.add(dg, 'gut', tube(T.pts([(u, v, w * W) for u, v, w in q])), '#f0a650', gloss=.9, bump=.8)
        elif kind == 'colon': P.add(dg, 'colon', tube(T.pts([(u, v, w * W) for u, v, w in q])), '#b8763c', bump=1)
        else: P.add(lay.get(kind, dg), kind, T.blob(q), colr[kind], bump=4 if kind == 'lungs' else 1, grain=15, gloss=.9, core='#86d0f7' if kind == 'lungs' else None, clip=ci, alpha=.85 if kind in ('bladder', 'lungs') else 1)
    hx, hy = T(*s.get('heart', (.13, 0))); r = W * s.get('hr', .17); heartat(P, hx, hy, r)
    ao = [(hx, hy)] + [T(u, .1) for u in np.linspace(s.get('heart', (.13, 0))[0] + .05, .98, s.get('n', 9) - 3)]; hdv = [(hx, hy)] + [T(u, .12) for u in np.linspace(s.get('heart', (.13, 0))[0] - .02, 0, 1 if s.get('n', 9) < 20 else 9)][(s.get('n', 9) < 20):] + [T(0, .12), tuple(np.mean(hd, 0))]; reds = [ao + ([tail(u) for u in (.2, .5, .8)] if tail else []), hdv]
    for i, l in enumerate(legs): reds.append([T(.13 if i < 2 else .95, 0)] + [p[:2] for p in l[1:]])
    vessels(P, reds, [[(x + bw, y + bw) for x, y in q] for q in reds], bw * 1.1); vl = P.layers['circulatory']; heartat(P, hx, hy, r)
    n = 'nervous'; c = [tuple(np.mean(hd, 0))] + [T(u, -.02) for u in np.linspace(0, 1, s.get('n', 9) - 1)] + ([tail(u) for u in (.3, .6)] if tail else []); P.add(n, 'cord', tube([(x, y, bw * max(.4, 1.1 - .07 * i)) for i, (x, y) in enumerate(c)]), PURPLE)
    if reds[2:]: P.add(n, 'cord', [tube([(x - 4, y - 4, bw * max(.16, .7 - .12 * j)) for j, (x, y) in enumerate(q)]) for q in reds[2:]], '#b99af5', shadow=.2)
    bx, by, bl, ba = s['brain']; ca, sa = np.cos(np.radians(ba)), np.sin(np.radians(ba)); at = lambda a, b: (bx + (a * ca - b * sa) * bl, by + (a * sa + b * ca) * bl)  # a points to the nose
    for q in (-1, 1): P.add(n, 'brain', oval(*at(.55, q * .22), bl * .34, bl * .2, ba), PURPLE, core='#c6a6ff'); P.add(n, 'brain', oval(*at(-.1, q * .24), bl * .24, bl * .22, ba), '#8f6be0', core='#b793ff'); P.add(n, 'brain', tube([(*at(.8, q * .16), bl * .1), (*at(1.25, q * .16), bl * .08)]), '#b99af5'); P.add(n, 'brain', oval(*at(1.3, q * .16), bl * .16, bl * .1, ba), '#b99af5')
    P.add(n, 'brain', oval(*at(-.42, 0), bl * .12, bl * .28, ba), '#b793ff'); P.add(n, 'brain', oval(*at(-.7, 0), bl * .25, bl * .16, ba), PURPLE)
    for x, y in ey: eyeat(P, x, y, er * .9, s['iris'], s.get('slit'), rot=s.get('eyerot', 0))
    for x, y in s.get('ears', []): P.add('sensory', 'ear', oval(x, y, er * .55, er * .7), '#6fe0c8', core='#2d8f84')
    if 'inner' in s: s['inner'](P, T, tail, ci)
    g = [T(u, v) for k, q in s['organs'] if k in ('gut', 'colon') for u, v, w in q]; st = [T(*np.mean(q, 0)) for k, q in s['organs'] if k == 'stomach']; lg = [T(*np.mean(q, 0)) for k, q in s['organs'] if k == 'lungs']
    fl = dict(blood=reds, food=[[mouth, T(0, -pipe)] + [T(u, v) for u, v, k in s.get('gulp', [(.15, -.2, 1), (.3, -.35, 1)])] + st + g], air=[[mouth, T(0, pipe), T(s.get('fork', .14), pipe * .6), l] for l in lg], nerve=[[c[-1]] + c[::-1][1:]] + [[ey[0], at(.3, 0)] + c[1:7]] + [q[::-1] for q in reds[2:]])
    if 'flow' in s: s['flow'](fl, T)
    return P, fl

two = lambda q: [q, [(u, -v) + tuple(r) for u, v, *r in q]]
LIZ = [(k, q) for k, qs in [('fat', two([(.8, .5), (.88, .6), (.97, .5), (.95, .3), (.86, .34)])), ('kidneys', two([(.82, .1), (.88, .3), (.97, .24), (.98, .08)])), ('lungs', two([(.15, .2), (.22, .5), (.38, .64), (.52, .46), (.46, .2), (.3, .12)])), ('testes', two([(.7, .3), (.74, .4), (.78, .3), (.74, .2)])),
    ('liver', [[(.33, .02), (.42, .5), (.56, .62), (.6, .3), (.5, -.14), (.38, -.22)]]), ('gallbladder', [[(.58, .3), (.6, .4), (.635, .32), (.61, .22)]]), ('stomach', [[(.36, -.3), (.44, -.6), (.58, -.66), (.68, -.4), (.66, -.2), (.6, -.34), (.5, -.36)]]), ('pancreas', [[(.66, -.05), (.69, .04), (.72, -.1), (.69, -.18)]]), ('spleen', [[(.63, -.66), (.67, -.72), (.7, -.62), (.66, -.56)]])] for q in qs] + \
    [('gut', [(.68, -.3, .17), (.71, .1, .17), (.72, .42, .17), (.76, .3, .17), (.77, -.2, .17), (.8, -.46, .17), (.83, -.2, .17), (.84, .12, .17)]), ('colon', [(.85, .12, .22), (.9, 0, .28), (.97, 0, .2)])]

def gecko():
    toes = []
    for (x, y), a0 in [((505, 330), -2.3), ((1095, 330), -.84), ((520, 800), 2.7), ((1080, 800), .44)]:
        for i in range(5): a = a0 + (i - 2) * .52; toes.append([(x, y, 15), (x + np.cos(a) * 46, y + np.sin(a) * 46, 20), (x + np.cos(a) * 70, y + np.sin(a) * 70, 25)])
    dots = noise(1500, 1900, 26, 5, 1); sp = lambda x, y, c: (lambda k: c * (1 - k) + hexc('#e2622c') * k)(np.clip((dots[np.clip(y.astype(int), 0, 1499), np.clip(x.astype(int), 0, 1899)] - .22) * 9, 0, 1)[..., None])
    return herp(dict(col='#7f9fb4', dark='#4b6476', spots=sp, foot='#a9bcc8', iris='#c9b03a', slit=1, er=23, eyes=[(752, 178), (848, 178)], pad=.75, scale=11, head=[(800, 60), (838, 82), (874, 150), (888, 220), (850, 280), (800, 296), (750, 280), (712, 220), (726, 150), (762, 82)],
        trunk=[(800, 290, 58), (800, 380, 82), (800, 540, 98), (800, 680, 92), (800, 800, 58)], tail=[(800, 800, 48), (812, 880, 44), (850, 980, 34), (840, 1080, 20), (780, 1140, 6)], legs=[[(740, 380, 52), (620, 430, 38), (505, 330, 26)], [(860, 380, 52), (980, 430, 38), (1095, 330, 26)], [(760, 770, 60), (620, 690, 44), (520, 800, 28)], [(840, 770, 60), (980, 690, 44), (1080, 800, 28)]], toes=toes,
        mouth=(800, 110), brain=(800, 205, 46, -90), ears=[(722, 246), (878, 246)], organs=LIZ, nr=12, inner=lambda P, T, t, ci: P.keys.__setitem__('toes', P.mask([tube(q) for q in toes])) or P.where.__setitem__('toes', 'outside')))
def alligator():
    def post(P, o, T, tail):
        for j in range(17):
            for v in (-.62, -.36, -.12, .12, .36, .62): u = .04 + j * .056; P.add(o, 'scutes', oval(*T(u, v), 17, 14, np.degrees(T.ang(u))), '#4c5340', gloss=.4, shadow=.4)
        for j in range(26):
            for v in ((-.4, .4) if j < 15 else (0,)): u = .02 + j * .037; w = tail.at(u)[2]; P.add(o, 'scutes', oval(*tail(u, v), 14, max(5, w * .26), np.degrees(tail.ang(u))), '#454b39', gloss=.4, shadow=.4)
    org = [(k, q) for k, q in LIZ if k not in ('stomach', 'fat')] + [('stomach', [(.42, -.1), (.46, -.44), (.56, -.56), (.64, -.4), (.63, -.12), (.54, .02)])]
    org = [o for o in org if o[0] == 'stomach'] + [o for o in org if o[0] != 'stomach']
    toes = [[(x, y, 13), (x + np.cos(a) * 44, y + np.sin(a) * 44, 9)] for x, y, a0 in [(545, 420, -2.4), (545, 780, 2.4), (930, 390, -1.9), (930, 810, 1.9)] for a in (a0 - .6, a0 - .2, a0 + .2, a0 + .6)]
    def inner(P, T, t, ci):
        for x in range(150, 330, 16): f = 44 + (x - 150) * .03; P.add('skeletal', 'teeth', [tube([(x, 600 - f, 7), (x - 2, 600 - f - 10, 2)]), tube([(x, 600 + f, 7), (x - 2, 600 + f + 10, 2)])], '#f6f0de', shadow=.2)
        P.keys['scutes'] = P.mask([T.blob([(.03, -.7), (.5, -.74), (.97, -.7), (.97, .7), (.5, .74), (.03, .7)])]); P.where['scutes'] = 'outside'
    return herp(dict(col='#6d745a', dark='#33382a', scale=20, k=.7, iris='#c9b52e', slit=1, eyerot=0, er=15, eyes=[(372, 562), (372, 638)], head=[(112, 600), (120, 562), (160, 540), (240, 538), (310, 532), (370, 522), (430, 520), (470, 546), (470, 654), (430, 680), (370, 678), (310, 668), (240, 662), (160, 660), (120, 638)],
        trunk=[(460, 600, 62), (560, 600, 92), (720, 600, 112), (880, 600, 96), (980, 600, 62)], tail=[(970, 600, 60), (1100, 590, 48), (1260, 610, 34), (1400, 640, 20), (1520, 640, 5)], legs=[[(580, 530, 60), (610, 460, 42), (545, 420, 30)], [(580, 670, 60), (610, 740, 42), (545, 780, 30)], [(940, 540, 74), (980, 460, 50), (930, 390, 34)], [(940, 660, 74), (980, 740, 50), (930, 810, 34)]], toes=toes, pad=.5, tailkey=1,
        mouth=(260, 600), brain=(420, 600, 30, 180), ears=[(410, 552), (410, 648)], organs=org, ringdir=(0, 1), post=post, inner=inner, tint='#a8e0b0', hr=.19))
def axolotl():
    gills = [[(x, y, 15), (x - 70, y + d * 70, 12), (x - 60, y + d * 150 + 0, 6)] for x, y, d in []]
    G = [(s, i) for s in (-1, 1) for i in range(3)]; g = lambda s, i: [(440 + i * 24, 600 + s * 84, 20), (462 + i * 44, 600 + s * (140 + 12 * i), 15), (520 + i * 58, 600 + s * (196 - 14 * i), 6)]
    def gill(P, l, key, c, c2, sh=.25):
        for s, i in G:
            q = curve(g(s, i), False, 7)
            for p in q[3:]: [P.add(l, key, tube([(p[0], p[1], 6), (p[0] + dx, p[1] + s * dy, 5), (p[0] + dx * 1.7, p[1] + s * dy * 1.5, 2)]), c2, shadow=sh, gloss=.7) for dx, dy in ((-16, 14), (18, 4))]
            P.add(l, key, tube(g(s, i)), c)
    fin = curve([(560, 584), (760, 560), (960, 560), (1160, 540), (1360, 562), (1500, 600), (1360, 638), (1160, 660), (960, 640), (760, 640), (560, 616)])
    toes = [[(x, y, 11), (x + np.cos(a) * 40, y + np.sin(a) * 40, 8)] for x, y, a0 in [(560, 400, -2.0), (560, 800, 2.0), (870, 400, -1.7), (870, 800, 1.7)] for a in (a0 - .55, a0 - .15, a0 + .25, a0 + .65)]
    def inner(P, T, t, ci): gill(P, 'respiratory', 'gills', '#e2404f', '#ff8a92'); P.add('digestive', 'mouth', curve([(262, 560), (300, 530), (330, 600), (300, 670), (262, 640), (252, 600)]), '#ef7f8c', alpha=.7)
    return herp(dict(col='#f0c4c0', dark='#e0a5a4', k=.12, scale=9, R=80, gloss=.9, iris='#2a1a1a', er=11, eyes=[(300, 524), (300, 676)], head=[(236, 600), (248, 550), (300, 506), (380, 500), (450, 524), (500, 560), (500, 640), (450, 676), (380, 700), (300, 694), (248, 650)],
        trunk=[(480, 600, 62), (580, 600, 78), (720, 600, 82), (860, 600, 70), (940, 600, 48)], tail=[(930, 600, 46), (1100, 596, 34), (1300, 604, 20), (1490, 600, 5)], legs=[[(580, 540, 44), (600, 470, 32), (560, 400, 22)], [(580, 660, 44), (600, 730, 32), (560, 800, 22)], [(880, 550, 46), (910, 470, 32), (870, 400, 22)], [(880, 650, 46), (910, 730, 32), (870, 800, 22)]], toes=toes, pad=.5,
        mouth=(280, 600), brain=(360, 600, 40, 180), organs=LIZ, nr=12, ru=.7, ringdir=(0, 1), tint='#ffb9c4', tailkey=1, pre=lambda P, o, T: (P.add(o, None, fin, '#f6d6d2', alpha=.75, gloss=.6), gill(P, o, 'gills', '#d8566a', '#f08a98')), inner=inner,
        flow=lambda fl, T: (fl['air'].clear(), fl['air'].extend([[(p[0] - 30, p[1] + s * 60) for p in g(s, i)][::-1][:1] + [p[:2] for p in g(s, i)][::-1] for s, i in G]), fl['blood'].extend([[T(.13), (470, 600 + s * 60)] + [p[:2] for p in g(s, i)] for s, i in G]))))
def snake():
    L = [(330, 330), (430, 250), (560, 300), (600, 430), (520, 560), (400, 660), (380, 800), (490, 900), (640, 870), (720, 740), (780, 580), (900, 480), (1040, 520), (1090, 660), (1040, 800), (1080, 930)]
    w = [30, 34, 38, 42, 46, 48, 50, 52, 52, 50, 48, 46, 42, 38, 33, 27]; tr = [(x, y, r) for (x, y), r in zip(L, w)]; T = Axis(tr)
    def lines(P, o, T, tail):
        for A, k in ((T, 1), (tail, 1)):
            for v, c in ((0, '#e8cf6a'), (-.72, '#d6c27a'), (.72, '#d6c27a')): P.add(o, None, A.tube([(u, v, A.at(u)[2] * .26) for u in np.linspace(0, .98, 40)]), c, flat=.7, shadow=0, gloss=.3)
        P.add(o, 'tongue', tube([(196, 470, 7), (166, 510, 6), (150, 536, 5)]), '#c8283a'); P.add(o, 'tongue', [tube([(150, 536, 4), (128, 552, 2)]), tube([(150, 536, 4), (146, 566, 2)])], '#c8283a')
    org = [('lungs', [(.2, .3), (.3, .5), (.44, .46), (.52, .2), (.44, .02), (.3, .02)]), ('liver', [(.28, -.1), (.36, -.02), (.5, -.12), (.5, -.52), (.38, -.6), (.29, -.42)]), ('stomach', [(.5, -.1), (.55, .36), (.63, .4), (.68, .1), (.66, -.3), (.56, -.4)]), ('gallbladder', [(.685, .3), (.7, .46), (.715, .3), (.7, .16)]), ('pancreas', [(.7, -.2), (.71, -.02), (.725, -.2), (.71, -.4)]), ('spleen', [(.688, -.4), (.695, -.28), (.704, -.42), (.695, -.52)]),
           ('gut', [(.67 + i * .0125, [0, .36, 0, -.36][i % 4], .36) for i in range(18)]), ('colon', [(u, 0, .5) for u in (.89, .91, .93, .95, .97, .99)]), ('testes', [(.745, .5), (.77, .66), (.795, .5), (.77, .36)]), ('testes', [(.785, -.5), (.81, -.36), (.835, -.5), (.81, -.66)]), ('kidneys', [(.84, .42), (.87, .66), (.91, .6), (.92, .4), (.88, .3)]), ('kidneys', [(.88, -.42), (.91, -.3), (.95, -.4), (.95, -.6), (.91, -.66)])]
    return herp(dict(col='#4f5a3a', dark='#23291a', scale=13, k=.6, iris='#c98a2a', er=10, eyes=[(236, 382), (272, 432)], head=[(196, 470), (194, 436), (216, 384), (258, 340), (310, 316), (352, 330), (352, 372), (322, 416), (276, 456), (230, 478)], trunk=tr, tail=[(1080, 925, 26), (1150, 1010, 20), (1260, 1030, 13), (1360, 980, 4)],
        mouth=(222, 446), brain=(292, 368, 18, 134), organs=org, heart=(.2, -.2), hr=.5, bw=1.5, nr=70, ru=.78, rl=.006, nv=95, nt=24, n=34, gulp=[(u, .04 * (-1) ** i, 1.5) for i, u in enumerate(np.linspace(.03, .52, 16))], fork=.22, pipe=.25, post=lines, tint='#b0e6a0',
        inner=lambda P, T, t, ci: P.add('digestive', 'tongue', [tube([(236, 430, 6), (196, 470, 7), (166, 510, 6), (150, 536, 5)]), tube([(150, 536, 4), (128, 552, 2)]), tube([(150, 536, 4), (146, 566, 2)])], '#e2404f')))
def turtle():
    sh = [(800, 270), (930, 290), (1060, 380), (1130, 520), (1140, 660), (1090, 800), (980, 900), (800, 940), (620, 900), (510, 800), (460, 660), (470, 520), (540, 380), (670, 290)]; shell = curve(sh)
    mid = [[(800 - w, y - 62), (800 + w, y - 62), (800 + w * 1.25, y), (800 + w, y + 62), (800 - w, y + 62), (800 - w * 1.25, y)] for y, w in ((360, 74), (484, 80), (608, 84), (732, 80), (856, 66))]
    def ray(P, o, T, tail):
        P.add(o, 'shell', shell, '#4a3520', R=240, bump=1, grain=30, gloss=.6, core='#5f452a')
        ci = P.mask(shell)
        for q in mid + [[(900, 300), (1010, 350), (1000, 440), (905, 420)], [(910, 432), (1010, 450), (1100, 520), (1106, 580), (925, 556)], [(928, 570), (1110, 596), (1106, 700), (928, 676)], [(925, 690), (1100, 716), (1050, 810), (905, 790)], [(900, 804), (1035, 824), (960, 890), (880, 905)]] + [[(1600 - x, y) for x, y in q] for q in [[(900, 300), (1010, 350), (1000, 440), (905, 420)], [(910, 432), (1010, 450), (1100, 520), (1106, 580), (925, 556)], [(928, 570), (1110, 596), (1106, 700), (928, 676)], [(925, 690), (1100, 716), (1050, 810), (905, 790)], [(900, 804), (1035, 824), (960, 890), (880, 905)]]]:
            c = np.mean(q, 0); p = np.array(q, float); P.add(o, None, c + (p - c) * .94, '#5a4025', R=26, clip=ci, shadow=.4, gloss=.7)
            for i in range(11): a = i / 11 * 6.283; e = c + np.array([np.cos(a) * np.ptp(p[:, 0]) * .4, np.sin(a) * np.ptp(p[:, 1]) * .4]); P.add(o, None, tube([(*(c + (e - c) * .3), 5), (*e, 9)]), '#e0a32e', clip=ci, shadow=0, flat=.5)
    toes = [[(x, y, 18), (x + np.cos(a) * 34, y + np.sin(a) * 34, 9)] for x, y, a0 in [(470, 290, -2.3), (1130, 290, -.84), (500, 960, 2.3), (1100, 960, .84)] for a in (a0 - .45, a0, a0 + .45)]
    def inner(P, T, t, ci):
        P.add('skeletal', 'shell', P.mask(shell), '#cfd6db', alpha=.16, gloss=.5, cut=P.mask(np.array([800, 605]) + (shell - (800, 605)) * .84), shadow=0); P.keys['shell'] = P.mask(shell)
        for i in range(8):
            y = 370 + i * 66
            for k in (-1, 1): x1 = 800 + k * np.interp(y, [300, 520, 660, 900], [170, 320, 330, 190]); P.add('skeletal', 'shell', tube([(800 + k * 14, y, 12), (800 + k * abs(x1 - 800) * .5, y + 6, 22), (x1, y + 16, 12)]), BONE, alpha=.34, shadow=.1)
    org = [('lungs', [(.1, .14), (.14, .6), (.34, .84), (.56, .74), (.54, .34), (.3, .16)]), ('lungs', [(.1, -.14), (.14, -.6), (.34, -.84), (.56, -.74), (.54, -.34), (.3, -.16)]), ('kidneys', [(.76, .1), (.8, .34), (.9, .3), (.92, .1)]), ('kidneys', [(.76, -.1), (.8, -.34), (.9, -.3), (.92, -.1)]), ('bladder', [(.78, -.2), (.82, .24), (.94, .16), (.93, -.2)]),
           ('liver', [(.28, .06), (.3, .6), (.44, .72), (.5, .4), (.47, .02)]), ('liver', [(.3, -.02), (.32, -.4), (.42, -.5), (.46, -.2), (.44, .02)]), ('gallbladder', [(.45, .5), (.48, .57), (.51, .5), (.48, .43)]), ('stomach', [(.34, -.46), (.42, -.8), (.54, -.72), (.57, -.36), (.52, -.24), (.48, -.5)]), ('pancreas', [(.54, -.1), (.56, .1), (.6, .08), (.58, -.14)]), ('spleen', [(.6, -.2), (.63, -.12), (.66, -.2), (.63, -.28)]),
           ('gut', [(.56, -.3, .12), (.57, .2, .12), (.6, .5, .12), (.65, .3, .12), (.65, -.3, .12), (.69, -.55, .12), (.73, -.3, .12), (.72, .2, .12), (.75, .5, .12), (.79, .3, .12)]), ('colon', [(.79, .3, .15), (.84, .1, .15), (.97, 0, .12)])]
    return herp(dict(col='#6b5a34', dark='#33291a', scale=17, iris='#c4342a', er=14, eyes=[(758, 150), (842, 150)], head=[(800, 90), (836, 108), (862, 150), (860, 206), (834, 244), (800, 254), (766, 244), (740, 206), (738, 150), (764, 108)], neck=[(800, 220, 84), (800, 330, 110)],
        trunk=[(800, 290, 120), (800, 440, 250), (800, 620, 300), (800, 780, 250), (800, 910, 90)], tail=[(800, 900, 30), (806, 980, 20), (814, 1030, 6)], legs=[[(640, 400, 90), (540, 350, 72), (470, 290, 54)], [(960, 400, 90), (1060, 350, 72), (1130, 290, 54)], [(660, 820, 96), (560, 890, 76), (500, 960, 54)], [(940, 820, 96), (1040, 890, 76), (1100, 960, 54)]], toes=toes, pad=.4,
        mouth=(800, 128), brain=(800, 190, 34, -90), organs=org, ribs=0, bw=.42, heart=(.2, 0), hr=.13, post=ray, inner=inner, tint='#d9d08a', spots=patch(800, 170, 120, '#a8842e', .6)))
def goldfish():
    P = Picture(1600, 1200, SOFT); o = 'outside'; F = Frame([(330, 560), (440, 440), (620, 350), (820, 340), (1000, 420), (1130, 540)], [(330, 640), (420, 740), (600, 850), (820, 860), (1000, 760), (1130, 640)])
    head = curve([(262, 612), (300, 548), (400, 470), (480, 480), (520, 600), (480, 740), (400, 720), (300, 660)]); body = join(P, [F.poly(), head], 14)
    tail = curve([(1100, 560), (1220, 480), (1380, 380), (1480, 370), (1400, 500), (1330, 590), (1410, 700), (1470, 850), (1350, 830), (1200, 720), (1100, 630)]); fins = dict(top=curve([(600, 370), (660, 240), (760, 210), (840, 270), (1000, 350), (1010, 440)]), low=curve([(660, 840), (700, 960), (790, 980), (780, 850)]), back=curve([(900, 800), (940, 920), (1030, 910), (1010, 750)]), side=curve([(560, 690), (640, 700), (740, 780), (700, 830), (600, 780)]))
    def rays(l, m, a, ends, key=None, c='#ffb35c'): [P.add(l, key, tube([(*L2(a[0], a[1], i / (len(ends) - 1)), 7), (*e, 3)]), c, clip=m, shadow=0, flat=.4) for i, e in enumerate(ends)]
    R = [(tail, ((1100, 560), (1100, 630)), [(1450, 370), (1430, 410), (1400, 470), (1360, 530), (1330, 590), (1370, 650), (1410, 720), (1440, 790), (1400, 840)]), (fins['top'], ((620, 380), (990, 430)), [(650, 230), (710, 210), (770, 210), (830, 250), (900, 290), (960, 330), (1000, 370)]), (fins['low'], ((670, 850), (770, 860)), [(700, 960), (730, 975), (760, 980), (790, 975)]), (fins['back'], ((910, 800), (1000, 760)), [(940, 920), (970, 920), (1000, 915), (1030, 900)])]
    for q, a, e in R: P.add(o, 'fins', q, '#f08a2c', alpha=.9, gloss=.5, R=30); rays(o, P.mask(q), a, e)
    c1, c2 = hexc('#f2801e'), hexc('#ffd28a')
    def tex(x, y):
        s = 46; j = np.floor(y / (s * .5)); a = ((x / s + (j % 2) * .5) % 1 - .5); b = (y / (s * .5)) % 1; d = np.hypot(a * 1.3 + .3, (b - .5) * 1.1); e = np.clip(1 - np.abs(d - .5) * 8, 0, 1)[..., None] * np.clip((x - 500) / 40, 0, 1)[..., None]; k = np.clip((y - 640) / 220, 0, 1)[..., None]
        return (c1 * (1 - k) + c2 * k) * (1 - .3 * e)
    P.add(o, 'scales', body, '#f2801e', tex=tex, R=150, gloss=.9); P.add(o, None, tube([(470, 480, 5), (516, 600, 6), (476, 730, 5)]), '#b5540f', shadow=0); P.add(o, 'fins', fins['side'], '#f59a40', gloss=.5); rays(o, P.mask(fins['side']), ((570, 700), (600, 770)), [(740, 780), (730, 800), (715, 820), (690, 828)])
    P.add(o, None, tube([(276, 626, 5), (310, 640, 6)]), '#a8480c', shadow=0); eyeat(P, 378, 572, 27, '#d9a62a', layer=o, white='#6a3a10')
    seen(P, body, '#ffc98a'); fm = np.maximum.reduce([P.mask(q) for q in [tail] + list(fins.values())]); P.glass('far', fm * .7, '#ffb070', R=12); P.keys['fins'] = fm; P.where['fins'] = 'outside'; P.keys['scales'] = body
    for q, a, e in R: rays('skeletal', P.mask(q), a, e, 'bones', BONE)
    ci = np.clip((dist(body) - 6) / 2, 0, 1).astype(np.float32)
    for i in range(15): u = .16 + i * .055; P.add('muscular', 'muscle', tube(F.pts([(u + .04, .06, 17), (u, .2, 20), (u + .05, .32, 15)])), '#cb5049', clip=ci, lines=6, linedir=(0, 1), core='#e2756a', alpha=.8)
    for i in range(8): u = .7 + i * .036; P.add('muscular', 'muscle', tube(F.pts([(u + .03, .42, 14), (u, .6, 16), (u + .05, .88, 12)])), '#cb5049', clip=ci, lines=6, linedir=(0, 1), core='#e2756a', alpha=.8)
    P.add('skeletal', 'bones', curve([(276, 606), (312, 548), (400, 486), (470, 500), (480, 580), (400, 600), (330, 626)]), BONE, alpha=.6, cut=P.mask(oval(378, 572, 44, 44))); spine(P, [(470, 540)] + [F(u, .36) for u in (.2, .4, .6, .8, 1)], 17, 28, spike=lambda t: 62 * (1 - .5 * t)); 
    for i in range(10): u = .22 + i * .042; P.add('skeletal', 'bones', tube(F.pts([(u, .38, 7), (u + .03, .6, 6), (u + .04, .82, 4)])), BONE, alpha=.55, shadow=.15)
    P.add('respiratory', 'bladder', F.blob([(.24, .36), (.34, .3), (.44, .38), (.42, .5), (.32, .52), (.25, .46)]), '#dff3fb', alpha=.75, gloss=1.5, rim='#ffffff'); P.add('respiratory', 'bladder', F.blob([(.45, .4), (.54, .34), (.68, .4), (.74, .47), (.62, .53), (.48, .5)]), '#dff3fb', alpha=.75, gloss=1.5, rim='#ffffff')
    P.add('excretory', 'kidneys', tube(F.pts([(.2, .38, 20), (.4, .3, 16), (.45, .34, 26), (.6, .34, 14), (.8, .42, 9)])), '#a8483c'); dg = 'digestive'
    P.add(dg, 'mouth', tube([(280, 630, 22), (380, 650, 30), (470, 650, 26)]), '#ef7f8c'); P.add(dg, 'gut', tube(F.pts([(.16, .6, 24), (.26, .62, 34), (.4, .62, 34), (.56, .6, 30), (.62, .68, 28), (.52, .73, 28), (.34, .72, 28), (.28, .79, 28), (.4, .85, 26), (.56, .83, 26), (.68, .75, 24), (.76, .72, 20)])), '#f0a650', bump=.8)
    P.add(dg, 'liver', F.blob([(.18, .66), (.26, .68), (.3, .8), (.36, .93), (.26, .92), (.18, .8)]), '#9c4a30', gloss=.9); P.add(dg, 'gallbladder', oval(*F(.33, .67), 13, 15), '#3fae62', gloss=1.5); P.add('circulatory', 'spleen', F.blob([(.46, .66), (.52, .65), (.54, .69), (.48, .71)]), '#8f1f3c'); P.add('reproductive', 'ovary', F.blob([(.5, .55), (.62, .55), (.72, .62), (.66, .67), (.54, .62)]), '#ffcc3d', bump=6, grain=7)
    for i in range(4):
        q = [(416 + i * 20, 510, 6), (440 + i * 20, 600, 7), (412 + i * 20, 700, 6)]; P.add('respiratory', 'gills', [tube([(x, y, 4), (x + 26, y + 6, 2)]) for x, y, w in curve(q, False, 9)], '#ff7d8c', shadow=.2); P.add('respiratory', 'gills', tube(q), '#e2404f')
    x, y = 452, 736; P.add('circulatory', 'heart', oval(x + 26, y - 14, 21, 17), '#6f86e8', gloss=1); P.add('circulatory', 'heart', oval(x, y - 6, 24, 20), '#c93a55', gloss=1, core='#e35a6e'); P.add('circulatory', 'heart', tube([(x - 16, y - 12, 17), (x - 34, y - 26, 10)]), '#f0a0a8')
    ar = [(x - 34, y - 26), (424, 690), (440, 600), (430, 510), F(.16, .42)] + [F(u, .41) for u in (.4, .7, .97)]; vb = [F(u, .45) for u in (.97, .7, .4, .18)] + [(x + 26, y - 14)]; vessels(P, [ar[3:], ar[4:5] + [F(.3, .55), F(.45, .62)]], [ar[:3], vb, [F(.5, .7), F(.3, .76), (x + 26, y - 14)]], 10)
    c = [(440, 512)] + [F(u, .325) for u in (.2, .4, .6, .8, .98)]; P.add('nervous', 'cord', tube([(*p, 11 - i) for i, p in enumerate(c)]), PURPLE); P.add('nervous', 'brain', [oval(352, 532, 13, 9, -30), oval(384, 520, 18, 13, -20), oval(412, 508, 21, 17), oval(440, 506, 15, 14)], PURPLE, core='#c6a6ff')
    P.add('sensory', 'lateral', tube(F.pts([(.13, .47, 6), (.35, .44, 7), (.7, .46, 6), (1.0, .5, 5)])), '#6fe0c8'); [P.add('sensory', 'lateral', oval(*F(.15 + i * .045, .462), 6, 6), '#c8fff0', shadow=0) for i in range(19)]; eyeat(P, 378, 572, 27, '#d9a62a'); P.add('sensory', 'nose', oval(312, 570, 10, 8), '#ffb1a3')
    return P, dict(blood=[ar, vb], food=[[(268, 630), (380, 650), (470, 650)] + [F(u, v) for u, v in ((.16, .6), (.4, .62), (.56, .6), (.62, .68), (.34, .72), (.28, .79), (.56, .83), (.76, .72), (.82, .78))]], air=[[(230, 640), (300, 634), (400, 640), (450, 600), (540, 580), (600, 560)], [(230, 640), (300, 634), (400, 650), (450, 680), (540, 700), (600, 720)]], nerve=[[(378, 572), (412, 508)] + c, [F(1, .5), F(.7, .46), F(.35, .44), F(.13, .47), (440, 506)]])
def manta():
    cx = 800; P = Picture(1600, 1200, SOFT); mir = lambda p: [(2 * cx - q[0],) + tuple(q[1:]) for q in p]; tw = lambda p: [p, mir(p)]; o = 'outside'
    half = [(800, 250), (880, 256), (940, 300), (1080, 370), (1260, 420), (1420, 500), (1530, 620), (1440, 620), (1280, 640), (1130, 720), (1000, 830), (900, 900), (830, 920)]; body = curve(half + mir(half)[::-1]); horn = [(886, 276, 46), (900, 210, 36), (880, 150, 16)]; tail = [(800, 890, 30), (806, 1000, 13), (790, 1170, 5)]
    m = join(P, [body] + [tube(h) for h in tw(horn)] + [tube(tail)], 8)
    P.add(o, 'skin', m, '#28344a', R=150, bump=1, grain=30, gloss=.7, core='#34445f'); 
    for q in tw([(880, 370), (1010, 400), (1100, 450), (1030, 490), (940, 470), (890, 430)]): P.add(o, None, curve(q), '#c9d3dd', shadow=0, flat=.6, alpha=.8, gloss=.3)
    for q in tw([(928, 300)]): eyeat(P, *q[0], 13, '#30251a', layer=o, white='#4b5a74')
    seen(P, m, '#8fc4ff'); P.keys['skin'] = m; ci = np.clip((dist(m) - 8) / 2, 0, 1).astype(np.float32); P.keys['fins'] = P.mask([curve(q) for q in tw([(960, 330), (1080, 372), (1260, 420), (1420, 500), (1530, 620), (1440, 620), (1280, 640), (1130, 720), (1000, 800)])]); P.where['fins'] = 'outside'; P.keys['horns'] = P.mask([tube(h) for h in tw(horn)]); P.where['horns'] = 'outside'
    for i in range(17):
        t = i / 16; a = L2((930, 330), (930, 830), t); b = np.array([np.interp(t, [0, .25, .5, .75, 1], [1100, 1400, 1470, 1220, 1000]), np.interp(t, [0, .25, .5, .75, 1], [395, 500, 610, 670, 820])])
        for q in tw([(*a, 24), (*L2(a, b, .5), 26), (*L2(a, b, .9), 7)]): P.add('muscular', 'muscle', tube(q), '#c9544c', lines=7, linedir=(.3, 1), core='#e27468', clip=ci, alpha=.8)
        for q in tw([tuple(a), tuple(L2(a, b, .96))]): P.add('skeletal', 'cartilage', tube(q, 6), '#cfe0ea', shadow=.2)
    P.add('skeletal', 'cartilage', [curve(q) for q in tw([(900, 330), (940, 420), (946, 600), (930, 780), (900, 830), (916, 600), (906, 430)])], '#cfe0ea', alpha=.85); spine(P, [(800, 360), (800, 600), (800, 900), (806, 1000), (795, 1130)], 20, 40, (1, .3), 'cartilage'); P.add('skeletal', 'cartilage', curve([(800, 270), (870, 280), (880, 330), (840, 380), (800, 390), (760, 380), (720, 330), (730, 280)]), '#cfe0ea', alpha=.6)
    dg = 'digestive'; P.add(dg, 'mouth', curve([(700, 272), (800, 262), (900, 272), (880, 296), (800, 304), (720, 296)]), '#ef7f8c')
    for i in range(5):
        for q in tw([(836, 400 + i * 36, 7), (868, 392 + i * 36, 9), (900, 404 + i * 36, 7)]): P.add('respiratory', 'gills', [tube([(x, y, 4), (x + (3 if x > cx else -3), y + 20, 2)]) for x, y, w in curve(q, False, 6)], '#ff7d8c', shadow=.2); P.add('respiratory', 'gills', tube(q), '#e2404f')
    P.add(dg, 'liver', curve([(744, 600), (780, 610), (776, 760), (750, 830), (722, 760), (716, 660)]), '#9c4a30', gloss=.9); P.add(dg, 'liver', curve([(856, 600), (820, 610), (824, 700), (850, 790), (878, 740), (884, 660)]), '#a85236', gloss=.9); P.add(dg, 'gullet', tube([(800, 310, 30), (800, 480, 26), (806, 600, 26)]), '#f2b45c')
    P.add(dg, 'stomach', curve([(790, 590), (830, 600), (846, 680), (830, 750), (800, 760), (806, 690), (788, 650)]), '#ec9a47', gloss=.8); P.add(dg, 'gut', curve([(770, 744), (820, 750), (832, 800), (816, 860), (790, 870), (766, 810)]), '#f0a650', lines=17, linedir=(.3, 1), gloss=.9); P.add('circulatory', 'spleen', oval(846, 764, 12, 22, 30), '#8f1f3c'); P.add('excretory', 'kidneys', [curve(q) for q in tw([(826, 800), (842, 806), (846, 870), (828, 884)])], '#a8483c'); P.add(dg, 'pancreas', oval(780, 730, 18, 12, 40), '#f6cf8a', bump=2, grain=8)
    x, y = 800, 556; P.add('circulatory', 'heart', oval(x, y + 14, 34, 18), '#6f86e8', gloss=1); P.add('circulatory', 'heart', curve([(x - 26, y), (x, y - 24), (x + 26, y), (x + 14, y + 20), (x - 14, y + 20)]), '#c93a55', gloss=1, core='#e35a6e')
    gl = [[(800, 532), (800, 420 + i * 30), (840, 400 + i * 36), (896, 404 + i * 36)] for i in range(0, 5, 2)]; wing = [(800, 400), (920, 470), (1100, 520), (1300, 540), (1440, 590)]; back = [(800, 400), (812, 600), (806, 880), (806, 1000)]; vessels(P, tw(wing) + [back], [q for g in gl for q in tw(g)] + tw([(1430, 604), (1290, 560), (1090, 545), (900, 560), (812, 570)]), 10)
    P.add('nervous', 'brain', [oval(800, 316, 34, 25), oval(780, 346, 15, 13), oval(820, 346, 15, 13), oval(800, 368, 22, 17)], PURPLE, bump=2.4, grain=9, core='#c6a6ff'); P.add('nervous', 'cord', [tube([(800, 380, 11), (800, 640, 9), (800, 900, 5)])] + [tube(q) for i in range(6) for q in tw([(800, 430 + i * 62, 5), (930, 410 + i * 72, 4), (1090 - i * 6, 440 + i * 56, 2)])], PURPLE, shadow=.25)
    for q in tw([(928, 300)]): eyeat(P, *q[0], 14, '#30251a'); P.add('nervous', 'brain', tube([(800, 325), (q[0][0], 300)], 6), '#b99af5')
    [P.add('sensory', 'nose', oval(q[0][0], q[0][1], 16, 10), '#ffb1a3') for q in tw([(850, 276)])]
    return P, dict(blood=[(gl[1] + [(850, 480), (800, 460)]), back] + tw(wing) + tw([(1430, 604), (1290, 560), (1090, 545), (900, 560), (812, 570)]), food=[[(800, 200), (800, 300), (800, 480), (810, 620), (826, 720), (800, 760), (800, 860), (800, 910)]], air=[q for i in range(0, 5, 2) for q in tw([(800, 190), (810, 300), (820, 390 + i * 36), (880, 410 + i * 36), (960, 440 + i * 40)])], nerve=[[(928, 300), (810, 320), (800, 640), (800, 900)]] + tw([(800, 330), (800, 492), (930, 482), (1080, 500)]))
def seahorse():
    P = Picture(1400, 1400, SOFT); o = 'outside'; B = Axis([(690, 330, 70), (760, 430, 86), (790, 560, 110), (770, 700, 120), (730, 820, 92), (720, 920, 54), (750, 1020, 42), (800, 1100, 36), (800, 1190, 30), (730, 1220, 24), (690, 1170, 19), (712, 1120, 13), (744, 1138, 8)])
    head = [(690, 250, 130), (620, 300, 96), (540, 340, 50), (460, 376, 36), (420, 392, 46)]; crown = [(712, 196, 40), (730, 140, 30), (760, 120, 12)]; fin = curve([(880, 560), (980, 540), (1010, 620), (980, 700), (880, 690)]); ear = curve([(726, 330), (770, 318), (782, 352), (738, 364)])
    m = join(P, [B.poly(), tube(head), tube(crown)], 9); P.add(o, 'fins', fin, '#f2d27a', alpha=.8, gloss=.5); [P.add(o, None, tube([(880, 570 + i * 14, 5), (992, 556 + i * 17, 2)]), '#c98f2c', shadow=0) for i in range(9)]
    P.add(o, 'armor', m, '#d99a3a', R=80, bump=1.4, grain=14, gloss=.4, core='#e6b25a')
    for i in range(34):
        u = .06 + i * .0275; w = B.at(u)[2]; P.add(o, None, B.tube([(u, -.96, 8), (u + .006, 0, 10), (u, .96, 8)]), '#f0c878', shadow=.35, gloss=.6)
        for v in (-1, 1): P.add(o, None, oval(*B(u, v * 1.02), max(5, w * .11), max(5, w * .11)), '#ffe0a0', gloss=.8)
    for v in (-.4, .35): P.add(o, None, B.tube([(u, v, 6) for u in np.linspace(.05, .95, 30)]), '#e8b85e', shadow=.2)
    pouch = B.blob([(.31, .98), (.36, 1.16), (.43, 1.3), (.5, 1.1), (.52, .7), (.42, .5), (.33, .6)]); P.add(o, 'pouch', pouch, '#eec07a', gloss=.7, bump=.8); P.add(o, 'fins', ear, '#f7dc94', alpha=.9); eyeat(P, 640, 278, 21, '#d9b64a', layer=o, white='#7a5218')
    full = np.maximum(m, P.mask(pouch)); seen(P, full, '#ffd98a'); P.glass('far', P.mask(fin) * .7, '#ffd98a', R=12); P.keys['fins'] = P.mask([fin, ear]); P.where['fins'] = 'outside'; P.keys['armor'] = m; ci = np.clip((dist(full) - 6) / 2, 0, 1).astype(np.float32)
    P.add('muscular', 'muscle', B.tube([(u, -.62, B.at(u)[2] * .5) for u in np.linspace(.08, .95, 26)]), '#cb5049', lines=9, linedir=(.4, .9), core='#e2756a', alpha=.8); P.add('muscular', 'muscle', B.tube([(u, .5, B.at(u)[2] * .6) for u in np.linspace(.5, .95, 20)]), '#cb5049', lines=9, linedir=(.4, .9), core='#e2756a', alpha=.8)
    P.add('skeletal', 'bones', tube([(x, y, w * .8) for x, y, w in head]), BONE, alpha=.5, cut=P.mask(oval(640, 278, 34, 34))); spine(P, [(700, 280)] + [B(u, -.3) for u in np.linspace(.03, .97, 16)], 17, 52, (1, .35))
    P.add('respiratory', 'bladder', B.blob([(.13, -.05), (.17, .2), (.24, .24), (.28, 0), (.24, -.18), (.16, -.2)]), '#dff3fb', alpha=.75, gloss=1.5, rim='#ffffff'); P.add('excretory', 'kidneys', B.tube([(.12, -.24, 14), (.3, -.2, 17), (.44, -.16, 11)]), '#a8483c')
    dg = 'digestive'; P.add(dg, 'mouth', tube([(412, 394, 14), (470, 374, 14), (540, 344, 18), (640, 318, 24), (690, 330, 22)]), '#ef7f8c'); P.add(dg, 'gut', tube([(690, 330, 22)] + B.pts([(.08, .3, 24), (.18, .42, 28), (.28, .3, 28), (.33, .1, 27), (.38, .3, 26), (.43, .34, 22), (.5, .3, 18)])), '#f0a650', bump=.8); P.add(dg, 'liver', B.blob([(.14, .52), (.2, .8), (.28, .78), (.3, .55), (.2, .44)]), '#9c4a30', gloss=.9)
    P.add('reproductive', 'pouch', pouch, PINK, alpha=.55, gloss=1); r = np.random.default_rng(2); [P.add('reproductive', 'babies', [tube([(x, y, 11), (x + 8, y + 14, 9), (x + 2, y + 28, 5), (x - 7, y + 32, 3)]), tube([(x, y, 9), (x - 13, y + 4, 4)])], '#ffe0a8', shadow=.3) for x, y in [B(u, v) for u, v in ((.36, .9), (.39, 1.08), (.42, .82), (.43, 1.12), (.46, .95), (.47, .7), (.385, .72))]]
    for i in range(4): c = (704 + i * 15, 300 + i * 10); P.add('respiratory', 'gills', [oval(c[0] + a * 5, c[1] + b * 9, 7, 7) for a, b in ((0, 0), (1, 1), (-1, -1), (1, -1), (0, 2))], '#e2404f', core='#ff8a92', gloss=.8)
    x, y = 700, 392; P.add('circulatory', 'heart', oval(x + 14, y + 14, 16, 14), '#6f86e8', gloss=1); P.add('circulatory', 'heart', oval(x, y, 18, 16), '#c93a55', gloss=1, core='#e35a6e')
    ao = [(720, 310)] + [B(u, -.1) for u in (.05, .2, .4, .6, .8, .95)]; vn = [B(u, .02) for u in (.95, .8, .6, .4, .2, .08)] + [(714, 406)]; vessels(P, [ao], [vn, [(x, y), (706, 350), (716, 316)]], 9)
    c = [(706, 268)] + [B(u, -.42) for u in (.03, .2, .4, .6, .8, .95)]; P.add('nervous', 'cord', tube([(*p, 9 - i) for i, p in enumerate(c)]), PURPLE); P.add('nervous', 'brain', [oval(664, 252, 14, 10), oval(684, 244, 18, 15), oval(706, 252, 14, 13)], PURPLE, core='#c6a6ff'); eyeat(P, 640, 278, 21, '#d9b64a')
    return P, dict(blood=[ao, vn + [(706, 350), (716, 316)]], food=[[(400, 398), (470, 374), (540, 344), (640, 318), (690, 330)] + [B(u, v) for u, v in ((.08, .3), (.18, .42), (.28, .3), (.33, .1), (.38, .3), (.43, .34), (.5, .3), (.53, .5))]], air=[[(396, 400), (540, 344), (650, 316), (710, 310), (770, 296), (820, 280)]], nerve=[[(640, 278), (684, 244)] + c])
def dolphin():
    P = Picture(1700, 1100, ['far', 'glass', 'fat', 'muscular', 'skeletal', 'excretory', 'digestive', 'respiratory', 'circulatory', 'nervous', 'glands', 'sensory', 'outside']); o = 'outside'
    F = Frame([(560, 420), (700, 380), (880, 380), (1060, 430), (1200, 500)], [(540, 680), (700, 740), (880, 730), (1060, 670), (1200, 590)]); hd = Head((470, 540), 300, 4)
    head = curve([(560, 412), (480, 402), (400, 420), (345, 470), (322, 530), (250, 552), (176, 566), (160, 588), (180, 604), (260, 612), (340, 630), (420, 660), (540, 690), (600, 560)]); stem = [(1160, 545, 130), (1300, 560, 74), (1420, 570, 46), (1480, 574, 40)]
    fluke = curve([(1450, 560), (1520, 500), (1610, 462), (1590, 540), (1560, 580), (1600, 640), (1610, 690), (1520, 640), (1450, 592)]); dors = curve([(800, 392), (880, 290), (960, 262), (950, 340), (985, 410)]); flip_ = curve([(560, 640), (640, 650), (690, 760), (700, 850), (640, 820), (570, 730)])
    m = join(P, [F.poly(), head, tube(stem)], 14); c1, c2 = hexc('#6d7f92'), hexc('#d5dde2'); yb = lambda x: np.interp(x, [150, 340, 560, 880, 1200, 1500], [592, 600, 628, 640, 580, 580])
    for q in (fluke, dors): P.add(o, 'fins', q, '#5f7083', gloss=.8, R=40)
    P.add(o, 'skin', m, '#6d7f92', tex=lambda x, y: (lambda k: c1 * (1 - k) + c2 * k)(np.clip((y - yb(x)) / 60, 0, 1)[..., None]), R=150, gloss=1.1); P.add(o, 'fins', flip_, '#586a7d', gloss=.8); P.add(o, None, tube([(176, 588, 4), (270, 588, 5), (350, 600, 5), (384, 588, 4)]), '#3b4855', shadow=0); P.add(o, 'eye', oval(412, 572, 14, 11), '#14100e', gloss=1.8); P.add(o, 'blowhole', oval(520, 407, 18, 6), '#2a333d')
    fm = P.mask([fluke, dors, flip_]); seen(P, np.maximum(m, fm)); P.keys['skin'] = m; P.keys['fins'] = fm; P.where['fins'] = 'outside'; ci = np.clip((dist(m) - 5) / 2, 0, 1).astype(np.float32); in_ = np.clip((dist(m) - 26) / 3, 0, 1).astype(np.float32); trunk = P.mask([F.poly(), tube(stem)])
    P.add('fat', 'blubber', ci * trunk, '#f3dfa8', cut=in_, alpha=.6, gloss=.6, shadow=.1)
    for i in range(6): t = i / 5; P.add('muscular', 'muscle', tube([(620 + i * 40, 430 - 10 * t, 14), (900, 412 + i * 11, 22), (1200, 520 + i * 6, 18), (1440, 562 + i * 3, 6)]), '#cb5049', lines=8, linedir=(.2, 1), core='#e2756a', clip=in_, alpha=.8); P.add('muscular', 'muscle', tube([(1000, 690 - i * 10, 12), (1200, 600 - i * 5, 16), (1440, 584 - i * 2, 5)]), '#c04b48', lines=8, linedir=(.2, 1), core='#dc6a60', clip=in_, alpha=.8)
    P.add('skeletal', 'bones', curve([(556, 440), (500, 432), (452, 470), (400, 510), (300, 548), (180, 566), (180, 582), (320, 586), (440, 600), (530, 600), (570, 530)]), BONE, alpha=.8, cut=P.mask(oval(412, 572, 22, 18))); P.add('skeletal', 'bones', tube([(180, 598, 9), (300, 606, 14), (420, 630, 22), (500, 624, 14)]), BONE); spine(P, [(560, 520)] + [F(u, .2) for u in (.05, .3, .6, .9)] + [(1300, 556), (1470, 572)], 24, 46, (1, .5), spike=lambda t: 50 * (1 - t) + 8); ribs(P, F, .08, .5, 11, 9, v0=.22, v1=.88)
    P.add('skeletal', 'finbones', [tube([(590, 640, 24), (612, 690, 20)])] + [tube([(600 + i * 13, 696, 9), (616 + i * 14, 750, 8), (634 + i * 12, 812 - abs(i - 2) * 9, 5)]) for i in range(5)] + [tube([(604, 676, 14), (606, 712, 12)]), tube([(630, 676, 14), (642, 712, 12)])], BONE); P.add('skeletal', 'bones', [tube([(1030, 640, 9), (1090, 626, 6)])], BONE)
    s = dict(throat=[(520, 420), (516, 560)], gulp=[(330, 594), (460, 606), (540, 600)], windpipe=1, stomachs=[('stomach', [(.5, .42), (.56, .36), (.62, .46), (.6, .66), (.54, .7), (.49, .58)], '#ec9a47'), ('stomach', [(.6, .56), (.66, .5), (.7, .6), (.67, .72), (.61, .7)], '#e08a3a'), ('stomach', [(.68, .44), (.72, .42), (.74, .5), (.7, .54)], '#f3b45e')], gall=0, gut=(.64, .98, .5, .86), rows=4, colon=[(.96, .6, .05), (1.0, .7, .05), (1.02, .86, .04)], spl=[(.6, .38), (.63, .38), (.64, .44), (.61, .45)], liver=[(.44, .3), (.5, .34), (.52, .56), (.5, .8), (.44, .92), (.39, .74), (.41, .5)])
    P.add('digestive', 'mouth', tube([(186, 592, 10), (300, 593, 18), (420, 604, 22), (470, 606, 18)]), '#ef7f8c', gloss=.9)
    x, y, r = guts(P, F, s); P.add('respiratory', 'blowhole', tube([(520, 408, 26), (512, 470, 20), (516, 560, 18)]), '#6cc4f2', gloss=.9); P.add('respiratory', 'blowhole', [oval(494, 446, 20, 13), oval(538, 452, 17, 12)], '#a9e6ff', alpha=.8)
    P.add('glands', 'melon', curve([(484, 414), (410, 428), (352, 478), (344, 520), (420, 508), (470, 470)]), '#f7d774', gloss=1.4, alpha=.92); P.add('glands', 'jawfat', tube([(250, 606, 9), (360, 622, 22), (470, 612, 26), (516, 590, 14)]), '#f7d774', gloss=1.2, alpha=.8)
    ao = [(x, y - r), (x + 10, y - r * 1.6)] + [F(u, .3) for u in (.35, .6, .9)] + [(1300, 566), (1460, 576), (1560, 520)]; up = [(x, y - r), (560, 560), (520, 500)]; vn = [(1560, 640), (1440, 588), (1290, 580)] + [F(u, .38) for u in (.9, .6, .4)] + [(x - r * .4, y - r * .5)]; fw = [(x, y - r * .5), (606, 660), (640, 760), (676, 830)]; vessels(P, [ao, up, fw], [vn, [(p[0] + 10, p[1] + 6) for p in fw]], 13)
    c = [(544, 500)] + [F(u, .15) for u in (.05, .3, .6, .9)] + [(1300, 548), (1430, 566)]; P.add('nervous', 'cord', tube([(*p, 12 - i) for i, p in enumerate(c)]), PURPLE); P.add('nervous', 'cord', tube([(*F(.08, .15), 7), (600, 660, 5), (650, 780, 3)]), '#b99af5')
    P.add('nervous', 'brain', oval(540, 512, 30, 24), '#8f6be0', lines=5, linedir=(.3, 1)); P.add('nervous', 'brain', oval(496, 482, 52, 40, 12), PURPLE, bump=3.4, grain=9, core='#c6a6ff'); eyeat(P, 412, 572, 12, '#3a2a1e'); P.add('sensory', 'ear', [oval(518, 584, 16, 12)], '#6fe0c8', core='#2d8f84')
    g = [p[:2] for p in coil(F, s['gut'], 4)]
    return P, dict(blood=[ao, up, fw, vn], food=[[(170, 592), (330, 594), (460, 606), (540, 600)] + [F(u, v) for u, v in ((.08, .34), (.25, .33), (.42, .36), (.55, .5), (.64, .6), (.71, .48))], g], air=[[(520, 380), (518, 420), (512, 470), (516, 560), F(.06, .42), F(.2, .42), F(.38, .3)], [F(.2, .42), F(.26, .62)]], nerve=[[(520, 584), (500, 490)] + c, [(500, 490)] + c[:2] + [(600, 660), (650, 780)]])
