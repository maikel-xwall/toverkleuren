"""Minoes in 3D: builds the talking cat and writes public/spel/poes/minoes.bin (read by src/ui/games/poes/model.ts).
   pip install bpy scikit-image ; python3 tools/poes3d/model.py
   Blender axes while building (z up, she looks to -y); the file has y up and looks to +z."""
import json, os, sys
import numpy as np, bpy, bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from skimage.measure import marching_cubes
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/spel/poes/minoes.bin')
A = np.array
V = lambda *a: np.array(a, float)
def lin(h):
    c = A([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---------- distance functions ----------
def ell(p, c, r):
    q = p - A(c); r = A(r, float); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r**2, axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, ra, rb=None):
    a, b = A(a, float), A(b, float); rb = ra if rb is None else rb
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * (b - a), axis=-1) - (ra + (rb - ra) * t)
def unie(k, *d):
    o = d[0]
    for x in d[1:]:
        h = np.clip(.5 + .5 * (x - o) / k, 0, 1); o = x + (o - x) * h - k * h * (1 - h)
    return o
def min_(k, a, b):  # a without b
    return -unie(k, -a, b)
mir = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)

OOG, OOGR = V(.2, -.315, 1.475), .168
MOND, MONDR = V(0, -.46, 1.172), V(.112, .2, .074)
OORB, OORT = V(.32, .02, 1.74), V(.44, .03, 2.13)
def oor(p):
    m = mir(p); up = (OORT - OORB); H = np.linalg.norm(up); up = up / H
    voor = V(.22, -1, .05); voor -= up * (voor @ up); voor /= np.linalg.norm(voor); zij = np.cross(up, voor)
    q = m - OORB; h = q @ up / H; x = q @ zij; y = q @ voor
    breed = .195 * (1 - np.clip(h, -.3, 1)) ** .62
    y = y + 1.1 * x * x - .03 * h
    d2 = np.maximum((np.abs(x) - breed) * .86, np.maximum(h - 1, -.3 - h) * H)
    d = np.linalg.norm(np.stack([np.maximum(d2, 0), np.maximum(np.abs(y) - .012, 0)], -1), axis=-1) + np.minimum(np.maximum(d2, np.abs(y) - .012), 0) - .03
    kom = np.linalg.norm(np.stack([x / (.62 * breed + .004), (h - .36) / .5, (y - .05) / .05], -1), axis=-1) - 1
    return min_(.02, d, kom * .035), h, kom, y
def kop(p):
    m = mir(p)
    d = unie(.12, ell(p, (0, .02, 1.47), (.56, .45, .43)), ell(m, (.27, -.13, 1.32), (.28, .27, .22)))
    d = unie(.07, d, ell(p, (0, -.37, 1.36), (.12, .13, .14)))
    d = unie(.06, d, ell(p, (0, -.365, 1.085), (.145, .135, .075)))
    d = min_(.018, d, ell(p, MOND, MONDR))
    d = unie(.03, d, ell(m, (.082, -.45, 1.275), (.118, .105, .083)))
    d = min_(.03, d, np.linalg.norm(m - OOG, axis=-1) - OOGR * .99)
    return unie(.05, d, oor(p)[0])
SCH, ELB, HND = V(.235, 0, .87), V(.455, -.02, .79), V(.67, -.05, .70)
def romp(p):
    m = mir(p)
    d = unie(.12, ell(p, (0, -.01, .5), (.355, .31, .36)), ell(p, (0, 0, .82), (.25, .215, .22)))
    return unie(.07, d, unie(.03, cap(m, SCH, ELB, .1, .088), cap(m, ELB, HND, .088, .08)))
def onder(p):
    m = mir(p)
    voet = ell(m, (.175, -.13, .085), (.135, .2, .095))
    for x in (.105, .175, .245): voet = unie(.012, voet, ell(m, (x, -.3 + .02 * (x != .175), .07), (.042, .06, .058)))
    d = unie(.08, romp(p), cap(m, (.17, -.02, .36), (.17, -.02, .1), .145, .125), voet)
    as_ = (HND - ELB) / np.linalg.norm(HND - ELB); mid = HND + as_ * .05
    poot = np.linalg.norm(m - mid, axis=-1) - .1
    zij = V(0, -1, 0) - as_ * (V(0, -1, 0) @ as_); zij /= np.linalg.norm(zij)
    for s in (-1, 0, 1): poot = unie(.02, poot, np.linalg.norm(m - (mid + as_ * (.075 - .014 * abs(s)) + zij * s * .056), axis=-1) - .038)
    duim = mid + np.cross(as_, zij) * .0 + zij * .085 - as_ * .015
    return unie(.03, d, unie(.02, poot, np.linalg.norm(m - duim, axis=-1) - .034))
def armt(p):  # 0 at the shoulder, 1 at the wrist, along the arm; and the distance to that line
    m = mir(p); L1 = np.linalg.norm(ELB - SCH); L2 = np.linalg.norm(HND - ELB)
    t1 = np.clip((m - SCH) @ (ELB - SCH) / L1**2, 0, 1); t2 = (m - ELB) @ (HND - ELB) / L2**2
    d1 = np.linalg.norm(m - SCH - t1[..., None] * (ELB - SCH), axis=-1); d2 = np.linalg.norm(m - ELB - np.clip(t2, 0, 1.75)[..., None] * (HND - ELB), axis=-1)
    return np.where(d1 < d2, t1 * L1, L1 + t2 * L2) / (L1 + L2), np.minimum(d1, d2)
def trui(p):
    t, da = armt(p); arm = (da < .16) & (np.abs(p[..., 0]) > .3)
    dik = .03 + .016 * (1 - ss(.395, .41, p[..., 2])) * (~arm) + .014 * ss(.855, .87, t) * arm
    d = romp(p) - dik
    d = np.maximum(d, np.where(arm, -1, .33 - p[..., 2]))
    d = np.maximum(d, np.where(arm, (t - .95) * .5, -1))
    rol = lambda z, r: np.linalg.norm(np.stack([np.linalg.norm(p[..., :2] * V(1, 1.1), axis=-1) - r, p[..., 2] - z], -1), axis=-1) - .05
    return unie(.03, np.maximum(d, p[..., 2] - 1.02), rol(.985, .215))
STAART = A([(.04, .24, .22), (.2, .42, .15), (.42, .48, .2), (.58, .44, .4), (.62, .4, .62), (.56, .38, .84), (.47, .38, .98)], float)
def spline(P, n):
    P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = P[i-1:i+3]; o.append(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3))
    return A(o + [P[-2]])
SP = spline(STAART, 8)
def staart(p):
    d = np.full(p.shape[:-1], 9.)
    for i in range(len(SP) - 1):
        r = lambda k: .062 + .03 * np.sin(np.pi * min(1, k / (len(SP) - 1) * .62 + .2))
        d = np.minimum(d, cap(p, SP[i], SP[i+1], r(i), r(i+1)))
    return d
def neus(p):
    m = mir(p); q = p - V(0, -.535, 1.352)
    return unie(.03, ell(m, (.03, -.535, 1.362), (.034, .032, .022)), ell(p, (0, -.54, 1.342), (.022, .03, .026)))
def tong(p): return min_(.012, ell(p, (0, -.43, 1.112), (.088, .15, .028)), cap(p, (0, -.7, 1.15), (0, -.2, 1.15), .012))

# ---------- meshes ----------
def net(f, lo, hi, s, tris, glad=2):
    lo, hi = A(lo, float), A(hi, float); n = np.ceil((hi - lo) / s).astype(int) + 1
    X = np.stack(np.meshgrid(*[lo[i] + s * np.arange(n[i]) for i in range(3)], indexing='ij'), -1)
    D = np.stack([f(X[i]) for i in range(n[0])])
    v, t, _, _ = marching_cubes(D, 0, spacing=(s, s, s)); v += lo; t = t[:, ::-1]
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], t.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('g', 'SMOOTH'); md.factor = .5; md.iterations = glad
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, tris / len(t))
    e = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(e)); m2.calc_loop_triangles()
    v = np.empty(len(m2.vertices) * 3); m2.vertices.foreach_get('co', v); t = np.empty(len(m2.loop_triangles) * 3, int); m2.loop_triangles.foreach_get('vertices', t)
    bpy.data.objects.remove(ob)
    v, t = v.reshape(-1, 3), t.reshape(-1, 3)
    # outwards: compare one normal with the slope of the distance
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); c = v[t].mean(1); g = grad(f, c)
    if (fn * g).sum() < 0: t = t[:, ::-1]
    return v, t
def grad(f, v, e=.002):
    g = np.stack([f(v + e * np.eye(3)[i]) - f(v - e * np.eye(3)[i]) for i in range(3)], -1); return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
def normalen(v, t):
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, t[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def snij(v, t, houd):
    t = t[houd[t].all(1)]; u, inv = np.unique(t, return_inverse=True); return v[u], inv.reshape(-1, 3)

BOT = {'romp': (None, (0, 0, .36)), 'borst': ('romp', (0, 0, .68)), 'kop': ('borst', (0, .02, 1.03)), 'oorL': ('kop', (-.32, .02, 1.76)), 'oorR': ('kop', (.32, .02, 1.76)),
       'armL': ('borst', -SCH * V(1, -1, -1)), 'elbL': ('armL', -ELB * V(1, -1, -1)), 'handL': ('elbL', -HND * V(1, -1, -1)), 'armR': ('borst', SCH), 'elbR': ('armR', ELB), 'handR': ('elbR', HND),
       'voet': (None, (0, 0, 0))}
for i, k in enumerate((0, 10, 20, 30, 40)): BOT[f'staart{i}'] = ('romp' if i == 0 else f'staart{i-1}', SP[k])
NAMEN = list(BOT)
def gewicht(v, soort):
    W = np.zeros((len(v), len(NAMEN))); w = lambda n: NAMEN.index(n)
    if soort == 'kop':
        h = oor(v)[1]; o = oor(v)[0] < .035; g = ss(.0, .45, h) * o
        W[:, w('oorL')] = g * (v[:, 0] < 0); W[:, w('oorR')] = g * (v[:, 0] > 0); W[:, w('kop')] = 1 - g
    elif soort == 'staart':
        i = np.argmin(np.linalg.norm(v[:, None] - SP[None], axis=-1), axis=1) / 10; 
        for k in range(5): W[:, w(f'staart{k}')] = np.clip(1 - np.abs(i - k - .5), 0, 1) if 0 < k < 4 else (np.clip(1.5 - i, 0, 1) if k == 0 else np.clip(i - 3.5, 0, 1))
    else:
        t, da = armt(v); k = 'L', 'R'; L1 = np.linalg.norm(ELB - SCH) / (np.linalg.norm(ELB - SCH) + np.linalg.norm(HND - ELB))
        arm = ss(.17, .33, np.abs(v[:, 0]) + .3 * (v[:, 2] - .84)) * (1 - ss(.17, .24, da))
        b = ss(.45, .85, v[:, 2]); voet = 1 - ss(.16, .42, v[:, 2])
        rest = 1 - arm; W[:, w('borst')] = rest * b; W[:, w('romp')] = rest * (1 - b) * (1 - voet); W[:, w('voet')] = rest * (1 - b) * voet
        e = ss(L1 - .17, L1 + .17, t); h = ss(.9, 1.08, t)
        for s, m in (('L', v[:, 0] < 0), ('R', v[:, 0] > 0)):
            W[:, w('arm' + s)] = arm * (1 - e) * m; W[:, w('elb' + s)] = arm * e * (1 - h) * m; W[:, w('hand' + s)] = arm * e * h * m
    W /= W.sum(1, keepdims=True); return W

# ---------- colours ----------
WIT, KAR, BRU, ROZ, DONK, ROOD = lin('#fff3e2'), lin('#e98f3e'), lin('#84594a'), lin('#f79aa6'), lin('#4a1020'), lin('#a02c48')
rng = np.random.default_rng(4); GOLF = [(rng.normal(size=3) * f, rng.uniform(0, 6.3), a) for f, a in ((5, .5), (9, .3), (17, .2)) for _ in range(3)]
ruis = lambda v: sum(a * np.sin(v @ k + f) for k, f, a in GOLF) / 1.6
mix = lambda c, d, t: c * (1 - t[:, None]) + d * t[:, None]
def vlek(x, zacht=.022): return ss(-zacht, zacht, x)
def kleur_kop(v):
    x, y, z = v.T; r = ruis(v) * .035; c = np.tile(WIT, (len(v), 1))
    c = mix(c, KAR, vlek(np.minimum(x - .05 - .25 * np.maximum(0, 1.42 - z) + r, z - 1.27 + .25 * np.maximum(0, x - .3) + r)))
    c = mix(c, BRU, vlek(np.minimum(-x - .065 - .22 * np.maximum(0, 1.45 - z) + .12 * (z - 1.6) + r, z - 1.25 + .3 * np.maximum(0, -x - .3) + r)))
    c = mix(c, KAR * .55, vlek(np.minimum(np.minimum(.014 - np.abs(np.abs(x - .17) - .07), z - 1.7), .34 - np.abs(y)) , .01) * .75 * (x > .05))
    _, h, kom, oy = oor(v); bin_ = (1 - ss(.0, .32, kom)) * (oy > 0) * (h > -.02); c = mix(c, ROZ, bin_)
    m = np.linalg.norm(v / 1 - MOND, axis=1); cav = 1 - ss(.006, .016, np.abs(ell(v, MOND, MONDR))); cav = cav * (y > -.56) * (np.linalg.norm(mir(v) - V(.082, -.45, 1.275), axis=1) > 0)
    pof = ell(mir(v), (.082, -.45, 1.275), (.118, .105, .083)) < .014; cav = np.where(pof, 0, cav); diep = ss(-.5, -.38, y)
    c = mix(c, ROOD * (1 - diep[:, None] * .75) if False else ROOD, cav); c = np.where((cav > .5)[:, None], ROOD * (1 - .7 * diep)[:, None], c)
    oogd = np.linalg.norm(mir(v) - OOG, axis=1) - OOGR; c = mix(c, lin('#3a2426'), (1 - ss(.004, .02, oogd)) * .9)
    vacht = .045 + .05 * ss(.3, .5, np.abs(x)) * (1 - ss(1.3, 1.55, z)) + .012 * ss(1.6, 1.9, z)
    vacht = vacht * (.3 + .7 * ss(.1, .3, np.linalg.norm(v - V(0, -.5, 1.3), axis=1))) * ss(.0, .06, oogd) * (1 - bin_ * .8) * (1 - cav)
    vacht = vacht * ss(.008, .05, np.linalg.norm(v - V(0, -.54, 1.35), axis=1) - .03) * (1 - (.45 * ss(.35, .8, h) + .4 * ss(.8, 1, h)) * (oor(v)[0] < .02))
    return c, np.maximum(0, vacht)
def kleur_lijf(v):
    x, y, z = v.T; r = ruis(v) * .03; c = np.tile(WIT, (len(v), 1)); t, da = armt(v)
    c = mix(c, KAR, vlek(np.minimum(x - .09 + r, z - .17 + r)) * (da > .2)); c = mix(c, BRU, vlek(-x - .2 + .3 * y + r) * vlek(z - .2 + r) * (da > .2))
    as_ = (HND - ELB) / np.linalg.norm(HND - ELB); mid = HND + as_ * .05; zij = V(0, -1, 0); zij -= as_ * (zij @ as_); zij /= np.linalg.norm(zij); palm = np.cross(as_, zij); palm *= np.sign(-palm[2]); q = mir(v) - mid
    kus = lambda a, b, r: ss(-.006, .006, r - np.linalg.norm(np.stack([q @ as_ - a, q @ zij - b], -1), axis=1)) * (q @ palm > .03) * (np.abs(v[:, 0]) > .5)
    k = np.maximum.reduce([kus(-.005, 0, .04)] + [kus(.072 - .012 * abs(s), s * .052, .02) for s in (-1, 0, 1)]); c = mix(c, ROZ, k)
    return c, (.04 - .018 * ss(.95, 1.1, t) * (da < .16)) * (1 - k) * ss(0., .03, z)
def kleur_staart(v):
    i = np.argmin(np.linalg.norm(v[:, None] - SP[None], axis=-1), axis=1) / (len(SP) - 1) + ruis(v) * .03
    return mix(mix(np.tile(WIT, (len(v), 1)), KAR, vlek(i - .52, .03)), BRU, vlek(i - .82, .03)), np.full(len(v), .062)
def kam(v, n, soort):
    if soort == 'kop': f = (v - V(0, -.56, 1.34)) * V(1, .6, 1) ; f = f / np.linalg.norm(f, axis=1, keepdims=True) + V(0, .25, -.25)
    elif soort == 'staart':
        i = np.clip(np.argmin(np.linalg.norm(v[:, None] - SP[None], axis=-1), axis=1), 0, len(SP) - 2); f = SP[i + 1] - SP[i]
    else: t, da = armt(v); a = (da < .17)[:, None]; f = np.where(a, (HND - ELB) * np.stack([np.sign(v[:, 0]), v[:, 0] * 0 + 1, v[:, 0] * 0 + 1], -1), V(0, -.15, -1))
    f = f - n * (f * n).sum(1, keepdims=True); return f / np.maximum(np.linalg.norm(f, axis=1, keepdims=True), 1e-6)

# mouth: the cat is built with an open mouth; 'dicht' moves the jaw up
def dicht(v):  # the jaw goes up and back, behind the two halves of the muzzle, so their edge becomes the closed mouth
    x, y, z = v.T; c = ell(v, MOND, MONDR)
    k = np.exp(-(x / .21)**4) * (1 - ss(-.36, -.14, y)) * ss(.96, 1.05, z); k = np.maximum(k, (1 - ss(.0, .02, c)))
    k = k * (1 - ss(MOND[2] + .004, MOND[2] + .022, z))
    return np.stack([-x * .18 * k, .075 * k * (1 - ss(-.4, -.3, y)), .125 * k], -1)
def rond(v):  # narrower mouth, for o and oe
    d = np.exp(-((v[:, 0] / .2)**2 + ((v[:, 1] + .5) / .2)**2 + ((v[:, 2] - 1.18) / .12)**2)); return np.stack([-v[:, 0] * .42 * d, -.045 * d, 0 * d], -1)
def lach(v):  # cheeks up
    m = mir(v); d = np.exp(-(((m[:, 0] - .27) / .13)**2 + ((m[:, 1] + .36) / .2)**2 + ((m[:, 2] - 1.3) / .09)**2)); e = np.exp(-(((m[:, 0] - .17) / .065)**2 + ((m[:, 1] + .45) / .14)**2 + ((m[:, 2] - 1.2) / .06)**2))
    return np.stack([np.sign(v[:, 0]) * .03 * e, -.03 * d, .045 * d + .05 * e], -1)

def maak():
    d = {}
    K = net(kop, (-.68, -.64, .96), (.68, .52, 2.2), .0135, 17000)
    L = net(onder, (-.9, -.44, -.03), (.9, .4, 1.0), .012, 26000)
    t, da = armt(L[0]); arm = (da < .17) & (np.abs(L[0][:, 0]) > .3); L = snij(*L, np.where(arm, t > .88, L[0][:, 2] < .42))
    S = net(staart, (-.1, .1, 0), (.78, .62, 1.12), .012, 3600)
    T = net(trui, (-.8, -.42, .28), (.8, .42, 1.1), .0125, 15000)
    for naam, (v, t), kl, soort in (('kop', K, kleur_kop, 'kop'), ('lijf', L, kleur_lijf, 'lijf'), ('staart', S, kleur_staart, 'staart'), ('trui', T, None, 'lijf')):
        n = normalen(v, t); o = dict(v=v, t=t, n=n, w=gewicht(v, soort))
        if kl: o['c'], o['vacht'] = kl(v); o['kam'] = kam(v, n, soort)
        else:
            a, da = armt(v); arm = ss(.28, .34, np.abs(v[:, 0])) * (da < .18); o['c'] = np.stack([v[:, 2], arm, np.clip(a, 0, 1.2)], -1)
        d[naam] = o
    for naam, f, lo, hi, s, n in (('neus', neus, (-.09, -.6, 1.3), (.09, -.48, 1.4), .005, 900), ('tong', tong, (-.11, -.6, 1.06), (.11, -.26, 1.16), .007, 900)):
        v, t = net(f, lo, hi, s, n); d[naam] = dict(v=v, t=t, n=normalen(v, t))
    k = d['kop']; v = k['v']; dd = dicht(v)
    k['basis_open'] = v.copy(); k['v'] = v + dd; k['n'] = normalen(k['v'], k['t'])
    no = normalen(v, k['t'])
    k['m'] = [(-dd, no - k['n'])] + [(f, normalen(k['v'] + f, k['t']) - k['n']) for f in (rond(v), lach(v))]
    # shade in corners, by rays against everything
    alle, tr, b = [], [], 0
    for o in d.values(): alle.append(o['v']); tr.append(o['t'] + b); b += len(o['v'])
    B = BVHTree.FromPolygons(np.vstack(alle).tolist(), np.vstack(tr).tolist())
    Bk = BVHTree.FromPolygons(d['kop']['basis_open'].tolist(), d['kop']['t'].tolist())   # her head only shades itself: with an open mouth the chin is in the collar
    R = rng.normal(size=(48, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True)
    for naam, o in d.items():
        boom = Bk if naam in ('kop', 'neus', 'tong') else B; pv = o.get('basis_open', o['v'])
        ao = np.zeros(len(o['v']))
        for i, (p, n) in enumerate(zip(pv, no if naam == 'kop' else o['n'])):
            som = raak = 0.
            for r in R:
                c = r @ n
                if c < 0: r, c = -r, -c
                h = boom.ray_cast(Vector(p + n * .012), Vector(r), .55); som += c
                if h[0] is not None: raak += c * (1 - h[3] / .55)
            ao[i] = 1 - raak / som
        o['ao'] = ao * (.55 + .45 * ss(.95, 1.17, o['v'][:, 2])) if naam == 'kop' else ao
    return d

def schrijf(d, uit=UIT, extra=None):
    buf, kop_ = bytearray(), {**(extra or {'botten': [[n, BOT[n][0], *np.round([BOT[n][1][0], BOT[n][1][2], -BOT[n][1][1]], 5).tolist()] for n in NAMEN]}), 'net': {}}
    yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], -1)
    def zet(a, t):
        while len(buf) % 4: buf.append(0)
        p = len(buf); buf.extend(a.astype(t).tobytes()); return [p, a.size, t]
    for naam, o in d.items():
        q = {'v': zet(np.round(yup(o['v']) * 12000), 'int16'), 't': zet(o['t'].ravel(), 'uint16'), 'n': zet(np.round(yup(o['n']) * 32000), 'int16'), 'ao': zet(np.round(o['ao'] * 255), 'uint8')}
        if 'c' in o: q['c'] = zet(np.round(np.clip(o['c'], 0, 1.3) / 1.3 * 65535), 'uint16')
        if 'vacht' in o: q['vacht'] = zet(np.round(o['vacht'] * 2000), 'uint8'); q['kam'] = zet(np.round(yup(o['kam']) * 32000), 'int16')
        if 'w' in o:
            i = np.argsort(-o['w'], 1)[:, :4]; w = np.take_along_axis(o['w'], i, 1); w /= w.sum(1, keepdims=True); q['bi'] = zet(i, 'uint8'); q['bw'] = zet(np.round(w * 65535), 'uint16')
        if 'm' in o: q['m'] = [[zet(np.round(yup(a) * 32000), 'int16'), zet(np.round(np.clip(yup(b), -2, 2) * 16000), 'int16')] for a, b in o['m']]
        kop_['net'][naam] = q; print(naam, len(o['v']), 'punten', len(o['t']), 'driehoeken')
    j = json.dumps(kop_, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(uit, 'wb').write(len(j).to_bytes(4, 'little') + j + buf); print(os.path.getsize(uit) // 1024, 'kB')
if __name__ == '__main__': schrijf(maak())
