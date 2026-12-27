import type { Genome } from './crab';
import type { Fit } from './fitness';
import type { Shell } from './shell';

export type Speed = 'slow' | 'normal' | 'fast';

export type ToWorker =
  | { type: 'shell'; shell: Shell; epoch: number; keep: boolean }
  | { type: 'running'; running: boolean }
  | { type: 'speed'; speed: Speed }
  | { type: 'mutation'; mutation: number };

/** The ranks that the page shows from each family. */
export const SHOWN_RANKS = [1, 10, 20, 30, 45, 60];

export interface Moment {
  generation: number;
  genome: Genome;
  fit: Fit;
  median: number;
}

export interface FromWorker {
  epoch: number;
  moments: Moment[];
  /** A sample of each family, best crab first. */
  families: Genome[][];
  settled: boolean;
}
