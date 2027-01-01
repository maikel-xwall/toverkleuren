"""The rooms of Minoes: renders public/spel/poes/kamer.webp (day) and slaapkamer.webp (evening), the pictures behind her.
   python3 tools/poes3d/kamer.py kamer|slaapkamer [width] [samples]"""
from basis import *
NACHT = len(sys.argv) > 1 and sys.argv[1] == 'slaapkamer'
# floor: oak boards
hout = mat('vloer', '#b9783f', .38); nt = hout.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']
co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 2.1; br.inputs['Row Height'].default_value = .2; br.inputs['Mortar Size'].default_value = .004; br.inputs['Mortar'].default_value = hexk('#5b3216')
br.inputs['Color1'].default_value = hexk('#c08048'); br.inputs['Color2'].default_value = hexk('#a5662f'); L(co.outputs['Object'], br.inputs['Vector'])
ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3; ns.inputs['Detail'].default_value = 8; L(co.outputs['Object'], mp.inputs['Vector']); mp.inputs['Scale'].default_value = (1.1, 16, 1); L(mp.outputs['Vector'], ns.inputs['Vector'])
mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = .55; rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[0].color = (.42, .33, .27, 1); rp.color_ramp.elements[1].position = .62; L(ns.outputs['Fac'], rp.inputs['Fac']); L(br.outputs['Color'], mx.inputs['Color1']); L(rp.outputs['Color'], mx.inputs['Color2']); L(mx.outputs['Color'], b.inputs['Base Color'])
doos((0, -2, -.05), (14, 9, .1), hout, 0)
# wall: soft green above white panels
muur = mat('muur', '#7c8cc6' if NACHT else '#9fbfa8', .9); wit = mat('wit', '#f4ead9', .5); doos((0, 2.3, 2.4), (14, .2, 5), muur, 0)
doos((0, 2.18, .47), (14, .06, .94), wit, 0); doos((0, 2.13, .1), (14, .07, .2), wit, .015); doos((0, 2.13, .96), (14, .1, .05), wit, .015)
for i in range(-7, 8):
    x = i * .78 + .39
    for a, c in (((.58, .03, .03), (x, 2.14, .82)), ((.58, .03, .03), (x, 2.14, .3)), ((.03, .03, .55), (x - .29, 2.14, .56)), ((.03, .03, .55), (x + .29, 2.14, .56))): doos(c, a, wit, .012)
# window on the left, with curtains
lucht = bpy.data.materials.new('lucht'); lucht.use_nodes = True; e = lucht.node_tree.nodes.new('ShaderNodeEmission'); g = lucht.node_tree.nodes.new('ShaderNodeTexGradient'); r = lucht.node_tree.nodes.new('ShaderNodeValToRGB'); c = lucht.node_tree.nodes.new('ShaderNodeTexCoord'); m = lucht.node_tree.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (0, math.radians(90), 0)
r.color_ramp.elements[0].color = hexk('#16235c' if NACHT else '#9fd4f2'); r.color_ramp.elements[1].color = hexk('#4a5cae' if NACHT else '#fff6e0'); e.inputs['Strength'].default_value = .8 if NACHT else 1.5; l = lucht.node_tree.links.new; l(c.outputs['Generated'], m.inputs['Vector']); l(m.outputs['Vector'], g.inputs['Vector']); l(g.outputs['Color'], r.inputs['Fac']); l(r.outputs['Color'], e.inputs['Color']); l(e.outputs['Emission'], lucht.node_tree.nodes['Material Output'].inputs['Surface'])
X = -2.35; doos((X, 2.185, 2.05), (1.5, .02, 1.65), lucht, 0)
groen = mat('struik', '#22384a' if NACHT else '#6fa04e', .9, Emission_Color=hexk('#7fb35a'), Emission_Strength=.0 if NACHT else .5)
for i in range(9): bol((X - .7 + i * .175, 2.17, 1.42 + .07 * math.sin(i * 2.1)), .2, groen, (1, .03, 1))
for a, c in (((1.66, .14, .09), (X, 2.15, 2.9)), ((1.9, .3, .07), (X, 2.1, 1.2)), ((.09, .14, 1.7), (X - .78, 2.15, 2.05)), ((.09, .14, 1.7), (X + .78, 2.15, 2.05)), ((.05, .08, 1.65), (X, 2.15, 2.05)), ((1.5, .08, .05), (X, 2.15, 2.25))): doos(c, a, wit, .012)
stof = mat('gordijn', '#f0cf7a' if NACHT else '#e7a05c', .95); messing = mat('messing', '#c99a4a', .3, Metallic=1.)
draad([(X - 1.25, 2.0, 3.06), (X + 1.25, 2.0, 3.06)], .022, messing)
for k in (-1, 1):
    n = 90; vs, fs = [], []
    for j in range(24):
        for i in range(n):
            u = i / (n - 1); z = 3.03 - j / 23 * 2.7; w = .5 - .1 * math.sin(j / 23 * 3.1); vs.append((X + k * (1.18 - u * w), 2.0 + .05 * math.sin(u * 34 + .5 * math.sin(j * .3)) * (.7 + .3 * j / 23), z))
    for j in range(23):
        for i in range(n - 1): a = j * n + i; fs.append((a, a + 1, a + n + 1, a + n))
    me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('g', me); sc.collection.objects.link(o); me.materials.append(stof); [setattr(p, 'use_smooth', True) for p in me.polygons]
# plant on the right
pot = mat('pot', '#d9694a', .45); blad = mat('blad', '#3f8a4c', .4, Subsurface_Weight=.15); aarde = mat('aarde', '#3a2618', 1.)
P = Vector((2.2, 1.35, 0)); cil(P + Vector((0, 0, .27)), .22, .54, pot, .31, .02); cil(P + Vector((0, 0, .53)), .335, .1, pot, .335, .03); cil(P + Vector((0, 0, .57)), .29, .04, aarde)
for i in range(17):
    h = i * 2.4; s = .55 + .5 * random.random(); nx = 14; vs, fs = [], []; hl = .9 + .75 * random.random()
    for j in range(nx):
        t = j / (nx - 1); w = .13 * s * math.sin(math.pi * t ** .8) ** .9 + .006; r_ = .05 + s * .75 * t ** 1.6; z = .55 + hl * (t - .28 * t ** 3)
        d = Vector((math.cos(h), math.sin(h), 0)); q = Vector((-math.sin(h), math.cos(h), 0)); c_ = P + d * r_ + Vector((0, 0, z))
        vs += [c_ + q * w + Vector((0, 0, .03)), c_, c_ - q * w + Vector((0, 0, .03))]
    for j in range(nx - 1): a = j * 3; fs += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('b', me); sc.collection.objects.link(o); me.materials.append(blad); [setattr(p, 'use_smooth', True) for p in me.polygons]; o.modifiers.new('s', 'SUBSURF').render_levels = 2
# shelf with books and a fish bowl of glass-less things
plank = mat('plank', '#a8683a', .45); doos((1.75, 2.02, 2.12), (1.7, .36, .05), plank, .012)
x = 1.02
for k, h, w in (('#d8574a', .36, .07), ('#f0b64a', .31, .09), ('#3f8f8a', .38, .06), ('#6b5aa8', .33, .08), ('#e9ddc8', .29, .05), ('#3b6fb0', .36, .09)): doos((x + w / 2, 2.0, 2.145 + h / 2), (w - .006, .24, h), mat(k, k, .6), .006); x += w
o = doos((x + .085, 2.0, 2.305), (.07, .24, .33), mat('bl', '#e07b93', .6), .006); o.rotation_euler = (0, .32, 0); o.location.x += .03
bol((1.98, 2.0, 2.28), .135, mat('wolk', '#e8795a', .9)); bol((2.28, 2.0, 2.24), .095, mat('wolg', '#f2c14e', .9))
for cx, cz, R_, kl in ((1.98, 2.28, .137, '#c95f43'), (2.28, 2.24, .097, '#d3a032')):
    for i in range(16):
        a, bb = random.random() * 3.14, random.random() * 3.14; u = Vector((math.cos(a) * math.sin(bb), math.sin(a) * math.sin(bb), math.cos(bb))); v = u.orthogonal().normalized(); w = u.cross(v)
        draad([Vector((cx, 2.0, cz)) + (v * math.cos(t / 20 * 6.283) + w * math.sin(t / 20 * 6.283)) * R_ for t in range(20)], .007, mat('dr', kl, .9), True)
# bunting above her head
lijn = mat('lijn', '#f4ead9', .8); pts = [(-2.0 + i * .2, 2.1, 3.02 - .42 * (1 - ((i - 10) / 10) ** 2)) for i in range(21)]
draad([(-1.2 + i * .12, 2.12, 3.12 - .33 * (1 - ((i - 10) / 10) ** 2)) for i in range(21)], .009, lijn)
for i, k in enumerate(('#e8795a', '#f2c14e', '#4f9aa0', '#e58aa0', '#f4ead9', '#7d6bb5', '#e8795a')):
    t = (i + .5) / 7; x0 = -1.2 + 2.4 * t; z0 = 3.12 - .33 * (1 - (2 * t - 1) ** 2); me = bpy.data.meshes.new('v'); me.from_pydata([(x0 - .13, 2.11, z0 + .01), (x0 + .13, 2.11, z0 + .01), (x0 + .01, 2.09, z0 - .27)], [], [(0, 1, 2)]); o = bpy.data.objects.new('v', me); sc.collection.objects.link(o); me.materials.append(mat(k + 'v', k, .9)); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .012
# basket with a cushion behind her on the left, toys on the floor
riet = mat('riet', '#c89a62', .8); M = Vector((-1.75, 1.05, 0))
for j in range(7): R_ = .46 + .035 * j; draad([M + Vector((math.cos(t / 40 * 6.283) * R_ * (1.15), math.sin(t / 40 * 6.283) * R_ * .8, .05 + j * .055 + .012 * math.sin(t * 2.5 + j * 3.1))) for t in range(40)], .034, riet, True)
k = bol(M + Vector((0, 0, .36)), .5, mat('kussen', '#e6a3b8' if NACHT else '#6fa7b8', .95), (1.1, .76, .33))
bol((1.45, -.35, .15), .15, mat('bal', '#4f9aa0', .85))
for i in range(22):
    a, bb = random.random() * 3.14, random.random() * 3.14; u = Vector((math.cos(a) * math.sin(bb), math.sin(a) * math.sin(bb), math.cos(bb))); v = u.orthogonal().normalized(); w = u.cross(v)
    draad([Vector((1.45, -.35, .15)) + (v * math.cos(t / 20 * 6.283) + w * math.sin(t / 20 * 6.283)) * .152 for t in range(20)], .007, mat('dr2', '#3d7f86', .9), True)
draad([(1.5, -.48, .03), (1.7, -.7, .012), (1.35, -.85, .012), (1.6, -1.05, .012), (1.95, -.95, .012)], .008, mat('dr3', '#4f9aa0', .9))
# round rug with pile
kleed = mat('kleed', '#e9b9a4', 1.); nt = kleed.node_tree; L = nt.links.new; co = nt.nodes.new('ShaderNodeTexCoord'); ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'CONSTANT'; el = rp.color_ramp.elements
el[0].color = hexk(('#efe6f5' if NACHT else '#f6e4cf')); el[1].position = .36; el[1].color = hexk(('#8f83c9' if NACHT else '#e58f74')); 
for p, kl in ((.52, ('#efe6f5' if NACHT else '#f6e4cf')), (.74, ('#f0cf7a' if NACHT else '#f0b95c')), (.84, ('#efe6f5' if NACHT else '#f6e4cf'))): q = el.new(p); q.color = hexk(kl)
L(co.outputs['Object'], ln.inputs[0]); dv = nt.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 1.3; L(ln.outputs['Value'], dv.inputs[0]); L(dv.outputs[0], rp.inputs['Fac']); L(rp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
bpy.ops.mesh.primitive_circle_add(vertices=96, radius=1.3, fill_type='TRIFAN', location=(0, .05, .012)); o = klaar(kleed)
ps = o.modifiers.new('h', 'PARTICLE_SYSTEM').particle_system.settings; ps.type = 'HAIR'; ps.count = 42000; ps.hair_length = .035; ps.use_advanced_hair = True; ps.brownian_factor = .018; ps.root_radius = .5; ps.tip_radius = .25; ps.radius_scale = .008; ps.child_type = 'SIMPLE'; ps.rendered_child_count = 5; ps.child_radius = .02; ps.roughness_2 = .01

if NACHT:
    # evening: moon and stars behind the glass, a warm lamp and a string of lights
    gloei = lambda n, k, s: mat(n, k, .5, Emission_Color=hexk(k), Emission_Strength=s)
    bol((X + .38, 2.16, 2.55), .15, gloei('maan', '#fff3c4', 3.2), (1, .05, 1))
    for i in range(26): bol((X - .68 + random.random() * 1.36, 2.165, 1.75 + random.random() * 1.05), .007 + random.random() * .011, gloei('ster', '#ffffff', 5), (1, .2, 1))
    cil((1.45, 1.2, .45), .26, .06, wit); cil((1.45, 1.2, .22), .05, .44, wit); cil((1.45, 1.2, .62), .09, .28, mat('voet', '#e6a3b8', .3), .05, .02); cil((1.45, 1.2, .9), .25, .28, gloei('kap', '#ffcf8a', 1.6), .15, .004)
    pts = [(-1.3 + i * .13, 2.08, 2.98 - .3 * (1 - ((i - 10) / 10) ** 2)) for i in range(21)]
    for q in pts[1:-1:2]: bol((q[0], q[1] - .02, q[2] - .06), .032, gloei('lampje', '#ffd98a', 9))
    wereld('#8fa0e0', .3); l = bpy.data.lights.new('lamp', 'POINT'); l.energy = 62; l.color = (1, .68, .36); l.shadow_soft_size = .16; o = bpy.data.objects.new('lamp', l); sc.collection.objects.link(o); o.location = (1.45, 1.0, 1.0)
    vlak((-2.8, -3.5, 3.6), (0, .5, .8), 2.6, 125, (1, .82, .66)); vlak((X, 1.7, 2.1), (-.5, -1, .4), 1.4, 40, (.5, .62, 1)); vlak((3.5, -3, 3), (.5, 1, 1), 2.5, 34, (.75, .78, 1))
else:
    # light: sun through a window behind us on the left, soft sky from the front
    W = sc.world = bpy.data.worlds.new('w'); W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = hexk('#ffe9d2'); W.node_tree.nodes['Background'].inputs[1].default_value = .42
    sun = bpy.data.lights.new('zon', 'SUN'); sun.energy = 4.2; sun.angle = .02; sun.color = (1, .86, .66); so = bpy.data.objects.new('zon', sun); sc.collection.objects.link(so); D = Vector((.52, 1, -.42)).normalized(); so.rotation_euler = D.to_track_quat('-Z', 'Y').to_euler()
    # the sun only comes in through four panes: a mask between sun and room, unseen by the camera
    zw = mat('masker', '#000000', 1); mid = Vector((-.15, 2.2, 1.75)) - D * 11; rot = D.to_track_quat('Z', 'Y')
    def plaat(x0, x1, y0, y1):
        me = bpy.data.meshes.new('p'); me.from_pydata([rot @ Vector(p) + mid for p in ((x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0))], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(zw)
        for a in ('camera', 'diffuse', 'glossy', 'transmission'): setattr(o, 'visible_' + a, False)
    G = 30; w, h = 1.25, 1.25
    for a in ((-G, -w, -G, G), (w, G, -G, G), (-w, w, h, G), (-w, w, -G, -h), (-.05, .05, -h, h), (-w, w, -.05, .05)): plaat(*a)
    vlak((-3.6, -3.5, 4), (0, .5, .8), 2.6, 190, (1, .93, .84)); vlak((4, -3, 3.2), (.5, 1, 1), 2.5, 60, (.8, .9, 1)); vlak((X, 1.7, 2.1), (-.5, -1, .6), 1.4, 45, (.85, .94, 1))
render('slaapkamer' if NACHT else 'kamer')
