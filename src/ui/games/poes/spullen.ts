// Things for Noedel: clothes, food and drink, brush and doctor's things. What has to fit her body comes from kleren.bin
// (Blender, tools/poes3d/kleren.py); the rest is made here. Sizes in metres; the cat is 2.1 m.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial,
  PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, type Material, type Object3D, type Texture
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Kleding = 'strik' | 'muts' | 'kroon' | 'bril' | 'sjaal' | 'tutu' | 'laarzen';
export type Hap = 'vis' | 'kaas' | 'koek' | 'aardbei' | 'melk' | 'water' | 'drankje';
export const DRINKEN: Hap[] = ['melk', 'water', 'drankje'];
type Bot = 'kop' | 'borst' | 'romp' | 'voet';
export interface Spullen {
  kleren: Record<Kleding, { o: Object3D; bot: Bot }>; hapjes: Record<Hap, Group>; pompon: Group;
  borstel: Group; thermometer: Group; kwik: Mesh; zakdoek: Group; doek: Mesh; tube: Group; pleister: () => Group; kras: () => Mesh; klodder: () => Mesh; snot: Group;
}
const P = Math.PI, v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** Knitted wool around the y axis, for the hat and the scarf. */
function wol(env: Texture, kleur: string, streep: string, band: string) {
  const m = new MeshStandardMaterial({ roughness: 0.95, envMap: env, envMapIntensity: 0.4, color: kleur });
  const u = { uS: { value: new Color(streep) } }, [van, tot] = band.split(',').map(Number);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vR; uniform vec3 uS;
      float steek(vec2 p) { p.x = abs(fract(p.x) - .5); float y = fract(p.y + p.x * 1.1); return 1. - smoothstep(.12, .62, length(vec2((p.x - .25) * 2.1, (y - .5) * .75))); }`)
      .replace('#include <color_fragment>', `vec2 st = vec2(atan(vR.x, vR.z) * 11., vR.y * 27.); float b = steek(st) * (1. - smoothstep(.25, .6, max(fwidth(st.x), fwidth(st.y))));
        float bd = step(${van.toFixed(3)}, vR.y) * step(vR.y, ${tot.toFixed(3)}); diffuseColor.rgb = mix(diffuseColor.rgb, uS, bd) * mix(.55, 1.12, b);`)
      .replace('#include <normal_fragment_maps>', `vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float bx = dFdx(b) * .007, by = dFdy(b) * .007; vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); normal = normalize(abs(det) * normal - sign(det) * (bx * r1 + by * r2));`);
  };
  m.customProgramCacheKey = () => 'wol' + band;
  return m;
}
function plaatje(w: number, h: number, teken: (x: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d')!); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }

export function maakSpullen(env: Texture, geo: Record<string, BufferGeometry>, bontbol: (r: number, kleur: string, haar: number) => Object3D): Spullen {
  const st = (color: string, roughness = 0.5, extra: object = {}) => new MeshStandardMaterial({ color, roughness, envMap: env, envMapIntensity: 0.7, ...extra });
  const me = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; o.receiveShadow = true; return o; };
  const gr = (...o: Object3D[]) => { const g = new Group(); g.add(...o); return g; };
  const draai = (punten: [number, number][], m: Material, n = 48) => me(new LatheGeometry(punten.map(p => new Vector2(...p)), n), m);
  const goud = st('#ffc23d', 0.22, { metalness: 0.95, envMapIntensity: 1.3 }), wit = st('#fffaf0', 0.35), zwart = st('#15131a', 0.2), rood = st('#e5484d', 0.3);

  /* ---------- clothes ---------- */
  const strik = me(geo.strik, st('#ff5f93', 0.42)); { // dots
    const m = strik.material as MeshStandardMaterial; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <color_fragment>', 'vec2 q = mat2(.91, .41, -.41, .91) * vR.xy * 19.; q.x += step(1., mod(q.y, 2.)) * .5; float d = length(fract(q) - .5), w = fwidth(d); diffuseColor.rgb = mix(vec3(1., .93, .9), diffuseColor.rgb, smoothstep(.24 - w, .24 + w, d));'); }; }
  const pompon = gr(bontbol(0.105, '#fff3e2', 0.06)); pompon.position.set(0, 2.03, 0);
  const muts = gr(me(geo.muts, wol(env, '#d9434f', '#fff3e2', '1.80,1.86')), pompon);
  const kroonVorm = new BufferGeometry(); { const n = 120, pos: number[] = [], ix: number[] = [];
    for (let i = 0; i <= n; i++) { const a = i / n * 2 * P, t = Math.abs(((i / n * 6) % 1) - 0.5) * 2, h = 0.07 + 0.13 * t ** 1.3, R = 0.2, r2 = R + 0.035 * t; for (const [r, y] of [[R, 0], [r2, h], [r2 - 0.016, h], [R - 0.016, 0]]) pos.push(Math.sin(a) * r, y, Math.cos(a) * r); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, a + 4, b, b, a + 4, b + 4); }
    kroonVorm.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); kroonVorm.setIndex(ix); kroonVorm.computeVertexNormals(); }
  const kroon = gr(me(kroonVorm, Object.assign(goud.clone(), { side: DoubleSide })), me(new TorusGeometry(0.202, 0.016, 12, 64), goud, 0, 0.01, 0, P / 2));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * P, b = a + P / 6; kroon.add(me(new SphereGeometry(0.021, 16, 12), wit, Math.sin(a) * 0.235, 0.215, Math.cos(a) * 0.235), me(new SphereGeometry(0.026, 20, 14), st(['#e5345f', '#35a7e0', '#3dbb72'][i % 3], 0.08, { envMapIntensity: 1.5 }), Math.sin(b) * 0.206, 0.052, Math.cos(b) * 0.206)); }
  kroon.position.set(0, 1.9, 0.06); kroon.rotation.x = 0.08;
  const bril = new Group(), montuur = st('#ff4f8b', 0.18), glas = st('#ff9cc4', 0.05, { transparent: true, opacity: 0.24, envMapIntensity: 0.7, side: DoubleSide });
  const hart = new Shape(); hart.moveTo(0, -0.19); hart.bezierCurveTo(-0.07, -0.12, -0.2, -0.04, -0.2, 0.07); hart.bezierCurveTo(-0.2, 0.2, -0.04, 0.2, 0, 0.09); hart.bezierCurveTo(0.04, 0.2, 0.2, 0.2, 0.2, 0.07); hart.bezierCurveTo(0.2, -0.04, 0.07, -0.12, 0, -0.19);
  const rand = hart.getPoints(40).slice(0, -1).map(p => v3(p.x, p.y, 0));
  for (const k of [-1, 1]) { const g = gr(me(new TubeGeometry(new CatmullRomCurve3(rand, true), 140, 0.018, 10, true), montuur)); const l = me(new ExtrudeGeometry(hart, { depth: 0.006, bevelEnabled: false }), glas); l.castShadow = false; g.add(l); g.position.set(k * 0.205, 1.485, 0.545); g.rotation.y = k * 0.2; bril.add(g); bril.add(me(new TubeGeometry(new CatmullRomCurve3([v3(k * 0.39, 1.53, 0.5), v3(k * 0.52, 1.55, 0.34), v3(k * 0.58, 1.56, 0.1)]), 20, 0.014, 8), montuur)); }
  bril.add(me(new CapsuleGeometry(0.014, 0.04, 6, 12), montuur, 0, 1.52, 0.585, 0, 0, P / 2));
  const sjaal = me(geo.sjaal, wol(env, '#f2a62b', '#fff3e2', '0.64,0.70'));
  const tutu = new Group(); for (let l = 0; l < 4; l++) {
    const n = 440, m = 6, pos: number[] = [], ix: number[] = [], golven = 22 + l * 3;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = j / m, a = i / n * 2 * P, g = Math.sin(a * golven + l * 2) * t; const r = 0.35 + t * (0.25 - l * 0.02) + g * 0.008; pos.push(Math.sin(a) * r, 0.455 - l * 0.02 - t * (0.05 + l * 0.05) + g * 0.022, Math.cos(a) * r * 0.94); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix); g.computeVertexNormals(); tutu.add(me(g, st(['#ffc4dc', '#ff9fc6', '#ffb4d4', '#ff8fbc'][l], 0.7, { side: DoubleSide, transparent: true, opacity: 0.9 }))); }
  const tailleband = me(new TorusGeometry(0.372, 0.028, 12, 72), st('#e8508a', 0.3), 0, 0.46, 0, P / 2); tailleband.scale.y = 0.92; tutu.add(tailleband);
  geo.laars.setAttribute('color', geo.laars.attributes.aKleur); const laarzen = me(geo.laars, st('#ffffff', 0.16, { vertexColors: true, envMapIntensity: 0.9 }));

  /* ---------- food and drink, in the middle of their own group ---------- */
  const vis = new Group(); { const lijf = me(new SphereGeometry(0.15, 32, 20), st('#4aa3dd', 0.25, { metalness: 0.25 })), vin = st('#f2b04a', 0.4); lijf.scale.set(1.25, 0.8, 0.5); const s = me(new ConeGeometry(0.12, 0.17, 24), vin, 0.23, 0, 0, 0, 0, -P / 2), r = me(new ConeGeometry(0.07, 0.12, 20), vin, 0.02, 0.14); s.scale.x = 1; s.scale.z = 0.25; r.scale.z = 0.3; vis.add(lijf, s, r); for (const k of [-1, 1]) vis.add(me(new SphereGeometry(0.028, 16, 12), wit, -0.11, 0.03, k * 0.06), me(new SphereGeometry(0.017, 12, 10), zwart, -0.118, 0.03, k * 0.077)); }
  const kaas = new Group(); { const s = new Shape(); s.moveTo(-0.2, 0); s.lineTo(0.17, 0.13); s.quadraticCurveTo(0.24, 0, 0.17, -0.13); s.lineTo(-0.2, 0); const g = new ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 16 }); const gat = st('#d9931f', 0.6); kaas.add(me(g, st('#ffc93c', 0.42), 0, -0.075, 0, P / 2, 0, 0)); kaas.children[0].position.y = 0.075; for (const [x, y, r] of [[0.02, 0.02, 0.028], [0.11, -0.03, 0.034], [-0.06, -0.02, 0.017], [0.1, 0.045, 0.016]]) { const b = me(new SphereGeometry(r, 16, 12), gat, x, y, 0.082 + (x + 0.2) * 0.34 * 1); b.position.z = (x + 0.2) * 0.352 + 0.006; b.scale.z = 0.35; kaas.add(b); } }
  const koek = new Group(); { const b = me(new SphereGeometry(0.17, 40, 24), st('#d79a55', 0.8)); b.scale.z = 0.27; koek.add(b); for (const [x, y, r] of [[0, 0.02, 0.024], [0.08, 0.07, 0.02], [-0.08, 0.06, 0.022], [0.06, -0.07, 0.024], [-0.05, -0.08, 0.02], [0.12, -0.01, 0.017], [-0.12, -0.02, 0.018], [0, 0.12, 0.017]]) { const c = me(new SphereGeometry(r, 14, 10), st('#4a2413', 0.35), x, y, 0.046 * Math.sqrt(Math.max(0.05, 1 - (x * x + y * y) / 0.0289))); c.scale.z = 0.6; koek.add(c); } }
  const aardbei = new Group(); { aardbei.add(draai([[0, -0.17], [0.03, -0.155], [0.075, -0.09], [0.118, 0], [0.125, 0.055], [0.1, 0.1], [0.045, 0.118], [0, 0.115]], st('#ee3340', 0.25))); const zaad = st('#ffe08a', 0.5); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const y = -0.11 + r * 0.043, R = [0.062, 0.096, 0.117, 0.126, 0.122][r], a = (i + (r % 2) / 2) / 9 * 2 * P, z = me(new SphereGeometry(0.0075, 8, 6), zaad, Math.sin(a) * R, y, Math.cos(a) * R); z.scale.y = 1.6; aardbei.add(z); } for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * P, b = me(new SphereGeometry(0.05, 14, 10), st('#4fae4a', 0.5), Math.sin(a) * 0.055, 0.118, Math.cos(a) * 0.055, 0, a, 0); b.scale.set(0.45, 0.16, 1.15); aardbei.add(b); } aardbei.add(me(new CapsuleGeometry(0.01, 0.05, 4, 8), st('#4fae4a', 0.5), 0, 0.15, 0)); }
  const beker = (kl: string, vocht: string, rietje: string) => { const g = gr(draai([[0, -0.15], [0.085, -0.15], [0.094, -0.14], [0.115, 0.14], [0.118, 0.15], [0.11, 0.152], [0.104, 0.13], [0.1, 0.09]], st(kl, 0.1, { transparent: true, opacity: 0.42, side: DoubleSide, envMapIntensity: 1.4 })), me(new CylinderGeometry(0.101, 0.083, 0.235, 40), st(vocht, 0.2), 0, -0.025, 0)); for (const c of g.children) c.castShadow = false; g.add(me(new TubeGeometry(new CatmullRomCurve3([v3(0.04, -0.1, 0), v3(-0.03, 0.2, 0), v3(-0.05, 0.255, 0), v3(-0.12, 0.28, 0)]), 30, 0.012, 10), st(rietje, 0.3))); return g; };
  const melk = beker('#e8f4ff', '#fffdf5', '#e5484d'), water = beker('#dff4ff', '#58bdf0', '#ffc93c');
  const drankje = gr(draai([[0, -0.16], [0.085, -0.16], [0.1, -0.145], [0.1, 0.03], [0.085, 0.07], [0.04, 0.095], [0.04, 0.125], [0, 0.125]], st('#b0479e', 0.12, { envMapIntensity: 1.3 })), me(new CylinderGeometry(0.05, 0.05, 0.06, 32), wit, 0, 0.15, 0));
  { const e = me(new CylinderGeometry(0.102, 0.102, 0.11, 40, 1, true, -0.8, 1.6), st('#ffffff', 0.6, { map: plaatje(256, 176, x => { x.fillStyle = '#fff8ea'; x.fillRect(0, 0, 256, 176); x.fillStyle = '#e5484d'; x.fillRect(106, 36, 44, 104); x.fillRect(76, 66, 104, 44); }) }), 0, -0.055, 0); drankje.add(e); }

  /* ---------- brush ---------- */
  const hout = st('#c77b3f', 0.35), borstel = gr(me(new CapsuleGeometry(0.035, 0.24, 8, 20), hout, 0, -0.29, 0)); { const b = me(new SphereGeometry(0.15, 36, 24), hout); b.scale.set(0.8, 1.15, 0.28); const k = me(new SphereGeometry(0.13, 36, 24), st('#ff8fb3', 0.5), 0, 0, -0.025); k.scale.set(0.78, 1.12, 0.22); borstel.add(b, k); const pen = new CylinderGeometry(0.0045, 0.0045, 0.075, 6), punt = new SphereGeometry(0.0085, 8, 6), w = st('#fff6e6', 0.4); for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) { const x = i * 0.026 + (j % 2) * 0.006, y = j * 0.029; if ((x / 0.095) ** 2 + (y / 0.135) ** 2 > 1) continue; borstel.add(me(pen, w, x, y, -0.08, P / 2), me(punt, w, x, y, -0.118)); } }

  /* ---------- doctor ---------- */
  const kwik = me(new CylinderGeometry(0.0085, 0.0085, 0.2, 12), rood, 0, -0.1, 0.018); kwik.geometry.translate(0, 0.1, 0);
  const schaal = plaatje(64, 256, x => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#2b2233'; for (let i = 0; i < 10; i++) x.fillRect(40, 14 + i * 25, i % 2 ? 12 : 20, 5); });
  const thermometer = gr(me(new CapsuleGeometry(0.03, 0.26, 8, 24), st('#eaf6ff', 0.12, { envMapIntensity: 1.2 })), me(new PlaneGeometry(0.036, 0.22), st('#ffffff', 0.5, { map: schaal }), 0.0, 0.005, 0.0312), kwik, me(new SphereGeometry(0.026, 20, 16), rood, 0, -0.165, 0.004)); kwik.position.z = 0.032;
  const doekG = new PlaneGeometry(0.34, 0.3, 24, 20), doek = me(doekG, st('#ffffff', 0.9, { side: DoubleSide, map: plaatje(256, 256, x => { x.fillStyle = '#dff1ff'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#6fb7e6'; x.lineWidth = 9; x.strokeRect(14, 14, 228, 228); x.fillStyle = '#9fd0f0'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(56 + i * 48, 56 + j * 48, 8, 0, 7); x.fill(); } }) })), zakdoek = gr(doek);
  const tube = gr(draai([[0.02, -0.17], [0.022, -0.13], [0.07, -0.1], [0.078, 0.02], [0.07, 0.12]], st('#fffaf0', 0.25, { side: DoubleSide })), me(new RoundedBoxGeometry(0.17, 0.03, 0.025, 3, 0.008), st('#3dbb9a', 0.3), 0, 0.16, 0), me(new CylinderGeometry(0.03, 0.026, 0.05, 24), st('#3dbb9a', 0.3), 0, -0.15, 0), me(new CylinderGeometry(0.0785, 0.072, 0.07, 40), st('#3dbb9a', 0.3), 0, -0.03, 0)); { const g = tube.children[0] as Mesh, q = g.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), t = Math.max(0, (y - 0.0) / 0.12); q.setZ(i, q.getZ(i) * (1 - 0.85 * t)); q.setX(i, q.getX(i) * (1 + 0.12 * t)); } g.geometry.computeVertexNormals(); }
  const plakker = plaatje(256, 96, x => { x.fillStyle = '#f2b98a'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#e3a273'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (const o of [14, 190]) { x.beginPath(); x.arc(o + i * 12, 18 + j * 20, 2.6, 0, 7); x.fill(); } x.fillStyle = '#fbd9b8'; x.fillRect(84, 8, 88, 80); x.fillStyle = '#e5345f'; x.save(); x.translate(128, 50); x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-34, 0, -24, -28, 0, -12); x.bezierCurveTo(24, -28, 34, 0, 0, 24); x.fill(); x.restore(); });
  const plakG = new RoundedBoxGeometry(0.25, 0.095, 0.016, 5, 0.0079); { const q = plakG.attributes.position, uv = plakG.attributes.uv; for (let i = 0; i < q.count; i++) { uv.setXY(i, q.getX(i) / 0.25 + 0.5, q.getY(i) / 0.095 + 0.5); q.setZ(i, q.getZ(i) - q.getX(i) ** 2 * 1.5); } plakG.computeVertexNormals(); }
  const krasT = plaatje(128, 128, x => { x.clearRect(0, 0, 128, 128); x.lineCap = 'round'; for (const [a, b, c, d] of [[22, 40, 96, 26], [18, 68, 110, 56], [34, 100, 102, 86]]) { x.strokeStyle = 'rgba(255,120,120,.55)'; x.lineWidth = 17; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(64, b - 14, c, d); x.stroke(); x.strokeStyle = '#c4182c'; x.lineWidth = 7; x.stroke(); } });
  const slijm = st('#a5dc5a', 0.05, { transparent: true, opacity: 0.85, envMapIntensity: 1.6 }), snot = new Group(); for (const k of [-1, 1]) { const d = me(new SphereGeometry(0.024, 20, 16), slijm, k * 0.022, -0.025, 0); d.scale.set(0.85, 1.7, 0.8); d.castShadow = false; snot.add(d); } snot.position.set(0, 1.325, 0.56);
  const room = st('#ffffff', 0.25);
  return {
    kleren: { strik: { o: strik, bot: 'kop' }, muts: { o: muts, bot: 'kop' }, kroon: { o: kroon, bot: 'kop' }, bril: { o: bril, bot: 'kop' }, sjaal: { o: sjaal, bot: 'borst' }, tutu: { o: tutu, bot: 'romp' }, laarzen: { o: laarzen, bot: 'voet' } },
    hapjes: { vis, kaas, koek, aardbei, melk, water, drankje }, pompon, borstel, thermometer, kwik, zakdoek, doek, tube, snot,
    pleister: () => gr(me(plakG, st('#ffffff', 0.6, { map: plakker }))),
    kras: () => { const o = me(new CircleGeometry(0.1, 24), st('#ffffff', 0.6, { map: krasT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); o.castShadow = false; o.renderOrder = 6; return o; },
    klodder: () => { const o = me(new SphereGeometry(0.07, 24, 16), room); o.scale.z = 0.25; o.castShadow = false; return o; }
  };
}

