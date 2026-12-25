// Game "prinses" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './prinses-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
}
