import type { Motor } from './motor';
/** The shared game logic of the X-Wall game "Tekentalent" (same file as in the Construct project). */
export default class DrawGame {
  constructor(runtime: Motor);
  gewonnen: boolean;
  menu(): void;
  kiesStart(): void;
  aftellen(): void;
  voorbereiden(): void;
  start(): void;
}
