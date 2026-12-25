// Game "dierenarts" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './dierenarts-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
  v.einde('dierenarts', () => start(v));
}
