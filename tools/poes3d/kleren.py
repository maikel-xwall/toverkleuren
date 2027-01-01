"""Clothes of Minoes that fit her body, and the places for plasters and ointment: writes public/spel/poes/kleren.bin.
   python3 tools/poes3d/kleren.py   (the other things, like the crown and the food, are made in src/ui/games/poes/spullen.ts)"""
import os, numpy as np
import model as M
from model import V, ell, cap, unie, min_, mir, ss, lin, net, normalen
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/spel/poes/kleren.bin')
rand = lambda p: p[..., 2] - (1.725 - .32 * (p[..., 1] + .35))          # the edge of the hat, lower at the back
def muts(p):
    d = ell(p, (0, .02, 1.47), (.56, .45, .43)) - .064 - .016 * (1 - ss(.075, .09, rand(p)))
    return unie(.0001, np.maximum(d, -rand(p)))
def strik(p):
    q = p - V(-.235, -.2, 1.86); a, b = .42, -.25; x, y, z = q.T if q.ndim == 2 else np.moveaxis(q, -1, 0)
    x, z = x * np.cos(a) + z * np.sin(a), -x * np.sin(a) + z * np.cos(a); q = np.stack([x, y, z], -1); m = mir(q)
    lus = unie(.03, ell(m, (.13, 0, .012), (.1, .05, .088)), cap(m, (.02, 0, 0), (.1, 0, .0), .03, .05))
    lus = min_(.02, lus, ell(m, (.15, -.06, .012), (.055, .035, .05)))
    return unie(.012, lus, ell(q, (0, -.012, 0), (.042, .05, .046)))
def sjaal(p):
    r = np.linalg.norm(p[..., :2] * V(1, 1.08), axis=-1); ring = np.linalg.norm(np.stack([(r - .265) / 1.1, (p[..., 2] - .985 + .1 * p[..., 1]) / .95], -1), axis=-1) - .07
    huid = M.romp(p) - .035; d = []
    for x0, z0, z1 in ((-.175, .6, 1.0), (-.02, .7, 1.0)):
        doos = np.maximum(np.abs(p[..., 0] - x0 - .12 * (p[..., 2] - .9)) - .056, np.maximum(z0 - p[..., 2], p[..., 2] - z1)); d.append(np.maximum(np.maximum(np.abs(huid - .035 - .01 * (x0 > -.1)) - .02, doos), p[..., 1] + .05) )
    return unie(.03, ring, *d)
def laars(p):
    m = mir(p); voet = ell(m, (.175, -.14, .09), (.145, .215, .105)); been = cap(m, (.175, -.02, .34), (.175, -.03, .1), .15, .135)
    d = unie(.07, voet, been) - .05; d = np.maximum(d, p[..., 2] - .3)
    zool = np.maximum(unie(.05, voet, been) - .068, np.abs(p[..., 2] - .025) - .03); d = np.maximum(d, -p[..., 2])
    boord = np.maximum(np.abs(been - .05) - .016, np.abs(p[..., 2] - .285) - .022)
    return np.minimum(np.minimum(d, zool), boord)
# the friend: a little mouse, 62 cm high, in a head and a body
MK = V(0, .0, .42)
def moor(p): m = mir(p); q = m - V(.145, .03, .575); return np.maximum(np.linalg.norm(q * V(1, 0, 1), axis=-1) - .095, np.abs(q[..., 1]) - .008) - .016
def muiskop(p):
    d = unie(.06, ell(p, MK, (.165, .15, .145)), ell(mir(p), (.07, -.06, .385), (.08, .08, .07)), ell(p, (0, -.15, .395), (.062, .075, .052)))
    return unie(.02, d, moor(p))
def muislijf(p):
    m = mir(p); d = unie(.05, ell(p, (0, 0, .165), (.135, .125, .165)), ell(m, (.07, -.06, .028), (.05, .085, .03)))
    d = unie(.02, d, cap(m, (.105, -.02, .24), (.1, -.13, .2), .034, .03)); st = [(0, .1, .06), (-.1, .2, .04), (-.22, .2, .05), (-.3, .12, .1), (-.31, .06, .19)]
    for a, b in zip(st, st[1:]): d = unie(.01, d, cap(p, a, b, .016, .013))
    return d
def kleur_muis(v, kop):
    g, w, r = lin('#a9a3bd'), lin('#fff6ea'), lin('#f6a3b2'); x, y, z = v.T; c = np.tile(g, (len(v), 1)); h = np.full(len(v), .022)
    if kop: o = ss(.085, .07, np.linalg.norm((mir(v) - V(.145, .03, .575)) * V(1, 0, 1), axis=1)) * (y < .03) * (moor(v) < .006); c = M.mix(c, w, ss(.0, .03, .385 - z) * ss(-.02, -.06, y)); c = M.mix(c, r, o); h = h * (1 - .9 * o) * ss(.02, .08, np.linalg.norm(v - V(0, -.22, .4), axis=1))
    else: c = M.mix(c, w, ss(-.06, -.09, y) * ss(.11, .07, np.abs(x)) * ss(.05, .1, z)); b = np.maximum(ss(.065, .05, z) * (y < .05), np.maximum(ss(.13, .17, np.linalg.norm(v[:, :2], axis=1)) * (y > .05), ss(-.11, -.135, y) * (np.abs(z - .2) < .05) * (np.abs(x) > .06))); c = M.mix(c, r, b); h = h * (1 - .92 * b)
    return c, h
def op_huid(f, o, r):  # from o along r to the skin
    o, r = V(*o), V(*r); r = r / np.linalg.norm(r)
    for _ in range(80): o = o + r * f(o[None])[0] * .8
    n = M.grad(f, o[None])[0]; return [round(float(a), 4) for a in (o[0], o[2], -o[1], n[0], n[2], -n[1])]
if __name__ == '__main__':
    d = {}
    for naam, f, lo, hi, s, n in (('muts', muts, (-.72, -.62, 1.5), (.72, .66, 2.1), .014, 7000), ('strik', strik, (-.5, -.32, 1.68), (.05, -.08, 2.04), .007, 3600),
                                  ('sjaal', sjaal, (-.38, -.48, .54), (.38, .36, 1.1), .009, 7000), ('laars', laars, (-.42, -.48, -.02), (.42, .22, .33), .009, 9000)):
        v, t = net(f, lo, hi, s, n, 1); c = np.ones((len(v), 3))
        if naam == 'laars': c = np.where(((v[:, 2] < .057) | (v[:, 2] > .262))[:, None], lin('#fff3dc'), lin('#f2c230'))
        d[naam] = dict(v=v, t=t, n=normalen(v, t), c=c, ao=np.ones(len(v)))
    for naam, f, lo, hi, n in (('muiskop', muiskop, (-.28, -.26, .24), (.28, .2, .7), 5200), ('muislijf', muislijf, (-.35, -.18, -.02), (.18, .25, .36), 4200)):
        v, t = net(f, lo, hi, .0075, n); nn = normalen(v, t); c, h = kleur_muis(v, naam == 'muiskop'); k = (v - V(0, -.26, .4)) if naam == 'muiskop' else np.tile(V(0, 0, -1), (len(v), 1)); k = k - nn * (k * nn).sum(1, keepdims=True); k /= np.maximum(np.linalg.norm(k, axis=1, keepdims=True), 1e-6)
        d[naam] = dict(v=v, t=t, n=nn, c=c, vacht=h, kam=k, ao=.6 + .4 * ss(-.9, .5, nn[:, 2]))
    # the fur under her jumper, for in the bath
    v, t = net(M.onder, (-.9, -.44, -.03), (.9, .4, 1.0), .014, 15000); a, da = M.armt(v); arm = (da < .17) & (np.abs(v[:, 0]) > .3); v, t = M.snij(v, t, np.where(arm, a < .93, v[:, 2] > .38)); nn = normalen(v, t); c, h = M.kleur_lijf(v)
    d['bloot'] = dict(v=v, t=t, n=nn, c=c, vacht=h, kam=M.kam(v, nn, 'lijf'), w=M.gewicht(v, 'lijf'), ao=.55 + .45 * ss(1.0, .8, v[:, 2]) * ss(-1, .2, nn[:, 2]))
    K, L = M.kop, M.onder; naar = (0, 1, 0)
    plek = {'kras': [['kop', *op_huid(K, (-.27, -1, 1.7), naar)], ['kop', *op_huid(K, (.42, -1, 1.25), naar)], ['voet', *op_huid(L, (-.19, -1, .2), naar)]],
            'jeuk': [['kop', *op_huid(K, (.24, -1, 1.72), naar)], ['kop', *op_huid(K, (-.42, -1, 1.25), naar)], ['voet', *op_huid(L, (.2, -1, .17), naar)]],
            'wang': [['kop', *op_huid(K, (-.35, -1, 1.33), naar)], ['kop', *op_huid(K, (.35, -1, 1.33), naar)]]}
    M.schrijf(d, UIT, {'plek': plek})
