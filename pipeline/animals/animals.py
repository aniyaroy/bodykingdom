"""The see-through animals. Each function draws one animal and returns the picture and the flow lines (blood, air, food, signals).
Layers: 'outside' is the animal as you see it, 'glass' its see-through outline, and one layer per body system."""
from paint import *

RED, BLUE, ORANGE, PURPLE, GREEN, YELLOW, PINK, BONE = '#e2404f', '#4fb4ea', '#e99a3c', '#a883ee', '#59c987', '#e8c65a', '#ee79b4', '#dfe3e6'
r2 = np.random.default_rng(3)

def heart(P, p, w, key='heart', aorta=None, layer='circulatory', n=7, col=RED, core='#ff6d6d'):
    """Insect heart: a long tube with chambers along the back."""
    if aorta: P.add(layer, key, tube(aorta, w * .42), col, bump=.6)
    q = curve(p, False, 2); q = q[:, :2]; t = np.linspace(0, 1, len(q)); wid = w * (.62 + .38 * np.abs(np.sin(t * np.pi * n))) * (1 - .35 * t)
    T = Tube(np.c_[q, wid], smooth=False); P.add(layer, key, T, col, bump=.8, core=core)

def cord(P, p, beads, key='cord', w=9, layer='nervous', col=PURPLE):
    P.add(layer, key, [tube([(x, y - w * .45) for x, y in p], w * .62), tube([(x, y + w * .45) for x, y in p], w * .62)], col)
    for x, y, r in beads: P.add(layer, key, oval(x, y, r * 1.3, r), col, core='#c9aaff')

def twig(P, layer, key, a, ang, L, w, col, depth=3, seed=0, out=None):
    """A branching tube, thinner at every fork."""
    r = np.random.default_rng(seed); segs = []
    def go(x, y, an, L, w, d):
        pts = [(x, y)]; a2 = an
        for _ in range(4): a2 += r.uniform(-.22, .22); x += np.cos(a2) * L / 4; y += np.sin(a2) * L / 4; pts.append((x, y))
        segs.append(tube([(px, py, w * (1 - .35 * i / 4)) for i, (px, py) in enumerate(pts)]))
        if d: go(x, y, a2 - r.uniform(.3, .75), L * r.uniform(.55, .8), w * .62, d - 1); go(x, y, a2 + r.uniform(.3, .75), L * r.uniform(.55, .8), w * .62, d - 1)
    go(*a, ang, L, w, depth); P.add(layer, key, segs, col, gloss=.7, shadow=.3)

# ------------------------------------------------------------------ butterfly
def butterfly():
    P = Picture(1600, 1200, ['farwing', 'glass', 'muscular', 'fat', 'respiratory', 'reproductive', 'digestive', 'excretory', 'nervous', 'circulatory', 'sensory', 'outside'])
    fore = curve([(612, 722), (618, 560), (700, 330), (850, 130), (985, 48), (1068, 62), (1088, 160), (1050, 320), (985, 470), (860, 640), (700, 742)])
    hind = curve([(655, 735), (760, 590), (930, 450), (1110, 405), (1250, 470), (1322, 600), (1300, 735), (1190, 812), (1010, 806), (820, 775)])
    head = oval(452, 806, 56, 58); thorax = curve([(498, 800), (520, 735), (600, 700), (700, 712), (768, 765), (772, 850), (700, 902), (590, 900), (515, 868)])
    abd = curve([(745, 775), (850, 778), (1000, 812), (1130, 866), (1200, 922), (1196, 954), (1130, 962), (1000, 942), (860, 912), (750, 872)])
    eye = oval(436, 800, 36, 41)
    legs = [[(600, 885, 17), (560, 985, 13), (610, 1080, 9), (570, 1130, 6)], [(680, 890, 18), (700, 1000, 13), (650, 1095, 9), (610, 1135, 6)]]
    farlegs = [[(570, 885, 15), (500, 970, 11), (520, 1065, 8), (480, 1120, 5)], [(710, 885, 16), (770, 985, 11), (740, 1085, 8), (705, 1130, 5)]]
    fleg = [(545, 870, 11), (505, 905, 8), (540, 925, 6)]
    ant = [[(440, 757), (370, 640), (285, 530), (215, 470)], [(455, 752), (420, 620), (365, 500), (305, 425)]]
    prob = curve([(418, 850, 9), (392, 892, 8), (386, 940, 8), (418, 966, 7), (448, 944, 7), (440, 914, 6), (418, 920, 5), (420, 934, 4)], False, 3)
    vf = [[(620, 715), (690, 480), (830, 230), (985, 70)], [(630, 715), (760, 480), (920, 270), (1072, 130)], [(640, 715), (800, 510), (950, 370), (1062, 270)], [(655, 718), (820, 560), (930, 465), (1020, 400)], [(670, 725), (820, 620), (900, 565), (950, 530)], [(690, 470), (790, 420), (850, 440), (800, 510)]]
    vh = [[(670, 735), (800, 600), (960, 480), (1110, 415)], [(680, 735), (850, 610), (1050, 500), (1235, 475)], [(690, 738), (900, 640), (1120, 580), (1312, 585)], [(700, 742), (900, 690), (1120, 675), (1308, 700)], [(710, 748), (900, 735), (1080, 750), (1215, 798)], [(960, 480), (1000, 560), (990, 610), (900, 640)]]
    # outside: orange wings with black veins and white dots
    o = 'outside'
    for l in farlegs: P.add(o, None, tube(l), '#15151c')
    def wing(shape, veins, col, dots):
        m = P.mask(shape); d = dist(m); band = np.clip((d - 34) / 3, 0, 1).astype(np.float32)
        P.add(o, 'wing', shape, '#17131a', R=9, gloss=.2, bump=.4, grain=5)
        P.add(o, None, m * band, col, R=6, gloss=.15, bump=.5, grain=5, shadow=0)
        P.add(o, None, [tube(v, 9) for v in veins], '#17131a', R=5, gloss=.2, shadow=.2, clip=m)
        for ring, r in ((11, 4.2), (24, 6)):
            c, _ = cv2.findContours((d > ring).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)[:, 0] / K
            step = px(30 if r > 5 else 21)
            for x, y in c[::step]:
                if dots(x, y): P.add(o, None, oval(x, y, r, r * .8), '#f6f1e6', R=3, gloss=0, shadow=0)
    wing(fore, vf, '#f07f1d', lambda x, y: x > 900 or y < 400 and x > 830); wing(hind, vh, '#f5a849', lambda x, y: x > 1000)
    for l in legs: P.add(o, None, tube(l), '#191922', gloss=.8)
    P.add(o, None, tube(fleg), '#191922'); P.add(o, None, [tube(a, 5) for a in ant], '#1b1b22')
    for a in ant: P.add(o, None, oval(*a[-1], 15, 8, 42), '#1b1b22')
    P.add(o, None, tube(prob), '#25202a')
    P.add(o, None, abd, '#1f1c26', bump=1.6, grain=9, lines=0, gloss=.35)
    for i in range(7): x = 805 + i * 56; P.add(o, None, tube([(x, 782 + i * i * 2.2 + i * 5), (x + 8, 850 + i * 14), (x - 2, 905 + i * 7)], 4), '#5b4a43', clip=P.mask(abd), shadow=0)
    P.add(o, None, thorax, '#1d1a24', bump=3, grain=9, gloss=.25); P.add(o, None, head, '#1d1a24', bump=2, grain=8)
    for x, y in [(560, 760), (590, 742), (548, 800), (575, 835), (610, 865), (650, 740), (478, 765), (488, 845), (470, 858), (640, 785), (690, 860)]: P.add(o, None, oval(x, y, 7, 6), '#f3eee6', shadow=0)
    P.add(o, 'eye', eye, '#3a2630', gloss=1.2, core='#5a3340')
    # see-through
    g = 'glass'
    for l in farlegs: P.glass(g, P.mask(tube(l)) * .5, R=8)
    for w in (hind, fore): P.glass(g, P.mask(w), '#ffb066', R=40)
    P.add(g, 'wing', [tube(v, 5) for v in vf], '#ffb066', gloss=.4, shadow=0, alpha=.75, clip=P.mask(fore), cut=P.mask(hind)); P.add(g, 'wing', [tube(v, 5) for v in vh], '#ffb066', gloss=.4, shadow=0, alpha=.75, clip=P.mask(hind))
    body = np.maximum.reduce([P.mask(s) for s in [abd, thorax, head] + [tube(l) for l in legs] + [tube(fleg)]])
    P.glass(g, body, R=22); inside = P.mask([abd, thorax, head]); ci = np.clip((dist(inside) - 5) / 2, 0, 1).astype(np.float32)
    # flight muscles fill the thorax: long ones front to back, tall ones top to bottom
    for i, y in enumerate([742, 766, 790]): P.add('muscular', 'muscle', tube([(535 + i * 2, y + 14, 16), (580, y - 2, 25), (660, y - 6, 26), (750, y + 12, 16)]), '#d05a50', lines=7, linedir=(.1, 1), clip=ci, core='#e8776a')
    for i, x in enumerate([560, 594, 628, 662, 696, 728]): P.add('muscular', 'muscle', tube([(x + 6, 798, 14), (x, 838, 25), (x - 4, 888, 14)]), '#bf4c49', lines=7, linedir=(1, .1), clip=ci, core='#dc6a60')
    # fat body
    for i in range(34): x = 800 + r2.random() * 370; y = 790 + (x - 760) * .29 + r2.uniform(-6, 95) * (1 - (x - 760) / 620); P.add('fat', 'fat', oval(x, y, r2.uniform(11, 19), r2.uniform(9, 14), 20), '#efd98a', clip=ci, gloss=.8, rim='#ffffff')
    # air tubes, with a hole on each side segment
    trunk = [(480, 850), (560, 872), (700, 868), (820, 882), (980, 922), (1130, 946)]; tr = 'respiratory'
    P.add(tr, 'air', tube(trunk, 8), BLUE, gloss=.9)
    for i, (x, y) in enumerate([(545, 868), (725, 870), (806, 880), (868, 893), (930, 909), (992, 924), (1054, 936), (1112, 944)]):
        twig(P, tr, 'air', (x, y), -1.35 + .1 * (i % 3), 38 if i > 1 else 60, 5, BLUE, 3, seed=i + 2); P.add(tr, 'air', oval(x, y + 8, 7, 9), '#8bd9ff', core='#0d2f4a')
    twig(P, tr, 'air', (480, 850), -2.1, 34, 5, BLUE, 2, seed=30)
    twig(P, tr, 'air', (640, 868), -1.2, 90, 6, BLUE, 3, seed=33)
    # eggs in long strings
    for k, (a, b) in enumerate([((900, 905), (1130, 925)), ((905, 922), (1140, 938))]):
        for j in range(12): t = j / 11; P.add('reproductive', 'eggs', oval(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 5 * np.sin(j * 1.1 + k), 5 + 7 * t, 5 + 6 * t), '#f2a6cc', core='#ffe1ee', gloss=.9, clip=ci)
    P.add('reproductive', 'eggs', tube([(1130, 932), (1165, 942), (1192, 942)], 10), PINK, clip=ci)
    # food: tongue, pump, throat, crop, midgut, hindgut
    dg = 'digestive'
    P.add(dg, 'tongue', tube(prob), '#f0b060', gloss=.8); P.add(dg, 'tongue', oval(432, 838, 17, 13), ORANGE)
    P.add(dg, 'gullet', tube([(445, 832), (500, 818), (580, 818), (690, 822), (790, 828)], 8), '#f2b45c')
    P.add(dg, 'crop', curve([(782, 822), (800, 796), (850, 786), (905, 800), (922, 826), (890, 845), (830, 845), (792, 838)]), '#ffc45c', alpha=.86, gloss=1, bump=.6, rim='#ffffff')
    P.add(dg, 'midgut', curve([(786, 836), (830, 846), (900, 850), (965, 868), (1012, 890), (1006, 908), (960, 902), (880, 882), (800, 860)]), '#e08a35', bump=1.4, grain=12, core='#f3a94f')
    P.add(dg, 'hindgut', tube([(1006, 899, 14), (1040, 890, 10), (1068, 905, 10), (1100, 908, 13), (1140, 922, 22), (1168, 935, 18), (1193, 945, 8)]), '#b8763c', bump=.6)
    for k, pts in enumerate([[(1010, 893), (985, 860), (930, 846), (960, 880), (1040, 878), (1080, 890), (1030, 868)], [(1012, 903), (985, 925), (925, 905), (890, 893), (940, 920), (1010, 930), (1060, 925)], [(1014, 898), (1050, 872), (1100, 892), (1130, 910), (1080, 896), (1040, 912)]]): P.add('excretory', 'tubules', tube(pts, 5.5), '#d7dd5f', gloss=.7, clip=ci)
    # nerves
    cord(P, [(470, 838), (540, 880), (620, 888), (700, 888), (800, 892), (920, 918), (1050, 944), (1130, 950)], [(548, 880, 12), (620, 888, 15), (690, 888, 15), (830, 898, 7), (910, 916, 7), (990, 933, 7), (1075, 946, 9)], w=8)
    P.add('nervous', 'brain', [oval(470, 780, 22, 24, 10), oval(488, 800, 14, 15)], PURPLE, bump=2, grain=9, core='#c6a6ff'); P.add('nervous', 'brain', tube([(476, 796), (478, 820), (470, 838)], 9), PURPLE)
    P.add('nervous', 'brain', oval(470, 838, 14, 10), PURPLE)
    heart(P, [(775, 781), (880, 789), (1000, 818), (1120, 868), (1178, 908)], 15, aorta=[(775, 781), (735, 742), (650, 712), (560, 726), (505, 762), (478, 760)])
    P.add('sensory', 'eye', eye, '#6fe0c8', alpha=.8, gloss=1); 
    for a in np.arange(-34, 35, 8.0):
        for b in np.arange(-38, 39, 7.0):
            x = a + (4 if int((b + 38) / 7) % 2 else 0)
            if (x / 34) ** 2 + (b / 39) ** 2 < .9: P.add('sensory', 'eye', oval(436 + x, 800 + b, 3.9, 3.9, n=6), '#8ff2dc', shadow=0, gloss=.9)
    P.add('sensory', 'antenna', [tube(a, 6) for a in ant], '#6fe0c8', gloss=.8)
    for a in ant: P.add('sensory', 'antenna', oval(*a[-1], 16, 9, 42), '#8ff2dc', bump=1, grain=5)
    fl = dict(blood=[[(1178, 908), (1120, 868), (1000, 818), (880, 789), (775, 781), (735, 742), (650, 712), (560, 726), (505, 762), (478, 760)], [(478, 780), (500, 850), (620, 875), (800, 890), (1000, 930), (1150, 940), (1178, 912)], [(640, 712), (700, 480), (830, 230), (1000, 90), (1072, 130), (1000, 330), (820, 560), (670, 725)]],
              food=[[(420, 934), (440, 914), (448, 944), (418, 966), (386, 940), (392, 892), (418, 850), (445, 832), (580, 818), (690, 822), (790, 830), (850, 815)], [(850, 815), (800, 845), (900, 866), (1006, 899), (1040, 890), (1100, 908), (1168, 935), (1195, 946)]],
              air=[[(725, 878), (700, 868), (640, 868), (655, 790)], [(868, 900), (870, 893), (880, 860), (885, 840)], [(992, 932), (995, 924), (1000, 890)], [(545, 876), (550, 868), (590, 820)], [(1112, 950), (1115, 940), (1120, 905)]],
              nerve=[[(436, 800), (470, 780), (478, 820), (548, 880), (620, 888), (640, 800)], [(215, 470), (285, 530), (370, 640), (440, 757), (470, 780)], [(470, 838), (620, 888), (800, 892), (1050, 944), (1130, 950)]])
    return P, fl

# ------------------------------------------------------------------ ant (worker)
def ant():
    P = Picture(1600, 1200, ['glass', 'muscular', 'fat', 'respiratory', 'glands', 'digestive', 'excretory', 'reproductive', 'nervous', 'circulatory', 'sensory', 'outside'])
    head = curve([(262, 640), (258, 560), (300, 480), (385, 446), (468, 470), (505, 540), (490, 620), (430, 676), (345, 690)])
    meso = curve([(520, 560), (548, 500), (620, 474), (700, 492), (770, 520), (850, 545), (905, 590), (912, 645), (850, 672), (740, 672), (620, 660), (545, 620)])
    pet = curve([(925, 640), (948, 590), (968, 556), (990, 590), (1012, 640), (985, 664), (948, 664)])
    gas = curve([(1022, 640), (1040, 540), (1130, 458), (1260, 450), (1380, 505), (1450, 600), (1470, 665), (1400, 730), (1280, 768), (1140, 752), (1050, 705)])
    neck = tube([(480, 575, 34), (545, 575, 40)]); joints = [neck, tube([(895, 632, 36), (940, 640, 30)]), tube([(995, 645, 30), (1045, 648, 44)])]
    jaw = [curve([(290, 640), (238, 650), (190, 700), (182, 748), (214, 742), (232, 722), (246, 740), (262, 716), (300, 690)])]
    eye = oval(402, 545, 27, 33, 15)
    an = [[(312, 560, 13), (255, 440, 11), (215, 330, 11)], [(215, 330, 9), (150, 380, 10), (100, 450, 12), (70, 520, 13)]]
    legs = [[(590, 640, 34), (560, 690, 27), (480, 640, 21), (400, 800, 15), (340, 960, 10), (280, 985, 7)], [(715, 655, 34), (715, 710, 27), (690, 640, 20), (660, 830, 15), (640, 1000, 10), (590, 1020, 7)], [(840, 655, 34), (850, 712, 27), (960, 700, 22), (1040, 850, 16), (1120, 1005, 10), (1170, 1020, 7)]]
    legs = [[(590, 645, 36), (570, 700, 27), (470, 745, 21), (415, 860, 14), (365, 985, 9), (310, 1002, 6)], [(715, 660, 36), (722, 715, 27), (668, 790, 21), (668, 900, 14), (640, 1005, 9), (585, 1020, 6)], [(840, 655, 36), (858, 712, 27), (960, 770, 21), (1020, 880, 14), (1095, 1000, 9), (1150, 1015, 6)]]
    far = [[(610, 630, 28), (520, 700, 18), (440, 790, 12), (440, 940, 8), (400, 960, 5)], [(735, 650, 28), (780, 780, 18), (760, 900, 12), (745, 960, 7), (710, 972, 5)], [(860, 640, 28), (960, 720, 18), (1085, 850, 12), (1180, 955, 7), (1225, 965, 5)]]
    o = 'outside'; C = '#8a3f1f'
    for l in far: P.add(o, None, tube(l), '#4f2414')
    P.add(o, None, [tube([(330, 520, 12), (300, 400, 10), (290, 300, 10)]), tube([(290, 300, 8), (225, 320, 9), (165, 385, 11), (135, 450, 12)])], '#4f2414')
    for j in joints: P.add(o, None, j, '#6d3018')
    P.add(o, None, pet, C, bump=.8); P.add(o, None, gas, '#4a2216', bump=.7, gloss=1.2, core='#6a3019')
    for q in [[(1130, 462), (1108, 600), (1140, 748)], [(1262, 452), (1262, 600), (1282, 764)], [(1376, 505), (1392, 610), (1402, 726)]]: P.add(o, None, tube(q, 5), '#27110b', clip=P.mask(gas), shadow=0)
    P.add(o, None, meso, C, bump=1, gloss=.8, core='#a54f28')
    for q in [[(655, 482), (640, 570), (600, 655)], [(775, 522), (770, 600), (775, 672)]]: P.add(o, None, tube(q, 4), '#4b2010', shadow=0)
    P.add(o, 'jaws', jaw, '#5d2712', gloss=1); P.add(o, None, head, C, bump=1, gloss=.8, core='#a9522a')
    for l in legs: P.add(o, None, tube(l), '#7a371b', gloss=.7)
    P.add(o, 'eye', eye, '#1a1013', gloss=1.4)
    for a in an: P.add(o, 'antenna', tube(a), '#7a371b')
    for i in range(70):
        s = [head, meso, gas][i % 3]; k = r2.integers(len(s)); x, y = s[k]; cx, cy = s.mean(0); L = np.hypot(x - cx, y - cy); u, v = (x - cx) / L, (y - cy) / L
        P.add(o, None, tube([(x, y), (x + u * 14 + 4, y + v * 14)], 1.6), '#d99a5c', shadow=0)
    g = 'glass'
    for l in far: P.glass(g, P.mask(tube(l)) * .45, R=8)
    P.glass(g, np.maximum.reduce([P.mask(s) for s in [head, meso, pet, gas] + joints + [tube(l) for l in legs]]), R=26)
    for a in an: P.glass(g, P.mask(tube(a)), R=8)
    inn = P.mask([head, meso, pet, gas] + joints); ci = np.clip((dist(inn) - 7) / 2, 0, 1).astype(np.float32)
    # muscles: a huge pair for the jaws, and one for each leg
    for i, (a, b) in enumerate([((470, 500), (318, 655)), ((485, 545), (320, 662)), ((480, 595), (322, 668)), ((440, 475), (312, 645)), ((455, 640), (326, 674))]): P.add('muscular', 'jawmuscle', tube([a + (30,), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 26), b + (8,)]), '#c9544c', lines=6, linedir=(.65, .75), clip=ci, core='#e27468')
    P.add('muscular', 'jaws', jaw, '#e6b27c', gloss=1)
    for x, d in [(590, -1), (715, 0), (840, 1)]:
        for j in range(3): P.add('muscular', 'legmuscle', tube([(x - 34 + j * 32 + d * 6, 520 + abs(j - 1) * 14 + (x - 590) * .13, 18), (x - 12 + j * 14, 590 + (x - 590) * .06, 24), (x, 655, 12)]), '#c04b48', lines=6, linedir=(1, .2), clip=ci, core='#dc6a60')
    for l in legs: P.add('muscular', 'legmuscle', tube([(l[1][0], l[1][1], 14), ((l[1][0] + l[2][0]) / 2, (l[1][1] + l[2][1]) / 2, 13), (l[2][0], l[2][1], 7)]), '#c9544c', lines=5, linedir=(.3, 1))
    for i in range(46):
        a = r2.random() * 6.28; q = r2.uniform(.74, .93); x = 1245 + np.cos(a) * 205 * q; y = 612 + np.sin(a) * 150 * q; P.add('fat', 'fat', oval(x, y, r2.uniform(14, 23), r2.uniform(12, 17), np.degrees(a) + 90), '#efd98a', clip=ci, gloss=.8)
    tr = 'respiratory'
    P.add(tr, 'air', tube([(385, 620), (520, 600), (640, 625), (800, 640), (960, 648), (1070, 690), (1200, 740), (1330, 735), (1420, 690)], 9), BLUE, gloss=.9)
    for i, (x, y, a) in enumerate([(640, 625, -1.5), (830, 640, -1.4), (965, 648, -1.6), (1085, 698, -1.2), (1180, 736, -1.4), (1275, 744, -1.5), (1365, 722, -1.9)]):
        twig(P, tr, 'air', (x, y), a, 34 if i == 2 else 62, 6, BLUE, 1 if i == 2 else 3, seed=i + 60); P.add(tr, 'air', oval(x, y + 7, 9, 11), '#8bd9ff', core='#0d2f4a')
    twig(P, tr, 'air', (385, 620), -2.0, 50, 6, BLUE, 3, seed=77)
    # glands
    P.add('glands', 'medglands', curve([(858, 618), (880, 596), (905, 612), (902, 645), (870, 655), (852, 640)]), GREEN, bump=2, grain=10, clip=ci)
    dg = 'digestive'
    P.add(dg, 'gullet', tube([(300, 668, 12), (350, 625, 13), (440, 592, 11), (540, 580, 10), (720, 590, 10), (880, 622, 10), (965, 634, 9), (1040, 630, 10)]), '#f2b45c')
    P.add(dg, 'gullet', oval(312, 660, 20, 14, -30), ORANGE)
    P.add(dg, 'crop', curve([(1034, 632), (1070, 560), (1140, 505), (1225, 508), (1268, 560), (1258, 622), (1200, 660), (1110, 668), (1050, 656)]), '#ffc65f', alpha=.84, gloss=1.2, bump=.8, rim='#ffffff')
    P.add(dg, 'valve', curve([(1250, 600), (1275, 588), (1298, 600), (1300, 622), (1276, 634), (1252, 626)]), '#c96a2a', bump=2, grain=7)
    P.add(dg, 'midgut', curve([(1296, 612), (1312, 570), (1355, 562), (1392, 596), (1394, 648), (1358, 676), (1315, 662)]), '#e08a35', bump=1.8, grain=14, core='#f3a94f')
    P.add(dg, 'hindgut', tube([(1378, 662, 16), (1372, 694, 13), (1402, 706, 15), (1420, 690, 26), (1440, 678, 24), (1462, 668, 9)]), '#b8763c')
    for pts in [[(1376, 672), (1330, 700), (1270, 690), (1290, 662), (1330, 690)], [(1380, 668), (1410, 640), (1420, 590), (1392, 560), (1408, 610)], [(1374, 678), (1340, 722), (1280, 716), (1230, 700), (1290, 730)], [(1385, 665), (1430, 640), (1432, 610), (1412, 640)]]: P.add('excretory', 'tubules', tube(pts, 7), '#d7dd5f', clip=ci)
    P.add('glands', 'venom', curve([(1300, 735), (1316, 700), (1356, 694), (1384, 712), (1376, 738), (1336, 750)]), '#9be36a', alpha=.88, gloss=1.2, rim='#ffffff'); P.add('glands', 'venom', tube([(1378, 724, 10), (1420, 712, 8), (1452, 694, 6), (1486, 676, 3)]), '#c8f09a', gloss=1)
    cord(P, [(372, 610), (430, 632), (560, 628), (720, 645), (860, 650), (965, 655), (1060, 700), (1160, 745), (1260, 752), (1330, 745)], [(585, 634, 17), (715, 645, 18), (840, 650, 18), (968, 656, 9), (1090, 716, 10), (1180, 746, 10), (1280, 750, 13)], w=9)
    P.add('nervous', 'brain', [oval(352, 545, 40, 30, -15), oval(372, 516, 26, 17, -15), oval(330, 522, 24, 17, -20), oval(324, 575, 20, 17)], PURPLE, bump=2.4, grain=11, core='#c6a6ff'); P.add('nervous', 'brain', [tube([(366, 566), (376, 590), (372, 610)], 12), oval(374, 612, 21, 14)], PURPLE)
    P.add('nervous', 'brain', tube([(378, 545), (398, 545)], 13), PURPLE)
    heart(P, [(1050, 560), (1130, 482), (1255, 474), (1370, 526), (1430, 604)], 19, aorta=[(1050, 562), (1015, 612), (968, 604), (920, 604), (850, 562), (770, 536), (690, 506), (610, 490), (550, 540), (470, 520), (400, 492)])
    P.add('sensory', 'eye', eye, '#6fe0c8', alpha=.8, gloss=1)
    for a in np.arange(-26, 27, 9.0):
        for b in np.arange(-32, 33, 8.0):
            x = a + (4.5 if int((b + 32) / 8) % 2 else 0)
            if (x / 26) ** 2 + (b / 32) ** 2 < .85: P.add('sensory', 'eye', oval(402 + x, 545 + b, 4.4, 4.4, n=6), '#8ff2dc', shadow=0, gloss=.9)
    P.add('sensory', 'antenna', [tube([(x, y, w * .75) for x, y, w in a]) for a in an], '#6fe0c8', bump=.5)
    fl = dict(blood=[[(1430, 604), (1370, 526), (1255, 474), (1130, 482), (1050, 560), (1015, 612), (968, 604), (920, 604), (850, 562), (690, 506), (610, 490), (550, 540), (470, 520), (400, 492)], [(400, 500), (440, 640), (600, 650), (860, 660), (965, 660), (1080, 720), (1250, 760), (1400, 720), (1440, 612)]],
              food=[[(214, 742), (300, 668), (350, 625), (440, 592), (540, 580), (720, 590), (880, 622), (965, 634), (1040, 630), (1150, 590)], [(1150, 590), (1276, 611), (1350, 615), (1378, 662), (1372, 694), (1402, 706), (1440, 678), (1466, 667)]],
              air=[[(1085, 712), (1085, 698), (1110, 640), (1120, 590)], [(1275, 756), (1275, 744), (1270, 690), (1260, 640)], [(640, 640), (640, 625), (640, 560)], [(830, 655), (830, 640), (835, 590)], [(520, 600), (385, 620), (360, 560)]],
              nerve=[[(70, 520), (100, 450), (150, 380), (215, 330), (255, 440), (312, 560), (350, 545)], [(402, 545), (360, 545), (376, 590), (430, 632), (585, 634), (715, 645), (725, 720), (668, 790)], [(715, 645), (840, 650), (968, 656), (1090, 716), (1280, 750)]])
    return P, fl

# ------------------------------------------------------------------ red-eyed tree frog, from above
def frog():
    cx = 700; P = Picture(1400, 1400, ['glass', 'muscular', 'skeletal', 'fat', 'excretory', 'reproductive', 'respiratory', 'digestive', 'circulatory', 'nervous', 'sensory', 'outside'])
    body = curve([(700, 215), (775, 238), (838, 300), (858, 372), (850, 430), (872, 520), (868, 640), (820, 770), (762, 870), (700, 900), (638, 870), (580, 770), (532, 640), (528, 520), (550, 430), (542, 372), (562, 300), (625, 238)])
    arm = [(845, 470, 62), (945, 520, 54), (1010, 455, 44), (1035, 360, 36), (1050, 318, 32)]
    leg = [(775, 810, 96), (900, 740, 100), (1040, 700, 78), (1080, 720, 62), (1000, 830, 58), (905, 940, 46), (890, 980, 38), (960, 1040, 32), (1020, 1080, 30)]
    fing = [[(1050, 325), (995, 280), (965, 225)], [(1052, 318), (1035, 250), (1030, 180)], [(1056, 318), (1090, 250), (1120, 185)], [(1058, 328), (1120, 300), (1170, 270)]]
    toes = [[(1010, 1075), (990, 1130), (960, 1170)], [(1015, 1080), (1025, 1150), (1020, 1215)], [(1020, 1082), (1070, 1150), (1095, 1220)], [(1025, 1078), (1105, 1120), (1165, 1165)], [(1025, 1070), (1095, 1070), (1160, 1075)]]
    both = lambda p: [p, [(2 * cx - q[0],) + tuple(q[1:]) for q in p]]
    eyes = [oval(802, 318, 44, 50, -25), oval(598, 318, 44, 50, 25)]
    def limb(add, skin, foot):
        for l in both(leg): add(tube(l), skin)
        for l in both(arm): add(tube(l), skin)
        for f in fing + toes:
            for g in both(f):
                add(tube(g, 15), foot); add(oval(*g[-1], 17, 16), foot)
    # outside: green back, blue and yellow sides, orange feet, red eyes
    o = 'outside'
    limb(lambda s, c: P.add(o, None, s, c, bump=.5), '#5fae3a', '#ee7a2c')
    for l in both([(800, 815, 40), (900, 775, 46), (1010, 745, 30)]): P.add(o, None, tube(l), '#3f74c4', alpha=.85, shadow=0)
    P.add(o, 'skin', body, '#63b83c', R=120, bump=1, grain=22, gloss=.8, core='#7ccf48')
    for a, b in [((566, 560), (612, 540)), ((556, 610), (606, 596)), ((566, 665), (614, 655)), ((585, 720), (628, 716))]:
        for g in both([a, b]):
            k = -1 if g[0][0] < cx else 1; (x0, y0), (x1, y1) = g; x0 += k * 60; x1 += k * 26  # stripes on the flank, thinner toward the back
            P.add(o, None, tube([(x0, y0 + 14, 30), (x1, y1 + 6, 9)]), '#3f74c4', shadow=0, flat=.8, gloss=.2, clip=P.mask(body)); P.add(o, None, tube([(x0, y0 - 6, 13), (x1 - k * 6, y1 - 6, 6)]), '#f0d84c', shadow=0, flat=.7, gloss=.2, clip=P.mask(body))
    for e in eyes: P.add(o, 'eye', e, '#d8201c', gloss=1.8, core='#ff3a22')
    for x, r in ((812, -18), (588, 18)): P.add(o, None, oval(x, 316, 8, 33, r), '#120608', shadow=0)
    for x in (676, 724): P.add(o, None, oval(x, 240, 5, 4), '#234a14', shadow=0)
    g = 'glass'; ms = [P.mask(body)]; limb(lambda s, c: ms.append(P.mask(s)), 0, 0); P.glass(g, np.maximum.reduce(ms), '#8fe6a0', R=30)
    P.keys['skin'] = np.maximum.reduce(ms)
    ci = np.clip((dist(P.mask(body)) - 8) / 2, 0, 1).astype(np.float32)
    # leg muscles
    for pts in [[(790, 820, 20), (890, 775, 44), (1035, 715, 14)], [(800, 790, 18), (900, 722, 40), (1040, 685, 12)], [(1068, 740, 14), (1015, 800, 40), (910, 925, 9)], [(860, 480, 14), (925, 512, 30), (990, 470, 10)], [(1012, 440, 12), (1026, 390, 24), (1045, 330, 8)]]:
        for q in both(pts): P.add('muscular', 'muscle', tube(q), '#cb5049', lines=7, linedir=(.5, .9), core='#e2756a')
    # bones
    b = 'skeletal'; B = lambda p, w=11: [P.add(b, 'bones', q, BONE, gloss=.6) for q in map(tube, both([(x, y, w * (1.5 if i in (0, len(p) - 1) else 1)) for i, (x, y) in enumerate(p)]))]
    P.add(b, 'bones', curve([(700, 232), (762, 252), (800, 300), (792, 380), (748, 412), (700, 420), (652, 412), (608, 380), (600, 300), (638, 252)]), '#cfd6db', alpha=.5, cut=P.mask([oval(774, 318, 42, 46), oval(626, 318, 42, 46)]))
    B([(752, 452), (800, 462), (842, 474)], 12); B([(760, 440), (790, 480), (780, 530)], 14)
    B([(845, 474), (900, 500), (945, 520)], 14); B([(948, 516), (985, 480), (1010, 452), (1040, 345)], 13)
    B([(764, 640), (776, 720), (752, 815)], 12); B([(765, 822), (900, 748), (1052, 702)], 15); B([(1058, 712), (985, 820), (900, 950)], 14); B([(896, 962), (930, 1010), (1000, 1062)], 11)
    for f in fing + toes: B(f, 6)
    for i in range(9): y = 440 + i * 25; P.add(b, 'bones', [oval(700, y, 13, 11), oval(700, y, 34 if i < 8 else 52, 5)], BONE, gloss=.5)
    P.add(b, 'bones', tube([(700, 655, 13), (700, 740, 9), (700, 835, 7)]), BONE)
    # fat bodies: yellow fingers
    for s in (1, -1):
        for a, L in [(-65, 78), (-35, 92), (-8, 96), (20, 84), (48, 62)]:
            x, y = 700 + s * 58, 632; dx, dy = np.cos(np.radians(a)) * L * s, np.sin(np.radians(a)) * L
            P.add('fat', 'fat', tube([(x, y, 9), (x + dx * .5, y + dy * .5 - 6, 16), (x + dx, y + dy, 19)]), '#f4c93f', gloss=.9, clip=ci)
    ex = 'excretory'
    for s in (1, -1):
        X = lambda x: 700 + s * x
        P.add(ex, 'kidneys', curve([(X(22), 640), (X(44), 632), (X(56), 670), (X(54), 735), (X(38), 775), (X(24), 750), (X(20), 690)]), '#9d4238', bump=1.2, grain=12)
        P.add(ex, 'kidneys', tube([(X(48), 740, 5), (X(40), 800, 5), (X(10), 850, 5)]), '#e0c257')
        P.add('reproductive', 'testes', oval(X(40), 640, 15, 23, s * 12), '#f6d9a8', gloss=1)
    P.add(ex, 'bladder', curve([(690, 838), (655, 830), (640, 800), (668, 782), (700, 794), (732, 782), (760, 800), (745, 830), (712, 838)]), '#f2e27a', alpha=.55, gloss=1.2, rim='#ffffff')
    # lungs
    for s in (1, -1):
        X = lambda x: 700 + s * x
        P.add('respiratory', 'lungs', curve([(X(38), 455), (X(76), 452), (X(118), 500), (X(140), 580), (X(122), 640), (X(92), 640), (X(62), 570), (X(40), 500)]), '#5ab2ea', bump=5, grain=17, gloss=.7, core='#86d0f7')
    P.add('respiratory', 'lungs', [tube([(700, 395), (700, 432)], 20), tube([(700, 430), (745, 462)], 15), tube([(700, 430), (655, 462)], 15)], '#3f9bd6')
    dg = 'digestive'
    P.add(dg, 'mouth', curve([(700, 246), (735, 262), (748, 310), (728, 350), (700, 362), (672, 350), (652, 310), (665, 262)]), '#ef7f8c', bump=1.2, grain=8, core='#ff9ba4'); P.add(dg, 'mouth', tube([(700, 360, 26), (694, 420, 18), (672, 480, 18), (648, 530, 24)]), '#eaa24d')
    P.add(dg, 'liver', curve([(706, 505), (760, 498), (806, 530), (816, 590), (790, 630), (745, 622), (715, 580)]), '#9c4a30', gloss=.8, bump=.8); P.add(dg, 'liver', curve([(694, 500), (650, 496), (606, 520), (598, 570), (630, 600), (672, 582), (700, 545)]), '#a85236', gloss=.8, bump=.8)
    P.add(dg, 'liver', curve([(700, 505), (740, 540), (742, 600), (712, 628), (680, 604), (672, 548)]), '#b25a3a', gloss=.8, bump=.8)
    P.add(dg, 'gallbladder', oval(728, 622, 15, 18), '#3fae62', gloss=1.6)
    P.add(dg, 'stomach', curve([(640, 520), (606, 540), (578, 600), (582, 668), (622, 710), (668, 712), (680, 690), (652, 676), (632, 640), (640, 590), (660, 545)]), '#ec9a47', bump=1, grain=18, gloss=.8)
    P.add(dg, 'pancreas', curve([(648, 650), (672, 640), (690, 662), (682, 684), (658, 672)]), '#f6cf8a', bump=3, grain=8)
    P.add(dg, 'gut', tube([(672, 702), (720, 706), (780, 690), (800, 712), (768, 736), (700, 732), (640, 738), (622, 762), (660, 776), (720, 762), (776, 758), (784, 786), (738, 800), (702, 806)], 24), '#f0a650', gloss=.9, bump=.8)
    P.add(dg, 'colon', tube([(702, 802, 36), (698, 830, 38), (700, 862, 26)]), '#b8763c', bump=1); P.add(dg, 'colon', tube([(700, 860), (700, 892)], 20), '#8c5a34')
    P.add('circulatory', 'spleen', oval(690, 752, 13, 13), '#8f1f3c', gloss=1)
    # heart and vessels
    ci_ = 'circulatory'
    for s in (1, -1):
        X = lambda x: 700 + s * x
        P.add(ci_, 'vessels', [tube([(X(8), 470, 11), (X(26), 440, 10), (X(56), 440, 9), (X(150), 468, 8), (X(248), 512, 7), (X(312), 440, 5), (X(345), 335, 4)]), tube([(X(18), 440, 8), (X(30), 380, 6), (X(48), 300, 4)]), tube([(X(56), 440, 9), (X(48), 520, 8), (X(6), 625, 9)]),
            tube([(X(4), 630, 10), (X(6), 790, 9), (X(60), 818, 9), (X(200), 762, 8), (X(345), 712, 7), (X(285), 830, 6), (X(200), 955, 5), (X(310), 1070, 4)])], RED, gloss=.7)
        P.add(ci_, 'vessels', [tube([(X(20), 470, 9), (X(60), 470, 7), (X(110), 520, 5), (X(122), 600, 3)]), tube([(X(34), 462, 9), (X(150), 482, 8), (X(248), 526, 7), (X(322), 446, 5)]), tube([(X(12), 640, 9), (X(70), 832, 8), (X(200), 778, 7), (X(335), 726, 6), (X(270), 836, 5)])], '#5f8dff', gloss=.7)
    P.add(ci_, 'heart', [oval(676, 474, 25, 22, 15)], '#6f86e8', gloss=1); P.add(ci_, 'heart', [oval(726, 474, 23, 21, -15)], '#f0626c', gloss=1); P.add(ci_, 'heart', curve([(664, 486), (700, 476), (738, 486), (734, 520), (702, 552), (668, 522)]), '#c93a55', gloss=1, bump=.8, core='#e35a6e')
    P.add(ci_, 'heart', tube([(716, 498, 15), (704, 470, 14), (700, 452, 11)]), '#e8788a')
    # brain and nerves
    n = 'nervous'
    P.add(n, 'cord', tube([(700, 410, 12), (700, 520, 11), (700, 640, 8), (700, 720, 4)]), PURPLE)
    for s in (1, -1):
        X = lambda x: 700 + s * x
        P.add(n, 'cord', [tube([(X(4), 450, 6), (X(70), 462, 5), (X(150), 490, 5), (X(246), 530, 4), (X(310), 450, 3), (X(340), 340, 2.5)]), tube([(X(4), 620, 5), (X(26), 700, 6), (X(70), 802, 7), (X(200), 748, 6), (X(340), 700, 5), (X(290), 810, 4), (X(202), 940, 3), (X(300), 1056, 2.5)])] + [tube([(X(4), 470 + i * 28, 4), (X(60), 490 + i * 30, 2.5), (X(105), 520 + i * 32, 2)]) for i in range(4)], '#b99af5', shadow=.25)
        P.add(n, 'brain', [oval(X(9), 282, 9, 18), oval(X(13), 316, 14, 24, s * -8)], PURPLE, core='#c6a6ff'); P.add(n, 'brain', oval(X(19), 353, 19, 17), '#8f6be0', core='#b793ff')
        P.add(n, 'brain', tube([(X(20), 344, 6), (X(66), 322, 7)]), '#b99af5')
    P.add(n, 'brain', oval(700, 376, 22, 7), PURPLE); P.add(n, 'brain', oval(700, 394, 14, 20), PURPLE, core='#c6a6ff')
    for e, s in zip(eyes, (1, -1)): P.add('sensory', 'eye', e, '#d8322c', alpha=.75, gloss=1.8, core='#ff5a3c'); P.add('sensory', 'eye', oval(700 + s * 112, 316, 8, 32, -18 * s), '#160709', shadow=0)
    for s in (1, -1): P.add('sensory', 'ear', oval(700 + s * 128, 392, 15, 17), '#6fe0c8', core='#2d8f84', edge='#b8fff0')
    m = lambda s, p: [(700 + s * x, y) for x, y in p]
    fl = dict(blood=[[(700, 520), (704, 470)] + m(1, [(26, 440), (56, 440), (150, 468), (248, 512), (312, 440), (345, 335)]), [(700, 520), (704, 470)] + m(-1, [(26, 440), (56, 440), (48, 520), (6, 625), (6, 790), (60, 818), (200, 762), (345, 712), (285, 830), (200, 955)]), m(1, [(270, 836), (335, 726), (200, 778), (70, 832), (12, 640), (-10, 560), (-24, 480)]), m(-1, [(322, 446), (248, 526), (150, 482), (34, 462), (24, 474)]), [(700, 520), (704, 470)] + m(1, [(18, 440), (30, 380), (48, 300)]), [(700, 520)] + m(1, [(20, 470), (60, 470), (110, 520), (122, 600)])],
              food=[[(700, 262), (700, 360), (694, 420), (672, 480), (648, 530), (606, 600), (620, 690), (672, 702), (720, 706), (780, 690), (800, 712), (768, 736), (700, 732), (640, 738), (622, 762), (660, 776), (720, 762), (776, 758), (784, 786), (738, 800), (702, 806), (700, 890)]],
              air=[[(676, 240), (690, 300), (700, 395), (700, 430)] + m(-1, [(45, 462), (90, 520), (110, 610)]), [(724, 240), (710, 300), (700, 395), (700, 430)] + m(1, [(45, 462), (90, 520), (110, 610)]), m(1, [(210, 600), (160, 620), (120, 640)]), m(-1, [(210, 600), (160, 620), (120, 640)])],
              nerve=[m(1, [(112, 318), (66, 322), (19, 353), (0, 394), (0, 640), (26, 700), (70, 802), (200, 748), (340, 700), (290, 810), (202, 940)]), m(-1, [(112, 318), (66, 322), (19, 353), (0, 394), (4, 450), (70, 462), (150, 490), (246, 530), (310, 450), (340, 340)])])
    return P, fl

# ------------------------------------------------------------------ moon jelly
def jellyfish():
    P = Picture(1400, 1400, ['farbell', 'digestive', 'canals', 'reproductive', 'nervous', 'arms', 'tent', 'glass', 'sensory', 'outside'])
    cx, cy, rx, ry = 700, 560, 480, 120
    dome = curve([(cx - rx, cy), (cx - rx * .97, cy - 130), (cx - rx * .78, cy - 265), (cx - rx * .42, cy - 360), (cx, cy - 388), (cx + rx * .42, cy - 360), (cx + rx * .78, cy - 265), (cx + rx * .97, cy - 130), (cx + rx, cy), (cx + rx * .86, cy + ry * .55), (cx + rx * .5, cy + ry * .9), (cx, cy + ry * 1.02), (cx - rx * .5, cy + ry * .9), (cx - rx * .86, cy + ry * .55)])
    rimpt = lambda a: (cx + rx * np.cos(a), cy + ry * np.sin(a)); r = np.random.default_rng(5)
    def bellpt(a, t):  # t 0 at the middle, 1 at the rim, on the under side of the bell
        q = t ** 1.0; return (cx + rx * np.cos(a) * q, cy - 215 * (1 - t ** 2.2) + ry * np.sin(a) * q)
    def tentacles(layer, key, back, col, al=1.):
        for i in range(58):
            a = np.pi * (i + .5) / 58 * (1 if not back else -1); x, y = rimpt(a); L = r.uniform(110, 215) * (1 if not back else .75); s = r.uniform(-1, 1) * 24
            P.add(layer, key, tube([(x, y, 5), (x + s * .4 + r.uniform(-8, 8), y + L * .4, 4), (x + s, y + L * .75, 3), (x + s * .6, y + L, 2)]), col, shadow=0, gloss=.6, alpha=al)
    gon = []
    for i, a in enumerate([-np.pi * .75, -np.pi * .25, np.pi * .75, np.pi * .25]):
        gx, gy = bellpt(a, .36); sc = 1.12 if i > 1 else .94; q = []
        for t in np.linspace(.5, 2 * np.pi - .5, 11): u = t + a + np.pi; q.append((gx + np.cos(u) * 74 * sc, gy + np.sin(u) * 34 * sc))
        gon.append((gx, gy, sc, q))
    def arms(layer, key, col, core, al=1.):
        for j, (x0, dx, w) in enumerate([(640, -150, 40), (760, 150, 40), (676, -52, 52), (728, 60, 52)]):
            pts = [(x0 + dx * t + 22 * np.sin(t * 5 + j), 560 + 640 * t * (1 if j > 1 else .88), w * (1 - .75 * t) + 10) for t in np.linspace(0, 1, 9)]
            q = curve(pts, False, 4); n = len(q); t = np.linspace(0, 1, n)
            for f, al2, c2 in ((1.15, .62, col), (.72, .8, core)):  # two frilly layers over a thicker middle
                e = [q[:, 0] + s * q[:, 2] * f * (.62 + .30 * np.sin(t * 74 + s + j + f * 9) + .16 * np.sin(t * 31 + j)) for s in (-1, 1)]
                P.add(layer, key, np.r_[np.c_[e[0], q[:, 1]], np.c_[e[1], q[:, 1]][::-1]], c2, R=13, alpha=al2 * al, bump=3, grain=13, gloss=.8, shadow=.25, rim='#ffffff', rimk=.8)
            P.add(layer, key, tube([(x, y, w_ * .22 + 3) for x, y, w_ in pts]), core, alpha=.9 * al, shadow=.25, bump=.5)
    # outside: milky bell, rings showing through
    o = 'outside'
    tentacles(o, None, True, '#8fb0d8', .6); arms(o, None, '#e6d2ee', '#f8ecfa', .92); P.add(o, 'bell', dome, '#7f9fd4', R=300, gloss=.9, alpha=.72, core='#a7bfe6', rim='#ffffff', rimk=1)
    for gx, gy, sc, q in gon: P.add(o, None, tube([(x, y - 60) for x, y in q], 22), '#d9a2dc', alpha=.75, shadow=.12, bump=1)
    for i in range(24): a = 2 * np.pi * i / 24; P.add(o, None, tube([(cx + rx * np.cos(a) * t, cy - 330 * (1 - t ** 2.4) + ry * np.sin(a) * t - 14 * (1 - t)) for t in np.linspace(.5, .99, 8)], 3), '#dfe9ff', alpha=.38, shadow=0)
    tentacles(o, None, False, '#c9d8f2', .9)
    # inside
    tentacles('farbell', 'tentacles', True, '#4b7ea8', .6)
    P.add('digestive', 'stomach', curve([(cx - 70, 392), (cx - 210, 330), (cx - 262, 372), (cx - 190, 418), (cx - 250, 458), (cx - 180, 492), (cx - 60, 446), (cx, 470), (cx + 60, 446), (cx + 180, 492), (cx + 250, 458), (cx + 190, 418), (cx + 262, 372), (cx + 210, 330), (cx + 70, 392), (cx, 372)]), '#f0a24a', alpha=.8, bump=1.5, grain=24, gloss=.9, core='#ffc476')
    P.add('digestive', 'mouth', tube([(cx, 450, 60), (cx, 510, 72), (cx, 556, 92)]), '#ffc07a', bump=1.4); P.add('digestive', 'mouth', oval(cx, 566, 48, 15), '#7a3a22', edge='#ffd9a0')
    for i in range(16):
        a = 2 * np.pi * (i + .5) / 16; p = [bellpt(a, t) for t in np.linspace(.42, .985, 9)]; P.add('canals', 'canals', tube(p, 7), '#59c3f0', shadow=.2, gloss=.9)
        if i % 2:
            for s in (-1, 1): P.add('canals', 'canals', tube([bellpt(a + s * k * .16 * (1 - .25 * k), .66 + .32 * k) for k in np.linspace(0, 1, 6)], 5), '#59c3f0', shadow=.2, gloss=.9)
    P.add('canals', 'canals', tube([rimpt(a) for a in np.linspace(0, 2 * np.pi, 60)], 8), '#59c3f0', gloss=.9)
    for gx, gy, sc, q in gon: P.add('reproductive', 'gonads', tube(q, 25 * sc), '#ee79b4', bump=4, grain=9, gloss=.9, core='#ffa6d2')
    for i in range(30):  # nerve net
        a = 2 * np.pi * i / 30
        for t in (.5, .68, .85):
            s = r.uniform(.1, .2) * r.choice([-1, 1]); P.add('nervous', 'nerves', tube([bellpt(a, t), bellpt(a + s * .5, t + .09), bellpt(a + s, t + .17)], 2.6), '#b99af5', shadow=0)
            x, y = bellpt(a, t); P.add('nervous', 'nerves', oval(x, y, 4.2, 3.4), '#d3beff', shadow=0)
    arms('arms', 'arms', '#d9b3ea', '#f3defa'); tentacles('tent', 'tentacles', False, '#8fd0ff')
    P.add('glass', 'bell', tube([(cx - rx * .8, cy - 130), (cx - rx * .55, cy - 245), (cx, cy - 300), (cx + rx * .55, cy - 245), (cx + rx * .8, cy - 130)], 60), '#a9d8ff', alpha=.05, shadow=0, gloss=.25)
    P.glass('glass', P.mask(dome), '#a9d8ff', R=70); P.keys['bell'] = P.mask(dome)
    for i in range(8):
        x, y = rimpt(2 * np.pi * (i + .5) / 8); P.add('sensory', 'rhopalia', oval(x, y, 15, 12), '#ffe07a', gloss=1.2, core='#fff2b8'); P.add('sensory', 'rhopalia', oval(x, y + 3, 5, 5), '#6b3b12', shadow=0)
    fl = dict(food=[[(560, 1100), (610, 900), (645, 700), (690, 570), (700, 480), (700, 420)], [(850, 1100), (790, 900), (755, 700), (710, 570), (700, 480), (700, 420)]] + [[(700, 420)] + [bellpt(2 * np.pi * (i + .5) / 16, t) for t in np.linspace(.3, .985, 7)] for i in (1, 4, 6, 9, 11, 14)],
              nerve=[[bellpt(a + s * .5 * (1 - t), t) for t in np.linspace(.98, .3, 9)] for a, s in ((.4, 1), (1.2, -1), (2.0, 1), (2.75, -1), (3.6, 1), (5.4, -1))], blood=[], air=[])
    return P, fl

# ------------------------------------------------------------------ sponge, cut in half
def sponge():
    P = Picture(1200, 1400, ['back', 'wall', 'canals', 'cells', 'skeleton', 'top', 'outside']); r = np.random.default_rng(11)
    L = [(430, 235), (385, 330), (335, 480), (300, 680), (305, 880), (350, 1060), (420, 1180), (470, 1260)]; out = curve(L + [(600, 1290)] + [(1200 - x, y) for x, y in L[::-1]] + [(720, 205), (600, 190), (480, 205)])
    cav = curve([(500, 250), (505, 420), (490, 640), (495, 860), (540, 1020), (600, 1070), (660, 1020), (705, 860), (710, 640), (695, 420), (700, 250), (600, 225)])
    o = 'outside'; Y = '#d98a3a'
    P.add(o, 'skin', out, Y, R=230, bump=9, grain=34, gloss=.25, core='#eaa552')
    m = P.mask(out); d = dist(m)
    for i in range(430):
        x, y = r.uniform(290, 910), r.uniform(280, 1280)
        if d[px(y), px(x)] > 9: q = r.uniform(3, 7) * (1 if d[px(y), px(x)] > 50 else .7); P.add(o, None, oval(x, y, q, q * 1.15), '#4a2410', shadow=0, gloss=0, edge='#f2b66a')
    P.add(o, 'osculum', oval(600, 232, 128, 40), '#2b120a', gloss=0, edge='#ffcf8a', R=12)
    # inside
    P.add('back', 'cavity', cav, '#27507c', R=120, gloss=.1, bump=1.5, grain=40, shadow=0, core='#122c4c')
    P.add('wall', 'wall', out, '#c9782f', R=60, bump=3, grain=26, gloss=.35, cut=P.mask(cav), core='#dd9248'); P.keys['wall'] = P.mask(out) * (1 - P.mask(cav))
    edgeL = curve(L, False, 2); wl = lambda y: np.interp(y, edgeL[:, 1], edgeL[:, 0]); cv = cav[(cav[:, 0] < 600)]; cl = lambda y: cv[np.argmin(np.abs(cv[:, 1] - y)), 0]
    food = []
    for i, y in enumerate(np.arange(340, 1010, 74)):
        for s in (1, -1):
            X = lambda x: x if s > 0 else 1200 - x
            a, b = wl(y) - 6, cl(y - 8) + 6; w = b - a
            P.add('canals', 'canals', tube([(X(a), y, 15), (X(a + w * .22), y + 10, 11), (X(a + w * .42), y + 2, 11)]), '#1c4a78', gloss=.3, shadow=.2, core='#0f3156')
            P.add('canals', 'canals', tube([(X(a + w * .62), y - 6, 12), (X(a + w * .8), y - 2, 15), (X(b), y - 8, 21)]), '#1c4a78', gloss=.3, shadow=.2, core='#0f3156')
            P.add('canals', 'pores', oval(X(a + 3), y, 8, 13), '#ffcf8a', core='#5a2a12')
            x0, y0 = X(a + w * .52), y - 2
            P.add('cells', 'chambers', oval(x0, y0, w * .165, 27), '#1f6d8c', core='#0d3350', shadow=.4)
            for k in range(13):
                t = 2 * np.pi * k / 13; P.add('cells', 'chambers', oval(x0 + np.cos(t) * w * .15, y0 + np.sin(t) * 24, 6.2, 5.2, np.degrees(t)), '#59d3c4', gloss=.9, shadow=.2)
                P.add('cells', 'chambers', tube([(x0 + np.cos(t) * w * .115, y0 + np.sin(t) * 18), (x0 + np.cos(t + .3) * w * .05, y0 + np.sin(t + .3) * 8)], 1.6), '#bffaf0', shadow=0)
            if i % 2 == (s > 0) or i in (2, 5): food.append([(X(a - 70), y + 14), (X(a), y), (X(a + w * .22), y + 10), (x0, y0), (X(b), y - 8), (600 - s * 45, y - 60), (600 - s * 30, 420), (600, 230), (600, 100)])
    wm = P.keys['wall']; wd = dist(wm); ch = np.maximum(P.keys['chambers'], P.keys['canals'])
    for i in range(150):
        x, y = r.uniform(300, 900), r.uniform(270, 1270)
        if wd[px(y), px(x)] < 12 or ch[px(y - 6):px(y + 7), px(x - 6):px(x + 7)].max() > .2: continue
        if i % 3:
            a = r.uniform(0, 3.14); L_ = 24
            for q in (a, a + 2.09, a + 4.19): P.add('skeleton', 'spicules', tube([(x, y, 5), (x + np.cos(q) * L_, y + np.sin(q) * L_, 1.4)]), '#eef6ff', gloss=1.2, shadow=.3, clip=wm)
        else: P.add('cells', 'amoebocytes', oval(x, y, 12, 9, r.uniform(0, 180), .28, 9), '#b58cf0', gloss=.8); P.add('cells', 'amoebocytes', oval(x, y, 4, 4), '#5d35a8', shadow=0)
    P.add('top', 'osculum', tube([(478, 236), (520, 262), (600, 272), (680, 262), (722, 236), (680, 210), (600, 202), (520, 210), (478, 236)], 13), '#ffbe72', gloss=.8)
    return P, dict(food=food, blood=[], air=[], nerve=[])

# ------------------------------------------------------------------ amoeba: one cell
def amoeba():
    P = Picture(1400, 1100, ['glass', 'inside', 'parts', 'outside']); r = np.random.default_rng(21)
    sh = curve([(420, 520), (300, 470), (170, 500), (95, 455), (110, 380), (230, 350), (380, 370), (450, 300), (430, 190), (480, 95), (560, 90), (590, 190), (610, 290), (720, 300), (840, 230), (930, 120), (1015, 110), (1035, 190), (960, 300), (900, 400), (980, 470), (1120, 470), (1270, 420), (1330, 480), (1290, 570), (1130, 610), (1000, 640), (960, 730), (1010, 860), (1000, 980), (920, 1010), (860, 930), (820, 800), (720, 770), (610, 800), (540, 900), (430, 960), (350, 920), (370, 820), (440, 720), (460, 610)])
    m = P.mask(sh); d = dist(m); gm = np.clip((d - 20) / 12, 0, 1).astype(np.float32); o = 'outside'
    def cyto(l, k):
        P.add(l, k, m * gm, '#6f9f8c', R=60, bump=3.4, grain=13, gloss=.35, core='#93bda0', shadow=0)
        for i in range(420):
            x, y = r.uniform(90, 1330), r.uniform(90, 1000)
            if d[px(y), px(x)] > 34: q = r.uniform(2.5, 6.5); P.add(l, None, oval(x, y, q, q), ['#cfe6b0', '#e7c777', '#8fc7b8', '#f0e2b0'][i % 4], shadow=.15, gloss=.7)
    P.add(o, None, sh, '#8fd6ea', R=34, alpha=.55, gloss=1, rim='#ffffff'); cyto(o, None)
    P.add(o, None, oval(800, 490, 92, 70, 15), '#8f7fb0', alpha=.7); P.add(o, None, oval(560, 600, 60, 58), '#9fd8f0', alpha=.6)
    P.glass('glass', m, '#7fe3ff', R=30); P.keys['membrane'] = np.clip(m - gm, 0, 1); P.keys['pseudopods'] = m * gm; cyto('inside', 'cytoplasm')
    p = 'parts'; del P.keys['cytoplasm']
    P.keys['pseudopods'] = P.mask([oval(230, 430, 175, 90), oval(520, 190, 110, 130), oval(960, 190, 120, 140), oval(1190, 520, 170, 110), oval(930, 890, 110, 150), oval(450, 860, 130, 130)]) * m; P.keys['cytoplasm'] = m * gm * (1 - (P.keys['pseudopods'] > .5))
    for i in range(120):
        x, y = r.uniform(150, 1280), r.uniform(130, 960)
        if d[px(y), px(x)] > 44 and np.hypot(x - 800, y - 490) > 130 and np.hypot(x - 560, y - 600) > 90: P.add(p, 'mito', oval(x, y, 15, 7.5, r.uniform(0, 180)), '#f0744f', gloss=.9, lines=5, linedir=(.8, .5))
    P.add(p, 'nucleus', oval(800, 490, 100, 78, 15), '#8f6be0', bump=2.4, grain=16, gloss=.8, core='#b58cf5'); 
    for i in range(16): a = i * .39; P.add(p, 'nucleus', oval(800 + np.cos(a) * 74, 490 + np.sin(a) * 54 + np.cos(a) * 18, 9, 8), '#5b37a8', shadow=.1)
    P.add(p, 'water', oval(560, 600, 66, 63), '#5cc4f2', alpha=.78, gloss=1.6, rim='#ffffff', rimk=1)
    for i in range(12): a = i * .5236; P.add(p, 'water', oval(560 + np.cos(a) * 80, 600 + np.sin(a) * 77, 9, 9), '#8fdcff', gloss=1.2, alpha=.85)
    for x, y, q, c in [(690, 640, 46, '#8bbf4a'), (930, 610, 40, '#b59a3c'), (640, 420, 38, '#c98a3a')]:
        P.add(p, 'food', oval(x, y, q, q * .92), '#ffe3a8', alpha=.5, gloss=1.3, rim='#ffffff')
        for k in range(9): a = k * 2.4 + q; u = q * .62 * np.sqrt(k / 9); P.add(p, 'food', oval(x + np.cos(a) * u, y + np.sin(a) * u, q * r.uniform(.16, .3), q * r.uniform(.12, .2), r.uniform(0, 180), .2), c, bump=.8, grain=5)
    for x, y in [(730, 590), (650, 690), (975, 570), (890, 660), (600, 380), (690, 385), (745, 670)]: P.add(p, 'lyso', oval(x, y, 9, 9), '#ff7fae', gloss=1)
    return P, dict(food=[[(1300, 500), (1130, 530), (980, 540), (890, 580), (760, 640), (690, 640)], [(150, 420), (300, 420), (450, 440), (560, 420), (640, 420)]], air=[], blood=[[(420, 860), (490, 740), (560, 600)], [(960, 900), (900, 760), (740, 690), (560, 600)], [(530, 160), (530, 320), (540, 480), (560, 600)]], nerve=[])
