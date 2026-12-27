import { distToSegment, pointInRing, WORLD, type Outline, type Pt } from './geometry';

export const GRID = 128;
export const CELL = WORLD / GRID;
// Two diagonal neighbours on opposite sides of a wall cannot both be this far from it.
export const WALL_MARGIN = CELL * 0.73;

export interface Shell extends Outline {
  mouthCenter: Pt;
  mouthWidth: number;
  inward: Pt;
  /** Distance to the nearest wall, negative outside the shell. */
  room: Float32Array;
  /** Shortest path length from the mouth, Infinity where no path exists. */
  depth: Float32Array;
  /** One bit per reachable cell. */
  cavity: Uint32Array;
  /** One bit per cell outside the shell, clear of the wall. */
  outside: Uint32Array;
  cavityCells: number;
  maxRadius: number;
  maxDepth: number;
}

export function cellAt(x: number, y: number): number {
  const cx = Math.floor(x / CELL);
  const cy = Math.floor(y / CELL);
  return cx < 0 || cy < 0 || cx >= GRID || cy >= GRID ? -1 : cy * GRID + cx;
}

export function buildShell(outline: Outline): Shell {
  const { wall, ring, mouth } = outline;
  const [a, b] = mouth;
  const mouthWidth = Math.hypot(b.x - a.x, b.y - a.y);
  const mouthCenter = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  let inward = { x: -(b.y - a.y) / mouthWidth, y: (b.x - a.x) / mouthWidth };
  if (!pointInRing(mouthCenter.x + inward.x * 6, mouthCenter.y + inward.y * 6, ring)) {
    inward = { x: -inward.x, y: -inward.y };
  }

  const room = new Float32Array(GRID * GRID);
  const depth = new Float32Array(GRID * GRID).fill(Infinity);
  const queue: number[] = [];
  for (let i = 0; i < room.length; i++) {
    const x = ((i % GRID) + 0.5) * CELL;
    const y = (Math.floor(i / GRID) + 0.5) * CELL;
    let d = Infinity;
    for (let k = 0; k < wall.length - 1; k++) d = Math.min(d, distToSegment(x, y, wall[k], wall[k + 1]));
    const toMouth = distToSegment(x, y, a, b);
    const inside = pointInRing(x, y, ring);
    room[i] = inside ? d : -Math.min(d, toMouth);
    if (inside && d > WALL_MARGIN && toMouth < CELL * 1.5) {
      depth[i] = toMouth;
      queue.push(i);
    }
  }

  for (let head = 0; head < queue.length; head++) {
    const i = queue[head];
    const cx = i % GRID;
    const cy = Math.floor(i / GRID);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) continue;
        const n = ny * GRID + nx;
        const next = depth[i] + Math.hypot(dx, dy) * CELL;
        if (room[n] > WALL_MARGIN && next < depth[n] - 1e-3) {
          depth[n] = next;
          queue.push(n);
        }
      }
    }
  }

  const cavity = new Uint32Array((GRID * GRID) / 32);
  const outside = new Uint32Array(cavity.length);
  let cavityCells = 0;
  let maxRadius = 0;
  let maxDepth = 0;
  for (let i = 0; i < depth.length; i++) {
    if (room[i] < -WALL_MARGIN) outside[i >> 5] |= 1 << (i & 31);
    if (depth[i] === Infinity) continue;
    cavity[i >> 5] |= 1 << (i & 31);
    cavityCells++;
    maxRadius = Math.max(maxRadius, room[i]);
    maxDepth = Math.max(maxDepth, depth[i]);
  }
  return { ...outline, mouthCenter, mouthWidth, inward, room, depth, cavity, outside, cavityCells, maxRadius, maxDepth };
}
