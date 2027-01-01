// More things for Minoes: presents (clothes to win), bed, bath, disco, toys and her friend the mouse. Sizes in metres, like spullen.ts.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material, type Object3D, type Texture
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Prijs = 'vleugels' | 'piraat' | 'jurk' | 'cape' | 'krans' | 'feest';
export type Hulp = 'borstel' | 'spons' | 'douche' | 'fohn';
const P = Math.PI, v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);
function plaatje(w: number, h: number, teken: (x: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d')!); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }
const ster5 = (r: number, in_ = 0.45) => { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, q = i % 2 ? r * in_ : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, -Math.sin(a) * q); } s.closePath(); return s; };

/** Drops, bubbles and snow: many small balls in one go. */
export class Deeltjes {
  o: InstancedMesh; private d: { p: Vector3; v: Vector3; t: number; max: number; s: number }[]; private volgende = 0; private M = new Matrix4();
  constructor(n: number, mat: Material, r: number, private g: number) { this.o = new InstancedMesh(new SphereGeometry(r, 10, 8), mat, n); this.o.frustumCulled = false; this.d = Array.from({ length: n }, () => ({ p: new Vector3(), v: new Vector3(), t: 9, max: 1, s: 1 })); }
  maak(p: Vector3, v: Vector3, max: number, s = 1) { const q = this.d[this.volgende++ % this.d.length]; q.p.copy(p); q.v.copy(v); q.t = 0; q.max = max; q.s = s; }
  stap(dt: number) {
    let iets = false;
    this.d.forEach((q, i) => { q.t += dt; const k = q.t < q.max ? q.s * Math.min(1, (q.max - q.t) * 6, q.t * 12) : 0; if (k) { iets = true; q.v.y -= this.g * dt; q.p.addScaledVector(q.v, dt); } this.M.makeScale(k, k, k).setPosition(q.p); this.o.setMatrixAt(i, this.M); });
    this.o.visible = iets; this.o.instanceMatrix.needsUpdate = true;
  }
}

export type Speelgoed = ReturnType<typeof maakSpeelgoed>;
export function maakSpeelgoed(env: Texture, geo: Record<string, BufferGeometry>, bontMesh: (g: BufferGeometry) => Mesh, bontbol: (r: number, kleur: string, haar: number) => Object3D) {
  const st = (color: string, roughness = 0.5, extra: object = {}) => new MeshStandardMaterial({ color, roughness, envMap: env, envMapIntensity: 0.7, ...extra });
  const me = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; o.receiveShadow = true; return o; };
  const gr = (...o: Object3D[]) => { const g = new Group(); g.add(...o); return g; };
  const doos = (w: number, h: number, d: number, r: number, m: Material, x = 0, y = 0, z = 0) => me(new RoundedBoxGeometry(w, h, d, 6, r), m, x, y, z);
  const draai = (p: [number, number][], m: Material, n = 64) => me(new LatheGeometry(p.map(q => new Vector2(...q)), n), m);
  const dik = (s: Shape, d: number, b = 0.012) => new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 28 });
  const goud = st('#ffc23d', 0.22, { metalness: 0.95, envMapIntensity: 1.3 }), wit = st('#fffaf0', 0.4), hout = st('#c98a52', 0.45);

  /* ---------- clothes to win ---------- */
  const vleugels = new Group(), vleugel: Group[] = []; {
    const t = plaatje(512, 512, x => { const g = x.createRadialGradient(40, 300, 20, 80, 280, 470); g.addColorStop(0, '#fff3a8'); g.addColorStop(0.35, '#ff9ccf'); g.addColorStop(0.7, '#a98bf0'); g.addColorStop(1, '#5fc3f2'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 6; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(20, 300); x.quadraticCurveTo(200, 300 + (i - 4) * 34, 500, 300 + (i - 4) * 105); x.stroke(); } x.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, r] of [[400, 110, 30], [330, 60, 17], [440, 200, 18], [330, 420, 24], [400, 360, 13]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } });
    for (const k of [-1, 1]) {
      const s = new Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.12, 0.34, 0.5, 0.62, 0.8, 0.46); s.bezierCurveTo(0.94, 0.38, 0.84, 0.08, 0.6, 0); s.bezierCurveTo(0.8, -0.06, 0.78, -0.42, 0.52, -0.46); s.bezierCurveTo(0.3, -0.48, 0.1, -0.2, 0, 0);
      const g = dik(s, 0.012, 0.01), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / 0.95, (q.getY(i) + 0.55) / 1.1);
      const w = me(g, st('#ffffff', 0.25, { map: t, side: DoubleSide, envMapIntensity: 1.1, emissive: new Color('#ffffff'), emissiveMap: t, emissiveIntensity: 0.18 })); w.scale.x = k; const h = gr(w); h.position.set(k * 0.06, 0.84, -0.3); vleugel.push(h); vleugels.add(h);
    }
  }
  const piraat = new Group(); {
    const s = new Shape(); s.moveTo(-0.47, -0.02); s.bezierCurveTo(-0.34, 0.1, -0.24, 0.34, 0, 0.36); s.bezierCurveTo(0.24, 0.34, 0.34, 0.1, 0.47, -0.02); s.bezierCurveTo(0.3, -0.1, -0.3, -0.1, -0.47, -0.02);
    const zwart = st('#26222e', 0.75), voor = me(dik(s, 0.03, 0.02), zwart, 0, 0, 0.11), ach = me(dik(s, 0.03, 0.02), zwart, 0, -0.01, -0.2); ach.scale.setScalar(0.94); const bol = me(new SphereGeometry(0.27, 40, 24), zwart, 0, 0.02, -0.02); bol.scale.set(1, 0.95, 0.72);
    const rand = s.getPoints(40).slice(0, 84).map(p => v3(p.x, p.y, 0)); const bies = me(new TubeGeometry(new CatmullRomCurve3(rand, true), 200, 0.016, 8, true), goud, 0, 0, 0.145);
    const kop = me(new PlaneGeometry(0.2, 0.2), new MeshStandardMaterial({ transparent: true, roughness: 0.6, map: plaatje(256, 256, x => { x.translate(128, 120); x.strokeStyle = '#fffaf0'; x.lineCap = 'round'; x.lineWidth = 20; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(-82 * k, 96); x.lineTo(82 * k, 24); x.stroke(); } x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, -22, 66, 0, 7); x.fill(); x.fillRect(-36, 20, 72, 44); x.beginPath(); x.moveTo(-60, -56); x.lineTo(-52, -112); x.lineTo(-12, -80); x.fill(); x.beginPath(); x.moveTo(60, -56); x.lineTo(52, -112); x.lineTo(12, -80); x.fill(); x.fillStyle = '#26222e'; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(26 * k, -18, 16, 20, 0, 0, 7); x.fill(); } x.beginPath(); x.moveTo(-8, 10); x.lineTo(8, 10); x.lineTo(0, 22); x.fill(); }) }), 0, 0.14, 0.172); kop.castShadow = false;
    const veer = me(new CapsuleGeometry(0.05, 0.3, 8, 20), st('#e5484d', 0.9), 0.3, 0.3, -0.06, 0.2, 0, -0.75); veer.scale.z = 0.35; piraat.add(voor, ach, bol, bies, kop, veer); piraat.position.set(0, 1.9, 0.08); piraat.rotation.x = -0.06;
  }
  const jurk = new Group(); {
    const n = 260, m = 20, maak = (r0: number, r1: number, y0: number, y1: number, golf: number, diep: number, mat: Material) => { const pos: number[] = [], ix: number[] = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = j / m, a = i / n * 2 * P, r = r0 + (r1 - r0) * t ** 0.75 + Math.sin(a * golf) * diep * t; pos.push(Math.sin(a) * r, y0 + (y1 - y0) * t + Math.cos(a * golf) * 0.008 * t, Math.cos(a) * r * 0.92); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix); g.computeVertexNormals(); return me(g, mat); };
    jurk.add(maak(0.385, 0.63, 0.58, 0.06, 13, 0.028, st('#8fc8f7', 0.3, { side: DoubleSide, metalness: 0.15, envMapIntensity: 1 })), maak(0.395, 0.56, 0.585, 0.3, 17, 0.02, st('#d9efff', 0.35, { side: DoubleSide, transparent: true, opacity: 0.75, envMapIntensity: 1.1 })));
    const b = me(new TorusGeometry(0.392, 0.034, 14, 72), st('#5a9fe0', 0.28), 0, 0.585, 0, P / 2); b.scale.y = 0.92; jurk.add(b); const sm = dik(ster5(0.028), 0.006, 0.004); for (let i = 0; i < 26; i++) { const a = i * 2.4, t = 0.25 + (i % 7) / 9, r = 0.395 + 0.24 * t ** 0.75 + 0.03, q = me(sm, goud, Math.sin(a) * r, 0.58 - 0.5 * t, Math.cos(a) * r * 0.92, 0, a, i); q.rotation.order = 'YXZ'; jurk.add(q); }
    for (const k of [-1, 1]) { const l = me(new SphereGeometry(0.075, 24, 16), st('#5a9fe0', 0.28), k * 0.075, 0.6, 0.39); l.scale.set(1, 0.65, 0.45); jurk.add(l); } jurk.add(me(new SphereGeometry(0.035, 20, 14), goud, 0, 0.6, 0.42));
  }
  const cape = new Group(); let capeDoek: Mesh; {
    capeDoek = me(new PlaneGeometry(1, 1, 24, 20), st('#e0323f', 0.55, { side: DoubleSide })); cape.add(capeDoek); const kr = me(new TorusGeometry(0.27, 0.045, 14, 60), st('#e0323f', 0.5), 0, 1.0, 0, P / 2 - 0.1); cape.add(kr); cape.add(me(dik(ster5(0.085), 0.02), goud, 0, 0.92, 0.3, -0.15));
  }
  const krans = new Group(); for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * P, f = new Group(), k = ['#ff7fa8', '#ffd23f', '#fffaf0', '#b48cff', '#ff9f5a'][i % 5]; for (let p = 0; p < 6; p++) { const b = me(new SphereGeometry(0.03, 14, 10), st(k, 0.6), Math.cos(p * P / 3) * 0.036, Math.sin(p * P / 3) * 0.036); b.scale.z = 0.45; f.add(b); } f.add(me(new SphereGeometry(0.022, 14, 10), st(i % 5 === 1 ? '#ff8a3c' : '#ffc93c', 0.6), 0, 0, 0.012)); f.position.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.27); f.rotation.y = a; f.scale.setScalar(1.1 + (i % 3) * 0.14); krans.add(f); const bl = me(new SphereGeometry(0.04, 12, 8), st('#58a850', 0.6), Math.sin(a + 0.24) * 0.29, -0.012, Math.cos(a + 0.24) * 0.26, 0.4, a, 0); bl.scale.set(1.4, 0.55, 0.3); krans.add(bl); }
  krans.position.set(0, 1.845, 0.07); krans.rotation.x = 0.16;
  const feest = new Group(); { const g = new ConeGeometry(0.17, 0.42, 48, 1, true); feest.add(me(g, st('#ffffff', 0.45, { side: DoubleSide, map: plaatje(256, 256, x => { const k = ['#ff5f93', '#ffd23f', '#45b8e8', '#7ed36f']; for (let i = -8; i < 16; i++) { x.fillStyle = k[((i % 4) + 4) % 4]; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 160, 256); x.lineTo(i * 32 + 128, 256); x.fill(); } }) })), me(new TorusGeometry(0.17, 0.016, 10, 48), goud, 0, -0.21, 0, P / 2)); const pp = bontbol(0.055, '#fff3e2', 0.045); pp.position.y = 0.22; feest.add(pp); feest.position.set(0.02, 2.06, 0.05); feest.rotation.z = -0.1; }

  /* ---------- bed ---------- */
  const bed = new Group(); {
    const deken = st('#ffffff', 0.85, { map: plaatje(512, 512, x => { const k = ['#6f8fe0', '#8fb0f2', '#f2c96b', '#f29ab0', '#8ad0b4']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = k[(i * 2 + j * 3) % 5]; x.fillRect(i * 128, j * 128, 128, 128); x.fillStyle = 'rgba(255,255,255,.85)'; x.save(); x.translate(i * 128 + 64, j * 128 + 64); x.beginPath(); for (let q = 0; q < 10; q++) { const a = -P / 2 + q * P / 5, r = q % 2 ? 14 : 32; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.setLineDash([9, 8]); x.lineWidth = 4; x.strokeRect(i * 128 + 8, j * 128 + 8, 112, 112); } }) });
    const d = doos(1.5, 0.84, 0.98, 0.16, deken, 0, 0.4, 0.06); bed.add(d, doos(1.52, 0.13, 0.99, 0.06, st('#fff8ee', 0.85), 0, 0.79, 0.07)); const q = (d.geometry as BufferGeometry).attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setZ(i, q.getZ(i) + (q.getZ(i) > 0.2 ? 0.05 * Math.exp(-((x / 0.35) ** 2) - ((y - 0.1) / 0.3) ** 2) : 0)); } d.geometry.computeVertexNormals();
    bed.add(doos(1.72, 1.5, 0.1, 0.05, hout, 0, 0.86, -0.62), doos(1.72, 0.44, 0.09, 0.045, hout, 0, 0.22, 0.64)); const ku = doos(1.3, 0.66, 0.34, 0.16, st('#fff4f0', 0.9), 0, 1.16, -0.42); ku.rotation.x = -0.18; bed.add(ku);
    for (const k of [-1, 1]) bed.add(me(new SphereGeometry(0.085, 24, 18), hout, k * 0.84, 1.66, -0.62), me(new SphereGeometry(0.075, 24, 18), hout, k * 0.84, 0.48, 0.64), me(new CylinderGeometry(0.05, 0.05, 1.62, 24), hout, k * 0.84, 0.81, -0.62), me(new CylinderGeometry(0.048, 0.048, 0.48, 24), hout, k * 0.84, 0.24, 0.64));
    bed.add(me(dik(ster5(0.13), 0.02), goud, 0, 1.5, -0.56)); bed.children[bed.children.length - 1].visible = false; bed.visible = false;
  }
  const slaapmuts = new Group(); { const k = new CatmullRomCurve3([v3(0, 0, 0), v3(0.02, 0.2, 0), v3(0.14, 0.33, 0.02), v3(0.3, 0.26, 0.06), v3(0.37, 0.08, 0.1)]), g = new TubeGeometry(k, 40, 1, 32), q = g.attributes.position, c = k.getSpacedPoints(40); for (let i = 0; i < q.count; i++) { const r = Math.floor(i / 33), t = r / 40, R = 0.27 * (1 - t) ** 0.85 + 0.03, m = c[r]; q.setXYZ(i, m.x + (q.getX(i) - m.x) * R, m.y + (q.getY(i) - m.y) * R, m.z + (q.getZ(i) - m.z) * R * 0.95); } g.computeVertexNormals(); slaapmuts.add(me(g, st('#5f7fd8', 0.85)), me(new TorusGeometry(0.285, 0.05, 16, 60), st('#fff8ee', 0.95), 0, 0.0, 0, P / 2)); const pp = bontbol(0.06, '#fff3e2', 0.045); pp.position.set(0.37, 0.05, 0.1); slaapmuts.add(pp); slaapmuts.position.set(0, 1.83, 0.05); slaapmuts.rotation.x = -0.05; slaapmuts.visible = false; }

  /* ---------- bath ---------- */
  const bad = new Group(), eendje = new Group(); {
    const k = draai([[0, 0.015], [0.56, 0.015], [0.66, 0.12], [0.74, 0.42], [0.79, 0.68], [0.84, 0.72], [0.87, 0.75], [0.85, 0.785], [0.8, 0.785], [0.76, 0.75], [0.74, 0.7], [0.7, 0.45]], st('#ffffff', 0.12, { side: DoubleSide, envMapIntensity: 1 }), 96); k.scale.z = 0.72; bad.add(k); const rand = me(new TorusGeometry(0.775, 0.012, 10, 90), st('#ff9fc0', 0.3), 0, 0.52, 0, P / 2); rand.scale.y = 0.735; bad.add(rand);
    for (const [x, z] of [[-0.6, 0.3], [0.6, 0.3], [-0.6, -0.3], [0.6, -0.3]]) bad.add(me(new SphereGeometry(0.085, 24, 18), goud, x, 0.085, z));
    const sch = st('#ffffff', 0.55, { emissive: new Color('#eaf4ff'), emissiveIntensity: 0.22 }); const w = me(new CircleGeometry(0.75, 60), sch, 0, 0.69, 0, -P / 2); w.scale.y = 0.67; bad.add(w); for (let i = 0; i < 54; i++) { const a = i * 2.4, r = 0.42 + 0.3 * ((i * 0.37) % 1); bad.add(me(new SphereGeometry(0.055 + 0.055 * ((i * 0.61) % 1), 18, 12), sch, Math.sin(a) * r, 0.7 + 0.025 * ((i * 0.83) % 1), Math.cos(a) * r * 0.66)); }
    const geel = st('#ffd02e', 0.2); const l = me(new SphereGeometry(0.1, 28, 20), geel); l.scale.set(1.25, 0.8, 1); const kp = me(new SphereGeometry(0.068, 28, 20), geel, -0.07, 0.115, 0), sn = me(new ConeGeometry(0.028, 0.06, 16), st('#ff8a2a', 0.3), -0.15, 0.108, 0, 0, 0, P / 2); sn.scale.z = 1.3; eendje.add(l, kp, sn, me(new ConeGeometry(0.045, 0.09, 16), geel, 0.125, 0.045, 0, 0, 0, -0.9)); for (const z of [-1, 1]) eendje.add(me(new SphereGeometry(0.011, 10, 8), st('#15131a', 0.1), -0.115, 0.135, z * 0.042)); bad.add(eendje); bad.scale.x = 0.94; bad.visible = false;
  }
  const spons = new Group(); { const s = doos(0.3, 0.2, 0.13, 0.05, st('#ffd23f', 0.95)); spons.add(s); for (let i = 0; i < 26; i++) { const g = me(new SphereGeometry(0.008 + 0.011 * ((i * 0.37) % 1), 10, 8), st('#dba51c', 1), -0.12 + 0.24 * ((i * 0.618) % 1), -0.07 + 0.14 * ((i * 0.41) % 1), 0.064); g.scale.z = 0.3; spons.add(g); } for (let i = 0; i < 9; i++) spons.add(me(new SphereGeometry(0.03 + 0.02 * (i % 3), 14, 10), st('#ffffff', 0.4), -0.13 + i * 0.032, -0.1 - 0.02 * (i % 2), -0.02 + 0.03 * (i % 3))); }
  const douche = new Group(); { const ch = st('#dfe6ee', 0.12, { metalness: 0.85, envMapIntensity: 1.4 }); const kp = gr(me(new CylinderGeometry(0.13, 0.07, 0.07, 48), ch, 0, 0, 0, P, 0, 0), me(new CylinderGeometry(0.115, 0.115, 0.012, 48), st('#6fb7e6', 0.3), 0, -0.038, 0)); douche.add(kp, me(new TubeGeometry(new CatmullRomCurve3([v3(0, 0.03, 0), v3(0.02, 0.12, 0), v3(0.12, 0.2, 0), v3(0.3, 0.16, 0.03), v3(0.42, 0.0, 0.05)]), 40, 0.028, 14), ch)); }
  const fohn = new Group(); { const k = st('#ff6f9f', 0.22), g = st('#3a3344', 0.4); fohn.add(me(new CapsuleGeometry(0.085, 0.14, 10, 32), k, 0.05, 0, 0, 0, 0, P / 2), me(new CylinderGeometry(0.06, 0.075, 0.13, 36), g, -0.15, 0, 0, 0, 0, P / 2), me(new CapsuleGeometry(0.035, 0.17, 8, 20), k, 0.1, -0.17, 0, 0, 0, 0.18), me(new TorusGeometry(0.078, 0.01, 10, 36), goud, -0.06, 0, 0, 0, P / 2, 0), me(new SphereGeometry(0.018, 14, 10), goud, 0.075, -0.1, 0.035)); }
  const druppels = new Deeltjes(70, st('#8fd4ff', 0.05, { transparent: true, opacity: 0.8, envMapIntensity: 1.6 }), 0.013, 5), bellen = new Deeltjes(40, st('#ffffff', 0.02, { transparent: true, opacity: 0.35, envMapIntensity: 2.4 }), 0.045, -0.12), vlokken = new Deeltjes(130, new MeshBasicMaterial({ color: '#ffffff' }), 0.013, 0);

  /* ---------- disco and singing ---------- */
  const discobol = gr(me(new IcosahedronGeometry(0.17, 3), st('#eef2ff', 0.08, { metalness: 1, envMapIntensity: 2, flatShading: true })), me(new CylinderGeometry(0.006, 0.006, 1.6, 8), st('#888888'), 0, 0.95, 0)); discobol.visible = false;
  const zangmic = gr(me(new SphereGeometry(0.062, 28, 20), st('#4a4656', 0.5, { metalness: 0.6, flatShading: true })), me(new TorusGeometry(0.06, 0.01, 10, 32), goud, 0, -0.03, 0, P / 2), me(new CylinderGeometry(0.04, 0.026, 0.24, 28), st('#e5345f', 0.25), 0, -0.16, 0)); zangmic.visible = false;

  /* ---------- toys ---------- */
  const wolbol = new Group(); { wolbol.add(me(new SphereGeometry(0.145, 36, 24), st('#e5487d', 0.95))); for (let i = 0; i < 26; i++) { const t = me(new TorusGeometry(0.147, 0.0095, 8, 48), st(i % 3 ? '#f2638f' : '#d23a6c', 0.95)); t.rotation.set(i * 1.3, i * 2.1, i * 0.7); wolbol.add(t); } wolbol.visible = false; }
  const draadM = st('#e5487d', 0.95), wolDraad = me(new TubeGeometry(new CatmullRomCurve3([v3(0, 0, 0), v3(0.3, 0, 0.1)]), 30, 0.008, 6), draadM); wolDraad.visible = false;
  const lichtje = new Mesh(new PlaneGeometry(0.42, 0.42), new MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, map: plaatje(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, '#ffe2e2'); g.addColorStop(0.28, 'rgba(255,60,70,.85)'); g.addColorStop(1, 'rgba(255,40,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); lichtje.visible = false; lichtje.renderOrder = 20;

  /* ---------- present ---------- */
  const deksel = new Group(), cadeau = new Group(); { const pap = st('#ffffff', 0.4, { map: plaatje(256, 256, x => { x.fillStyle = '#7a5cd6'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffd86b'; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(26 + i * 51 + (j % 2) * 25, 26 + j * 51, 9, 0, 7); x.fill(); } }) }), lint = st('#ff5f93', 0.25); cadeau.add(doos(0.4, 0.32, 0.4, 0.02, pap, 0, 0.16, 0), doos(0.08, 0.325, 0.408, 0.01, lint, 0, 0.16, 0)); deksel.add(doos(0.44, 0.09, 0.44, 0.02, pap, 0, 0.045, 0), doos(0.08, 0.095, 0.448, 0.01, lint, 0, 0.045, 0), doos(0.448, 0.095, 0.08, 0.01, lint, 0, 0.045, 0)); for (const k of [-1, 1]) { const l = me(new TorusGeometry(0.065, 0.022, 12, 32), lint, k * 0.075, 0.13, 0, 0, 0.3 * k, k * 0.5); l.scale.y = 0.8; deksel.add(l); } deksel.add(me(new SphereGeometry(0.034, 18, 14), lint, 0, 0.105, 0)); deksel.position.y = 0.31; cadeau.add(deksel); cadeau.visible = false; }

  /* ---------- the mouse ---------- */
  const muis = new Group(), muisKop = new Group(), muisMond = me(new SphereGeometry(0.034, 24, 16), st('#74233d', 0.5), 0, 0.348, 0.168), ogen: Mesh[] = []; {
    const k = bontMesh(geo.muiskop), l = bontMesh(geo.muislijf); k.renderOrder = l.renderOrder = 2; muisKop.add(k); const zw = st('#17131c', 0.04, { envMapIntensity: 1.5 }), licht = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    for (const q of [-1, 1]) { const o = me(new SphereGeometry(0.036, 24, 18), zw, q * 0.066, 0.452, 0.132); o.scale.y = 1.2; ogen.push(o); o.add(Object.assign(new Mesh(new SphereGeometry(0.01, 10, 8), licht), { castShadow: false })); o.children[0].position.set(-0.008, 0.013, 0.031); muisKop.add(o); for (const h of [0.02, -0.006]) { const s = me(new CylinderGeometry(0.0012, 0.0022, 0.13, 5), wit, q * 0.115, 0.392 + h * 1.5, 0.19, 0, 0, P / 2 + q * h * 6); muisKop.add(s); } }
    muisKop.add(me(new SphereGeometry(0.022, 20, 14), st('#ff6f8f', 0.2), 0, 0.404, 0.228), muisMond); for (const q of [-1, 1]) { const t = doos(0.014, 0.022, 0.008, 0.003, wit, q * 0.008, 0.366, 0.2); t.castShadow = false; muisKop.add(t); } muisMond.scale.set(1, 0.1, 0.6); muisMond.castShadow = false; muis.add(l, muisKop); muis.visible = false;
    const str = me(new TorusGeometry(0.105, 0.022, 12, 40), st('#3fa9dc', 0.6), 0, 0.295, 0, P / 2); muis.add(str);
  }
  return {
    prijzen: { vleugels: { o: vleugels, bot: 'borst' }, piraat: { o: piraat, bot: 'kop' }, jurk: { o: jurk, bot: 'romp' }, cape: { o: cape, bot: 'borst' }, krans: { o: krans, bot: 'kop' }, feest: { o: feest, bot: 'kop' } } as Record<Prijs, { o: Object3D; bot: 'kop' | 'borst' | 'romp' }>,
    vleugel, capeDoek, bed, slaapmuts, bad, eendje, spons, douche, fohn, druppels, bellen, vlokken, discobol, zangmic, wolbol, wolDraad, lichtje, cadeau, deksel, muis, muisKop, muisMond, muisOgen: ogen
  };
}
