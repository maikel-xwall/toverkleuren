// Game "boerderij" (placeholder; filled in later).
import type { Veld } from '../spellen';
export { zinnen } from './boerderij-zinnen';

export function start(v: Veld) {
  v.veld.textContent = '';
}
