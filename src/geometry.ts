export interface Pt {
  x: number;
  y: number;
}

export interface Outline {
  wall: Pt[];
  ring: Pt[];
  mouth: [Pt, Pt];
}

export type OutlineResult = { ok: true; outline: Outline } | { ok: false; reason: string };

export const WORLD = 512;
const SHELL_SIZE = 360;
const STEP = 5;
const MIN_MOUTH = 44;
const MIN_AREA = 7000;

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

export function distToSegment(px: number, py: number, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2)) : 0;
  return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
}

export function pointInRing(x: number, y: number, ring: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function ringArea(ring: Pt[]): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += ring[j].x * ring[i].y - ring[i].x * ring[j].y;
  }
  return Math.abs(sum / 2);
}

function crosses(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const side = (p: Pt, q: Pt, r: Pt) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

function resample(points: Pt[], step: number): Pt[] {
  const out = [points[0]];
  let prev = points[0];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const next = points[i];
    let d = dist(prev, next);
    while (carry + d >= step) {
      const t = (step - carry) / d;
      prev = { x: prev.x + (next.x - prev.x) * t, y: prev.y + (next.y - prev.y) * t };
      out.push(prev);
      d = dist(prev, next);
      carry = 0;
    }
    carry += d;
    prev = next;
  }
  return out;
}

function smooth(points: Pt[]): Pt[] {
  return points.map((p, i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    return a && b ? { x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4 } : p;
  });
}

function normalize(points: Pt[]): Pt[] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0;
  const h = Math.max(...ys) - y0;
  const s = SHELL_SIZE / Math.max(w, h, 1);
  return points.map((p) => ({
    x: WORLD / 2 + (p.x - x0 - w / 2) * s,
    y: WORLD / 2 + (p.y - y0 - h / 2) * s,
  }));
}

function firstCrossing(p: Pt[]): [number, number] | null {
  for (let i = 0; i < p.length - 1; i++) {
    for (let j = i + 2; j < p.length - 1; j++) {
      if (crosses(p[i], p[i + 1], p[j], p[j + 1])) return [i, j];
    }
  }
  return null;
}

/** Drops small pen loops, and keeps only the main loop when the ends overshoot. */
function removeCrossings(points: Pt[]): Pt[] | null {
  let p = points;
  for (let n = 0; n < 30; n++) {
    const hit = firstCrossing(p);
    if (!hit) return p;
    const [i, j] = hit;
    const share = (j - i) / p.length;
    if (share > 0.6) p = p.slice(i + 1, j + 1);
    else if (share < 0.12) p = [...p.slice(0, i + 1), ...p.slice(j + 1)];
    else return null;
  }
  return null;
}

function crossesWall(a: Pt, b: Pt, wall: Pt[]): boolean {
  for (let i = 0; i < wall.length - 1; i++) {
    if (crosses(a, b, wall[i], wall[i + 1])) return true;
  }
  return false;
}

/** For a spiral, the mouth runs from the outer tip to the whorl beside it. */
function spiralOutline(wall: Pt[]): Outline | null {
  const tip = wall[wall.length - 1];
  let hit = -1;
  let best = Infinity;
  for (let i = 0; i < wall.length - 1; i++) {
    const d = dist(wall[i], tip);
    const arc = (wall.length - 1 - i) * STEP;
    if (arc > d * 2.5 && d < best && !crossesWall(wall[i], tip, wall)) {
      best = d;
      hit = i;
    }
  }
  if (hit < 0 || best < MIN_MOUTH / 2) return null;
  return { wall, ring: wall.slice(hit), mouth: [tip, wall[hit]] };
}

export function outlineFromStroke(raw: Pt[]): OutlineResult {
  if (raw.length < 3) return { ok: false, reason: 'Draw the shell in one long stroke.' };
  const even = smooth(smooth(resample(normalize(raw), STEP)));
  let wall = removeCrossings(even);
  if (!wall || wall.length < 20) {
    return { ok: false, reason: 'The line crosses itself. Try again without a crossing.' };
  }
  while (wall.length > 20 && dist(wall[0], wall[wall.length - 1]) < MIN_MOUTH) wall = wall.slice(0, -1);

  const first = wall[0];
  const last = wall[wall.length - 1];
  const gap = dist(first, last);
  let outline: Outline | null = null;
  if (!crossesWall(last, first, wall)) {
    if (gap < wall.length * STEP * 0.45) outline = { wall, ring: wall, mouth: [last, first] };
  } else {
    const options = [spiralOutline(wall), spiralOutline([...wall].reverse())].filter((o) => o !== null);
    outline = options.sort((a, b) => ringArea(b.ring) - ringArea(a.ring))[0] ?? null;
  }
  if (!outline) return { ok: false, reason: 'The mouth is too wide. End the line closer to its start.' };
  if (ringArea(outline.ring) < MIN_AREA) {
    return { ok: false, reason: 'No crab can fit in there. Draw a rounder shell.' };
  }
  return { ok: true, outline };
}
