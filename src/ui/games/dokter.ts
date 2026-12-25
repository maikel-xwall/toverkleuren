// Game "dokter" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './dokter-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
  v.einde('dokter', () => start(v));
}
