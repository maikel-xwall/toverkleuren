// Minoes, the talking cat: a calico cat in a striped jumper, drawn and moved in code (one SVG with her living room around it).
const INK = '#2b2233', VACHT = '#fff4e2', KARAMEL = '#eda55d', BRUIN = '#6a4a42', ROZE = '#ff9db0', TRUI = '#2f9c95', BAND = '#ffd866';
const L = `stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;

const KOP = 'M400 152 C520 152 628 212 638 342 C646 462 540 530 400 530 C260 530 154 462 162 342 C172 212 280 152 400 152Z';
const LIJF = 'M286 520 C246 610 228 760 252 838 C262 884 320 896 400 896 C480 896 538 884 548 838 C572 760 554 610 514 520Z';

const kamer = `
  <rect x="-3000" y="-3000" width="7000" height="3800" fill="#f9dcbf"/>
  <g fill="#f4cfaa">${Array.from({ length: 31 }, (_, i) => `<rect x="${-2100 + i * 160}" y="-3000" width="58" height="3800"/>`).join('')}</g>
  <rect x="-3000" y="792" width="7000" height="3000" fill="#c98d5c"/>
  <g stroke="#b57a4b" stroke-width="7">${[880, 985, 1110, 1260, 1440].map(y => `<path d="M-3000 ${y} H4000"/>`).join('')}</g>
  <rect x="-3000" y="756" width="7000" height="42" fill="#fff6ea" stroke="${INK}" stroke-width="7"/>
  <!-- left and right of her (phone on its side): window and plant -->
  <g ${L}>
    <rect x="-690" y="60" width="440" height="500" rx="16" fill="#fff6ea"/><rect x="-656" y="94" width="372" height="432" fill="#a9def2"/>
    <path d="M-656 430 Q-560 350 -470 410 Q-370 340 -284 420 V526 H-656Z" fill="#8fce8a"/><circle cx="-365" cy="180" r="42" fill="#ffd866"/>
    <path d="M-600 230 q10 -44 54 -34 q30 -36 62 4 q40 0 34 36 Z" fill="#fff"/>
    <path d="M-470 94 V526 M-656 300 H-284" stroke-width="16"/><path d="M-470 94 V526 M-656 300 H-284" stroke="#fff6ea" stroke-width="5"/>
    <path d="M-720 560 H-220 V596 H-720Z" fill="#fff6ea"/>
    <path d="M1130 690 C1040 600 1010 480 1040 380 C1110 440 1150 560 1144 690 M1140 690 C1130 560 1150 400 1210 310 C1260 430 1230 580 1160 690 M1160 690 C1190 590 1260 500 1340 470 C1350 570 1270 650 1176 700" fill="#5fae6b"/>
    <path d="M1050 690 H1250 L1222 880 H1078Z" fill="#e8795a"/><path d="M1036 680 H1264 V726 H1036Z" fill="#f08e70"/>
  </g>
  <g><ellipse cx="400" cy="900" rx="470" ry="92" fill="${INK}"/><ellipse cx="400" cy="895" rx="461" ry="84" fill="#ff8fa3"/><ellipse cx="400" cy="894" rx="380" ry="64" fill="#ffe3d6"/><ellipse cx="400" cy="893" rx="300" ry="46" fill="#ffb8c2"/></g>`;

const oog = (x: number) => `<g id="oog${x}" transform="translate(${x} 338)"><g class="bol">
  <ellipse rx="53" ry="60" fill="#fff" ${L}/><g class="kijk"><ellipse rx="37" ry="43" fill="#7bb661"/><ellipse class="pupil" rx="21" ry="33" fill="${INK}"/><circle cx="-12" cy="-17" r="11" fill="#fff"/><circle cx="13" cy="15" r="5.5" fill="#fff"/></g></g>
  <path class="lach" d="M-46 12 Q0 -46 46 12" fill="none" ${L} style="display:none"/></g>`;

const oor = (kant: number) => `<g class="oor${kant < 0 ? 'L' : 'R'}"><path d="M${400 + kant * 205} 262 C${400 + kant * 232} 180 ${400 + kant * 232} 110 ${400 + kant * 208} 66 C${400 + kant * 150} 84 ${400 + kant * 92} 124 ${400 + kant * 56} 176Z" fill="${kant < 0 ? BRUIN : KARAMEL}" ${L}/>
  <path d="M${400 + kant * 186} 218 C${400 + kant * 204} 170 ${400 + kant * 204} 136 ${400 + kant * 194} 110 C${400 + kant * 160} 124 ${400 + kant * 128} 148 ${400 + kant * 108} 178Z" fill="${ROZE}"/></g>`;

export const TEKENING = `<svg class="poes-svg" viewBox="0 0 800 1000" aria-label="Minoes de poes">
  <defs><clipPath id="poes-kop"><path d="${KOP}"/></clipPath><clipPath id="poes-lijf"><path d="${LIJF}"/></clipPath></defs>
  ${kamer}
  <g class="alles">
    <g data-raak="staart"><path class="staart-rand" fill="none" stroke="${INK}" stroke-width="76" stroke-linecap="round"/><path class="staart" fill="none" stroke="${VACHT}" stroke-width="58" stroke-linecap="round"/><path class="staart-punt" fill="none" stroke="${KARAMEL}" stroke-width="58" stroke-linecap="round"/></g>
    <g class="lichaam" data-raak="buik">
      <g ${L} fill="${VACHT}"><path d="M252 886 C252 838 300 830 330 838 C372 848 382 872 380 900 C378 926 254 926 252 886Z"/><path d="M548 886 C548 838 500 830 470 838 C428 848 418 872 420 900 C422 926 546 926 548 886Z"/><path d="M290 912 V892 M322 916 V894 M510 912 V892 M478 916 V894" stroke-width="6"/></g>
      <path d="${LIJF}" fill="${VACHT}"/>
      <g clip-path="url(#poes-lijf)"><path d="M150 480 H650 V800 Q400 850 150 800Z" fill="${TRUI}"/>
        <path d="M150 596 Q400 640 650 596 M150 690 Q400 738 650 690" fill="none" stroke="${BAND}" stroke-width="34"/>
        <path d="M150 796 Q400 848 650 796" fill="none" stroke="#237a75" stroke-width="26"/><path d="M460 870 q50 -40 110 -20 v60 h-110Z" fill="${KARAMEL}"/></g>
      <path d="${LIJF}" fill="none" ${L}/>
    </g>
    <g class="kop">
      ${oor(-1)}${oor(1)}
      <g data-raak="kop"><path d="${KOP}" fill="${VACHT}"/>
      <g clip-path="url(#poes-kop)"><path d="M424 120 C410 220 430 300 400 340 L470 420 C560 440 620 420 680 380 V100Z" fill="${KARAMEL}"/><path d="M100 100 H330 C330 190 290 250 236 262 C200 270 170 290 140 320Z" fill="${BRUIN}"/><path d="M400 150 V206 M366 152 V190" stroke="${BRUIN}" stroke-width="13" stroke-linecap="round"/></g>
      <path d="${KOP}" fill="none" ${L}/></g>
      <g class="gezicht" pointer-events="none">
        <ellipse cx="226" cy="424" rx="38" ry="23" fill="${ROZE}" opacity=".65"/><ellipse cx="574" cy="424" rx="38" ry="23" fill="${ROZE}" opacity=".75"/>
        ${oog(300)}${oog(500)}
        <path class="brauwen" d="M262 254 Q296 236 330 250 M470 250 Q504 236 538 254" fill="none" ${L} stroke-width="8"/>
        <path d="M150 400 L70 384 M152 436 L66 444 M650 400 L730 384 M648 436 L734 444" ${L} stroke-width="6"/>
        <path class="bek" fill="#74233d" ${L}/><path class="tong" fill="#ff7f93"/><path class="bek-lijn" fill="none" ${L}/>
        <path d="M374 400 Q400 388 426 400 Q424 420 400 430 Q376 420 374 400Z" fill="#ff7f93" ${L} stroke-width="7"/>
      </g>
    </g>
    <g class="armen" data-raak="poot">${['L', 'R'].map(k => `<g><path class="arm${k}-rand" fill="none" stroke="${INK}" stroke-width="82" stroke-linecap="round"/><path class="arm${k}" fill="none" stroke="${TRUI}" stroke-width="64" stroke-linecap="round"/><path class="boord${k}" fill="none" stroke="${BAND}" stroke-width="64"/>
      <g class="poot${k}"><ellipse rx="45" ry="42" fill="${VACHT}" ${L}/><path d="M-14 22 V38 M14 22 V38" ${L} stroke-width="6"/></g></g>`).join('')}</g>
    <g class="hap" style="display:none" pointer-events="none"><path d="M-62 0 C-30 -46 34 -46 62 0 C34 46 -30 46 -62 0Z M56 0 L102 -36 V36Z" fill="#6cb8e6" ${L}/><circle cx="-30" cy="-8" r="7" fill="${INK}"/><path d="M-4 -20 Q10 0 -4 20" fill="none" ${L} stroke-width="6"/></g>
  </g>
</svg>`;

export type Stand = 'rust' | 'luister' | 'praat' | 'aai' | 'kietel' | 'schrik' | 'zwaai' | 'eet'
  // only the 3D cat knows these
  | 'drink' | 'boer' | 'trots' | 'nies' | 'meet' | 'snuit' | 'smeer' | 'plak' | 'kam'
  | 'gaap' | 'slaap' | 'bad' | 'dans' | 'zing' | 'loer' | 'spring' | 'vang' | 'tikt' | 'wacht';

export type Raak = 'kop' | 'buik' | 'staart' | 'poot';
/** What the game needs from a cat: the 3D one (poes3d.ts), or this drawing on devices without WebGL. */
export interface Poes {
  stand: Stand;
  zet(s: Stand, t: number): void;
  kijkNaar(x: number, y: number, t: number): void;
  beeld(t: number, dt: number, mond: { open: number; rond: number } | null, niveau: number): void;
  plek(s: Raak): [number, number];
  raak(x: number, y: number): Raak | null;
  sluit(): void;
}

/** Moves the drawing: call beeld() every frame. */
export class Figuur implements Poes {
  stand: Stand = 'rust';
  private sinds = 0;
  private knip = 2;
  private mond = 0; private rond = 0;
  private v: Record<string, number> = {};
  private doelKijk: [number, number] = [0, 0];
  private volgendeBlik = 1;
  private q: (s: string) => SVGGraphicsElement;
  private cache = new Map<string, SVGGraphicsElement>();
  constructor(svg: SVGSVGElement) { this.q = s => { let e = this.cache.get(s); if (!e) { e = svg.querySelector<SVGGraphicsElement>(s)!; this.cache.set(s, e); } return e; }; }

  zet(s: Stand, t: number) { if (this.stand !== s) { this.stand = s; this.sinds = t; } }
  kijkNaar(x: number, y: number, t: number) {
    const r = this.q('.gezicht').getBoundingClientRect();
    this.doelKijk = [Math.max(-1, Math.min(1, (x - r.left - r.width / 2) / 160)), Math.max(-1, Math.min(1, (y - r.top - r.height / 2) / 160))];
    this.volgendeBlik = t + 1.5;
  }
  private zacht(naam: string, doel: number, dt: number, snel = 9) { const n = this.v[naam] ?? doel; return this.v[naam] = n + (doel - n) * (1 - Math.exp(-dt * snel)); }

  beeld(t: number, dt: number, mond: { open: number; rond: number } | null, niveau: number) {
    const s = this.stand, d = t - this.sinds, zin = Math.sin;
    // look around
    if (t > this.volgendeBlik) { this.doelKijk = Math.random() < 0.5 ? [0, 0] : [Math.random() * 1.6 - 0.8, Math.random() - 0.5]; this.volgendeBlik = t + 1.2 + Math.random() * 2.5; }
    if (s === 'luister' || s === 'praat') this.doelKijk = [0, 0.05];
    const kx = this.zacht('kx', this.doelKijk[0] * 13, dt, 12), ky = this.zacht('ky', this.doelKijk[1] * 13, dt, 12);

    // head
    let kant = zin(t * 0.9) * 1.6, kopY = 0, hop = 0, schud = 0;
    if (s === 'luister') { kant = -9 + zin(t * 2) * 1.2; kopY = 8; }
    if (s === 'praat') { kant = zin(t * 5.2) * 3.4; kopY = -this.mond * 11; }
    if (s === 'aai') { kant = zin(t * 3.2) * 7; kopY = 10; }
    if (s === 'kietel') { kant = zin(t * 17) * 5; schud = zin(t * 26) * 9; }
    if (s === 'schrik') { hop = Math.max(0, zin(Math.min(1, d / 0.5) * Math.PI)) * 95; kant = zin(d * 20) * 4 * Math.max(0, 1 - d); }
    if (s === 'zwaai') kant = 7;
    if (s === 'eet') kopY = d > 0.75 ? Math.abs(zin(d * 11)) * 9 : -6;
    kant = this.zacht('kant', kant, dt, s === 'kietel' ? 40 : 10); kopY = this.zacht('kopY', kopY, dt, 16);
    const adem = zin(t * 2.1) * 0.011;
    this.q('.alles').setAttribute('transform', `translate(${schud} ${-hop})`);
    this.q('.lichaam').setAttribute('transform', `translate(400 896) scale(${1 - adem * 0.6} ${1 + adem}) translate(-400 -896)`);
    this.q('.kop').setAttribute('transform', `translate(0 ${kopY - adem * 380}) rotate(${kant} 400 500)`);

    // ears
    const spits = this.zacht('spits', s === 'luister' ? 1 : s === 'aai' ? -1 : s === 'schrik' ? 1.3 : 0, dt, 12);
    const tril = s === 'luister' ? zin(t * 24) * Math.min(4, niveau * 60) : zin(t * 0.7) > 0.985 ? zin(t * 40) * 6 : 0;
    this.q('.oorL').setAttribute('transform', `rotate(${spits * 7 + tril} 270 220) translate(0 ${-spits * 7})`);
    this.q('.oorR').setAttribute('transform', `rotate(${-spits * 7 + tril} 530 220) translate(0 ${-spits * 7})`);

    // eyes
    if (t > this.knip + 0.16) this.knip = t + 1.6 + Math.random() * 3.5;
    const dicht = t > this.knip ? zin((t - this.knip) / 0.16 * Math.PI) : 0;
    const lacht = s === 'aai' || s === 'kietel' || (s === 'eet' && d > 0.8);
    const groot = this.zacht('groot', s === 'schrik' ? 1.16 : s === 'luister' ? 1.06 : 1, dt, 20);
    const pupil = this.zacht('pupil', s === 'luister' || s === 'eet' ? 1.25 : s === 'schrik' ? 0.6 : 1, dt, 12);
    for (const x of [300, 500]) {
      const o = this.q('#oog' + x), bol = o.querySelector<SVGElement>('.bol')!;
      bol.style.display = lacht ? 'none' : ''; o.querySelector<SVGElement>('.lach')!.style.display = lacht ? '' : 'none';
      bol.setAttribute('transform', `scale(${groot} ${groot * (1 - dicht * 0.93)})`);
      o.querySelector('.kijk')!.setAttribute('transform', `translate(${kx} ${ky})`);
      o.querySelector('.pupil')!.setAttribute('transform', `scale(${pupil} ${0.8 + pupil * 0.2})`);
    }
    this.q('.brauwen').setAttribute('transform', `translate(0 ${this.zacht('brauw', s === 'luister' || s === 'schrik' ? -16 : s === 'praat' ? -this.mond * 14 : 0, dt, 14)})`);

    // mouth
    let open = mond?.open ?? 0, rond = mond?.rond ?? 0.3;
    if (s === 'kietel') open = 0.55 + zin(t * 18) * 0.25;
    if (s === 'schrik') { open = d < 0.9 ? 0.6 : 0; rond = 1; }
    if (s === 'zwaai') open = 0.4;
    if (s === 'eet') open = d < 0.72 ? Math.min(1, d * 2.4) : Math.max(0, zin(d * 22)) * 0.16;
    this.mond += (open - this.mond) * (1 - Math.exp(-dt * 30)); this.rond += (rond - this.rond) * (1 - Math.exp(-dt * 14));
    const m = this.mond, b = 62 - this.rond * m * 24, y = 438, diep = m * 84;
    const boven = `M${400 - b} ${y} Q${400 - b * 0.5} ${y + 24} 400 ${y + 2} Q${400 + b * 0.5} ${y + 24} ${400 + b} ${y}`;
    this.q('.bek-lijn').setAttribute('d', boven);
    const bek = this.q('.bek'), tong = this.q('.tong');
    bek.style.display = tong.style.display = m < 0.05 ? 'none' : '';
    const onder = y + 14 + diep * 1.25;
    bek.setAttribute('d', `${boven} C${400 + b * 0.95} ${onder} ${400 - b * 0.95} ${onder} ${400 - b} ${y}Z`);
    const ty = y + 10 + diep * 0.86, tb = b * 0.48, th = Math.max(0, diep * 0.34);
    tong.setAttribute('d', `M${400 - tb} ${ty} Q400 ${ty - th * 1.5} ${400 + tb} ${ty} Q400 ${ty + th * 0.55} ${400 - tb} ${ty}Z`);

    // arms: shoulder to paw
    let lx = 248, ly = 742, rx = 552, ry = 742;
    if (s === 'praat') { lx -= 14 + zin(t * 4.6) * 20; ly -= 60 + zin(t * 6.1) * 30 + m * 30; rx += 14 + zin(t * 5.3) * 20; ry -= 60 + zin(t * 5.1 + 1) * 30 + m * 30; }
    if (s === 'luister') { lx = 338; ly = 700; rx = 462; ry = 700; }
    if (s === 'aai') { lx = 336; ly = 640; rx = 464; ry = 640; }
    if (s === 'kietel') { lx = 320 + zin(t * 22) * 14; ly = 730; rx = 480 + zin(t * 22) * 14; ry = 730; }
    if (s === 'schrik') { lx = 150; ly = 560; rx = 650; ry = 560; }
    if (s === 'zwaai') { rx = 690 + zin(d * 11) * 42; ry = 470; }
    if (s === 'eet') { lx = 330; ly = 650; rx = 470; ry = 650; }
    const arm = (k: string, sx: number, x: number, yy: number) => {
      x = this.zacht(k + 'x', x, dt, 16); yy = this.zacht(k + 'y', yy, dt, 16);
      const buiten = sx < 400 ? -1 : 1, mx = (sx + x) / 2 + buiten * 34, my = (604 + yy) / 2 + 26;
      const pad = `M${sx} 604 Q${mx} ${my} ${x} ${yy}`;
      this.q('.arm' + k + '-rand').setAttribute('d', pad); this.q('.arm' + k).setAttribute('d', pad);
      const px = (f: number) => (1 - f) ** 2 * sx + 2 * f * (1 - f) * mx + f * f * x, py = (f: number) => (1 - f) ** 2 * 604 + 2 * f * (1 - f) * my + f * f * yy;
      this.q('.boord' + k).setAttribute('d', `M${px(0.62)} ${py(0.62)} L${px(0.82)} ${py(0.82)}`);
      this.q('.poot' + k).setAttribute('transform', `translate(${x} ${yy}) rotate(${Math.atan2(x - mx, yy - my) * -57})`);
    };
    arm('L', 290, lx, ly); arm('R', 510, rx, ry);

    // tail
    const wild = s === 'schrik' || s === 'kietel' ? 3 : s === 'praat' ? 1.7 : 1;
    const fase = this.v.fase = (this.v.fase ?? 0) + dt * 1.7 * wild, z = zin(fase) * 34, z2 = zin(fase - 0.9) * 48;
    const A = [520, 850], B = [690 + z * 0.3, 880], C = [748 + z, 690], D = [690 + z2, 560 - Math.abs(z2) * 0.2];
    const staart = `M${A} C${B} ${C} ${D}`;
    this.q('.staart-rand').setAttribute('d', staart); this.q('.staart').setAttribute('d', staart);
    const mix = (p: number[], r: number[], f: number) => [p[0] + (r[0] - p[0]) * f, p[1] + (r[1] - p[1]) * f];
    const f = 0.68, ab = mix(A, B, f), bc = mix(B, C, f), cd = mix(C, D, f), abc = mix(ab, bc, f), bcd = mix(bc, cd, f), p = mix(abc, bcd, f);
    this.q('.staart-punt').setAttribute('d', `M${p} C${bcd} ${cd} ${D}`);

    // the fish flies into the mouth
    const hap = this.q('.hap');
    hap.style.display = s === 'eet' && d < 0.78 ? '' : 'none';
    if (s === 'eet') { const g = Math.min(1, d / 0.75), x = 760 - 360 * g, yy = 900 - 420 * g - zin(g * Math.PI) * 210; hap.setAttribute('transform', `translate(${x} ${yy}) rotate(${-50 * g}) scale(${1.15 - g * 0.75})`); }
  }
  /** Middle of a part on the screen, for hearts and stars. */
  plek(s: Raak): [number, number] { const r = this.q(s === 'kop' ? '.kop' : `[data-raak=${s}]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  raak(x: number, y: number) { return (document.elementFromPoint(x, y)?.closest('[data-raak]')?.getAttribute('data-raak') ?? null) as Raak | null; }
  sluit() { /* nothing to clean up */ }
}

/* faces on the voice buttons */
const gezicht = (oren: string, kop: string, extra = '') => `<svg viewBox="0 0 100 100"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${oren}<circle cx="50" cy="56" r="33" fill="${kop}"/>${extra}</g><circle cx="38" cy="52" r="5" fill="${INK}"/><circle cx="62" cy="52" r="5" fill="${INK}"/></svg>`;
const noot = (k: string) => `<svg viewBox="0 0 100 100"><path d="M36 74 V24 L80 14 V64" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="26" cy="76" rx="15" ry="11" fill="${k}" stroke="${INK}" stroke-width="5"/><ellipse cx="70" cy="66" rx="15" ry="11" fill="${k}" stroke="${INK}" stroke-width="5"/></svg>`;
export const KNOP = {
  lamp: `<svg viewBox="0 0 100 100"><path d="M50 10 C28 10 18 28 24 44 C28 55 36 58 37 68 H63 C64 58 72 55 76 44 C82 28 72 10 50 10Z" fill="#ffd23f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M38 76 H62 M41 85 H59" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M42 44 L50 52 L58 44" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  maan: `<svg viewBox="0 0 100 100"><path d="M62 12 A40 40 0 1 0 88 66 A34 34 0 0 1 62 12Z" fill="#8fa8f0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M68 26 h16 l-16 18 h16" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  disco: noot('#a06be0'), samba: noot('#f08a3c'), twist: noot('#3fa9dc'),
  klap: `<svg viewBox="0 0 100 100"><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M22 56 C14 42 26 32 34 42 L52 62 C60 72 54 88 42 88 C30 88 26 68 22 56Z" fill="#ffcf9e"/><path d="M78 56 C86 42 74 32 66 42 L48 62 C40 72 46 88 58 88 C70 88 74 68 78 56Z" fill="#f2b27c"/></g><path d="M50 8 V24 M28 14 L35 27 M72 14 L65 27" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/></svg>`,
  lichtje: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="17" fill="#ff4a55" stroke="${INK}" stroke-width="4"/><path d="M50 10 V23 M50 77 V90 M10 50 H23 M77 50 H90 M22 22 L31 31 M69 69 L78 78 M78 22 L69 31 M31 69 L22 78" stroke="#ff8a92" stroke-width="7" stroke-linecap="round"/></svg>`,
  koffer: `<svg viewBox="0 0 100 100"><path d="M34 30 V22 Q34 14 42 14 H58 Q66 14 66 22 V30" fill="none" stroke="${INK}" stroke-width="7"/><rect x="10" y="29" width="80" height="56" rx="13" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M43 41 H57 V51 H67 V65 H57 V75 H43 V65 H33 V51 H43Z" fill="#e5484d"/></svg>`,
  poes: gezicht(`<path d="M20 46 V12 L46 26Z" fill="${BRUIN}"/><path d="M80 46 V12 L54 26Z" fill="${KARAMEL}"/>`, VACHT, '<path d="M46 62 H54 L50 67Z" fill="#ff7f93"/><path d="M38 70 Q44 76 50 70 Q56 76 62 70" fill="none"/>'),
  muis: gezicht('<circle cx="22" cy="28" r="18" fill="#ffb8c2"/><circle cx="78" cy="28" r="18" fill="#ffb8c2"/>', '#c9c6d6', '<circle cx="50" cy="66" r="5" fill="#ff7f93"/><path d="M42 76 Q50 82 58 76" fill="none"/>'),
  beer: gezicht('<circle cx="24" cy="28" r="12" fill="#a8703f"/><circle cx="76" cy="28" r="12" fill="#a8703f"/>', '#a8703f', '<ellipse cx="50" cy="69" rx="16" ry="12" fill="#f0d2a8"/><ellipse cx="50" cy="64" rx="6" ry="4" fill="#2b2233"/>'),
  vis: `<svg viewBox="0 0 120 100"><path d="M14 50 C32 16 72 16 88 50 C72 84 32 84 14 50Z M84 50 L112 26 V74Z" fill="#6cb8e6" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="36" cy="44" r="5" fill="${INK}"/><path d="M54 32 Q64 50 54 68" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>`,
  mic: `<svg viewBox="0 0 100 100"><rect x="35" y="10" width="30" height="48" rx="15" fill="#fff"/><path d="M22 46 C22 82 78 82 78 46 M50 74 V90 M34 90 H66" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>`
};
