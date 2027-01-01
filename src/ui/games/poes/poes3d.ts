// Minoes in 3D: made in Blender (tools/poes3d), moved here. The room behind her is a picture from Blender with the same camera.
import {
  AmbientLight, Bone, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, DirectionalLight, Group, InstancedBufferAttribute, type Texture, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, Scene, ShadowMaterial, SkinnedMesh, SphereGeometry, SRGBColorSpace, TextureLoader, TubeGeometry, Vector2, Vector3, WebGLRenderer,
  type Material, type Object3D, type ShaderMaterial
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Poes, Raak, Stand } from './figuur';
import { laadModel, leesBin, type Model } from './model';
import { maakSpullen, DRINKEN, type Hap, type Kleding, type Spullen } from './spullen';
import { maakSpeelgoed, type Hulp, type Prijs, type Speelgoed } from './speelgoed';
import { gelaagd, oogbol, trui, TRUIEN, vacht, ZON } from './stof';

type Punt = [string, number, number, number, number, number, number];            // bone, place, direction
export type Kamer = 'kamer' | 'tuin' | 'strand' | 'sneeuw' | 'slaapkamer';
interface Kleren { kop: { plek: Record<'kras' | 'jeuk' | 'wang', Punt[]> }; geo: Record<string, BufferGeometry> }

const CAM = new Vector3(0, 1.25, 6.4), KAMER = { b: 6.2, laag: -1.05, hoog: 2.95 };   // the same as in tools/poes3d/kamer.py
const OOG = new Vector3(0.2, 1.475, 0.315), OOGR = 0.168, LAGEN = [18, 14, 11, 8], SCHERP = [2, 1.6, 1.3, 1];
const { sin, abs, max, min, exp } = Math;
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

export async function maakPoes3D(host: HTMLElement): Promise<Poes3D> {
  const doek = document.createElement('canvas'); doek.className = 'poes-doek'; doek.setAttribute('aria-label', 'Minoes de poes');
  const gl = new WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });   // throws without WebGL
  try {
    const [model, kleren, kamer] = await Promise.all([laadModel('spel/poes/minoes.bin'), leesBin<Kleren['kop']>('spel/poes/kleren.bin'), new TextureLoader().loadAsync('spel/poes/kamer.webp')]);
    kamer.colorSpace = SRGBColorSpace;
    const p = new Poes3D(gl, host, model, kleren, kamer);
    host.prepend(doek);
    return p;
  } catch (e) { gl.dispose(); throw e; }
}

export class Poes3D implements Poes {
  stand: Stand = 'rust';
  private sinds = 0; private knip = 2; private mond = 0; private ronding = 0; private v: Record<string, number> = {};
  private blik: [number, number] = [0, 0]; private volgendeBlik = 1;
  private scene = new Scene(); private cam = new PerspectiveCamera(30, 1, 0.5, 30); private poes = new Group();
  private bont: ShaderMaterial; private lagen: { g: ReturnType<typeof gelaagd> }[] = [];
  private ogen: { bol: Group; boven: Group; onder: Group }[] = []; private pupil: { value: number };
  private tong: Mesh; private tanden: Mesh[] = [];
  private spul: Spullen; private aan: Record<string, Group> = {}; private trui: ReturnType<typeof trui>; private truiNr = 0;
  private hap: Hap = 'vis'; private waar = v3(0, 1.3, 0.7); private klit: { b: BufferAttribute; g: BufferGeometry; bot: Uint8Array; telt: Uint8Array; bad: BufferAttribute; bloot: boolean }[] = [];
  private sg: Speelgoed; private huiden: Record<string, Object3D[]> = {}; private achter: Mesh; private kamers = new Map<Kamer, Texture>(); private isKamer: Kamer = 'kamer'; private lampen: [DirectionalLight, DirectionalLight, AmbientLight]; private donker = 0;
  private inBed = false; private inBad = false; private badDoel: [number, number, number] | null = null; private hulp: Hulp = 'borstel'; private pluis = 0; private feestlicht = false;
  /** Dancing: the style and the beat (set by the game every frame), and the kick of a clap. */
  dansStijl = 0; tel = 0; private klapE = 0;
  private bolP = v3(0.6, 0.145, 1.05); private bolDoel: Vector3 | null = null; private bolVast = false; private bolRol = new Vector3(); private plaats = v3(0, 0, 0); private sprongVan = v3(0, 0, 0);
  private dotDoel: Vector3 | null = null; private dot = v3(0, 1, 0.8); private dotBij = 0;
  private muisAan = false; private muisHop = -9; muisPraat = 0; private cadeauT = -1; private openT = -1; private klitWeg = 1;
  private borstelDoel: [number, number] | null = null; private metBorstel = false; private onder = 138;
  private plekken: Kleren['kop']['plek']; private krassen: { kras: Mesh; pleister: Group; t: number }[] = []; private klodders: { o: Mesh; t: number }[] = []; private jeuk = [0, 0, 0]; private koorts = 0; private ziek = 0; private loop = 0; private kwik = 0; private vlek: Mesh; private kop: SkinnedMesh;
  private trap = 0; private beelden = 0; private maat = ''; private straal = new Raycaster();
  private vorigeKop = new Vector3(); private wind = new Vector3();
  private verloren = false;

  constructor(private gl: WebGLRenderer, private host: HTMLElement, private m: Model, kleren: Kleren, kamer: CanvasTexture | import('three').Texture) {
    gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
    gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); this.verloren = true; });
    gl.domElement.addEventListener('webglcontextrestored', () => { this.verloren = false; });
    const pm = new PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
    const { scene, poes } = this; scene.add(poes);
    this.cam.position.copy(CAM);

    const f = (CAM.z + 3.5) / CAM.z, achter = new Mesh(new PlaneGeometry(KAMER.b * f, (KAMER.hoog - KAMER.laag) * f), new MeshBasicMaterial({ map: kamer, toneMapped: false, depthWrite: false }));
    this.achter = achter; this.kamers.set('kamer', kamer);
    achter.position.set(0, CAM.y + ((KAMER.hoog + KAMER.laag) / 2 - CAM.y) * f, -3.5); achter.renderOrder = -10; scene.add(achter);

    const zon = new DirectionalLight('#ffdcae', 3.1); zon.position.copy(ZON).multiplyScalar(6).add(v3(0, 1, 0)); zon.target.position.set(0, 0.9, 0);
    zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); zon.shadow.radius = 5; zon.shadow.bias = -0.002; zon.shadow.normalBias = 0.03;
    Object.assign(zon.shadow.camera, { left: -1.5, right: 1.5, top: 1.6, bottom: -1.4, near: 1, far: 11 });
    const vul = new DirectionalLight('#cfe2ff', 0.55); vul.position.set(4, 1.5, 2.5);
    const rondom = new AmbientLight('#ffeedd', 0.55); this.lampen = [zon, vul, rondom]; scene.add(zon, zon.target, vul, rondom);
    const grond = new Mesh(new PlaneGeometry(6, 4), new ShadowMaterial({ color: '#3a1f12', opacity: 0.36 })); grond.rotation.x = -Math.PI / 2; grond.position.set(0, 0.035, 0); grond.receiveShadow = true; scene.add(grond);
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(45,20,10,.85)'); g.addColorStop(0.45, 'rgba(45,20,10,.5)'); g.addColorStop(1, 'rgba(45,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.vlek = new Mesh(new PlaneGeometry(1.25, 0.95), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); this.vlek.rotation.x = -Math.PI / 2; this.vlek.position.set(0, 0.04, 0); scene.add(this.vlek);

    for (const b of Object.values(m.bot)) if (!b.parent) poes.add(b);
    poes.updateMatrixWorld(true); m.skelet.calculateInverses();
    this.bont = vacht();
    const huid = (geo: BufferGeometry, mat: Material) => { const o = new SkinnedMesh(geo, mat); o.frustumCulled = false; o.bind(m.skelet); poes.add(o); return o; };
    const stil = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const bontLaag = (geo: BufferGeometry) => {
      const l = gelaagd(geo, LAGEN[0]); l.setAttribute('aLaag', new InstancedBufferAttribute(Float32Array.from({ length: LAGEN[0] }, (_, i) => i), 1)); this.lagen.push({ g: l }); return l;
    };
    this.bont.uniforms.uLagen.value = LAGEN[0];
    let kop!: SkinnedMesh;
    const bloot = kleren.geo.bloot;
    for (const d of ['lijf', 'staart', 'kop', 'bloot'] as const) {
      const g0 = d === 'bloot' ? bloot : m.geo[d], n0 = g0.attributes.position.count, b0 = new BufferAttribute(new Float32Array(n0), 1), bot0 = new Uint8Array(n0), telt = new Uint8Array(n0); g0.setAttribute('aKlit', b0); const bad0 = new BufferAttribute(new Float32Array(n0 * 3), 3); g0.setAttribute('aBad', bad0);
      for (let i = 0; i < n0; i++) { let h = 0; for (let k = 1; k < 4; k++) if (g0.attributes.skinWeight.getComponent(i, k) > g0.attributes.skinWeight.getComponent(i, h)) h = k; bot0[i] = g0.attributes.skinIndex.getComponent(i, h); telt[i] = g0.attributes.aVacht.getX(i) > 0.02 && g0.attributes.normal.getZ(i) > 0.25 ? 1 : 0; }
      this.klit.push({ b: b0, g: g0, bot: bot0, telt, bad: bad0, bloot: d === 'bloot' });
      const o = huid(bontLaag(g0), this.bont); o.renderOrder = d === 'kop' ? 3 : 1;
      const s = huid(g0, stil); s.castShadow = true; this.huiden[d] = [o, s];
      if (d === 'kop') kop = o;
    }
    this.kop = kop;
    this.trui = trui(env); const t = huid(m.geo.trui, this.trui.m); t.castShadow = t.receiveShadow = true; this.huiden.trui = [t]; for (const o of this.huiden.bloot) o.visible = false;

    /* everything that sits on her head; positions are those of the resting pose */
    for (const b of ['kop', 'borst', 'romp', 'voet']) { const q = this.aan[b] = new Group(); q.position.copy(m.rust[b]).negate(); m.bot[b].add(q); }
    const aanKop = this.aan.kop;
    const neus = new Mesh(m.geo.neus, new MeshStandardMaterial({ color: '#ee7488', roughness: 0.28, envMap: env, envMapIntensity: 0.7 })); aanKop.add(neus);
    this.tong = new Mesh(m.geo.tong, new MeshStandardMaterial({ color: '#f0647c', roughness: 0.35, envMap: env, envMapIntensity: 0.6 })); aanKop.add(this.tong);
    const tand = new MeshStandardMaterial({ color: '#fffaf0', roughness: 0.25, envMap: env, envMapIntensity: 0.5 });
    for (const k of [-1, 1]) { const o = new Mesh(new ConeGeometry(0.0095, 0.03, 12), tand); o.rotation.x = Math.PI; o.position.set(k * 0.052, 1.205, 0.5); aanKop.add(o); this.tanden.push(o); }
    const snor = new MeshStandardMaterial({ color: '#fffdf6', roughness: 0.5, emissive: new Color('#fff4e0'), emissiveIntensity: 0.25 });
    for (const k of [-1, 1]) [[1.315, 0.12, 0.0], [1.285, 0.03, 0.02], [1.255, -0.07, 0.0]].forEach(([y, op, l]) => {
      const q = new TubeGeometry(new CatmullRomCurve3([v3(k * 0.13, y, 0.52), v3(k * 0.36, y + op * 0.55 + 0.02, 0.56), v3(k * (0.64 + l), y + op - 0.02, 0.44)]), 18, 0.0042, 5); const P = q.attributes.position, ring = 6;
      for (let i = 0; i <= 18; i++) { let mx = 0, my = 0, mz = 0; for (let j = 0; j < 5; j++) { mx += P.getX(i * ring + j) / 5; my += P.getY(i * ring + j) / 5; mz += P.getZ(i * ring + j) / 5; } const d = 1 - i / 19; for (let j = 0; j < ring; j++) P.setXYZ(i * ring + j, mx + (P.getX(i * ring + j) - mx) * d, my + (P.getY(i * ring + j) - my) * d, mz + (P.getZ(i * ring + j) - mz) * d); }
      aanKop.add(new Mesh(q, snor));
    });
    const { m: oogStof, uniforms } = oogbol(env); this.pupil = uniforms.uPupil;
    for (const k of [-1, 1]) {
      const o = new Group(); o.position.set(k * OOG.x, OOG.y, OOG.z); o.rotation.y = k * 0.16; aanKop.add(o);
      const bol = new Group(); bol.add(new Mesh(new SphereGeometry(OOGR, 48, 32), oogStof)); o.add(bol);
      const lid = (boven: boolean) => {
        const gg = new SphereGeometry(OOGR * 1.045, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), n = gg.attributes.position.count, kl = new Float32Array(n * 3), va = new Float32Array(n), ka = new Float32Array(n * 3), ao = new Float32Array(n);
        const huidKl = new Color(k > 0 ? '#e98f3e' : '#84594a'), donker = new Color('#2a1a1c'), kk = new Color();
        for (let i = 0; i < n; i++) {
          const y = gg.attributes.position.getY(i) / OOGR, rand = min(1, max(0, (y - (boven ? 0.07 : 0.03)) / 0.05));
          kk.copy(donker).lerp(huidKl, rand); kk.toArray(kl, i * 3); va[i] = 0.02 * rand; ao[i] = 0.8 + 0.2 * rand;
          const p = v3(gg.attributes.position.getX(i), 0, gg.attributes.position.getZ(i)); p.y = 0.1; p.normalize().toArray(ka, i * 3);
        }
        gg.setAttribute('aKleur', new BufferAttribute(kl, 3)); gg.setAttribute('aVacht', new BufferAttribute(va, 1)); gg.setAttribute('aKam', new BufferAttribute(ka, 3)); gg.setAttribute('aSchaduw', new BufferAttribute(ao, 1));
        const q = new Group(), me = new Mesh(bontLaag(gg), this.bont); me.frustumCulled = false; me.renderOrder = 4; if (!boven) me.rotation.z = Math.PI; q.add(me); o.add(q); return q;
      };
      this.ogen.push({ bol, boven: lid(true), onder: lid(false) });
    }

    /* clothes, food, brush and doctor's things */
    const bontbol = (r: number, kleur: string, haar: number) => {
      const gg = new SphereGeometry(r, 32, 24), n = gg.attributes.position.count, kl = new Color(kleur), va = (w: number, f: (i: number, k: number) => number) => new BufferAttribute(Float32Array.from({ length: n * w }, (_, i) => f(Math.floor(i / w), i % w)), w);
      gg.setAttribute('aKleur', va(3, (_, k) => kl.toArray()[k])); gg.setAttribute('aVacht', va(1, () => haar)); gg.setAttribute('aKam', va(3, (_, k) => (k === 1 ? -0.5 : 0))); gg.setAttribute('aSchaduw', va(1, i => 0.75 + 0.25 * gg.attributes.normal.getY(i)));
      const o = new Mesh(bontLaag(gg), this.bont); o.frustumCulled = false; o.renderOrder = 5; return o;
    };
    const S = this.spul = maakSpullen(env, kleren.geo, bontbol), G = this.sg = maakSpeelgoed(env, kleren.geo, g => { const o = new Mesh(bontLaag(g), this.bont); o.frustumCulled = false; return o; }, bontbol);
    for (const o of [G.bed, G.bad, G.spons, G.douche, G.fohn, G.druppels.o, G.bellen.o, G.vlokken.o, G.discobol, G.wolbol, G.wolDraad, G.lichtje, G.cadeau, G.muis]) scene.add(o);
    for (const o of [G.spons, G.douche, G.fohn]) o.visible = false; aanKop.add(G.slaapmuts, G.zangmic);
    G.eendje.position.set(0.5, 0.77, 0.26); G.cadeau.position.set(0.52, 0.03, 0.9); G.muis.position.set(-0.52, 0.03, 0.72); G.muis.rotation.y = 0.22;
    for (const { o, bot } of [...Object.values(S.kleren), ...Object.values(G.prijzen)]) { o.visible = false; this.aan[bot].add(o); }
    for (const o of [...Object.values(S.hapjes), S.borstel, S.zakdoek, S.tube]) { o.visible = false; scene.add(o); }
    for (const o of [S.snot, S.thermometer]) { o.visible = false; aanKop.add(o); }
    S.thermometer.position.set(0.11, 1.13, 0.66); S.thermometer.rotation.set(-1.15, 0.25, 0.75);
    this.plekken = kleren.kop.plek;
    const zetOp = (o: Object3D, [bot, x, y, z, nx, ny, nz]: Punt, af: number, rol: number) => { const N = v3(nx, ny, nz); o.position.set(x, y, z).addScaledVector(N, af); o.quaternion.setFromUnitVectors(v3(0, 0, 1), N); o.rotateZ(rol); o.visible = false; this.aan[bot].add(o); };
    this.plekken.kras.forEach((p, i) => { const kras = S.kras(), pleister = S.pleister(); zetOp(kras, p, 0.046, i * 1.3); zetOp(pleister, p, 0.055, [0.5, -0.35, 0.2][i]); this.krassen.push({ kras, pleister, t: -9 }); });
    this.plekken.jeuk.forEach(p => { const o = S.klodder(); zetOp(o, p, 0.035, 0); this.klodders.push({ o, t: -9 }); });
    [...this.plekken.wang, ...this.plekken.jeuk].forEach((p, i) => (this.bont.uniforms.uPlek.value as import('three').Vector4[])[i].set(p[1], p[2], p[3], i < 2 ? 0.17 : 0.062));
  }

  /* ---------- clothes ---------- */
  trek(k: Kleding | Prijs, aan: boolean) { (k in this.spul.kleren ? this.spul.kleren[k as Kleding] : this.sg.prijzen[k as Prijs]).o.visible = aan; }
  zetTrui(n: number) { this.truiNr = (n + TRUIEN.length) % TRUIEN.length; return this.truiNr; }
  /* ---------- food ---------- */
  geef(h: Hap) { this.hap = h; return DRINKEN.includes(h) ? 'drink' as const : 'eet' as const; }
  /* ---------- brushing ---------- */
  maakWar() { this.klitWeg = 1; for (const k of this.klit) { const p = k.g.attributes.position; for (let i = 0; i < p.count; i++) k.b.setX(i, 0.55 + 0.45 * sin(p.getX(i) * 9 + 1) * sin(p.getY(i) * 8) * sin(p.getZ(i) * 7 + 2)); k.b.needsUpdate = true; } }
  borstel(aan: boolean, plek: [number, number] | null = null, hulp: Hulp = 'borstel') { this.metBorstel = aan; this.borstelDoel = plek; this.hulp = hulp; }
  /** Brush at this place of the screen; gives how much of her hair is smooth (0..1). */
  kam(x: number, y: number): number {
    const r = this.host.getBoundingClientRect(), R = 0.24 * this.schaal, M = new Matrix4(), w = new Vector3(), e = new Matrix4().multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); let som = 0, n = 0;
    const px = x - r.left, py = y - r.top;
    for (const k of this.klit) {
      if (k.bloot) continue;
      const p = k.g.attributes.position, mats = this.m.skelet.bones.map((b, i) => M.clone().multiplyMatrices(e, b.matrixWorld).multiply(this.m.skelet.boneInverses[i]));
      for (let i = 0; i < p.count; i++) {
        if (!k.telt[i]) continue;
        w.fromBufferAttribute(p, i).applyMatrix4(mats[k.bot[i]]);
        const d = Math.hypot((w.x + 1) / 2 * r.width - px, (1 - w.y) / 2 * r.height - py) / R; let q = k.b.getX(i);
        if (d < 1) { q = max(0, q - 0.28 * (1.15 - d)); k.b.setX(i, q); } else if (q > 0) { q = max(0, q - 0.0015); k.b.setX(i, q); }   // every stroke helps a little everywhere
        som += q; n++;
      }
      k.b.needsUpdate = true;
    }
    return 1 - som / n / 0.55;
  }
  /** The last bits become smooth by themselves. */
  gladjes() { this.klitWeg = 0; }
  /* ---------- rooms ---------- */
  async kamer(k: Kamer) {
    this.isKamer = k; let t = this.kamers.get(k);
    if (!t) { t = await new TextureLoader().loadAsync(`spel/poes/${k}.webp`); t.colorSpace = SRGBColorSpace; this.kamers.set(k, t); }
    if (this.isKamer !== k) return;
    const m = this.achter.material as MeshBasicMaterial; m.map = t; m.needsUpdate = true; this.v.flits = 0;
  }
  /** 0 = light on, 1 = light off. */
  nacht(v: number) { this.donker = v; }
  disco(aan: boolean) { this.feestlicht = aan; }
  /* ---------- bed and bath ---------- */
  bed(aan: boolean) { this.inBed = aan; this.sg.bed.visible = this.sg.slaapmuts.visible = aan; this.laatZien(); }
  bad(aan: boolean) { this.inBad = aan; this.sg.bad.visible = aan; this.pluis = 0; this.badDoel = aan ? null : [0, 0, 0]; if (aan) this.vul(1, 0, 0); this.laatZien(); }
  private laatZien() {
    const z = (n: string, a: boolean) => { for (const o of this.huiden[n]) o.visible = a; };
    z('trui', !this.inBad); z('bloot', this.inBad); z('lijf', !this.inBed); z('staart', !this.inBed);
  }
  private vul(a: number, b: number, c: number) { for (const k of this.klit) { for (let i = 0; i < k.bad.count; i++) k.bad.setXYZ(i, a, b, c); k.bad.needsUpdate = true; } }
  /** In the bath: 0 = sponge (mud off, foam on), 1 = shower (foam off, wet), 2 = dryer. Gives how far it is (0..1). */
  was(x: number, y: number, fase: 0 | 1 | 2): number {
    const r = this.host.getBoundingClientRect(), R = 0.27 * this.schaal, w = new Vector3(), e = new Matrix4().multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse), px = x - r.left, py = y - r.top; let som = 0, n = 0;
    for (const k of this.klit) {
      if (k.g === this.m.geo.lijf) continue;
      const p = k.g.attributes.position, a = k.bad.array as Float32Array, mats = this.m.skelet.bones.map((b, i) => new Matrix4().multiplyMatrices(e, b.matrixWorld).multiply(this.m.skelet.boneInverses[i]));
      for (let i = 0; i < p.count; i++) {
        if (!k.telt[i] || p.getY(i) < 0.72) continue;
        w.fromBufferAttribute(p, i).applyMatrix4(mats[k.bot[i]]);
        const d = Math.hypot((w.x + 1) / 2 * r.width - px, (1 - w.y) / 2 * r.height - py) / R, s = d < 1 ? 0.3 * (1.15 - d) : 0.002, j = i * 3;
        if (fase === 0) { a[j] = max(0, a[j] - s); if (d < 1) a[j + 1] = min(1, a[j + 1] + s * 0.8); som += a[j]; }
        else if (fase === 1) { const q = min(a[j + 1], s); a[j + 1] -= q; a[j + 2] = min(1, a[j + 2] + s); som += a[j + 1]; }
        else { a[j + 2] = max(0, a[j + 2] - s * 0.7); som += a[j + 2]; }
        n++;
      }
      k.bad.needsUpdate = true;
    }
    return 1 - som / n;
  }
  /** The rest of her goes along by itself. */
  wasKlaar(fase: 0 | 1 | 2) { this.badDoel = ([[0, 1, 0], [0, 0, 1], [0, 0, 0]] as [number, number, number][])[fase]; if (fase === 2) this.pluis = 1; }
  /* ---------- dancing, toys, friend, present ---------- */
  klap() { this.klapE = 1; }
  wol(aan: boolean) { this.sg.wolbol.visible = aan; this.bolVast = false; this.bolDoel = null; this.plaats.set(0, 0, 0); this.bolP.set(0.5, 0.145, 1.05); }
  private vloer(x: number, y: number) {       // the place on the floor (or in the air before her) under a finger
    const r = this.host.getBoundingClientRect(); this.straal.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam); const q = this.straal.ray, b = r.width / 2 / this.schaal;
    const g = q.direction.y < -0.02 ? q.at((0.145 - q.origin.y) / q.direction.y, new Vector3()) : v3(q.direction.x * 6, 0.145, 0.7);
    g.x = max(-b * 0.72, min(b * 0.72, g.x)); g.z = max(0.62, min(1.5, g.z)); return g;
  }
  gooi(x: number, y: number) { this.bolDoel = this.vloer(x, y); this.bolVast = false; this.v.bolT = 0; this.bolRol.copy(this.bolP); }
  spring(t: number) { const d = this.bolDoel ?? this.bolP; this.sprongVan.copy(this.plaats); this.plaats.set(d.x * 0.62, 0, max(0, d.z - 0.72)); this.zet('spring', t); }
  vang(t: number) { this.bolVast = true; this.zet('vang', t); }
  loslaten() { if (!this.bolVast) return; this.bolVast = false; this.bolRol.copy(this.bolP); this.v.bolT = 0; this.bolDoel = v3(this.plaats.x > 0 ? -0.5 : 0.5, 0.145, 1.1); this.sprongVan.copy(this.plaats); this.plaats.set(0, 0, 0); }
  /** The little light: where the finger is, or gone. Gives true when she has caught it. */
  licht(x: number | null, y = 0): boolean {
    if (x === null) { this.dotDoel = null; return false; }
    const r = this.host.getBoundingClientRect(); this.straal.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam); const q = this.straal.ray; this.dotDoel = q.at((0.62 - q.origin.z) / q.direction.z, new Vector3()); this.dotDoel.y = max(0.1, this.dotDoel.y);
    if (this.dotBij > 0.5) { this.dotBij = 0; return true; } return false;
  }
  vriend(aan: boolean, t: number) { this.muisAan = aan; if (aan) this.muisHop = t; }
  muisSpring(t: number) { this.muisHop = t; }
  geefCadeau(t: number) { this.cadeauT = t; this.openT = -1; }
  openCadeau(t: number) { this.openT = t; }
  cadeauWeg() { this.cadeauT = -1; }
  cadeauPlek() { return this.opScherm(this.sg.cadeau.getWorldPosition(new Vector3()).add(v3(0, 0.25, 0))); }
  /* ---------- doctor ---------- */
  maakZiek() { this.ziek = 1; this.koorts = 1; this.loop = 1; this.jeuk = [1, 1, 1]; this.krassen.forEach(k => { k.kras.visible = true; k.pleister.visible = false; }); }
  maakBeter(alles = false) { this.ziek = this.koorts = this.loop = 0; this.jeuk = [0, 0, 0]; this.krassen.forEach(k => { k.kras.visible = false; if (alles) k.pleister.visible = false; }); }
  zetKoorts(v: number) { this.koorts = v; }
  veegNeus() { this.loop = 0; }
  smeer(i: number, t: number) { this.jeuk[i] = 0; this.klodders[i].t = t; this.waar.copy(this.klodders[i].o.getWorldPosition(new Vector3())); }
  plak(i: number, t: number) { this.krassen[i].t = t; }
  plekOpScherm(soort: 'kras' | 'jeuk', i: number): [number, number] { const o = soort === 'kras' ? this.krassen[i].kras : this.klodders[i].o; return this.opScherm(o.getWorldPosition(new Vector3())); }
  /** How many pixels at the bottom belong to the buttons. */
  ruimte(px: number) { this.onder = px; }

  zet(s: Stand, t: number) { if (this.stand !== s) { this.stand = s; this.sinds = t; } }
  kijkNaar(x: number, y: number, t: number) { const [a, b] = this.plek('kop'), d = this.host.clientHeight * 0.3; this.blik = [max(-1, min(1, (x - a) / d)), max(-1, min(1, (b - y) / d))]; this.volgendeBlik = t + 1.5; }
  private zacht(n: string, doel: number, dt: number, snel = 9) { const a = this.v[n] ?? doel; return this.v[n] = a + (doel - a) * (1 - exp(-dt * snel)); }

  /** Same camera for every screen; only the cut-out changes, so that she fits between the buttons. */
  private schaal = 200;
  private pas(dt: number) {
    const W = this.host.clientWidth, H = this.host.clientHeight, liggend = W > H, sleutel = `${W}x${H}@${this.trap}`;
    if (!W || !H) return;
    if (sleutel !== this.maat) { this.maat = sleutel; this.gl.setPixelRatio(min(devicePixelRatio || 1, SCHERP[this.trap])); this.gl.setSize(W, H, false); }
    const top = liggend ? 4 : 78, hoogte = H - (liggend ? 14 : 78 + this.zacht('onder', this.onder, dt, 8));
    const s = max(hoogte / 2.36, W / (KAMER.b - 0.02), H / (KAMER.hoog - KAMER.laag - 0.02));     // pixels per metre at her place
    this.schaal = s;
    let boven = 2.27 + top / s; boven = min(KAMER.hoog - 0.01, max(boven, KAMER.laag + 0.01 + H / s));
    const n = 0.5, k = n / CAM.z, b = W / 2 / s;
    this.cam.projectionMatrix.makePerspective(-b * k, b * k, (boven - CAM.y) * k, (boven - H / s - CAM.y) * k, n, 30); this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
  }
  private arm(k: 'L' | 'R', doel: Vector3, hand: [number, number, number]) {
    const { bot, rust } = this.m, S = rust['arm' + k], E0 = rust['elb' + k], H0 = rust['hand' + k], a = S.distanceTo(E0), b = E0.distanceTo(H0), zij = k === 'L' ? -1 : 1;
    const r = doel.clone().sub(S), d = min(r.length(), (a + b) * 0.995); r.normalize();
    const pool = v3(zij * 0.9, -0.55, -0.45); pool.addScaledVector(r, -pool.dot(r)).normalize();
    const c = (a * a + d * d - b * b) / (2 * a * d), E = r.clone().multiplyScalar(c * a).addScaledVector(pool, Math.sqrt(max(0, 1 - c * c)) * a);
    const q1 = new Quaternion().setFromUnitVectors(E0.clone().sub(S).normalize(), E.clone().normalize());
    const q2 = new Quaternion().setFromUnitVectors(H0.clone().sub(E0).normalize().applyQuaternion(q1), r.multiplyScalar(d).sub(E).normalize());
    bot['arm' + k].quaternion.copy(q1); bot['elb' + k].quaternion.copy(q1).invert().multiply(q2).multiply(q1); bot['hand' + k].rotation.set(hand[0], hand[1] * zij, hand[2] * zij);
  }

  beeld(t: number, dt: number, mond: { open: number; rond: number } | null, niveau: number) {
    if (this.verloren) return;
    const s = this.stand, d = t - this.sinds, B = this.m.bot, z = (n: string, doel: number, snel?: number) => this.zacht(n, doel, dt, snel);
    if (t > this.volgendeBlik) { this.blik = Math.random() < 0.5 ? [0, 0] : [Math.random() * 1.5 - 0.75, Math.random() * 0.8 - 0.4]; this.volgendeBlik = t + 1.2 + Math.random() * 2.5; }
    if (s === 'luister' || s === 'praat') this.blik = [0, 0];
    const kx = z('kx', this.blik[0], 14), ky = z('ky', this.blik[1], 14);

    /* mouth */
    let open = mond?.open ?? 0, rond = mond?.rond ?? 0.2;
    if (s === 'kietel') open = 0.6 + sin(t * 18) * 0.25;
    if (s === 'schrik') { open = d < 0.9 ? 0.75 : 0; rond = 1; }
    if (s === 'zwaai') open = max(open, 0.45);
    if (s === 'eet') open = d < 0.72 ? min(1, d * 2.4) : max(0, sin(d * 22)) * 0.16;
    if (s === 'drink') { open = d < 0.35 ? 0.3 : d < 1.9 ? 0.2 + max(0, sin(d * 9)) * 0.08 : 0; rond = 1; }
    if (s === 'boer') { open = d > 0.35 && d < 1 ? 0.85 : 0; rond = 0.8; }
    if (s === 'nies') { open = d < 0.75 ? d * 0.9 : d < 1.05 ? 0.9 : 0; rond = 0.3; }
    if (s === 'meet') { open = 0.12; rond = 0.8; }
    if (s === 'plak' || s === 'smeer') open = max(open, d < 0.5 ? 0.25 : 0);
    if (s === 'trots') open = max(open, 0.5);
    if (s === 'gaap') { open = sin(min(1, d / 1.7) * Math.PI) * 1.05; rond = 0.75; }
    if (s === 'slaap') { open = 0.1 + max(0, sin(d * 1.96)) * 0.12; rond = 1; }
    if (s === 'dans') open = max(open, 0.35 + 0.2 * sin(this.tel * Math.PI));
    if (s === 'vang') open = max(open, 0.5);
    if (s === 'spring') open = 0.4;
    const zk = z('ziek', this.ziek, 4);
    this.mond += (open - this.mond) * (1 - exp(-dt * 28)); this.ronding += (rond - this.ronding) * (1 - exp(-dt * 13));
    const m = this.mond, lach = z('lach', s === 'kietel' || s === 'zwaai' || s === 'aai' ? 1 : s === 'eet' && d > 0.75 ? 0.9 : s === 'praat' ? 0.45 : s === 'schrik' || s === 'meet' ? 0 : s === 'trots' || s === 'kam' || s === 'bad' || s === 'dans' || s === 'vang' || s === 'zing' || s === 'wacht' ? 1 : 0.6 - zk * 0.9, 10);
    this.kop.morphTargetInfluences![0] = m * 1.04; this.kop.morphTargetInfluences![1] = this.ronding * m * 0.95; this.kop.morphTargetInfluences![2] = lach;
    this.tong.visible = m > 0.04; for (const o of this.tanden) o.visible = m > 0.15; this.tong.position.set(0, (1 - m) * 0.07 - 0.004, (1 - m) * -0.13); this.tong.scale.set(1 - this.ronding * m * 0.3, 1, 1);

    /* head */
    let kant = sin(t * 0.9) * 0.025, knik = sin(t * 0.7 + 1) * 0.02, draai = kx * 0.28, hop = 0, schud = 0;
    if (s === 'luister') { kant = -0.17 + sin(t * 2) * 0.02; knik = 0.07; }
    if (s === 'praat') { kant = sin(t * 4.3) * 0.055; knik = -m * 0.1 + sin(t * 2.6) * 0.03; draai = sin(t * 1.9) * 0.16; }
    if (s === 'aai') { kant = sin(t * 3.2) * 0.13; knik = 0.13; draai = sin(t * 1.6) * 0.14; }
    if (s === 'kietel') { kant = sin(t * 16) * 0.07; knik = -0.1; schud = sin(t * 25) * 0.016; }
    if (s === 'schrik') { hop = max(0, sin(min(1, d / 0.5) * Math.PI)) * 0.2; kant = sin(d * 20) * 0.06 * max(0, 1 - d); knik = -0.09; }
    if (s === 'zwaai') { kant = 0.11; draai = -0.06; }
    if (s === 'eet') knik = d > 0.75 ? abs(sin(d * 11)) * 0.08 : -0.1;
    if (s === 'rust') { kant += zk * 0.13; knik += zk * (0.13 + sin(t * 1.1) * 0.03); }
    if (s === 'drink') knik = d > 0.35 && d < 1.9 ? -0.13 - (d - 0.35) * 0.09 : 0;
    if (s === 'boer') knik = d < 0.35 ? 0.12 : -0.08;
    if (s === 'nies') { knik = d < 0.75 ? -0.3 * d : d < 1.05 ? 0.38 : 0.05; if (d > 0.75 && d < 1.05) hop = 0.03; }
    if (s === 'meet') { kant = 0.05; knik = -0.02; }
    if (s === 'snuit') { knik = 0.05 + sin(d * 16) * 0.03; kant = sin(d * 9) * 0.05; }
    if (s === 'trots') { hop = abs(sin(d * 5.2)) * 0.1; kant = sin(d * 5.2) * 0.1; draai = sin(d * 2.6) * 0.3; }
    if (s === 'kam') { kant = sin(t * 2.2) * 0.07; knik = 0.05; draai = this.borstelDoel ? kx * -0.12 : 0; }
    let om = 0; const tb = this.tel, sw = sin(tb * Math.PI), hp = abs(sin(tb * Math.PI));
    this.klapE *= exp(-dt * 4);
    if (s === 'gaap') { knik = -0.22 * sin(min(1, d / 1.7) * Math.PI); kant = 0.05; }
    if (s === 'slaap') { kant = 0.16 + sin(d * 0.98) * 0.01; knik = 0.06 + sin(d * 1.96) * 0.022; draai = 0.1; }
    if (s === 'bad') { kant = sin(t * 2.2) * 0.07; knik = 0.02; draai = this.borstelDoel ? kx * -0.1 : 0; }
    if (s === 'zing') { kant = sin(t * 2.1) * 0.12; knik = -0.07 - m * 0.06; draai = sin(t * 1.05) * 0.12; }
    if (s === 'loer') { kant = sin(d * 24) * 0.02; knik = 0.16; draai = z('bolkijk', this.bolP.x * 0.9, 8); schud = sin(d * 24) * 0.012; }
    if (s === 'vang') { kant = sin(d * 7) * 0.09; knik = 0.1; }
    if (s === 'tikt') { draai = kx * 0.34; knik = -ky * 0.12; }
    if (s === 'wacht') { hop = abs(sin(d * 6)) * 0.05; draai = 0.3; knik = 0.12; kant = sin(d * 6) * 0.05; }
    if (s === 'dans') {
      const st = this.dansStijl;
      if (st === 0) { hop = hp * 0.09; kant = sw * 0.13; draai = sin(tb * Math.PI / 2) * 0.25; if (tb % 16 > 12) om = (tb % 16 - 12) / 4 * Math.PI * 2; }
      if (st === 1) { hop = hp * 0.05; kant = sw * 0.17; draai = sin(tb * Math.PI) * 0.2; schud = sin(tb * Math.PI) * 0.08; if (tb % 16 > 14) om = (tb % 16 - 14) / 2 * Math.PI * 2; }
      if (st === 2) { hop = hp * 0.03; draai = sw * 0.5; kant = sin(tb * Math.PI / 2) * 0.12; knik = hp * 0.1; }
      if (st === 3) { const e = this.klapE; hop = e * (1 - e) * 1.0; kant = sin(t * 3) * 0.03 + e * 0.16 * (Math.floor(tb) % 2 ? 1 : -1); knik = -e * 0.08; }
    }
    const snel = s === 'kietel' || s === 'nies' || s === 'loer' ? 40 : s === 'dans' ? 22 : 11; kant = z('kant', kant, snel); knik = z('knik', knik, 15); draai = z('draai', draai, 9);
    B.kop.rotation.set(knik * 0.85 - ky * 0.13, draai, -kant * 0.9, 'YXZ');
    const adem = sin(t * 2.1) * 0.012, druk = s === 'schrik' && d > 0.45 && d < 0.75 ? -0.05 * sin((d - 0.45) / 0.3 * Math.PI) : 0;
    B.romp.rotation.set(0, draai * 0.12, -kant * 0.12 + sin(t * 1.05) * 0.008); B.borst.rotation.set(knik * 0.15, draai * 0.25, -kant * 0.16); B.borst.scale.set(1 + adem, 1 + adem * 0.6, 1 + adem * 1.6); B.kop.scale.set(1 / (1 + adem), 1 / (1 + adem * 0.6), 1 / (1 + adem * 1.6));
    const sp = s === 'spring' ? min(1, d / 0.42) : 1, px = this.sprongVan.x + (this.plaats.x - this.sprongVan.x) * sp, pz = this.sprongVan.z + (this.plaats.z - this.sprongVan.z) * sp; if (s === 'spring') hop = sin(sp * Math.PI) * 0.32;
    const X = s === 'spring' ? (this.v.px = px) : z('px', this.plaats.x, 7), Z = s === 'spring' ? (this.v.pz = pz) : z('pz', this.plaats.z, 7), laag = z('laag', this.inBed ? -0.08 : s === 'loer' ? -0.05 : 0, 10);
    this.poes.position.set(X + schud, hop + laag, Z); this.poes.rotation.set(s === 'loer' ? 0.06 : s === 'spring' ? sin(sp * Math.PI) * 0.16 : 0, om, 0); this.vlek.position.set(X, 0.04, Z); this.vlek.visible = !this.inBad && !this.inBed; this.poes.scale.set(1 - druk * 0.6, 1 + druk, 1 - druk * 0.6);
    (this.vlek.material as MeshBasicMaterial).opacity = 1 - hop * 3; this.vlek.scale.setScalar(1 + hop);

    /* ears */
    const spits = z('spits', s === 'luister' ? 1 : s === 'aai' ? -1.3 : s === 'schrik' ? 1.4 : s === 'spring' || s === 'loer' ? 0.8 : s === 'slaap' ? -0.9 : s === 'bad' ? -0.5 : -zk * 1.1, 12), tril = s === 'luister' ? sin(t * 24) * min(0.07, niveau) : 0, tik = sin(t * 0.7) > 0.985 ? sin(t * 40) * 0.13 : 0, tik2 = sin(t * 0.53 + 2) > 0.985 ? sin(t * 40) * 0.13 : 0;
    B.oorL.rotation.set(spits > 0 ? 0.1 * spits : 0.12 * -spits * -1, 0.15 * min(0, -spits), -spits * 0.13 + tril + tik + (spits < 0 ? -spits * 0.22 : 0)); B.oorR.rotation.set(spits > 0 ? 0.1 * spits : -0.12 * -spits, -0.15 * min(0, -spits), spits * 0.13 + tril - tik2 - (spits < 0 ? -spits * 0.22 : 0));

    /* eyes */
    if (t > this.knip + 0.17) this.knip = t + 1.6 + Math.random() * 3.5;
    const dicht = t > this.knip ? sin((t - this.knip) / 0.17 * Math.PI) : 0, blij = s === 'aai' || s === 'kietel' || (s === 'eet' && d > 0.8) || s === 'snuit' || (s === 'nies' && d > 0.45 && d < 1.1) || (s === 'drink' && d > 0.5) || (s === 'trots' && sin(d * 2.6) > 0.2) || s === 'vang' || s === 'bad' && this.borstelDoel !== null || (s === 'zing' && sin(t * 0.8) > 0.3) || (s === 'dans' && tb % 8 > 5) || (s === 'gaap' && d > 0.3 && d < 1.6);
    const wijd = z('wijd', s === 'schrik' ? 1 : s === 'luister' ? 0.55 : s === 'praat' ? 0.25 + m * 0.3 : 0.15, 16) - zk * 1.25, lk = z('blij', blij ? 1 : 0, 18);
    this.pupil.value = z('pupil', s === 'luister' || s === 'eet' || s === 'loer' || s === 'tikt' || s === 'wacht' ? 0.95 : s === 'schrik' ? 0.15 : 0.62, 10);
    const sl = z('slaapt', s === 'slaap' ? 1 : 0, 3.5);
    for (const o of this.ogen) {
      o.bol.rotation.set(-ky * 0.3, kx * 0.38, 0);
      let b = -0.72 - wijd * 0.3 - ky * 0.16, l = 0.86 + wijd * 0.12 - lach * 0.1;            // the edge of each lid, as an angle from the middle
      b += (0.12 - b) * dicht; l += (0.14 - l) * dicht; b += (-0.32 - b) * lk; l += (-0.44 - l) * lk;
      b += (0.3 - b) * sl; l += (0.2 - l) * sl; o.boven.rotation.x = b; o.onder.rotation.x = l;
    }

    /* arms: where the paws go, in metres */
    const L = { x: -0.43, y: 0.5, z: 0.13 }, R = { x: 0.43, y: 0.5, z: 0.13 }; let hL: [number, number, number] = [0, 0, 0], hR: [number, number, number] = [0, 0, 0];
    const beide = (x: number, y: number, zz: number) => { L.x = -x; R.x = x; L.y = R.y = y; L.z = R.z = zz; };
    if (s === 'praat') { L.x = -0.47 - sin(t * 3.9) * 0.05; L.y = 0.72 + sin(t * 5.1) * 0.08 + m * 0.07; L.z = 0.27; R.x = 0.47 + sin(t * 4.4) * 0.05; R.y = 0.72 + sin(t * 4.5 + 1.4) * 0.08 + m * 0.07; R.z = 0.27; hL = hR = [-0.5, 0, 0.3]; }
    if (s === 'luister') beide(0.13, 0.73, 0.35);
    if (s === 'aai') beide(0.17, 0.82, 0.34);
    if (s === 'kietel') { beide(0.17, 0.56, 0.36); L.x += sin(t * 22) * 0.03; R.x += sin(t * 22) * 0.03; }
    if (s === 'schrik') { beide(0.62, 1.03, 0.16); hL = hR = [-0.6, 0, 0.4]; }
    if (s === 'zwaai') { R.x = 0.62 + sin(d * 10) * 0.06; R.y = 1.06; R.z = 0.2; hR = [-0.5, 0, 0.3 - sin(d * 10) * 0.35]; }
    if (s === 'eet') beide(0.15, 0.78, 0.35);
    if (s === 'drink' && d < 2) beide(0.13, 0.96, 0.43);
    if (s === 'boer') beide(0.14, 0.62, 0.36);
    if (s === 'trots') { beide(0.6, 1.02, 0.18); L.y += sin(d * 10.4) * 0.05; R.y -= sin(d * 10.4) * 0.05; hL = hR = [-0.6, 0, 0.3]; }
    if (s === 'nies') beide(d < 0.75 ? 0.3 : 0.12, d < 0.75 ? 0.75 : 0.9, 0.36);
    if (s === 'rust' && zk > 0.5) beide(0.17, 0.6, 0.34);
    if (s === 'gaap') { beide(0.55, 1.05, 0.16); hL = hR = [-0.5, 0, 0.3]; }
    if (this.inBed) { beide(0.3, 0.6, 0.2); hL = hR = [0, 0, 0]; }
    if (this.inBad && s !== 'zwaai' && s !== 'trots') beide(0.36, 0.8, 0.42);
    if (s === 'zing') { R.x = 0.13; R.y = 0.98; R.z = 0.44; L.x = -0.52 - sin(t * 2.1) * 0.08; L.y = 0.9 + sin(t * 2.1) * 0.12; L.z = 0.22; hL = [-0.5, 0, 0.3]; }
    if (s === 'loer') beide(0.2, 0.52, 0.38);
    if (s === 'spring') beide(0.18, 0.86, 0.46);
    if (s === 'vang') beide(0.16, 0.74, 0.42);
    if (s === 'wacht') beide(0.12, 0.84, 0.4);
    if (s === 'tikt') { const D = this.dot, k = D.x - X > 0 ? R : L; k.x = D.x - X; k.y = D.y; k.z = 0.5; const a = k === R ? L : R; a.y = 0.66; a.z = 0.3; }
    if (s === 'dans') {
      const st = this.dansStijl, rechts = Math.floor(tb / 2) % 2 === 0;
      if (st === 0) { const o = rechts ? R : L, a = rechts ? L : R, k = rechts ? 1 : -1; o.x = k * (0.55 + 0.08 * hp); o.y = 0.98 + 0.16 * hp; o.z = 0.16; a.x = -k * 0.3; a.y = 0.58; a.z = 0.3; hL = hR = [-0.4, 0, 0.3]; }
      if (st === 1) { L.x = -0.5; R.x = 0.5; L.y = 0.78 + 0.14 * sw; R.y = 0.78 - 0.14 * sw; L.z = R.z = 0.28; hL = hR = [-0.4, 0, 0.3]; }
      if (st === 2) { L.x = -0.34 + sw * 0.14; R.x = 0.34 + sw * 0.14; L.y = R.y = 0.68 + hp * 0.05; L.z = 0.3 + sw * 0.08; R.z = 0.3 - sw * 0.08; }
      if (st === 3) { const e = this.klapE; beide(0.11 + (1 - e) * 0.2, 0.84 + e * 0.1, 0.4); }
    }
    for (const [k, p, h] of [['L', L, hL], ['R', R, hR]] as const) this.arm(k, v3(z(k + 'x', p.x, 15), z(k + 'y', p.y + sin(t * 2.1) * 0.006, 15), z(k + 'z', p.z, 15)), [z(k + 'a', h[0], 12), z(k + 'b', h[1], 12), z(k + 'c', h[2], 20)]);

    /* tail */
    const wild = s === 'schrik' || s === 'kietel' ? 3 : s === 'praat' ? 1.7 : 1, fase = this.v.fase = (this.v.fase ?? 0) + dt * 1.6 * wild, groot = s === 'schrik' ? 1.5 : 1;
    for (let i = 0; i < 5; i++) { const b = B['staart' + i]; b.rotation.set(sin(fase * 0.7 - i * 0.6) * 0.07, 0, sin(fase - i * 0.75) * (0.035 + i * 0.05) * groot); b.scale.setScalar(i === 0 ? z('pluis', s === 'schrik' ? 1.22 : 1, 14) : 1); }

    /* food and drink */
    const S = this.spul, drinkt = DRINKEN.includes(this.hap);
    for (const [n, o] of Object.entries(S.hapjes)) o.visible = n === this.hap && ((s === 'eet' && d < 0.8) || (s === 'drink' && d < 2.15));
    const hap = S.hapjes[this.hap], mondPlek = this.punt('kop', 0, 0.17, 0.52);
    if (hap.visible && !drinkt) { const g = min(1, d / 0.76); hap.position.set(0.85 * (1 - g) + mondPlek.x * g, 0.35 * (1 - g) + mondPlek.y * g + sin(g * Math.PI) * 0.5, 1.25 - 0.72 * g); hap.rotation.set(0.25 * (1 - g), -0.5 * g, -0.5 + 0.7 * g); hap.scale.setScalar(1.15 - g * 0.72); }
    if (hap.visible && drinkt) {
      const g = min(1, d / 0.4), w = d > 2 ? max(0, 1 - (d - 2) / 0.15) : 1, kip = this.hap === 'drankje' ? 0.5 : 0.12;
      hap.position.set(0.7 * (1 - g) + 0.03 * g, 0.4 * (1 - g) + (mondPlek.y - 0.2) * g, 1.2 * (1 - g) + 0.63 * g); hap.rotation.set(-g * kip * (1 + sin(d * 9) * 0.06), 0, 0.06); hap.scale.setScalar((1.1 - 0.2 * g) * w);
    }

    /* brush: follows the finger, or waits beside her and shows how */
    const G = this.sg, hulp = { borstel: S.borstel, spons: G.spons, douche: G.douche, fohn: G.fohn }[this.hulp]; for (const o of [S.borstel, G.spons, G.douche, G.fohn]) o.visible = this.metBorstel && o === hulp;
    if (this.metBorstel) {
      let bx = 0.42 + sin(t * 1.6) * 0.1, by = 1.55 - ((t * 0.55) % 1) * 0.45;
      if (this.borstelDoel) { const r = this.host.getBoundingClientRect(); this.straal.setFromCamera(new Vector2((this.borstelDoel[0] - r.left) / r.width * 2 - 1, 1 - (this.borstelDoel[1] - r.top) / r.height * 2), this.cam); const q = this.straal.ray.at((0.68 - CAM.z) / this.straal.ray.direction.z, new Vector3()); bx = q.x; by = q.y; }
      const ox = this.v.bx ?? bx; hulp.position.set(z('bx', bx, 26), z('by', by, 26), z('bz', 0.64, 12)); hulp.rotation.set(0.12, 0, z('br', max(-0.7, min(0.7, (ox - bx) * 4)) + 0.5, 10));
      if (this.hulp === 'douche') { hulp.position.y += 0.3; hulp.rotation.z = -0.1; if (this.borstelDoel) for (let i = 0; i < 2; i++) G.druppels.maak(hulp.position.clone().add(v3((Math.random() - 0.5) * 0.2, -0.05, (Math.random() - 0.5) * 0.12)), v3((Math.random() - 0.5) * 0.3, -1.8, -0.1), 0.5, 0.7 + Math.random() * 0.8); }
      if (this.hulp === 'fohn') { hulp.position.x += 0.34; hulp.position.z += 0.1; hulp.rotation.z = -0.12; if (this.borstelDoel) this.wind.x -= 0.5 * sin(t * 30) * 0.25 + 0.16; }
      if (this.hulp === 'spons' && this.borstelDoel && Math.random() < 0.3) G.bellen.maak(hulp.position.clone().add(v3((Math.random() - 0.5) * 0.3, 0.05, 0.05)), v3((Math.random() - 0.5) * 0.35, 0.25, 0.1), 1.6 + Math.random(), 0.4 + Math.random() * 0.8);
    }
    if (!this.klitWeg) for (const k of this.klit) { const a = k.b.array as Float32Array; if (a[0] < 0) continue; let top = 0; for (let i = 0; i < a.length; i++) { a[i] = a[i] < 0.004 ? 0 : a[i] * exp(-dt * 5); top = max(top, a[i]); } k.b.needsUpdate = true; if (!top) this.klitWeg = 2; }
    this.bont.uniforms.uGlans.value = z('glans', s === 'trots' ? 1 : 0, 3);

    /* bath, bed, rooms and light */
    if (this.badDoel) { let ver = 0; const q = 1 - exp(-dt * 4); for (const k of this.klit) { const a = k.bad.array as Float32Array; for (let i = 0; i < a.length; i++) { const e = this.badDoel[i % 3] - a[i]; a[i] += e * q; ver = max(ver, abs(e)); } k.bad.needsUpdate = true; } if (ver < 0.01) { this.vul(...this.badDoel); this.badDoel = null; } }
    this.bont.uniforms.uPluis.value = z('haarpluis', this.pluis * 0.75, 2.5);
    if (this.inBad) { G.eendje.position.y = 0.775 + sin(t * 1.7) * 0.012; G.eendje.rotation.set(sin(t * 1.3) * 0.08, sin(t * 0.4) * 0.6, sin(t * 1.9) * 0.08); if (Math.random() < dt * 1.2) G.bellen.maak(v3((Math.random() - 0.5) * 1.3, 0.8, (Math.random() - 0.3) * 0.5), v3((Math.random() - 0.5) * 0.1, 0.12, 0), 2.6, 0.4 + Math.random() * 0.8); }
    if (this.isKamer === 'sneeuw') for (let i = 0; i < 2; i++) if (Math.random() < dt * 11) G.vlokken.maak(v3((Math.random() - 0.5) * 4.4, 2.9, Math.random() * 2.4 - 1.2), v3((Math.random() - 0.5) * 0.2, -0.42 - Math.random() * 0.2, 0), 7, 0.6 + Math.random());
    G.druppels.stap(dt); G.bellen.stap(dt); G.vlokken.stap(dt);
    const dk = z('donker', this.donker, 3), dc = z('disco', this.feestlicht ? 1 : 0, 3), fl = z('flits', 1, 5), am = this.achter.material as MeshBasicMaterial, K = { kamer: [1, 1, 1], tuin: [1.02, 1.03, 0.98], strand: [1.06, 1.03, 0.98], sneeuw: [0.95, 1, 1.1], slaapkamer: [1, 0.9, 0.86] }[this.isKamer];
    const pc = (o: number) => 1 - dc * (0.34 - 0.3 * max(0, sin(tb * Math.PI / 2 + o))), rr = z('kr', K[0], 4) * (1 - dk * 0.62) * pc(0), gg = z('kg', K[1], 4) * (1 - dk * 0.52) * pc(2.1), bb = z('kb', K[2], 4) * (1 - dk * 0.22) * pc(4.2);
    am.color.setRGB(fl * (1 - dk * 0.8) * pc(0) * (1 - dc * 0.25), fl * (1 - dk * 0.74) * pc(2.1) * (1 - dc * 0.25), fl * (1 - dk * 0.5) * pc(4.2) * (1 - dc * 0.25));
    (this.bont.uniforms.uLicht.value as Color).setRGB(rr, gg, bb); this.gl.toneMappingExposure = 1.02 * (1 - dk * 0.42); this.lampen[0].color.setRGB(rr, 0.72 * gg, 0.43 * bb); this.lampen[2].color.setRGB(rr, 0.87 * gg, 0.74 * bb); this.lampen[1].intensity = 0.55 * (1 - dk * 0.3);
    G.discobol.visible = dc > 0.02; G.discobol.position.set(-0.52, 2.06 + (1 - dc) * 0.9, 0.1); G.discobol.rotation.y = t * 1.2;
    G.zangmic.visible = s === 'zing'; if (G.zangmic.visible) { G.zangmic.position.set(0.05, 1.1, 0.66); G.zangmic.rotation.set(-0.35, 0, 0.42); }
    const vl = s === 'dans' || s === 'trots' ? 9 : 2.4; this.v.vl = (this.v.vl ?? 0) + dt * vl; G.vleugel.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * (0.25 + 0.3 * sin(this.v.vl)); });
    if (G.prijzen.cape.o.visible) { const P = G.capeDoek.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const u = (i % 25) / 24 - 0.5, q = Math.floor(i / 25) / 20; P.setXYZ(i, u * (0.52 + q * 0.95), 1.0 - q * 0.86 + abs(u) * 0.04, -0.26 - q * 0.2 + 0.05 * q * sin(u * 17 + t * 2.1) + 0.05 * q * sin(t * 1.6 + q * 4) + (0.25 - u * u) * 0.1 * (1 - q)); } P.needsUpdate = true; G.capeDoek.geometry.computeVertexNormals(); }

    /* ball of wool and the little light */
    if (G.wolbol.visible) {
      const vp = this.bolP, oud = vp.clone(), bt = this.v.bolT = (this.v.bolT ?? 0) + dt;
      if (this.bolVast) { const a = this.punt('handL', 0, -0.06, 0.05), b = this.punt('handR', 0, -0.06, 0.05); vp.lerp(a.add(b).multiplyScalar(0.5).add(v3(0, 0.02, 0.06)), 1 - exp(-dt * 18)); }
      else if (this.bolDoel) { const g = min(1, bt / 0.75), e = 1 - (1 - g) ** 2; vp.lerpVectors(this.bolRol, this.bolDoel, e); vp.y = this.bolRol.y * (1 - e) + 0.145 * e + abs(sin(g * Math.PI * 2.5)) * 0.3 * (1 - g); }
      const dx = vp.x - oud.x, dz = vp.z - oud.z; G.wolbol.position.copy(vp); G.wolbol.rotateOnWorldAxis(v3(1, 0, 0), dz / 0.145); G.wolbol.rotateOnWorldAxis(v3(0, 0, 1), -dx / 0.145);
      if (s === 'loer' || s === 'rust') { this.blik = [max(-1, min(1, (vp.x - X) * 1.3)), -0.9]; this.volgendeBlik = t + 0.2; }
    }
    G.lichtje.visible = !!this.dotDoel; if (this.dotDoel) { this.dot.lerp(this.dotDoel, 1 - exp(-dt * 20)); G.lichtje.position.copy(this.dot); G.lichtje.position.z += 0.25; G.lichtje.scale.setScalar(1 + sin(t * 9) * 0.08); this.blik = [max(-1, min(1, this.dot.x * 1.6)), max(-1, min(1, (this.dot.y - 1.4) * 1.3))]; this.volgendeBlik = t + 0.3; const a = this.punt(this.dot.x > X ? 'handR' : 'handL', 0, -0.05); this.dotBij = Math.hypot(a.x - this.dot.x, a.y - this.dot.y) < 0.17 ? this.dotBij + dt : 0; } else this.dotBij = 0;

    /* the mouse */
    const mz = z('muis', this.muisAan ? 1 : 0, 6); G.muis.visible = mz > 0.02; if (G.muis.visible) {
      const e = t - this.muisHop, h = e < 0.5 ? sin(e / 0.5 * Math.PI) * 0.22 : 0, dans = s === 'dans' ? hp * 0.06 : 0; G.muis.position.y = 0.03 + h + dans; G.muis.scale.setScalar(mz); G.muis.rotation.z = s === 'dans' ? sw * 0.12 : sin(t * 1.3) * 0.02; const o = z('muismond', this.muisPraat, 28);
      G.muisKop.rotation.set(-o * 0.12 + sin(t * 1.1) * 0.02, sin(t * 0.6) * 0.14 + (this.muisPraat ? sin(t * 5) * 0.08 : 0.1), sin(t * 2.3) * 0.05); G.muisMond.scale.set(1 - o * 0.25, 0.1 + o * 0.95, 0.6); const kn = (t * 0.37) % 1 > 0.965 ? 0.1 : 1; for (const q of G.muisOgen) q.scale.y = 1.2 * kn;
    }
    /* the present */
    G.cadeau.visible = this.cadeauT >= 0; if (G.cadeau.visible) { const e = t - this.cadeauT, o = this.openT >= 0 ? t - this.openT : -1, val = max(0, 1 - e / 0.5); G.cadeau.position.y = 0.03 + val * val * 1.6 + (o < 0 ? max(0, sin(t * 3)) ** 6 * 0.07 : 0); G.cadeau.rotation.set(0, -0.35 + (o < 0 ? sin(t * 22) * 0.05 * max(0, sin(t * 3)) : 0), 0); G.deksel.position.set(o > 0 ? o * 0.5 : 0, 0.31 + (o > 0 ? o * 2.2 - o * o * 2.4 : 0), 0); G.deksel.rotation.z = o > 0 ? -o * 4 : 0; G.cadeau.scale.setScalar(o > 0.9 ? max(0.001, 1 - (o - 0.9) * 3) : 1); if (s === 'rust') this.blik = [0.8, -0.8]; }

    /* doctor */
    S.thermometer.visible = s === 'meet'; this.kwik = s === 'meet' ? min(1, max(0, (d - 0.5) / 1.3)) * (this.koorts ? 0.95 : 0.5) : 0; S.kwik.scale.y = max(0.05, this.kwik);
    S.zakdoek.visible = s === 'snuit'; if (S.zakdoek.visible) {
      const P = S.doek.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, sin(x * 24 + d * 14) * 0.012 + sin(y * 20 - d * 11) * 0.012 - (x * x + y * y) * 1.6); } P.needsUpdate = true; S.doek.geometry.computeVertexNormals();
      const n = this.punt('kop', 0, 0.27, 0.62), g = min(1, d / 0.25), weg = d > 1.25 ? (d - 1.25) * 2.5 : 0; S.zakdoek.position.set(n.x + sin(d * 15) * 0.035 + (1 - g) * 0.7 + weg, n.y - 0.02 - (1 - g) * 0.5 - weg * 0.5, n.z + 0.05); S.zakdoek.rotation.z = sin(d * 15) * 0.15;
      if (d > 0.7) this.loop = 0;
    }
    S.snot.scale.setScalar(z('snot', this.loop, 9)); S.snot.visible = S.snot.scale.x > 0.03; for (const [i, o] of S.snot.children.entries()) o.scale.y = 1.7 + sin(t * 1.8 + i) * 0.45;
    S.tube.visible = s === 'smeer'; if (S.tube.visible) { const k = d > 0.65 ? (d - 0.65) * 3 : max(0, 1 - d * 5); S.tube.position.copy(this.waar).add(v3(0.1 + sin(d * 18) * 0.03 + k * 0.5, 0.17 - k * 0.1, 0.16)); S.tube.rotation.set(0.5, 0, -0.55 + sin(d * 18) * 0.1); S.tube.scale.setScalar(0.9); }
    for (const k of this.klodders) { const e = t - k.t; k.o.visible = e > 0.15 && e < 2.2; if (k.o.visible) { const g = min(1, (e - 0.15) * 3) * (e > 1.4 ? max(0, 1 - (e - 1.4) / 0.8) : 1); k.o.scale.set(g * (1 + sin(e * 14) * 0.08), g, 0.25 * g + 0.01); } }
    for (const k of this.krassen) { const e = t - k.t; if (e < 1) { k.pleister.visible = true; k.pleister.scale.setScalar(e < 0.25 ? 2.2 - e * 4.8 : 1 + max(0, 0.45 - e) * 0.3); if (e > 0.25) k.kras.visible = false; } }
    const rd = this.bont.uniforms.uRood.value as number[]; rd[0] = rd[1] = z('krt', this.koorts * 0.5, 3); this.jeuk.forEach((v, i) => { rd[i + 2] = z('jk' + i, v * (0.85 + sin(t * 3 + i) * 0.12), 4); });
    this.bont.uniforms.uBleek.value = zk * 0.4;
    for (const [n, i] of [['uA', 0], ['uB', 1], ['uR', 2]] as const) this.trui.kleuren[n].value.lerp(TRUIEN[this.truiNr][i], 1 - exp(-dt * 7));

    /* hairs lag behind the movement */
    const nu = B.kop.getWorldPosition(new Vector3()); nu.x += sin(kant) * 0.5; if (dt > 0) this.wind.lerp(this.vorigeKop.sub(nu).multiplyScalar(0.28 / max(dt, 0.008)).clampLength(0, 0.5), 1 - exp(-dt * 9)); this.vorigeKop.copy(nu);
    (this.bont.uniforms.uWind.value as Vector3).copy(this.wind); this.bont.uniforms.uTijd.value = t;
    this.pas(dt); this.gl.render(this.scene, this.cam);

    this.meet();
  }
  /** Too slow? Fewer hairs and a coarser picture. When that does not help (a phone that saves power shows 30 pictures a second anyway), back to beautiful. */
  private meet() {
    const nu = performance.now(), d = nu - this.vorigNu; this.vorigNu = nu;
    if (this.vast || d > 400) return;
    if (++this.beelden <= 20) { this.som = 0; return; }        // the first pictures after a change are always slow
    this.som += d;
    if (this.beelden < 80) return;
    const gem = this.som / 60; this.beelden = 0;
    if (this.trap && gem > this.vorigGem * 0.9) { this.vast = true; this.trap = this.goed; }
    else if (gem < 25 || this.trap === LAGEN.length - 1) { this.vast = gem < 25 && this.trap > 0; return; }
    else { this.goed = this.trap && gem < this.vorigGem * 0.9 ? this.trap : 0; this.vorigGem = gem; this.trap++; }
    this.zetLagen(LAGEN[this.trap]);
  }
  private vorigNu = 0; private som = 0; private vorigGem = 0; private goed = 0; private vast = false;
  private zetLagen(n: number) { this.bont.uniforms.uLagen.value = n; for (const l of this.lagen) l.g.instanceCount = n; }
  private opScherm(p: Vector3): [number, number] { const r = this.host.getBoundingClientRect(), q = p.project(this.cam); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }
  private punt(n: string, x = 0, y = 0, zz = 0) { const b = this.m.bot[n] as Bone; b.updateWorldMatrix(true, false); return b.localToWorld(v3(x, y, zz)); }
  plek(s: Raak) { return this.opScherm(s === 'kop' ? this.punt('kop', 0, 0.55, 0.3) : s === 'staart' ? this.punt('staart3') : s === 'poot' ? this.punt('handR') : this.punt('romp', 0, 0.2, 0.3)); }
  raakMuis(x: number, y: number) { if (!this.muisAan) return false; const [a, b] = this.opScherm(this.sg.muis.getWorldPosition(new Vector3()).add(v3(0, 0.33, 0))); return Math.hypot(a - x, b - y) < 0.3 * this.schaal; }
  raak(x: number, y: number): Raak | null {
    const r = this.host.getBoundingClientRect(); this.straal.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam);
    const bij = (p: Vector3, a: number) => this.straal.ray.distanceToPoint(p) < a;
    for (const k of ['L', 'R'] as const) if (bij(this.punt('hand' + k, k === 'L' ? -0.03 : 0.03, -0.05), 0.15)) return 'poot';
    if (bij(this.punt('kop', 0, 0.38, 0.05), 0.56) || bij(this.punt('oorL', -0.06, 0.16), 0.2) || bij(this.punt('oorR', 0.06, 0.16), 0.2)) return 'kop';
    if (bij(this.punt('borst', 0, 0, 0), 0.36) || bij(v3(0, 0.3, 0), 0.38)) return 'buik';
    for (let i = 1; i < 5; i++) if (bij(this.punt('staart' + i), 0.16)) return 'staart';
    return null;
  }
  sluit() { for (const t of this.kamers.values()) t.dispose(); this.scene.traverse(o => { const q = o as Mesh; q.geometry?.dispose(); for (const a of [q.material].flat()) a?.dispose(); }); this.gl.dispose(); this.gl.forceContextLoss(); this.gl.domElement.remove(); }
}
