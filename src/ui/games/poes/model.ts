// Reads minoes.bin (made by tools/poes3d/model.py): the parts of the cat, her bones and her mouth shapes.
import { Bone, BufferAttribute, BufferGeometry, Skeleton, Vector3 } from 'three';

type Plek = [number, number, 'int16' | 'uint16' | 'uint8'];
type Net = { v: Plek; t: Plek; n: Plek; ao: Plek; c?: Plek; vacht?: Plek; kam?: Plek; bi?: Plek; bw?: Plek; m?: [Plek, Plek][] };
export type Deel = 'kop' | 'lijf' | 'staart' | 'trui' | 'neus' | 'tong';
export interface Model { geo: Record<Deel, BufferGeometry>; bot: Record<string, Bone>; skelet: Skeleton; rust: Record<string, Vector3> }

/** A file with parts (model.py, kleren.py): the header and the shapes. */
export async function leesBin<K>(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true);
  const kop = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as K & { net: Record<string, Net> };
  const SOORT = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array };
  const lees = ([p, aantal, soort]: Plek) => new SOORT[soort](buf.slice(4 + n + p, 4 + n + p + aantal * SOORT[soort].BYTES_PER_ELEMENT));
  const deel = (p: Plek, d: number) => Float32Array.from(lees(p), x => x / d);
  const geo: Record<string, BufferGeometry> = {};
  for (const [naam, g] of Object.entries(kop.net)) {
    const b = geo[naam] = new BufferGeometry();
    b.setIndex(new BufferAttribute(lees(g.t) as Uint16Array, 1));
    b.setAttribute('position', new BufferAttribute(deel(g.v, 12000), 3));
    b.setAttribute('normal', new BufferAttribute(deel(g.n, 32000), 3));
    b.setAttribute('aSchaduw', new BufferAttribute(deel(g.ao, 255), 1));
    if (g.c) b.setAttribute('aKleur', new BufferAttribute(deel(g.c, 65535 / 1.3), 3));
    if (g.vacht) b.setAttribute('aVacht', new BufferAttribute(deel(g.vacht, 2000), 1));
    if (g.kam) b.setAttribute('aKam', new BufferAttribute(deel(g.kam, 32000), 3));
    if (g.bi) b.setAttribute('skinIndex', new BufferAttribute(lees(g.bi) as Uint8Array, 4));
    if (g.bw) b.setAttribute('skinWeight', new BufferAttribute(deel(g.bw, 65535), 4));
    if (g.m) {
      b.morphTargetsRelative = true;
      b.morphAttributes.position = g.m.map(([v]) => new BufferAttribute(deel(v, 32000), 3));
      b.morphAttributes.normal = g.m.map(([, v]) => new BufferAttribute(deel(v, 16000), 3));
    }
  }
  return { kop, geo };
}

export async function laadModel(url: string): Promise<Model> {
  const { kop, geo } = await leesBin<{ botten: [string, string | null, number, number, number][] }>(url);
  const bot: Record<string, Bone> = {}, rust: Record<string, Vector3> = {};
  for (const [naam, ouder, x, y, z] of kop.botten) {
    const o = bot[naam] = new Bone(); o.name = naam;
    rust[naam] = new Vector3(x, y, z);
    o.position.copy(rust[naam]);
    if (ouder) { o.position.sub(rust[ouder]); bot[ouder].add(o); }
  }
  return { geo: geo as Model['geo'], bot, rust, skelet: new Skeleton(kop.botten.map(b => bot[b[0]])) };
}
