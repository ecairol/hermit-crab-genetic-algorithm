import type { Genome } from './crab';
import type { Crab } from './evolution';
import type { Shell } from './shell';

export type Speed = 'slow' | 'normal' | 'fast';

export type ToWorker =
  | { type: 'shell'; shell: Shell; epoch: number; keep: boolean }
  | { type: 'running'; running: boolean }
  | { type: 'speed'; speed: Speed }
  | { type: 'radiation'; radiation: number };

/** The ranks that the page shows from each beach. */
export const SHOWN_RANKS = [1, 20, 40, 60, 90, 120];

export interface Moment {
  generation: number;
  /** The best crab of each beach. */
  best: Crab[];
}

export interface FromWorker {
  epoch: number;
  moments: Moment[];
  /** A sample of each beach, best crab first. */
  beaches: Genome[][];
  /** For each beach, the mean number of mutated genes in a child, or null before the first children. */
  mutated: (number | null)[];
  settled: boolean;
}
