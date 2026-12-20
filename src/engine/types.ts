// Gedeelde typen: verf (kleur/effect), tekening-status en het animatieformaat.

export type GlitterSoort = 'goud' | 'zilver' | 'roze' | 'regenboog';
export type PatroonSoort = 'stippen' | 'strepen' | 'hartjes' | 'sterren';
export type Paint =
  | { k: 'kleur'; c: string }
  | { k: 'glitter'; v: GlitterSoort }
  | { k: 'regenboog' }
  | { k: 'patroon'; p: PatroonSoort; c: string };

export interface Stroke { p: Paint | { k: 'gum' }; w: number; pts: number[] }
export interface RegionState { f?: Paint; s?: Stroke[] }
/** Een geplakte sticker: soort, plek (0..1000), schaal en draaiing. */
export interface StickerState { s: string; x: number; y: number; sc: number; r: number }
export interface PageState { r: Record<string, RegionState>; st?: StickerState[] }

/** Een beweging uit de bouwstenenbibliotheek. Zie docs/KLEURPLAAT-FORMAAT.md */
export interface Move {
  type: 'wiebel' | 'klapper' | 'stuiter' | 'zweef' | 'zwem' | 'draai' | 'knipper' | 'pulseer';
  snelheid?: number; fase?: number; van?: number; tot?: number;
  hoek?: number; midden?: number; hoogte?: number; breedte?: number; afstand?: number;
  schaal?: number; elke?: number; rondjes?: number; omdraaien?: boolean; deining?: number;
  plat?: boolean; as?: 'draai' | 'x' | 'y'; diepte?: number; dx?: number; dy?: number;
}
export type ParticleType = 'belletjes' | 'sterren' | 'hartjes' | 'noten' | 'confetti' | 'toverstof' | 'wolkjes' | 'druppels' | 'zzz' | 'blaadjes';
export interface Emitter {
  type: ParticleType;
  bij?: [number, number];
  deel?: string;
  per_seconde?: number;
  van?: number; tot?: number;
  richting?: number; // graden, 0 = omhoog
  kracht?: number;
}
export interface AnimSpec {
  titel?: string;
  volgorde?: number;
  geluid?: string;
  /** Kort verhaaltje (±15 s) dat wordt voorgelezen als de tekening tot leven komt. */
  verhaal?: string;
  duur?: number;
  figuur?: Move[];
  delen?: Record<string, Move[]>;
  deeltjes?: Emitter[];
  geluiden?: { op: number; naam: string }[];
}
export interface ThemeSpec {
  titel: string;
  volgorde?: number;
  kleur?: string;
  tegel?: string;
  achtergrond?: string;
  deeltjes?: Emitter[];
}
