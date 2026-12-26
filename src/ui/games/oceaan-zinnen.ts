// Sentences of the "oceaan" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Welkom in de oceaan! Tik op de dieren.';
export const TIK = 'Tik op de dieren.';
export const SLEEP = 'Je kunt de dieren ook verslepen.';

/** What each animal / thing "says" when tapped (spoken by the voice when there is no real recorded sound). */
export const GELUID = {
  vis: 'Blub blub!',
  'vis-blauw': 'Blub blub!',
  'vis-roze': 'Blub blub!',
  octopus: 'Ik heb acht armen!',
  walvis: 'Spuit spuit!',
  dolfijn: 'Iek iek!',
  schildpad: 'Rustig aan!',
  krab: 'Knip knap!',
  kwal: 'Floep floep!',
  zeepaardje: 'Hop hop!',
  zeester: 'Ik ben een ster!',
  haai: 'Ik ben een lieve haai!',
  duikboot: 'Toet toet!'
} as const;

export const Z = {
  schat: 'Een schat!',
  kist: 'In de schatkist!',
  parel: 'Een parel!',
  visje: 'Kijk, een visje!',
  kiekeboe: 'Kiekeboe!',
  wiebel: 'Wiebel wiebel!',
  bellen: 'Bubbels!',
  licht: 'Wat mooi licht!',
  schelp: 'Wat een mooie schelp!'
} as const;

export const zinnen: string[] = [...new Set([WELKOM, TIK, SLEEP, ...Object.values(GELUID), ...Object.values(Z)])];
