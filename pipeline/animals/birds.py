"""Birds from the left side, and the flying fox."""
from kit import *
from mammals import patch, both, below

def feathers(P, F, rows, cols, col, tex=None, L=60, w=26, u=(0, 1), v=(0, 1), ang=.35, seed=2, dark='#00000000', key=None, tone=.16):
    r = np.random.default_rng(seed)
    for j in range(rows)[::-1]:
        pass
    q = [(u[1] - (u[1] - u[0]) * (i + (j % 2) * .5) / cols, v[0] + (v[1] - v[0]) * j / max(1, rows - 1)) for i in range(cols) for j in range(rows)]
    for uu, vv in q:
        x, y = F(np.clip(uu, 0, 1), vv); x2, y2 = F(min(1, uu + .06), vv); x1, y1 = F(max(0, uu - .06), vv); a = np.arctan2(y2 - y1, x2 - x1) + ang * (vv - .3) * .6 + r.uniform(-.07, .07); c = hexc(col(uu, vv) if callable(col) else col) * r.uniform(1 - tone, 1 + tone)
        cs, sn = np.cos(a), np.sin(a); P.add('outside', key, curve([(x, y), (x + cs * L * .5 - sn * w * .5, y + sn * L * .5 + cs * w * .5), (x + cs * L, y + sn * L), (x + cs * L * .5 + sn * w * .5, y + sn * L * .5 - cs * w * .5)], True, 5), c, shadow=.22, gloss=.12, flat=.35, lines=0)

def quill(P, a, b, w, col, layer='outside', key=None, tip=None):  # one long flight feather
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); L = np.hypot(*(b - a))
    P.add(layer, key, curve([a - n * w * .2, a + d * L * .5 - n * w * .5, b - d * w * .6 - n * w * .42, b, b - d * w * .4 + n * w * .42, a + d * L * .5 + n * w * .5, a + n * w * .2], True, 6), col, shadow=.3, gloss=.15, lines=5, linedir=(n[0] * .7 + d[0] * .7, n[1] * .7 + d[1] * .7), flat=.3)
    P.add(layer, None, tube([tuple(a), tuple(a + d * L * .95)], 2.4), hexc(col) * .55 if not tip else tip, shadow=0)

def bird(s):
    P = Picture(1600, 1200, SOFT); F = Frame(s['top'], s['bot']); hd = Head(*s['head']); L = hd.L; H = F.h(.5); C = s['col']; nk = s['neck']; o = 'outside'
    skull = hd.blob([(-.35, 0), (-.2, .38), (.12, .5), (.4, .36), (.52, .1), (.5, -.16), (.3, -.36), (-.05, -.4), (-.28, -.24)] if 'skull' not in s else s['skull']); beak = [hd.blob(b) for b in s['beak']]
    body = join(P, [F.poly(), tube(nk), skull], 14); legs, wing = s['legs'], s['wing']; ex, ey = hd(*s.get('eye', (.2, .1))); er = L * s.get('er', .11)
    foot = lambda l: [tube([(l[-1][0], l[-1][1], l[-1][2]), (l[-1][0] + dx, l[-1][1] + dy, l[-1][2] * .8), (l[-1][0] + dx * 1.25, l[-1][1] + dy + 6, 3)]) for dx, dy in s.get('toes', ((-62, 14), (-40, 24), (-8, 26), (40, 14)))]
    far = [[(x + 60, y - 8, w * .9) for x, y, w in l] for l in legs]
    # ---- as you see it
    for l in far: P.add(o, None, [tube(l[1:])] + foot(l), hexc(s['legcol']) * .5)
    for i, (a, b, w, c) in enumerate(s['tail']): quill(P, a, b, w, c, key='feathers')
    for l in legs: P.add(o, None, [tube(l[1:])] + foot(l), s['legcol'], lines=9, linedir=(0, 1), gloss=.6)
    P.add(o, 'skin', body, C, R=110, gloss=.1, bump=1, grain=20); colf = s.get('feather', C)
    feathers(P, F, 9, 15, colf, L=s.get('fl', 74), w=s.get('fw', 34), key='feathers', v=(.04, .95))
    N = Frame([tuple(np.array(p[:2]) + (p[2] * .42, -p[2] * .12)) for p in nk[::-1]], [tuple(np.array(p[:2]) - (p[2] * .42, -p[2] * .12)) for p in nk[::-1]]); feathers(P, N, 6, 8, s.get('neckcol', colf), L=s.get('fl', 74) * .75, w=s.get('fw', 34) * .8)
    P.add(o, None, skull, s.get('headcol', C), tex=fur(s.get('headcol', C), seed=6, spots=s.get('face')), R=60, gloss=.12, shadow=.1)
    if 'pre' in s: s['pre'](P, o, F, hd)
    for a, b, w, c in s['quills']: quill(P, a, b, w, c, key='feathers')
    W = Frame(wing[0], wing[1]); feathers(P, W, 6, 9, s.get('wingcol', C), L=s.get('fl', 74) * 1.05, w=s.get('fw', 34) * 1.15, key='feathers')
    for b, c in zip(beak, s['beakcol']): P.add(o, 'beak', b, c, gloss=1)
    P.add(o, 'eye', oval(ex, ey, er * 1.2, er * 1.2), '#15100d'); P.add(o, 'eye', oval(ex, ey, er, er), s['iris'], gloss=1.7); P.add(o, None, oval(ex, ey, er * .55, er * .55), '#050404', gloss=1.8, shadow=0)
    if 'post' in s: s['post'](P, o, F, hd)
    # ---- see-through
    legm = [np.maximum.reduce([P.mask(tube(l))] + [P.mask(f) for f in foot(l)]) for l in legs]; tl = np.maximum.reduce([P.mask(tube([(*a, w * .5), (*b, w * .8)])) for a, b, w, c in s['tail']]); wm = np.maximum.reduce([P.mask(tube([(*a, w * .5), (*b, w * .7)])) for a, b, w, c in s['quills']])
    P.glass('far', np.maximum(tl, wm) * .45, '#8fdcff', R=10); P.keys['feathers'] = np.maximum(tl, wm); P.where['feathers'] = 'far'
    seen(P, np.maximum.reduce([body] + legm)); 
    for b in beak: P.add('skeletal', 'beak', b, s['beakcol'][0], gloss=.9)
    w = H * .05; ci = np.clip((dist(body) - 6) / 2, 0, 1).astype(np.float32)
    P.add('muscular', 'breast', F.blob([(-.02, .55), (.04, .78), (.2, .97), (.42, .98), (.6, .93), (.5, .84), (.3, .74), (.12, .55)]), '#cb5049', lines=8, linedir=(.4, .9), core='#e2756a', clip=ci)
    for l in legs: P.add('muscular', 'muscle', tube([(l[0][0], l[0][1], l[0][2] * .5), (*L2(l[0][:2], l[1][:2], .45), l[0][2] * .75), (l[1][0], l[1][1], l[1][2] * .7)]), '#cb5049', lines=7, linedir=(.8, .4), core='#e2756a')
    # skeleton
    P.add('skeletal', 'bones', skull, BONE, alpha=.7, cut=P.mask(oval(ex, ey, er * 1.6, er * 1.6))); mid = [hd(-.2, -.12)] + [p[:2] for p in nk[::-1][1:]] + [F(.04, .1)]; spine(P, mid, w * 1.05, s.get('nv', 13)); spine(P, [F(u, .1) for u in (.04, .3, .6, .9)], w, 16); P.add('skeletal', 'bones', tube(F.pts([(.9, .1, w * .8), (.98, .12, w * 1.4), (1.02, .12, w * .5)])), BONE)
    ribs(P, F, .1, .42, 6, w * .42, v1=.72, lean=.16); P.add('skeletal', 'keel', F.blob([(.06, .78), (.2, .72), (.42, .76), (.58, .86), (.42, .95), (.2, .97), (.06, .9)]), '#cfd6db', alpha=.62, gloss=.6)
    P.add('skeletal', 'bones', F.blob([(.5, .07), (.7, .04), (.92, .08), (.88, .2), (.62, .24), (.52, .18)]), BONE, alpha=.8)
    wb = s['wingbones']; [bone(P, (a, b), w * k) for a, b, k in zip(wb[:-1], wb[1:], (.95, .8, .6))]; P.add('skeletal', 'wing', [tube([(*p, w * .5) for p in wb])], BONE, alpha=.02, shadow=0)
    for l in legs:
        for i, (a, b) in enumerate(zip(l[:-1], l[1:])): bone(P, (a, b), w * (.85 - .14 * i))
        P.add('skeletal', 'bones', [tube([(*l[-1][:2], w * .4), (l[-1][0] + dx, l[-1][1] + dy, w * .3)]) for dx, dy in s.get('toes', ((-62, 14), (-40, 24), (-8, 26), (40, 14)))], BONE)
    # air sacs, lungs, windpipe with the voice box at its lower end
    for q in ([(-.04, .3), (.08, .2), (.13, .42), (.05, .62), (-.05, .55)], [(.12, .62), (.3, .56), (.46, .66), (.36, .84), (.18, .84)], [(.5, .3), (.72, .22), (.93, .34), (.95, .6), (.78, .88), (.56, .8)]): P.add('fat', 'airsacs', F.blob(q), '#a9e6ff', alpha=.3, gloss=1.2, rim='#ffffff', clip=ci)
    P.add('respiratory', 'lungs', F.blob([(.14, .16), (.28, .12), (.44, .16), (.42, .34), (.28, .42), (.15, .34)]), '#e58fa0', bump=3.5, grain=11, core='#f7b3bd')
    nm = [tuple(L2(p[:2], (p[0] - p[2] * .22, p[1] + p[2] * .1), 1)) for p in nk[::-1]]; P.add('respiratory', 'windpipe', tube([hd(.1, -.26) + (H * .045,)] + [p + (H * .045,) for p in nm[1:]] + F.pts([(.08, .44, H * .045), (.17, .46, H * .05)])), '#6cc4f2', lines=max(5, H * .026), linedir=(.3, 1), gloss=.8); P.add('respiratory', 'syrinx', [oval(*F(.18, .46), H * .05, H * .045), tube(F.pts([(.18, .46, H * .035), (.26, .34, H * .03)]))], '#36a6e8', gloss=1.2)
    dg = 'digestive'; cr = s.get('crop', 1); gx = [tuple(np.array(p[:2]) - (p[2] * .02, 0)) for p in nk[::-1]]
    P.add(dg, 'gullet', tube([hd(.3, -.18) + (H * .045,)] + [p + (H * .045,) for p in gx[1:]] + F.pts([(.05, .54, H * .05), (.22, .5, H * .045), (.36, .46, H * .05)])), '#f2b45c')
    if cr: P.add(dg, 'crop', F.blob([(-.06, .54), (.03, .48), (.1, .62), (.06, .8), (-.03, .78), (-.09, .66)]), '#ffc65f', alpha=.88, gloss=1.1, bump=1)
    P.add(dg, 'gut', tube(coil(F, (.62, .9, .4, .84), 4)), '#f0a650', gloss=.9, bump=.8); P.add(dg, 'cloaca', tube(F.pts([(.86, .42, H * .06), (.94, .38, H * .09), (1.0, .36, H * .05)])), '#b8763c')
    if s.get('ceca'): P.add(dg, 'ceca', [tube(F.pts([(.88, .46, H * .03), (.76, .3, H * .055), (.64, .34, H * .065)])), tube(F.pts([(.9, .5, H * .03), (.84, .62, H * .055), (.72, .66, H * .065)]))], '#8f9a4c', gloss=.8)
    P.add('excretory', 'kidneys', [F.blob([(u - .045, .16), (u, .13), (u + .045, .17), (u + .03, .26), (u - .03, .26)]) for u in (.58, .67, .76)], '#a8483c', gloss=1); P.add('excretory', 'kidneys', tube(F.pts([(.6, .25, 6), (.8, .3, 6), (.94, .36, 6)])), '#e0c257')
    if s.get('eggs'): 
        for i, (u, v, r) in enumerate([(.47, .3, .05), (.53, .34, .07), (.5, .42, .035), (.57, .28, .03), (.46, .38, .025)]): P.add('reproductive', 'eggs', oval(*F(u, v), H * r, H * r), '#ffcc3d', gloss=1.4)
        P.add('reproductive', 'eggs', tube(F.pts([(.58, .36, H * .06), (.66, .32, H * .05), (.72, .4, H * .06)])), PINK, bump=1); P.add('reproductive', 'eggs', curve(oval(*F(.8, .52), H * .19, H * .145, 25), True, 9), '#f0dcc0', gloss=.9)
    P.add(dg, 'liver', F.blob([(.3, .62), (.42, .58), (.55, .66), (.56, .82), (.44, .9), (.32, .8)]), '#9c4a30', gloss=.9, bump=.8)
    P.add(dg, 'stomach', F.blob([(.33, .42), (.42, .4), (.5, .5), (.47, .6), (.38, .56)]), '#ec9a47', bump=2.4, grain=8); P.add(dg, 'gizzard', oval(*F(.585, .6), H * .15, H * .125, 20), '#b8433f', lines=7, linedir=(.6, .8), gloss=.8, core='#d76a58'); P.add(dg, 'gizzard', oval(*F(.585, .6), H * .06, H * .05, 20), '#e9c9a4', gloss=1.1, shadow=0)
    P.add(dg, 'pancreas', tube(F.pts([(.66, .72, H * .03), (.72, .82, H * .045), (.8, .86, H * .025)])), '#f6cf8a', bump=3, grain=8); P.add('circulatory', 'spleen', oval(*F(.5, .56), H * .035, H * .035), '#8f1f3c', gloss=1)
    x, y = F(.27, .57); r = H * .115; heartat(P, x, y, r)
    ao = [(x, y - r), F(.24, .3), F(.45, .24), F(.75, .26), F(.9, .3)]; up = [(x, y - r)] + [F(.1, .4)] + [tuple(p) for p in gx[::-1][1:]] + [hd(.0, -.1)]; lg = ao[:3] + [F(.62, .4)] + [p[:2] for p in legs[0][1:]]; wg = [(x, y - r), wb[0], wb[1], wb[2]]
    vessels(P, [ao, up, lg[2:], wg], [[(p[0] + 9, p[1] + 8) for p in q] for q in (up, lg[2:], ao)], H * .036)
    n = 'nervous'; P.add(n, 'cord', tube([(*p, H * .035) for p in [hd(-.1, -.08)] + mid[1:-1] + [F(u, .08) for u in (.04, .3, .6, .9)]]), PURPLE); P.add(n, 'cord', [tube([(*F(.62, .1), H * .025)] + [(p[0] - 8, p[1], H * .014) for p in legs[0][1:]]), tube([(*F(.12, .1), H * .022)] + [(p[0], p[1] - 7, H * .013) for p in wb])], '#b99af5')
    bk = s.get('bk', 1); P.add(n, 'brain', oval(*hd(-.17, -.04), L * .11, L * .13), '#8f6be0', lines=5, linedir=(.3, 1)); P.add(n, 'brain', oval(*hd(0, -.02), L * .1, L * .09), '#b793ff'); P.add(n, 'brain', oval(*hd(-.02, .17), L * .22 * bk, L * .17 * bk, 10), PURPLE, core='#c6a6ff')
    eyeat(P, ex, ey, er * 1.15, s['iris']); P.add('sensory', 'ear', oval(*hd(-.16, .0 if 'earat' not in s else s['earat']), L * .05, L * .07), '#6fe0c8', core='#2d8f84')
    fl = dict(blood=[ao, up, lg, wg], food=[[hd(.5, -.1), hd(.3, -.18)] + [tuple(p) for p in gx[1:]] + [F(u, v) for u, v in ((.03, .62), (.22, .5), (.4, .48), (.585, .6))], [p[:2] for p in coil(F, (.62, .9, .4, .84), 4)]],
              air=[[hd(.45, .08), hd(.1, -.26)] + nm[1:] + [F(.08, .44), F(.18, .46), F(.5, .4), F(.75, .5)], [F(.75, .45), F(.42, .24), F(.2, .22)], [F(.2, .25), F(.28, .66), F(.18, .46)]], nerve=[[(ex, ey), hd(-.02, .17), hd(-.1, -.08)] + mid[1:-1] + [F(.04, .08), F(.3, .08), F(.62, .1)] + [p[:2] for p in legs[0][1:]]])
    if 'inner' in s: s['inner'](P, F, hd, fl)
    return P, fl

def fan(a, ends, w, cols): return [(a if not isinstance(a[0], tuple) else a[i], e, w, cols[i % len(cols)]) for i, e in enumerate(ends)]

def chicken():
    red = '#d8262c'
    def post(P, o, F, hd): P.add(o, 'comb', curve([hd(.5, .22), hd(.52, .5), hd(.4, .42), hd(.34, .74), hd(.2, .5), hd(.08, .8), hd(-.02, .52), hd(-.18, .72), hd(-.2, .42), hd(.1, .36)], True, 3), red, bump=1, grain=8); P.add(o, 'comb', hd.blob([(.42, -.14), (.5, -.4), (.42, -.66), (.3, -.5), (.3, -.2)]), red, bump=1, grain=8)
    def inner(P, F, hd, fl): P.add('circulatory', 'comb', [curve([hd(.5, .22), hd(.52, .5), hd(.4, .42), hd(.34, .74), hd(.2, .5), hd(.08, .8), hd(-.02, .52), hd(-.18, .72), hd(-.2, .42), hd(.1, .36)], True, 3), hd.blob([(.42, -.14), (.5, -.4), (.42, -.66), (.3, -.5), (.3, -.2)])], red, alpha=.7)
    return bird(dict(col='#b5682f', legcol='#e0b04a', iris='#e0872a', head=((440, 330), 160, 0), neck=[(600, 560, 230), (520, 450, 150), (450, 350, 110)], beak=[[(.44, .12), (.7, .06), (.86, -.06), (.62, -.04), (.44, -.06)], [(.44, -.06), (.64, -.06), (.7, -.12), (.46, -.16)]], beakcol=['#e3b35a', '#c9964a'],
        top=[(570, 470), (700, 520), (840, 540), (980, 490), (1080, 400)], bot=[(500, 620), (580, 800), (760, 890), (930, 830), (1070, 610)], legs=[[(780, 800, 130), (720, 920, 50), (770, 1010, 24), (755, 1090, 20)]],
        tail=fan((1040, 520), [(1330, 560), (1360, 480), (1370, 390), (1340, 300), (1280, 230), (1200, 190)], 74, ['#3a2a20', '#4a3322']), wing=([(620, 600), (780, 580), (960, 600)], [(640, 720), (780, 740), (940, 690)]), quills=fan((800, 640), [(1090, 740), (1110, 700), (1110, 660), (1090, 620)], 56, ['#7a431f', '#8a4e26']), wingcol='#a05726',
        wingbones=[(660, 610), (840, 690), (700, 720), (820, 750)], eggs=1, ceca=1, post=post, inner=inner, eye=(.18, .12), fl=70))
def owl():
    def bars(x, y, c): k = (np.clip(np.sin(y / 9 + np.sin(x / 30)) * 2 - .4, 0, 1) * .5)[..., None]; return c * (1 - k) + hexc('#2e2119') * k
    def post(P, o, F, hd):
        P.add(o, 'feathers', hd.blob([(-.16, .36), (-.24, .78), (-.06, .62), (.1, .4)]), '#7a5f48', bump=1, grain=8); P.add(o, 'feathers', hd.blob([(.2, .4), (.26, .74), (.35, .54), (.36, .32)]), '#8a6d52', bump=1, grain=8)
    f = lambda u, v: '#cdb08a' if (int(u * 14) + int(v * 10)) % 2 else '#6e543e'
    return bird(dict(col='#8a6d52', feather=f, neckcol='#8a6d52', headcol='#94765a', face=both(bars, patch(690, 336, 120, '#b9763f', .5)), wingcol=lambda u, v: '#5f4836' if int(u * 11 + v * 7) % 2 else '#8f7257', legcol='#c9b594', iris='#f2c21d', er=.15, eye=(.24, .12), head=((770, 330), 250, 0), neck=[(800, 560, 330), (790, 460, 300), (780, 360, 250)], nv=9,
        beak=[[(.42, .06), (.56, .02), (.6, -.14), (.55, -.2), (.46, -.1)]], beakcol=['#2c2622'], crop=0, ceca=1, bk=1.15, earat=.05, top=[(910, 440), (980, 580), (1000, 740), (980, 880), (940, 990)], bot=[(660, 450), (610, 620), (620, 790), (700, 920), (820, 1000)],
        legs=[[(760, 880, 150), (690, 960, 84), (740, 1030, 54), (720, 1090, 46)]], toes=((-70, 16), (-40, 28), (-4, 28), (44, 14)), tail=fan((930, 960), [(960, 1150), (1000, 1140), (1040, 1120)], 62, ['#5a4534', '#6e543e']), wing=([(880, 480), (980, 640), (1010, 800)], [(790, 520), (830, 680), (900, 820)]),
        quills=fan((900, 720), [(960, 1060), (990, 1050), (1020, 1030), (1040, 1000)], 58, ['#4e3b2c', '#6a513c']), wingbones=[(880, 500), (950, 700), (850, 560), (900, 690)], post=post))
def parrot():
    def pre(P, o, F, hd): P.add(o, None, hd.blob([(.02, -.1), (.04, .26), (.26, .34), (.46, .2), (.46, -.12), (.24, -.24)]), '#e4e2de', gloss=.2, shadow=0)
    return bird(dict(col='#8d9298', legcol='#5d5a58', iris='#efe7a0', head=((660, 330), 200, 4), neck=[(790, 540, 230), (740, 440, 190), (680, 350, 160)], nv=10, beak=[[(.36, .24), (.62, .22), (.78, .0), (.74, -.26), (.66, -.12), (.42, -.08)], [(.4, -.1), (.58, -.12), (.62, -.26), (.44, -.3)]], beakcol=['#24211f', '#383331'],
        top=[(850, 440), (930, 560), (990, 700), (1020, 840), (1020, 960)], bot=[(680, 500), (660, 660), (720, 820), (820, 930), (940, 990)], legs=[[(800, 840, 110), (750, 930, 50), (800, 990, 30), (780, 1040, 26)]], toes=((-64, 10), (-34, 22), (40, 18), (60, 6)), bk=1.2,
        tail=fan((985, 930), [(1010, 1160), (1050, 1165), (1090, 1150)], 52, ['#c5202c', '#a81823']), wing=([(850, 480), (960, 620), (1030, 780)], [(770, 540), (820, 700), (900, 820)]), quills=fan((900, 700), [(1020, 1080), (1050, 1070), (1080, 1050), (1090, 1010)], 52, ['#4d5258', '#62676d']), wingcol='#7b8087', wingbones=[(850, 510), (950, 690), (840, 580), (920, 720)], pre=pre, eye=(.24, .1), er=.085, fl=52, fw=30))
def raven():
    def post(P, o, F, hd):
        for i in range(12): a = hd(.0 + .05 * (i % 4), -.36 - .12 * (i // 4)); P.add(o, 'feathers', tube([(*a, 14), (a[0] + 8, a[1] + 40, 10), (a[0] + 20, a[1] + 66, 2)]), '#23262f', gloss=.5, shadow=.3)
    return bird(dict(col='#2f3240', feather='#3a3f52', legcol='#2a2929', iris='#3a2618', head=((470, 420), 190, 6), neck=[(620, 580, 210), (550, 500, 170), (486, 440, 145)], nv=11, beak=[[(.4, .16), (.75, .18), (1.05, .06), (1.18, -.1), (.85, -.05), (.42, -.04)], [(.42, -.06), (.8, -.07), (1.05, -.1), (.8, -.16), (.42, -.18)]], beakcol=['#30313a', '#26272e'], bk=1.3, crop=0,
        top=[(590, 490), (740, 540), (890, 600), (1020, 670), (1120, 740)], bot=[(530, 640), (620, 790), (780, 860), (940, 850), (1090, 800)], legs=[[(800, 780, 120), (740, 880, 50), (800, 970, 26), (780, 1070, 22)]], tail=fan((1060, 760), [(1400, 930), (1410, 890), (1400, 850), (1380, 810)], 58, ['#2b2e3c', '#383d50']),
        wing=([(620, 570), (820, 600), (1020, 700)], [(650, 700), (810, 750), (980, 790)]), quills=fan((860, 690), [(1240, 890), (1270, 860), (1270, 820), (1240, 780)], 56, ['#2d3142', '#3b4057']), wingcol='#444b68', wingbones=[(650, 590), (860, 710), (700, 700), (860, 780)], post=post, eye=(.2, .1), er=.08, fl=58, fw=30))

def bat():
    cx = 800; P = Picture(1600, 1200, SOFT); mir = lambda p: [(2 * cx - q[0],) + tuple(q[1:]) for q in p]; two = lambda p: [p, mir(p)]; o = 'outside'
    A = Axis([(800, 400, 80), (800, 480, 98), (800, 620, 96), (800, 760, 74), (800, 850, 40)]); head = curve([(800, 190), (842, 210), (856, 270), (836, 330), (820, 372), (800, 384), (780, 372), (764, 330), (744, 270), (758, 210)])
    sh, el, wr = (880, 460), (1030, 610), (1130, 380); tips = [(1440, 260), (1500, 520), (1390, 760), (1180, 860)]; thumb = [(1130, 380, 12), (1130, 330, 9), (1150, 300, 5)]
    wing = curve([(872, 440), (960, 440), (1060, 400), (1130, 372), (1290, 290), (1440, 256), (1480, 380), (1500, 522), (1440, 600), (1390, 762), (1280, 770), (1180, 862), (1060, 800), (930, 850), (850, 880), (850, 640)], True, 5)
    ear = curve([(838, 222), (858, 160), (890, 150), (890, 200), (858, 262)]); leg = [(836, 830, 40), (900, 900, 26), (890, 980, 18), (884, 1020, 16)]
    for w in (wing, flip(wing, cx)): P.add(o, 'wing', w, '#4a3530', R=60, bump=1.6, grain=30, gloss=.35)
    for g in [[sh, el], [el, wr]] + [[wr, tuple(L2(wr, t, .5) + (10, -10)), t] for t in tips]:
        for q in two(g): P.add(o, 'wing', tube(q, 16), '#6b4e44', gloss=.4)
    for q in two(thumb) + two(leg): P.add(o, None, tube(q), '#5a423a')
    body = join(P, [A.poly(), head, tube([(800, 340, 110), (800, 430, 150)])]); P.add(o, 'skin', body, '#5a4a40', tex=fur('#5a4a40', ang=1.4, spots=both(patch(800, 420, 130, '#c77a34', .5, .6), patch(800, 260, 80, '#7a6a5c', .6))), R=80, bump=1, grain=8, gloss=.15)
    for q in (ear, flip(ear, cx)): P.add(o, None, q, '#3a2a26')
    for q in two([(828, 262)]): P.add(o, 'eye', oval(*q[0], 15, 15), '#b5651d', gloss=1.7); P.add(o, None, oval(*q[0], 8, 8), '#070505', gloss=1.7, shadow=0)
    P.add(o, None, oval(800, 366, 17, 12), '#1c1412', gloss=1.2)
    wm = np.maximum(P.mask(wing), P.mask(flip(wing, cx))); P.glass('far', wm * .5, '#e0a08a', R=16); P.keys['wing'] = wm; P.where['wing'] = 'outside'
    full = np.maximum.reduce([body] + [P.mask(tube(q)) for q in two(leg)]); seen(P, full); P.keys['skin'] = full; w = 9
    for q in two([(850, 440, 26), (850, 540, 60), (822, 640, 30)]) + two([(880, 460, 14), (950, 520, 34), (1024, 604, 10)]): P.add('muscular', 'muscle', tube(q), '#cb5049', lines=7, linedir=(.8, .5), core='#e2756a', alpha=.85)
    P.add('skeletal', 'bones', head, BONE, alpha=.6, cut=P.mask([oval(828, 262, 20, 20), oval(772, 262, 20, 20)])); spine(P, [(800, 385), (800, 600), (800, 860)], 24, 22)
    for i in range(9):
        for q in two([(806, 450 + i * 20, 7), (858 - i, 462 + i * 21, 7), (876 - i * 3, 500 + i * 20, 6)]): P.add('skeletal', 'bones', tube(q), BONE, alpha=.7)
    for g, k in [((sh, el), 1.5), ((el, wr), 1.2)]: [bone(P, q, w * k) for q in two(list(g))]
    for t in tips: [bone(P, q, w * .75, 'fingers') for q in two([wr, tuple(L2(wr, t, .42) + (6, -8))]) + two([tuple(L2(wr, t, .42) + (6, -8)), t])]
    [P.add('skeletal', 'fingers', tube(q), BONE) for q in two(thumb)]; [bone(P, q, w * k) for a, b, k in zip(leg[:-1], leg[1:], (1.2, 1, .8)) for q in two([a[:2], b[:2]])]
    P.add('respiratory', 'windpipe', tube([(800, 360), (800, 450)], 18), '#6cc4f2', lines=6, linedir=(0, 1))
    for q in two([(808, 450), (850, 450), (884, 520), (876, 610), (836, 616), (812, 540)]): P.add('respiratory', 'lungs', curve(q), '#5ab2ea', bump=3, grain=14, core='#86d0f7', alpha=.88)
    P.add('digestive', 'gullet', tube([(800, 340), (806, 480), (816, 640)], 11), '#f2b45c'); P.add('digestive', 'gut', tube(A.pts([(.66 + j * .075, v if j % 2 == 0 else -v, 26) for j in range(5) for v in (-.62, -.2, .2, .62)])), '#f0a650', gloss=.9)
    for q in two([(850, 690), (866, 700), (864, 740), (848, 744)]): P.add('excretory', 'kidneys', curve(q), '#a8483c', gloss=1)
    P.add('excretory', 'bladder', oval(800, 842, 18, 16), '#f2e27a', alpha=.85, gloss=1.2); P.add('digestive', 'liver', curve([(730, 620), (790, 606), (840, 624), (822, 672), (760, 690), (724, 664)]), '#9c4a30', gloss=.9); P.add('digestive', 'stomach', curve([(812, 640), (856, 632), (880, 664), (850, 696), (812, 684)]), '#ec9a47', gloss=.8); P.add('circulatory', 'spleen', oval(880, 684, 9, 22, -20), '#8f1f3c')
    heartat(P, 806, 548, 34); ar = [(806, 510), (850, 452), (890, 470), el, wr] ; reds = two(ar) + [[(806, 510), (800, 420), (800, 320)], [(806, 520), (806, 700), (806, 800)]] + two([(806, 800), (840, 830), (895, 900), (888, 1000)]) + [q for t in tips for q in two([wr, tuple(L2(wr, t, .5) + (4, -4)), tuple(L2(wr, t, .92))])]
    vessels(P, reds, [[(x + 6, y + 8) for x, y in q] for q in reds], 9)
    P.add('nervous', 'cord', [tube([(800, 330, 10), (800, 600, 8), (800, 840, 4)])] + [tube([(x, y - 8, 5 - .8 * i) for i, (x, y) in enumerate(q)]) for q in two([(800, 440), (880, 456), el, wr, tuple(L2(wr, tips[0], .8))]) + two([(800, 800), (895, 890), (884, 990)])], PURPLE)
    for q in two([(819, 252)]): P.add('nervous', 'brain', oval(*q[0], 22, 36), PURPLE, bump=2, grain=9, core='#c6a6ff'); eyeat(P, 2 * q[0][0] - (810 if q[0][0] > 800 else 790), 264, 15, '#b5651d')
    P.add('nervous', 'brain', oval(800, 300, 26, 16), '#8f6be0', lines=5, linedir=(1, 0))
    for q in (ear, flip(ear, cx)): P.add('sensory', 'ear', q, '#6fe0c8', alpha=.6)
    P.add('sensory', 'nose', oval(800, 356, 15, 20), '#ffb1a3', gloss=1); P.add('digestive', 'mouth', oval(800, 332, 13, 20), '#ef7f8c')
    return P, dict(blood=two(ar + [tuple(L2(wr, tips[1], .5)), tips[1]]) + [reds[2], reds[3] + reds[4][1:]], food=[[(800, 350), (806, 480), (816, 640), (850, 664), (830, 710)], [p[:2] for p in A.pts([(.66 + j * .075, v if j % 2 == 0 else -v) for j in range(5) for v in (-.62, -.2, .2, .62)])]], air=[[(800, 366), (800, 450), (850, 500), (850, 590)], [(800, 366), (800, 450), (750, 500), (750, 590)]], nerve=two([(844, 264), (819, 252), (800, 330), (800, 440), (880, 456), el, wr, tips[0]]))
