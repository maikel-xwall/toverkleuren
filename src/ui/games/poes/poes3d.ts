// Noedel in 3D: made in Blender (tools/poes3d), moved here. The room behind her is a picture from Blender with the same camera.
import {
  AmbientLight, Bone, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, DirectionalLight, Group, InstancedBufferAttribute, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, Scene, ShadowMaterial, SkinnedMesh, SphereGeometry, SRGBColorSpace, TextureLoader, TubeGeometry, Vector2, Vector3, WebGLRenderer,
  type Material, type ShaderMaterial
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Poes, Raak, Stand } from './figuur';
import { laadModel, type Model } from './model';
import { gelaagd, oogbol, trui, vacht, ZON } from './stof';

const CAM = new Vector3(0, 1.25, 6.4), KAMER = { b: 6.2, laag: -1.05, hoog: 2.95 };   // the same as in tools/poes3d/kamer.py
const OOG = new Vector3(0.2, 1.475, 0.315), OOGR = 0.168, LAGEN = [18, 14, 11, 8], SCHERP = [2, 1.6, 1.3, 1];
const { sin, abs, max, min, exp } = Math;
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

export async function maakPoes3D(host: HTMLElement): Promise<Poes3D> {
  const doek = document.createElement('canvas'); doek.className = 'poes-doek'; doek.setAttribute('aria-label', 'Noedel de poes');
  const gl = new WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });   // throws without WebGL
  try {
    const [model, kamer] = await Promise.all([laadModel('spel/poes/noedel.bin'), new TextureLoader().loadAsync('spel/poes/kamer.webp')]);
    kamer.colorSpace = SRGBColorSpace;
    const p = new Poes3D(gl, host, model, kamer);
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
  private tong: Mesh; private tanden: Mesh[] = []; private vis = new Group(); private vlek: Mesh; private kop: SkinnedMesh;
  private trap = 0; private beelden = 0; private maat = ''; private straal = new Raycaster();
  private vorigeKop = new Vector3(); private wind = new Vector3();
  private verloren = false;

  constructor(private gl: WebGLRenderer, private host: HTMLElement, private m: Model, kamer: CanvasTexture | import('three').Texture) {
    gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
    gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); this.verloren = true; });
    gl.domElement.addEventListener('webglcontextrestored', () => { this.verloren = false; });
    const pm = new PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
    const { scene, poes } = this; scene.add(poes);
    this.cam.position.copy(CAM);

    const f = (CAM.z + 3.5) / CAM.z, achter = new Mesh(new PlaneGeometry(KAMER.b * f, (KAMER.hoog - KAMER.laag) * f), new MeshBasicMaterial({ map: kamer, toneMapped: false, depthWrite: false }));
    achter.position.set(0, CAM.y + ((KAMER.hoog + KAMER.laag) / 2 - CAM.y) * f, -3.5); achter.renderOrder = -10; scene.add(achter);

    const zon = new DirectionalLight('#ffdcae', 3.1); zon.position.copy(ZON).multiplyScalar(6).add(v3(0, 1, 0)); zon.target.position.set(0, 0.9, 0);
    zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); zon.shadow.radius = 5; zon.shadow.bias = -0.002; zon.shadow.normalBias = 0.03;
    Object.assign(zon.shadow.camera, { left: -1.5, right: 1.5, top: 1.6, bottom: -1.4, near: 1, far: 11 });
    const vul = new DirectionalLight('#cfe2ff', 0.55); vul.position.set(4, 1.5, 2.5);
    scene.add(zon, zon.target, vul, new AmbientLight('#ffeedd', 0.55));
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
    for (const d of ['lijf', 'staart', 'kop'] as const) {
      const o = huid(bontLaag(m.geo[d]), this.bont); o.renderOrder = d === 'kop' ? 3 : 1;
      const s = huid(m.geo[d], stil); s.castShadow = true;
      if (d === 'kop') kop = o;
    }
    this.kop = kop;
    const t = huid(m.geo.trui, trui(env)); t.castShadow = t.receiveShadow = true;

    /* everything that sits on her head; positions are those of the resting pose */
    const aanKop = new Group(); aanKop.position.copy(m.rust.kop).negate(); m.bot.kop.add(aanKop);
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

    /* a fish to eat */
    const schub = new MeshStandardMaterial({ color: '#4aa3dd', roughness: 0.25, metalness: 0.25, envMap: env }), vin = new MeshStandardMaterial({ color: '#f2b04a', roughness: 0.4, envMap: env });
    const lijf = new Mesh(new SphereGeometry(0.15, 32, 20), schub); lijf.scale.set(1.25, 0.8, 0.5); const st = new Mesh(new ConeGeometry(0.12, 0.17, 24), vin); st.scale.z = 0.25; st.rotation.z = -Math.PI / 2; st.position.x = 0.23;
    const rug = new Mesh(new ConeGeometry(0.07, 0.12, 20), vin); rug.scale.z = 0.3; rug.position.set(0.02, 0.14, 0); this.vis.add(lijf, st, rug);
    for (const k of [-1, 1]) { const w = new Mesh(new SphereGeometry(0.028, 16, 12), tand), p = new Mesh(new SphereGeometry(0.017, 12, 10), new MeshStandardMaterial({ color: '#111', roughness: 0.1 })); w.position.set(-0.11, 0.03, k * 0.06); p.position.set(-0.118, 0.03, k * 0.077); this.vis.add(w, p); }
    this.vis.visible = false; scene.add(this.vis);
  }

  zet(s: Stand, t: number) { if (this.stand !== s) { this.stand = s; this.sinds = t; } }
  kijkNaar(x: number, y: number, t: number) { const [a, b] = this.plek('kop'), d = this.host.clientHeight * 0.3; this.blik = [max(-1, min(1, (x - a) / d)), max(-1, min(1, (b - y) / d))]; this.volgendeBlik = t + 1.5; }
  private zacht(n: string, doel: number, dt: number, snel = 9) { const a = this.v[n] ?? doel; return this.v[n] = a + (doel - a) * (1 - exp(-dt * snel)); }

  /** Same camera for every screen; only the cut-out changes, so that she fits between the buttons. */
  private pas() {
    const W = this.host.clientWidth, H = this.host.clientHeight, liggend = W > H, sleutel = `${W}x${H}@${this.trap}`;
    if (!W || !H || sleutel === this.maat) return; this.maat = sleutel;
    this.gl.setPixelRatio(min(devicePixelRatio || 1, SCHERP[this.trap])); this.gl.setSize(W, H, false);
    const top = liggend ? 4 : 78, hoogte = H - (liggend ? 14 : 78 + 138);
    const s = max(hoogte / 2.36, W / (KAMER.b - 0.02), H / (KAMER.hoog - KAMER.laag - 0.02));     // pixels per metre at her place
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
    this.mond += (open - this.mond) * (1 - exp(-dt * 28)); this.ronding += (rond - this.ronding) * (1 - exp(-dt * 13));
    const m = this.mond, lach = z('lach', s === 'kietel' || s === 'zwaai' || s === 'aai' ? 1 : s === 'eet' && d > 0.75 ? 0.9 : s === 'praat' ? 0.45 : s === 'schrik' ? 0 : 0.6, 10);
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
    const snel = s === 'kietel' ? 40 : 11; kant = z('kant', kant, snel); knik = z('knik', knik, 15); draai = z('draai', draai, 9);
    B.kop.rotation.set(knik * 0.85 - ky * 0.13, draai, -kant * 0.9, 'YXZ');
    const adem = sin(t * 2.1) * 0.012, druk = s === 'schrik' && d > 0.45 && d < 0.75 ? -0.05 * sin((d - 0.45) / 0.3 * Math.PI) : 0;
    B.romp.rotation.set(0, draai * 0.12, -kant * 0.12 + sin(t * 1.05) * 0.008); B.borst.rotation.set(knik * 0.15, draai * 0.25, -kant * 0.16); B.borst.scale.set(1 + adem, 1 + adem * 0.6, 1 + adem * 1.6); B.kop.scale.set(1 / (1 + adem), 1 / (1 + adem * 0.6), 1 / (1 + adem * 1.6));
    this.poes.position.set(schud, hop, 0); this.poes.scale.set(1 - druk * 0.6, 1 + druk, 1 - druk * 0.6);
    (this.vlek.material as MeshBasicMaterial).opacity = 1 - hop * 3; this.vlek.scale.setScalar(1 + hop);

    /* ears */
    const spits = z('spits', s === 'luister' ? 1 : s === 'aai' ? -1.3 : s === 'schrik' ? 1.4 : 0, 12), tril = s === 'luister' ? sin(t * 24) * min(0.07, niveau) : 0, tik = sin(t * 0.7) > 0.985 ? sin(t * 40) * 0.13 : 0, tik2 = sin(t * 0.53 + 2) > 0.985 ? sin(t * 40) * 0.13 : 0;
    B.oorL.rotation.set(spits > 0 ? 0.1 * spits : 0.12 * -spits * -1, 0.15 * min(0, -spits), -spits * 0.13 + tril + tik + (spits < 0 ? -spits * 0.22 : 0)); B.oorR.rotation.set(spits > 0 ? 0.1 * spits : -0.12 * -spits, -0.15 * min(0, -spits), spits * 0.13 + tril - tik2 - (spits < 0 ? -spits * 0.22 : 0));

    /* eyes */
    if (t > this.knip + 0.17) this.knip = t + 1.6 + Math.random() * 3.5;
    const dicht = t > this.knip ? sin((t - this.knip) / 0.17 * Math.PI) : 0, blij = s === 'aai' || s === 'kietel' || (s === 'eet' && d > 0.8);
    const wijd = z('wijd', s === 'schrik' ? 1 : s === 'luister' ? 0.55 : s === 'praat' ? 0.25 + m * 0.3 : 0.15, 16), lk = z('blij', blij ? 1 : 0, 18);
    this.pupil.value = z('pupil', s === 'luister' || s === 'eet' ? 0.95 : s === 'schrik' ? 0.15 : 0.62, 10);
    for (const o of this.ogen) {
      o.bol.rotation.set(-ky * 0.3, kx * 0.38, 0);
      let b = -0.72 - wijd * 0.3 - ky * 0.16, l = 0.86 + wijd * 0.12 - lach * 0.1;            // the edge of each lid, as an angle from the middle
      b += (0.12 - b) * dicht; l += (0.14 - l) * dicht; b += (-0.32 - b) * lk; l += (-0.44 - l) * lk;
      o.boven.rotation.x = b; o.onder.rotation.x = l;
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
    for (const [k, p, h] of [['L', L, hL], ['R', R, hR]] as const) this.arm(k, v3(z(k + 'x', p.x, 15), z(k + 'y', p.y + sin(t * 2.1) * 0.006, 15), z(k + 'z', p.z, 15)), [z(k + 'a', h[0], 12), z(k + 'b', h[1], 12), z(k + 'c', h[2], 20)]);

    /* tail */
    const wild = s === 'schrik' || s === 'kietel' ? 3 : s === 'praat' ? 1.7 : 1, fase = this.v.fase = (this.v.fase ?? 0) + dt * 1.6 * wild, groot = s === 'schrik' ? 1.5 : 1;
    for (let i = 0; i < 5; i++) { const b = B['staart' + i]; b.rotation.set(sin(fase * 0.7 - i * 0.6) * 0.07, 0, sin(fase - i * 0.75) * (0.035 + i * 0.05) * groot); b.scale.setScalar(i === 0 ? z('pluis', s === 'schrik' ? 1.22 : 1, 14) : 1); }

    /* fish */
    this.vis.visible = s === 'eet' && d < 0.8;
    if (this.vis.visible) { const g = min(1, d / 0.76); this.vis.position.set(0.85 - 0.85 * g, 0.35 + 0.72 * g + sin(g * Math.PI) * 0.5, 1.25 - 0.72 * g); this.vis.rotation.set(0, -0.5 * g, -0.5 + 0.7 * g); this.vis.scale.setScalar(1.15 - g * 0.72); }

    /* hairs lag behind the movement */
    const nu = B.kop.getWorldPosition(new Vector3()); nu.x += sin(kant) * 0.5; if (dt > 0) this.wind.lerp(this.vorigeKop.sub(nu).multiplyScalar(0.28 / max(dt, 0.008)).clampLength(0, 0.5), 1 - exp(-dt * 9)); this.vorigeKop.copy(nu);
    (this.bont.uniforms.uWind.value as Vector3).copy(this.wind); this.bont.uniforms.uTijd.value = t;
    this.pas(); this.gl.render(this.scene, this.cam);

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
  raak(x: number, y: number): Raak | null {
    const r = this.host.getBoundingClientRect(); this.straal.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam);
    const bij = (p: Vector3, a: number) => this.straal.ray.distanceToPoint(p) < a;
    for (const k of ['L', 'R'] as const) if (bij(this.punt('hand' + k, k === 'L' ? -0.03 : 0.03, -0.05), 0.15)) return 'poot';
    if (bij(this.punt('kop', 0, 0.38, 0.05), 0.56) || bij(this.punt('oorL', -0.06, 0.16), 0.2) || bij(this.punt('oorR', 0.06, 0.16), 0.2)) return 'kop';
    if (bij(this.punt('borst', 0, 0, 0), 0.36) || bij(v3(0, 0.3, 0), 0.38)) return 'buik';
    for (let i = 1; i < 5; i++) if (bij(this.punt('staart' + i), 0.16)) return 'staart';
    return null;
  }
  sluit() { this.scene.traverse(o => { const q = o as Mesh; q.geometry?.dispose(); for (const a of [q.material].flat()) a?.dispose(); }); this.gl.dispose(); this.gl.forceContextLoss(); this.gl.domElement.remove(); }
}
