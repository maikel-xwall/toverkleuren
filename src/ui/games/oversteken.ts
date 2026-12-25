// Game "oversteken" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './oversteken-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
  v.einde('oversteken', () => start(v));
}
