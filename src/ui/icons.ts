// Iconen (inline SVG) – dik en rond, goed herkenbaar voor kinderen.
const s = (body: string, vb = '0 0 48 48') =>
  `<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  play: s('<path d="M17 11 L37 24 L17 37 Z" fill="currentColor"/>'),
  book: s('<path d="M24 13 C19 9 12 9 7 11 V37 C12 35 19 35 24 39 C29 35 36 35 41 37 V11 C36 9 29 9 24 13 Z"/><path d="M24 13 V39"/>'),
  sticker: s('<path d="M10 10 H38 V28 L28 38 H10 Z"/><path d="M38 28 H28 V38" fill="currentColor"/><circle cx="19" cy="21" r="2" fill="currentColor"/><circle cx="29" cy="21" r="2" fill="currentColor"/><path d="M18 29 Q24 33 30 28"/>'),
  spel: s('<path d="M10 18 H18 Q18 11 24 11 Q30 11 30 18 H38 V26 Q31 26 31 32 Q31 38 38 38 V40 H10 Z" fill="currentColor" stroke-width="3.5"/>'),
  medaille: s('<path d="M10 8 H34 Q38 8 38 12 V40 H14 Q10 40 10 36 Z"/><path d="M10 34 Q10 31 14 31 H38"/><path d="M24 12 L26.5 17.5 L32 18 L28 22 L29 27.5 L24 25 L19 27.5 L20 22 L16 18 L21.5 17.5 Z" fill="currentColor" stroke-width="2"/>'),
  home: s('<path d="M8 23 L24 9 L40 23"/><path d="M13 20 V39 H35 V20" /><path d="M21 39 V29 H27 V39"/>'),
  back: s('<path d="M28 10 L14 24 L28 38"/>'),
  check: s('<path d="M10 25 L20 35 L39 14" stroke-width="7"/>'),
  undo: s('<path d="M15 17 H30 A9 9 0 0 1 30 35 H18"/><path d="M21 10 L14 17 L21 24"/>'),
  bucket: s('<path d="M10 22 L24 8 L38 22 L24 36 Z" fill="#fff"/><path d="M10 22 H38"/><path d="M40 28 C43 33 43 37 40 38 C37 37 37 33 40 28 Z" fill="currentColor" stroke-width="2.5"/>'),
  brush: s('<path d="M30 8 L40 18 L24 32 L16 24 Z" fill="#fff"/><path d="M16 24 C9 25 9 33 7 40 C14 39 22 38 24 32" fill="currentColor"/>'),
  eraser: s('<path d="M8 30 L26 12 L38 24 L22 40 H14 Z" fill="#fff"/><path d="M17 21 L29 33"/><path d="M22 40 H40"/>'),
  palette: s('<path d="M24 7 C14 7 7 14 7 23 C7 33 15 40 23 40 C27 40 27 36 25 34 C23 31 25 28 29 28 H33 C38 28 41 25 41 21 C41 13 33 7 24 7 Z"/><circle cx="16" cy="22" r="2.5" fill="currentColor"/><circle cx="21" cy="15" r="2.5" fill="currentColor"/><circle cx="30" cy="15" r="2.5" fill="currentColor"/>'),
  sparkle: s('<path d="M22 6 C23 16 26 20 36 22 C26 24 23 28 22 38 C21 28 18 24 8 22 C18 20 21 16 22 6 Z" fill="currentColor" stroke-width="2.5"/><path d="M38 30 C38.5 34 39.5 35.5 43 36 C39.5 36.5 38.5 38 38 42 C37.5 38 36.5 36.5 33 36 C36.5 35.5 37.5 34 38 30 Z" fill="currentColor" stroke-width="1.5"/>'),
  replay: s('<path d="M38 24 A14 14 0 1 1 33 13"/><path d="M34 5 L34 14 L25 14"/>'),
  plus: s('<path d="M24 10 V38 M10 24 H38" stroke-width="6"/>'),
  gear: s('<circle cx="24" cy="24" r="6"/><path d="M24 6 V11 M24 37 V42 M6 24 H11 M37 24 H42 M11 11 L15 15 M33 33 L37 37 M11 37 L15 33 M33 15 L37 11"/>'),
  sterLeeg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 L29.5 17 L43 18 L32.5 27 L36 41 L24 33.5 L12 41 L15.5 27 L5 18 L18.5 17 Z" fill="currentColor" stroke="rgba(43,34,51,.25)" stroke-width="3" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 L29.5 17 L43 18 L32.5 27 L36 41 L24 33.5 L12 41 L15.5 27 L5 18 L18.5 17 Z" fill="#ffd23f" stroke="#e8a400" stroke-width="3" stroke-linejoin="round"/></svg>',
  images: s('<rect x="8" y="10" width="32" height="28" rx="5"/><circle cx="18" cy="20" r="3.5" fill="currentColor"/><path d="M10 35 L21 26 L28 32 L33 28 L40 34"/>'),
  music: s('<path d="M18 34 V12 L38 8 V30"/><circle cx="13" cy="34" r="5" fill="currentColor"/><circle cx="33" cy="30" r="5" fill="currentColor"/>'),
  speaker: s('<path d="M8 19 H15 L25 10 V38 L15 29 H8 Z" fill="currentColor"/><path d="M31 18 C34 21 34 27 31 30"/><path d="M36 13 C42 19 42 29 36 35"/>'),
  off: s('<path d="M10 10 L38 38" stroke="#ff4d4d" stroke-width="6"/>'),
  trash: s('<path d="M10 14 H38"/><path d="M19 14 V9 H29 V14"/><path d="M13 14 L15 40 H33 L35 14"/><path d="M21 21 V33 M27 21 V33"/>'),
  download: s('<path d="M24 8 V30"/><path d="M14 21 L24 31 L34 21"/><path d="M9 38 H39"/>'),
  lock: s('<rect x="10" y="21" width="28" height="20" rx="5"/><path d="M16 21 V15 A8 8 0 0 1 32 15 V21"/>'),
  close: s('<path d="M13 13 L35 35 M35 13 L13 35" stroke-width="6"/>'),
  hand: s('<path d="M17 25 V12 A3 3 0 0 1 23 12 V23 M23 21 V9 A3 3 0 0 1 29 9 V23 M29 22 V12 A3 3 0 0 1 35 12 V28 C35 37 30 42 23 42 C17 42 14 38 11 33 L8 27 A3 3 0 0 1 13 24 L17 29"/>'),
  brushSmall: s('<circle cx="24" cy="24" r="6" fill="currentColor"/>'),
  brushBig: s('<circle cx="24" cy="24" r="13" fill="currentColor"/>')
};
