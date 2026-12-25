// Game "tanden" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './tanden-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
  v.einde('tanden', () => start(v));
}
