/** Knip een tekst in losse zinnen (voor ondertitels en opnames per zin). */
export function zinnen(tekst: string): string[] {
  return (tekst.match(/[^.!?]+[.!?]*/g) ?? []).map(z => z.trim()).filter(Boolean);
}
export const TESTZIN = 'Hallo! Ik lees de verhaaltjes voor.';
