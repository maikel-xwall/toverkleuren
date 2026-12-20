// Het palet: 24 kindvriendelijke kleuren en de effecten.
import type { GlitterSoort, PatroonSoort } from '../engine/types';

export const KLEUREN: { c: string; naam: string }[] = [
  { c: '#ff4d4d', naam: 'rood' }, { c: '#ff8a3d', naam: 'oranje' }, { c: '#ffd23f', naam: 'geel' },
  { c: '#8fd14f', naam: 'lichtgroen' }, { c: '#2fb36b', naam: 'groen' }, { c: '#4fc3f7', naam: 'lichtblauw' },
  { c: '#2f7fe0', naam: 'blauw' }, { c: '#7b5cff', naam: 'paars' }, { c: '#c084fc', naam: 'lila' },
  { c: '#ff6fb5', naam: 'roze' }, { c: '#ffb3d1', naam: 'zachtroze' }, { c: '#ffd6a5', naam: 'perzik' },
  { c: '#fff1a8', naam: 'zachtgeel' }, { c: '#bdf0c8', naam: 'mint' }, { c: '#bfe3ff', naam: 'zachtblauw' },
  { c: '#e0ccff', naam: 'zachtpaars' }, { c: '#ffe0c7', naam: 'huidskleur licht' }, { c: '#f1c27d', naam: 'huidskleur' },
  { c: '#c68642', naam: 'huidskleur donker' }, { c: '#8d5524', naam: 'huidskleur heel donker' }, { c: '#c89466', naam: 'lichtbruin' },
  { c: '#8b5a3c', naam: 'bruin' }, { c: '#ffffff', naam: 'wit' }, { c: '#2b2233', naam: 'zwart' }
];
export const GLITTERS: GlitterSoort[] = ['goud', 'zilver', 'roze', 'regenboog'];
export const PATRONEN: PatroonSoort[] = ['stippen', 'strepen', 'hartjes', 'sterren'];
