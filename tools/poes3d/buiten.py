"""Places outside for Minoes: renders public/spel/poes/tuin.webp, strand.webp and sneeuw.webp.
   python3 tools/poes3d/buiten.py tuin|strand|sneeuw [width] [samples]"""
from basis import *
from mathutils import noise
WAAR = sys.argv[1]; random.seed(8); R = random.random
def bewerk(m, f): f(m.node_tree, m.node_tree.nodes['Principled BSDF'], m.node_tree.links.new); return m
def spikkel(m, a, b, schaal, bobbel=.0, det=6):  # two colours mixed by noise, and bumps
    def f(nt, p, L):
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = schaal; n.inputs['Detail'].default_value = det; c = nt.nodes.new('ShaderNodeTexCoord'); L(c.outputs['Object'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = hexk(a); r.color_ramp.elements[1].color = hexk(b); L(n.outputs['Fac'], r.inputs['Fac']); L(r.outputs['Color'], p.inputs['Base Color'])
        if bobbel: u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bobbel; u.inputs['Distance'].default_value = .05; L(n.outputs['Fac'], u.inputs['Height']); L(u.outputs['Normal'], p.inputs['Normal'])
    return bewerk(m, f)
def grond(m, hoogte, n=150, x0=-9, x1=9, y0=-6, y1=12):
    vs = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n, hoogte(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n)) for j in range(n + 1) for i in range(n + 1)]
    fs = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('g', me); sc.collection.objects.link(o); me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]; return o
def haar(o, aantal, lang, kind=6, straal=.03, dik=.006):
    bpy.context.view_layer.objects.active = o; ps = o.modifiers.new('h', 'PARTICLE_SYSTEM').particle_system.settings; ps.type = 'HAIR'; ps.count = aantal; ps.hair_length = lang; ps.use_advanced_hair = True; ps.brownian_factor = lang * .35; ps.root_radius = 1; ps.tip_radius = .1; ps.radius_scale = dik; ps.child_type = 'SIMPLE'; ps.rendered_child_count = kind; ps.child_radius = straal; ps.roughness_2 = .02; ps.length_random = .5
def wolkbol(c, r, m, s=(1, 1, 1), ruw=.22, f=2.6, sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=c); o = bpy.context.object; o.scale = s; z = R() * 50
    for v in o.data.vertices: v.co *= 1 + ruw * noise.fractal(v.co / r * f + Vector((z, 0, 0)), 1, 2, 4)
    return klaar(m)
def lucht(boven, onder, kracht=1.):
    m = bpy.data.materials.new('lucht'); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; e = nt.nodes.new('ShaderNodeEmission'); g = nt.nodes.new('ShaderNodeValToRGB'); c = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ')
    g.color_ramp.elements[0].color = hexk(onder); g.color_ramp.elements[1].color = hexk(boven); g.color_ramp.elements[1].position = .5; g.color_ramp.elements[0].position = .08; L(c.outputs['Generated'], s.inputs[0]); L(s.outputs['Y'], g.inputs['Fac']); L(g.outputs['Color'], e.inputs['Color']); e.inputs['Strength'].default_value = kracht; L(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 30, 12), rotation=(math.pi / 2, 0, 0)); o = klaar(m); o.scale = (70, 24, 1); o.visible_shadow = False; o.visible_diffuse = False
def wolk(x, z, s, m, y=26):
    for dx, dz, r in ((0, 0, 1), (-.9, -.15, .7), (.95, -.1, .75), (.4, .45, .75), (-.45, .35, .65), (1.6, -.25, .45), (-1.5, -.28, .42)): o = bol((x + dx * s, y, z + dz * s), r * s, m, (1, .3, .85)); o.visible_shadow = False
wolkm = mat('wolk', '#ffffff', 1., Emission_Color=hexk('#ffffff'), Emission_Strength=.55)

if WAAR == 'tuin':
    g = grond(spikkel(mat('gras', '#5f9a3c', 1.), '#4f8a33', '#7fb648', 1.3), lambda x, y: .02 * math.sin(x * 2.1) * math.sin(y * 1.7) * min(1, max(0, (abs(x) + abs(y) - 1) / 2)) + max(0, y - 3) * .03, 120); haar(g, 52000, .1, 7, .07, .011)
    hek = mat('hek', '#fbf6ea', .5)
    for i in range(-26, 27):
        x = i * .26; doos((x, 2.3, .5), (.15, .035, .92), hek, .01); bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.106, radius2=0, depth=.13, location=(x, 2.3, 1.02), rotation=(0, 0, math.pi / 4)); o = klaar(hek, glad=False); o.scale = (1, .24, 1)
    for z in (.3, .74): doos((0, 2.34, z), (14, .04, .09), hek, .008)
    blad = spikkel(mat('blad', '#4f8f3a', .8), '#3c7a30', '#7ab548', 7., 1.); blad2 = spikkel(mat('blad2', '#5fa044', .8), '#4c8c38', '#94c65a', 8., 1.)
    for i in range(15): wolkbol((-7 + i + R() * .4, 3.6 + R() * .8, .75 + R() * .25), .85 + R() * .25, blad if i % 2 else blad2, ruw=.35, f=3.4, sub=5)
    for x, y, h, s in ((-2.55, 3.1, 2.1, 1.25), (4.6, 5.5, 2.3, 1.6), (-6, 6, 2.6, 1.9), (1.2, 8, 2.1, 1.5)):
        cil((x, y, h / 2), .17 * s, h, mat('stam', '#7a5233', .9), .11 * s)
        for k in range(7): a = k * .9; wolkbol((x + math.cos(a) * .62 * s, y + math.sin(a) * .4 * s, h + .25 + (k % 3) * .32 * s), .62 * s, blad2 if k % 2 else blad, ruw=.35, f=3.4, sub=5)
    for i in range(9): a = i * 2.4; bol((-2.55 + math.cos(a) * 1.05, 2.25 - R() * .25, 2.3 + math.sin(a) * .55), .085, mat('appel', '#e23b34', .25))
    for i in range(64):
        x = -4.2 + R() * 8.4; y = .9 + R() * 1.25
        if abs(x) < .95 and y < 1.5: continue
        k = random.choice(['#ff6f91', '#ffd23f', '#ffffff', '#b185ff', '#ff9a3c']); h = .17 + R() * .22; draad([(x, y, 0), (x + .02, y, h * .5), (x + R() * .05, y, h)], .008, blad)
        for p in range(6): b = p / 6 * 6.283; o = bol((x + .02 + math.cos(b) * .043, y - .02, h + math.sin(b) * .043), .032, mat('b' + k, k, .6), (1, .45, 1))
        bol((x + .02, y - .035, h), .023, mat('hart', '#f5b82e', .7))
    doos((2.35, 1.95, 1.05), (.06, .06, 2.1), mat('paal', '#9a6a42', .8)); doos((2.35, 1.9, 2.2), (.42, .34, .4), mat('huisje', '#4f9aa0', .6), .015); cil((2.35, 1.72, 2.22), .085, .02, mat('gat', '#2a1a12', 1.), rot=(math.pi / 2, 0, 0)); o = doos((2.24, 1.88, 2.46), (.36, .46, .04), mat('dak', '#d8574a', .6)); o.rotation_euler = (0, -.75, 0); o = doos((2.46, 1.88, 2.46), (.36, .46, .04), mat('dak2', '#d8574a', .6)); o.rotation_euler = (0, .75, 0)
    bol((1.5, .2, .17), .17, mat('bal', '#f4f0e6', .35)); [setattr(bol((1.5 + .1 * math.cos(a), .2 - .1, .17 + .1 * math.sin(a)), .06, mat('stip' + str(i), k, .35), (1, .6, 1)), 'name', 's') for i, (a, k) in enumerate(((.5, '#e5484d'), (2.6, '#3f78d0'), (4.5, '#ffd23f')))]
    lucht('#5db4ee', '#e2f4fb'); wolk(-5.5, 9.5, 1.7, wolkm); wolk(6.5, 11, 1.4, wolkm); wereld('#bfe0ff', .75); zon(4.6, (1, .93, .78), (.5, 1, -.95)); render('tuin', .0, .9)
elif WAAR == 'strand':
    zand = spikkel(mat('zand', '#ecc98d', 1.), '#e2b875', '#f5dba6', 9., .5, 10); grond(zand, lambda x, y: (.035 * noise.noise(Vector((x * .9, y * .9, 0))) + .015 * noise.noise(Vector((x * 3, y * 3, 4)))) * min(1, max(0, (math.hypot(x, y) - .7))) - max(0, y - 2.4) * .09, 200)
    zee = mat('zee', '#1fa6b8', .08, Transmission_Weight=.0)
    def golf(nt, p, L):
        n = nt.nodes.new('ShaderNodeTexWave'); n.inputs['Scale'].default_value = .55; n.inputs['Distortion'].default_value = 5; n.inputs['Detail'].default_value = 4; n.bands_direction = 'Y'; c = nt.nodes.new('ShaderNodeTexCoord'); L(c.outputs['Object'], n.inputs['Vector']); u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = .12; L(n.outputs['Fac'], u.inputs['Height']); L(u.outputs['Normal'], p.inputs['Normal'])
        s = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -27; mr.inputs['From Max'].default_value = 20; L(c.outputs['Object'], s.inputs[0]); L(s.outputs['Y'], mr.inputs['Value']); L(mr.outputs[0], r.inputs['Fac']); r.color_ramp.elements[0].color = hexk('#7fe0d6'); r.color_ramp.elements[1].color = hexk('#1577b0'); r.color_ramp.elements[1].position = .5; L(r.outputs['Color'], p.inputs['Base Color'])
    bewerk(zee, golf); bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 31, -.13)); o = klaar(zee); o.scale = (90, 54, 1); bpy.ops.object.transform_apply(location=False, rotation=False)
    schuim = mat('schuim', '#ffffff', .8)
    for y, d in ((3.75, .045), (4.7, .03), (6.4, .03)): draad([(-7 + i * .35, y + .14 * math.sin(i * .9 + y) + .1 * R(), -.12) for i in range(41)], d, schuim)
    st = mat('stam', '#9a6d43', .9); pb = mat('palm', '#3f9a4c', .5)
    px = lambda t: 2.55 - .75 * t * t; T = [(px(i / 12), 2.1, 3.0 * i / 12) for i in range(13)]
    for i in range(24): t = i / 24; cil((px(t), 2.1, 3.0 * t), .125 - .04 * t, .15, st, .15 - .04 * t, .01)
    for i in range(11):
        a = i / 11 * 6.283; vs, fs = [], []; n = 16
        for j in range(n):
            t = j / (n - 1); w = .2 * math.sin(math.pi * min(1, t * .93 + .07)) ** .7; r_ = 1.45 * t; z = 3.05 + .42 * t - 1.25 * t * t; d = Vector((math.cos(a), math.sin(a) * .8, 0)); q = Vector((-math.sin(a), math.cos(a) * .8, 0)); c_ = Vector((px(1), 2.1, z)) + d * r_; zz = w * (1 if j % 2 else .62)
            vs += [c_ + q * zz - Vector((0, 0, .1 * zz / .2)), c_, c_ - q * zz - Vector((0, 0, .1 * zz / .2))]
        for j in range(n - 1): k = j * 3; fs += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4)]
        me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('b', me); sc.collection.objects.link(o); me.materials.append(pb)
    for i in range(3): bol((px(1) + .13 * math.cos(i * 2.1), 2.0 + .1 * math.sin(i * 2.1), 2.93), .11, mat('kokos', '#6a4428', .7))
    # parasol and towel
    PX = -2.15; cil((PX, 1.6, 1.15), .03, 2.3, mat('stok', '#fbf6ea', .4))
    for i in range(12):
        n = 9; vs, fs = [], []
        for j in range(n):
            t = j / (n - 1)
            for k in range(5): a = (i + k / 4) / 12 * 6.283; bocht = 1 - .05 * math.sin(k / 4 * math.pi) * t; vs.append((PX + math.cos(a) * 1.15 * math.sin(t * 1.25) / math.sin(1.25) * bocht, 1.6 + math.sin(a) * 1.15 * math.sin(t * 1.25) / math.sin(1.25) * bocht, 2.42 - .55 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25))))
        for j in range(n - 1):
            for k in range(4): a = j * 5 + k; fs.append((a, a + 1, a + 6, a + 5))
        me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(mat('ps' + str(i % 2), ('#e5484d', '#fff6e6')[i % 2], .8)); [setattr(p, 'use_smooth', True) for p in me.polygons]
    bol((PX, 1.6, 2.45), .05, mat('knop', '#ffd23f', .4)); o = doos((-2.1, 1.0, .03), (1.35, .7, .025), mat('doek', '#4f9fd8', .95)); [doos((-2.1 + k * .3, 1.0, .046), (.1, .7, .006), mat('doekw', '#ffffff', .95), 0) for k in (-1.6, -.5, .6, 1.7)]
    kast = spikkel(mat('kast', '#e0b673', 1.), '#d3a661', '#eac588', 20., .6, 10); K = Vector((1.55, .75, 0)); cil(K + Vector((0, 0, .1)), .48, .2, kast, .42, .03)
    for dx, dy, r, h in ((-.24, 0, .12, .52), (.24, 0, .12, .46), (0, .1, .15, .72)):
        cil(K + Vector((dx, dy, h / 2)), r, h, kast, r * .92); [doos(K + Vector((dx + math.cos(a) * r * .8, dy + math.sin(a) * r * .8, h + .03)), (.06, .06, .07), kast, .008) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.24)]
    cil(K + Vector((0, .1, .98)), .008, .42, mat('stokje', '#ffffff', .4)); me = bpy.data.meshes.new('v'); me.from_pydata([K + Vector((0, .1, 1.18)), K + Vector((.24, .1, 1.1)), K + Vector((0, .1, 1.01))], [], [(0, 1, 2)]); o = bpy.data.objects.new('v', me); sc.collection.objects.link(o); me.materials.append(mat('vlag', '#e5484d', .8))
    cil((1.05, -.1, .13), .1, .24, mat('emmer', '#ffd23f', .3), .14, .015); draad([(.92, -.1, .25), (.95, -.1, .36), (1.05, -.1, .42), (1.15, -.1, .36), (1.18, -.1, .25)], .009, mat('hengsel', '#e5484d', .3))
    for i in range(10): o = bol((-1.9 + R() * 3.9, -.9 + R() * .9, .02), .035 + R() * .02, mat('sch' + str(i % 3), ('#ffd9cf', '#fff2e0', '#f5b9b0')[i % 3], .4), (1, .8, .45))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.24, location=(-1.15, .2, .24)); o = bpy.context.object; o.rotation_euler = (.5, .4, 0)
    for k in ('#ffffff', '#e5484d', '#ffffff', '#3f9fe0', '#ffffff', '#ffd23f'): o.data.materials.append(mat('bb' + k, k, .25))
    for p in o.data.polygons: p.use_smooth = True; p.material_index = int((math.atan2(p.center.y, p.center.x) + math.pi) / 6.2832 * 6) % 6
    lucht('#39a7ec', '#d8f3fb'); wolk(-7.5, 7.8, 1.1, wolkm); wolk(4, 10.5, 1.5, wolkm); wereld('#c4e6ff', .8); zon(4.8, (1, .93, .78), (.5, 1, -1)); render('strand', -.05, .9)
else:
    sneeuw = spikkel(mat('sneeuw', '#f2f7ff', .65, Subsurface_Weight=.25), '#e6effc', '#ffffff', 30., .15, 8)
    grond(sneeuw, lambda x, y: .1 * noise.noise(Vector((x * .5, y * .5, 2))) * min(1, max(0, math.hypot(x, y) - .8)) + max(0, y - 1.6) * .07 + .12 * max(0, abs(x) - 1.4) * .5, 200)
    den = spikkel(mat('den', '#2f6b4a', .9), '#24583c', '#3f7f58', 14., .8)
    for x, y, h in ((-2.35, 2.2, 2.9), (2.75, 3.4, 3.4), (-4.3, 4.2, 3.9), (4.7, 5.4, 4.2), (-.95, 6.2, 3.5), (1.15, 7.0, 3.9), (-6.3, 7, 4.5), (-2.7, 8.5, 4.2), (3.1, 9.5, 4.4)):
        b = .06 * max(0, y - 1.6) - .05; cil((x, y, b + .15), .1, .4, mat('stam', '#6a4a33', .9))
        for k in range(5):
            t = k / 5; r = h * .27 * (1 - t * .82); z = b + .3 + h * .18 * k; n = 40
            for m, dz, f in ((den, 0, 1.), (sneeuw, .055, .86)):
                vs = [(x, y, z + h * .3 + dz)] + [(x + math.cos(i / n * 6.283) * r * f * (1 + .1 * math.sin(i * 1.571)), y + math.sin(i / n * 6.283) * r * f * (1 + .1 * math.sin(i * 1.571)), z + dz + .05 * math.sin(i * 1.571) + (1 - f) * h * .28) for i in range(n)]
                me = bpy.data.meshes.new('d'); me.from_pydata(vs, [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)]); o = bpy.data.objects.new('d', me); sc.collection.objects.link(o); me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]; md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .04
    S = Vector((1.72, 1.15, .0)); bol(S + Vector((0, 0, .36)), .42, sneeuw); bol(S + Vector((0, 0, .9)), .3, sneeuw); bol(S + Vector((0, 0, 1.34)), .22, sneeuw); kool = mat('kool', '#1d1a22', .6)
    for dx, z in ((-.075, 1.4), (.075, 1.4)): bol(S + Vector((dx, -.2, z)), .027, kool)
    for i in range(5): a = -.6 + i * .3; bol(S + Vector((math.sin(a) * .11, -.2, 1.29 - math.cos(a) * .045)), .013, kool)
    for z in (.78, .92, 1.05): bol(S + Vector((0, -.29, z)), .025, kool)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.035, radius2=.004, depth=.24, location=S + Vector((0, -.32, 1.34)), rotation=(math.pi / 2, 0, 0)); klaar(mat('wortel', '#f08a2c', .6))
    sj = mat('sjaal', '#d8434c', .95); draad([S + Vector((math.cos(t / 20 * 6.283) * .2, math.sin(t / 20 * 6.283) * .2, 1.14)) for t in range(20)], .055, sj, True); draad([S + Vector((.1, -.2, 1.13)), S + Vector((.14, -.3, 1.0)), S + Vector((.15, -.32, .8))], .05, sj)
    cil(S + Vector((0, 0, 1.53)), .24, .025, kool); cil(S + Vector((0, 0, 1.66)), .155, .27, kool, .165); cil(S + Vector((0, 0, 1.57)), .16, .05, sj)
    for k in (-1, 1): draad([S + Vector((k * .26, 0, .95)), S + Vector((k * .5, -.03, 1.12)), S + Vector((k * .68, -.03, 1.3))], .016, mat('tak', '#5a3d28', .9)); draad([S + Vector((k * .55, -.03, 1.16)), S + Vector((k * .68, -.03, 1.15))], .011, mat('tak', '#5a3d28', .9))
    # sledge on the left
    hout = mat('slee', '#b9783f', .5); ij = mat('ijzer', '#c0392f', .35); Q = Vector((-1.5, .75, .03)); [doos(Q + Vector((0, k * .1, .22)), (.95, .08, .03), hout, .01) for k in (-1.5, -.5, .5, 1.5)]; [draad([Q + Vector((-.5, k, .0)), Q + Vector((.45, k, .0)), Q + Vector((.66, k, .06)), Q + Vector((.68, k, .25)), Q + Vector((.52, k, .28))], .018, ij) for k in (-.17, .17)]; [doos(Q + Vector((x, k, .1)), (.04, .03, .22), ij, .005) for x in (-.3, .3) for k in (-.17, .17)]
    lucht('#8fb9e8', '#ffe6dc'); wereld('#b5cdf2', .75); zon(3.3, (1, .84, .7), (.6, 1, -.62), .03); render('sneeuw', .35, .9)
