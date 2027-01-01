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
    K, L = M.kop, M.onder; naar = (0, 1, 0)
    plek = {'kras': [['kop', *op_huid(K, (-.27, -1, 1.7), naar)], ['kop', *op_huid(K, (.42, -1, 1.25), naar)], ['voet', *op_huid(L, (-.19, -1, .2), naar)]],
            'jeuk': [['kop', *op_huid(K, (.24, -1, 1.72), naar)], ['kop', *op_huid(K, (-.42, -1, 1.25), naar)], ['voet', *op_huid(L, (.2, -1, .17), naar)]],
            'wang': [['kop', *op_huid(K, (-.35, -1, 1.33), naar)], ['kop', *op_huid(K, (.35, -1, 1.33), naar)]]}
    M.schrijf(d, UIT, {'plek': plek})
