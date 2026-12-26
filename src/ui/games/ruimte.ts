// Game "ruimte" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './ruimte-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
}
