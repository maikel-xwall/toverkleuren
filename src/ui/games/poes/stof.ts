// The looks of the cat: fur (thin layers on top of each other, each with fewer hairs), knitted jumper, eyes.
import { CanvasTexture, Color, DataTexture, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RedFormat, RepeatWrapping, ShaderMaterial, SRGBColorSpace, Vector3, Vector4, type BufferGeometry, type Texture } from 'three';

/** Height of the hairs, seen from above; repeats in all directions. */
function haren(): DataTexture {
  const n = 512, d = new Uint8Array(n * n);
  let zaad = 7; const r = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 15500; k++) {
    const x = r() * n, y = r() * n, h = 0.45 + 0.55 * r(), R = 2.3 + r() * 1.3, c = Math.ceil(R);
    for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
      const a = Math.floor(x) + i, b = Math.floor(y) + j, e = Math.hypot(a + 0.5 - x, b + 0.5 - y) / R;
      if (e >= 1) continue;
      const p = ((b + n) % n) * n + (a + n) % n; d[p] = Math.max(d[p], 255 * h * (1 - e * e * 0.9));
    }
  }
  const t = new DataTexture(d, n, n, RedFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
export const ZON = new Vector3(-0.5, 0.72, 0.62).normalize();

export function vacht() {
  return new ShaderMaterial({
    uniforms: { uHaar: { value: haren() }, uLagen: { value: 16 }, uWind: { value: new Vector3() }, uZon: { value: ZON }, uTijd: { value: 0 }, uPlek: { value: Array.from({ length: 5 }, () => new Vector4(0, -9, 0, 0.05)) }, uRood: { value: [0, 0, 0, 0, 0] }, uBleek: { value: 0 }, uGlans: { value: 0 }, uPluis: { value: 0 }, uLicht: { value: new Color(1, 1, 1) } },
    vertexShader: /* glsl */`
      attribute vec3 aKleur, aKam; attribute float aVacht, aSchaduw; attribute float aLaag, aKlit; attribute vec3 aBad;
      uniform float uLagen, uTijd, uPluis; uniform vec3 uWind;
      varying vec3 vRust, vRustN, vN, vK, vKleur, vOog; varying float vH, vAo, vLang, vKlit; varying vec3 vBad;
      #include <common>
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>
      void main() {
        vH = aLaag / (uLagen - 1.);
        vRust = position; vRustN = normal; vKleur = aKleur; vAo = aSchaduw; vLang = aVacht; vKlit = aKlit; vBad = aBad;
        float lang = aVacht * (1. - .62 * aBad.z) * (1. - .5 * aBad.x) * (1. + uPluis);
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        vec3 kam = aKam;
        #ifdef USE_SKINNING
        kam = (skinMatrix * vec4(kam, 0.)).xyz;
        #endif
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        vec3 N = normalize(objectNormal);
        vec3 golf = vec3(sin(uTijd * 1.7 + position.y * 7.), 0., cos(uTijd * 1.3 + position.x * 8.)) * .05;
        // hairs bend over: the further out, the more along the surface
        transformed += lang * (N * (vH * (1. - .28 * vH)) + (kam * .62 + uWind + golf) * vH * vH);
        // tangled hair stands up in tufts, all ways
        vec3 war = vec3(sin(dot(position, vec3(37., 21., 29.))), sin(dot(position, vec3(-23., 35., 17.)) + 2.), sin(dot(position, vec3(27., -33., 23.)) + 4.));
        transformed += N * aBad.y * step(.004, aVacht) * (.012 + .05 * vH) * (1. + .45 * sin(dot(position, vec3(41., 33., 27.))) * sin(dot(position, vec3(-29., 37., 31.))));
        transformed += aVacht * aKlit * vH * (N * (.9 + .5 * war.y) + (war - N * dot(war, N)) * 1.9 - kam * .6 * vH);
        vec4 w = modelMatrix * vec4(transformed, 1.);
        vN = normalize(mat3(modelMatrix) * N); vK = normalize(mat3(modelMatrix) * kam + vN * .55); vOog = cameraPosition - w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uHaar; uniform vec3 uZon; uniform float uLagen, uBleek, uGlans, uRood[5]; uniform vec4 uPlek[5]; uniform vec3 uLicht;
      varying vec3 vRust, vRustN, vN, vK, vKleur, vOog; varying float vH, vAo, vLang, vKlit; varying vec3 vBad;
      void main() {
        vec3 p = vRust * 3.6, dx = dFdx(p), dy = dFdy(p), a = abs(vRustN);
        float h, groot;
        if (a.z > a.x && a.z > a.y) { h = textureGrad(uHaar, p.xy, dx.xy, dy.xy).r; groot = textureGrad(uHaar, p.xy * .083, dx.xy * .083, dy.xy * .083).r; }
        else if (a.x > a.y) { h = textureGrad(uHaar, p.zy, dx.zy, dy.zy).r; groot = textureGrad(uHaar, p.zy * .083, dx.zy * .083, dy.zy * .083).r; }
        else { h = textureGrad(uHaar, p.xz, dx.xz, dy.xz).r; groot = textureGrad(uHaar, p.xz * .083, dx.xz * .083, dy.xz * .083).r; }
        float kaal = 1. - smoothstep(.002, .008, vLang), dek = 1.;
        if (vH > 0.) {
          if (kaal > .9) discard;
          float rand = max(fwidth(h) * .9, .05);
          dek = smoothstep(vH * .97 - rand, vH * .97 + rand, h);
          dek = max(dek, smoothstep(.3, .6, vBad.y) * (1. - kaal));       // foam closes up
          if (dek < .06) discard;
        }
        vec3 N = normalize(vN), K = normalize(vK), O = normalize(vOog);
        float nl = dot(N, uZon), zon = smoothstep(-.35, 1., nl);
        vec3 licht = vec3(1.5, 1.27, 1.) * zon * mix(.55, 1., vAo);
        licht += mix(vec3(.34, .25, .19), vec3(.50, .53, .55), N.y * .5 + .5) * vAo;
        licht += vec3(.20, .24, .29) * smoothstep(-.2, 1., dot(N, normalize(vec3(.8, .25, .45)))) * vAo;
        float diep = mix(1., mix(.5, 1.1, vH), smoothstep(.004, .034, vLang));                 // darker between the hairs
        vec3 kleur = vKleur * (1. + (h - .5) * .16 * (1. - kaal));
        kleur = mix(kleur, vec3(dot(kleur, vec3(.3, .5, .2))) * vec3(.93, 1., .9), uBleek); kleur *= 1. - .3 * vKlit * (1. - h * .5);
        for (int i = 0; i < 5; i++) { float q = distance(vRust, uPlek[i].xyz) / uPlek[i].w; kleur = mix(kleur, vec3(.86, .07, .06), uRood[i] * (1. - smoothstep(i < 2 ? 0. : .6, 1., q))); }
        float mo = vBad.x * .75 + .3 * sin(dot(vRust, vec3(11., 7., 9.)) + 1.) * sin(dot(vRust, vec3(-8., 12., 6.))) + .12 * (groot - .5);
        mo = smoothstep(.42, .5, mo) * step(.05, vBad.x) * (1. - kaal); kleur = mix(kleur, vec3(.13, .065, .028) * (.7 + .6 * h), mo);
        kleur *= 1. - .5 * vBad.z; float sc = smoothstep(.15, .6, vBad.y) * (1. - kaal); kleur = mix(kleur, vec3(.9, .95, 1.) * (.82 + .3 * groot), sc); diep = mix(diep, .95, sc);
        vec3 c = kleur * licht * diep;
        float kl = dot(K, normalize(uZon + O)); float glans = pow(max(0., 1. - kl * kl), 22.);
        c += vec3(1., .9, .75) * glans * (.07 + .3 * uGlans) * vH * zon * (1. - kaal);
        float rim = pow(1. - max(0., dot(N, O)), 3.); c += (kleur * .6 + .25) * vec3(1., .93, .82) * rim * .55 * vH * vAo * (.4 + .6 * smoothstep(-.6, .6, nl));
        // wet lips and tongue, wet hair and mud
        vec3 H = normalize(uZon + O); c += pow(max(0., dot(N, H)), 40.) * vec3(1., .97, .9) * (vBad.z * .5 + mo * .22 + sc * .1) * vAo; c += kaal * vec3(1.) * pow(max(0., dot(N, H)), 60.) * .22 * vAo;
        gl_FragColor = vec4(c * uLicht, dek);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: true
  });
}
/** The same part many times on top of itself, drawn in one go from the skin outwards. */
export function gelaagd(g: BufferGeometry, lagen: number): InstancedBufferGeometry {
  const i = new InstancedBufferGeometry();
  i.index = g.index; i.attributes = { ...g.attributes } as typeof i.attributes; i.morphAttributes = g.morphAttributes; i.morphTargetsRelative = g.morphTargetsRelative;
  i.instanceCount = lagen;
  return i;
}

export const TRUIEN = [['#1c8c88', '#f2b549', '#14706f'], ['#d8434c', '#fff0dc', '#b02f3b'], ['#3f78d0', '#ffd25e', '#2f5cab'], ['#8a5cc4', '#9fe3c0', '#6b43a3'], ['#f08cb4', '#fffaf0', '#dd6a98']].map(k => k.map(c => new Color(c)));
export function trui(env: Texture) {
  const kleuren = { uA: { value: TRUIEN[0][0].clone() }, uB: { value: TRUIEN[0][1].clone() }, uR: { value: TRUIEN[0][2].clone() } };
  const m = new MeshStandardMaterial({ roughness: 0.92, envMap: env, envMapIntensity: 0.45 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, kleuren);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aKleur; attribute float aSchaduw; varying vec3 vK, vR, vRn; varying float vAo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aKleur; vAo = aSchaduw; vR = position; vRn = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vK, vR, vRn; varying float vAo; uniform vec3 uA, uB, uR;
      float steek(vec2 p) { p.x = abs(fract(p.x) - .5); float y = fract(p.y + p.x * 1.1); float d = length(vec2((p.x - .25) * 2.1, (y - .5) * .75)); return 1. - smoothstep(.12, .62, d); }
      float brei() {
        float arm = step(.5, vK.y), hoek, lang;
        if (arm > .5) { lang = vK.z * 15.; hoek = atan(vR.z - .02, (vR.y - .87) * .93 + (abs(vR.x) - .235) * .365) * 3.5; }
        else { lang = vR.y * 27.; hoek = atan(vR.x, vR.z) * 11.; }
        float rib = arm > .5 ? step(.86, vK.z) : max(step(vR.y, .402), step(.945, vR.y));
        float s = mix(steek(vec2(hoek, lang)), .5 + .5 * sin(hoek * 6.2832 * .9), rib);
        return s * (1. - smoothstep(.25, .6, max(fwidth(hoek), fwidth(lang))));
      }`)
      .replace('#include <color_fragment>', `
        float st = vK.x, b = brei(), rand = vK.y > .5 ? step(.86, vK.z) : max(step(vR.y, .402), step(.945, vR.y));
        float band = (1. - smoothstep(.026, .03, abs(st - .535))) + (1. - smoothstep(.026, .03, abs(st - .70)));
        if (vK.y > .5) band = (1. - smoothstep(.05, .056, abs(vK.z - .66)));
        vec3 k = mix(uA, uB, clamp(band, 0., 1.)); k = mix(k, uR, rand);
        diffuseColor.rgb = k * mix(.55, 1.12, b) * mix(.45, 1., vAo);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float bx = dFdx(b) * .007, by = dFdy(b) * .007;
        vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); normal = normalize(abs(det) * normal - sign(det) * (bx * r1 + by * r2));`)
      .replace('#include <opaque_fragment>', `{ float f = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * f * .9; }\n#include <opaque_fragment>`);
  };
  return { m, kleuren };
}

/** Iris with fine lines, and a slit pupil that can grow. */
export function oogbol(env: Texture) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!;
  let g = x.createRadialGradient(256, 256, 40, 256, 256, 256);
  g.addColorStop(0, '#f2e27a'); g.addColorStop(0.35, '#b9d15a'); g.addColorStop(0.75, '#5f9f3f'); g.addColorStop(0.93, '#2f5f2c'); g.addColorStop(1, '#16301b');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const a = Math.random() * 6.283, r0 = 60 + Math.random() * 60, r1 = 150 + Math.random() * 90; x.strokeStyle = Math.random() < 0.55 ? 'rgba(255,250,190,.20)' : 'rgba(25,60,25,.22)'; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); x.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); x.lineTo(256 + Math.cos(a + 0.05) * r1, 256 + Math.sin(a + 0.05) * r1); x.stroke(); }
  g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(0,15,10,.55)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const uniforms = { uIris: { value: t }, uPupil: { value: 0.5 } };
  const m = new MeshStandardMaterial({ roughness: 0.06, envMap: env, envMapIntensity: 0.9, color: new Color('#fffaf3') });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform sampler2D uIris; uniform float uPupil;')
      .replace('#include <color_fragment>', `
        vec2 q = vO.xy / .74; float r = length(q), w = max(fwidth(r), .004);
        if (vO.z > 0.) {
          vec3 iris = texture2D(uIris, q * .5 + .5).rgb;
          float pu = length(q / vec2(mix(.16, .62, uPupil), mix(.56, .68, uPupil)));
          iris = mix(vec3(.004, .004, .008), iris, smoothstep(1. - w * 2.5, 1. + w * 2.5, pu));
          diffuseColor.rgb = mix(iris, diffuseColor.rgb, smoothstep(1. - w, 1. + w, r));
        }
        diffuseColor.rgb *= mix(.5, 1., smoothstep(.75, .1, vO.y));   // shade of the eyelid`)
      .replace('#include <opaque_fragment>', `
        { float a = length((vO.xy - vec2(-.24, .34)) / vec2(.15, .17)), b = length((vO.xy - vec2(.22, -.26)) / vec2(.075, .07)); if (vO.z > 0.) { outgoingLight = mix(outgoingLight, vec3(1.25), 1. - smoothstep(.85, 1., a)); outgoingLight = mix(outgoingLight, vec3(.95), .75 * (1. - smoothstep(.7, 1., b))); }
          if (vO.z > 0. && r < 1.) outgoingLight += texture2D(uIris, q * .5 + .5).rgb * smoothstep(.2, -.75, q.y) * .32 * smoothstep(1., 1.15, length(q / vec2(mix(.16, .62, uPupil), mix(.56, .68, uPupil)))); }
        #include <opaque_fragment>`);
  };
  return { m, uniforms };
}
