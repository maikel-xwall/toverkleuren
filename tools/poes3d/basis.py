"""Shared by kamer.py and buiten.py: simple shapes, materials and the camera (the same as in src/ui/games/poes/poes3d.ts)."""
import bpy, math, os, sys, random
from mathutils import Vector
B = int(sys.argv[2]) if len(sys.argv) > 2 else 2400; N = int(sys.argv[3]) if len(sys.argv) > 3 else 90
MAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/spel/poes')
CAM, BREED, LAAG, HOOG = (0, -6.4, 1.25), 6.2, -1.05, 2.95       # what the picture covers at the place of the cat
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(3)
def hexk(h): return [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))] + [1]
def mat(naam, kleur, ruw=.6, **k):
    m = bpy.data.materials.new(naam); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexk(kleur); b.inputs['Roughness'].default_value = ruw
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m
def klaar(m, naam='x', rond=0, seg=3, glad=True):
    o = bpy.context.object; o.name = naam; o.data.materials.append(m)
    if rond: md = o.modifiers.new('b', 'BEVEL'); md.width = rond; md.segments = seg; md.limit_method = 'ANGLE'
    if glad: bpy.ops.object.shade_smooth()
    return o
def doos(c, s, m, rond=.01): bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False); return klaar(m, rond=rond, glad=False)
def bol(c, r, m, s=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=c); bpy.context.object.scale = s; return klaar(m)
def cil(c, r, h, m, r2=None, rond=.01, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r, radius2=r if r2 is None else r2, depth=h, location=c, rotation=rot); return klaar(m, rond=rond)
def draad(ps, r, m, cyc=False):
    cu = bpy.data.curves.new('d', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; s = cu.splines.new('NURBS'); s.points.add(len(ps) - 1); s.use_endpoint_u = True; s.use_cyclic_u = cyc
    for p, q in zip(s.points, ps): p.co = (*q, 1)
    o = bpy.data.objects.new('d', cu); sc.collection.objects.link(o); cu.materials.append(m); return o
def zon(kracht, kleur, D, hoek=.02):
    sun = bpy.data.lights.new('zon', 'SUN'); sun.energy = kracht; sun.angle = hoek; sun.color = kleur; o = bpy.data.objects.new('zon', sun); sc.collection.objects.link(o); o.rotation_euler = Vector(D).to_track_quat('-Z', 'Y').to_euler()
def wereld(kleur, kracht):
    W = sc.world = bpy.data.worlds.new('w'); W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = hexk(kleur); W.node_tree.nodes['Background'].inputs[1].default_value = kracht
def vlak(c, doel, s, kracht, kleur):
    l = bpy.data.lights.new('v', 'AREA'); l.energy = kracht; l.size = s; l.color = kleur; o = bpy.data.objects.new('v', l); sc.collection.objects.link(o); o.location = c; o.rotation_euler = (Vector(doel) - Vector(c)).to_track_quat('-Z', 'Y').to_euler()
def render(naam, belicht=.25, scherp=.67):
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = CAM; cam.rotation_euler = (math.pi / 2, 0, 0); cd.sensor_fit = 'HORIZONTAL'; cd.angle = 2 * math.atan(BREED / 2 / -CAM[1]); cd.shift_y = ((LAAG + HOOG) / 2 - CAM[2]) / BREED
    cd.dof.use_dof = True; cd.dof.focus_distance = -CAM[1]; cd.dof.aperture_fstop = scherp
    sc.render.engine = 'CYCLES'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.adaptive_threshold = .03; sc.cycles.max_bounces = 6; sc.render.resolution_x = B; sc.render.resolution_y = round(B * (HOOG - LAAG) / BREED); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = belicht
    sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.quality = 86; sc.render.filepath = os.path.join(MAP, naam + '.webp') if B > 1500 else f'/tmp/t/{naam}.webp'; bpy.ops.render.render(write_still=True)
