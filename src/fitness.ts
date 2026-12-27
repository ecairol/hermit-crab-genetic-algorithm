import { clawSpan, grow, newBody, SAMPLES, type Genome } from './crab';
import { CELL, cellAt, GRID, WALL_MARGIN, type Shell } from './shell';

export interface Fit {
  score: number;
  /** Share of the cavity that the body fills. */
  fill: number;
  /** Share of the body length that lies past the first wall it hits. */
  beyond: number;
  /** Body area squeezed into the walls, as a share of the cavity. */
  squeeze: number;
  /** Area that pokes out of the shell, as a share of the cavity. */
  spill: number;
  /** How well the claws close the mouth. */
  seal: number;
}

const body = newBody();
const WORDS = GRID / 32;
const covered = new Uint32Array(GRID * WORDS);
const spilled = new Uint32Array(GRID * WORDS);

function bitCount(v: number): number {
  v -= (v >>> 1) & 0x55555555;
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

function coverDisc(mask: Uint32Array, x: number, y: number, r: number) {
  const y0 = Math.max(0, Math.ceil((y - r) / CELL - 0.5));
  const y1 = Math.min(GRID - 1, Math.floor((y + r) / CELL - 0.5));
  for (let row = y0; row <= y1; row++) {
    const dy = (row + 0.5) * CELL - y;
    const half = Math.sqrt(Math.max(0, r * r - dy * dy));
    const x0 = Math.max(0, Math.ceil((x - half) / CELL - 0.5));
    const x1 = Math.min(GRID - 1, Math.floor((x + half) / CELL - 0.5));
    if (x1 < x0) continue;
    const first = x0 >> 5;
    const last = x1 >> 5;
    for (let w = first; w <= last; w++) {
      const from = w === first ? -1 << (x0 & 31) : -1;
      const to = w === last ? -1 >>> (31 - (x1 & 31)) : -1;
      mask[row * WORDS + w] |= from & to;
    }
  }
}

export function measure(g: Genome, shell: Shell): Fit {
  const { room, depth, cavity, outside, cavityCells, mouthWidth } = shell;
  const { x, y, r, step } = grow(g, shell, body);
  const cavityArea = cavityCells * CELL * CELL;
  covered.fill(0);
  spilled.fill(0);

  let swept = 0;
  let squeezed = 0;
  let previousDepth = 0;
  let reached = 0;

  for (; reached < SAMPLES; reached++) {
    const i = reached;
    const cell = cellAt(x[i], y[i]);
    if (cell < 0 || depth[cell] === Infinity) break;
    // On an open path, depth cannot change faster than the body advances.
    if (i > 0 && Math.abs(depth[cell] - previousDepth) > step * 3 + CELL * 2) break;
    previousDepth = depth[cell];

    const limit = room[cell] + WALL_MARGIN;
    const radius = Math.min(r[i], limit);
    squeezed += Math.max(0, r[i] - limit) * 2 * step;
    swept += radius * 2 * step;

    coverDisc(covered, x[i], y[i], radius);
    if (r[i] > limit) coverDisc(spilled, x[i], y[i], r[i]);
  }

  for (let i = reached; i < SAMPLES; i++) coverDisc(spilled, x[i], y[i], r[i]);

  let filledCells = 0;
  let coveredCells = 0;
  let spilledCells = 0;
  for (let w = 0; w < covered.length; w++) {
    spilledCells += bitCount(spilled[w] & outside[w]);
    if (!covered[w]) continue;
    coveredCells += bitCount(covered[w]);
    filledCells += bitCount(covered[w] & cavity[w]);
  }

  const fill = filledCells / cavityCells;
  const beyond = 1 - reached / SAMPLES;
  const squeeze = squeezed / cavityArea;
  const spill = spilledCells / cavityCells;
  const overlap = Math.max(0, swept - coveredCells * CELL * CELL) / cavityArea;
  const seal = Math.max(0, 1 - Math.abs(clawSpan(g) / mouthWidth - 1));
  const score = 0.9 * fill + 0.1 * seal - squeeze - spill - 0.4 * overlap - 0.25 * beyond;
  return { score, fill, beyond, squeeze, spill, seal };
}
