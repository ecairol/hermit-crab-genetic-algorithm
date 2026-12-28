import { clawSpan, enter, GENE, grow, newBody, SAMPLES, SUBSTEPS, type Body, type Genome } from './crab';
import type { Pt } from './geometry';
import type { Shell } from './shell';

export const INK = '#102a3c';
const GREEN = '#2a6f47';
export const BEACH_LINE = ['#14506e', '#7d5210'];
export const BEACH_SAND = ['#e9d3a3', '#e9d3a3'];
const WALL = '#ffd9a0';
const HOLLOW = '#fbf6ea';

type Ctx = CanvasRenderingContext2D;

export function trace(ctx: Ctx, points: Pt[]) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
}

const hueOf = (g: Genome) => g[GENE.hue] * 360;

function drawWall(ctx: Ctx, shell: Shell) {
  ctx.lineCap = ctx.lineJoin = 'round';
  trace(ctx, shell.wall);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 15;
  ctx.stroke();
  ctx.strokeStyle = WALL;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#e8924f';
  ctx.setLineDash([3, 15]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineCap = 'round';
}

function drawAbdomen(ctx: Ctx, g: Genome, { x, y, r }: Body, detail: boolean) {
  const disc = (i: number, extra: number) => {
    ctx.beginPath();
    ctx.arc(x[i], y[i], Math.max(1, r[i] + extra), 0, Math.PI * 2);
    ctx.fill();
  };
  const hue = hueOf(g);
  if (detail) {
    ctx.fillStyle = INK;
    for (let i = 0; i < SAMPLES; i++) disc(i, 2.5);
  }
  for (let i = SAMPLES - 1; i >= 0; i--) {
    const band = detail && Math.floor(i / 5) % 2 === 1;
    ctx.fillStyle = `hsl(${hue} 80% ${band ? 68 : 74}%)`;
    disc(i, 0);
  }
}

function drawHead(ctx: Ctx, g: Genome, shell: Shell, detail: boolean, shift = 0) {
  const { mouthCenter: m, inward, mouthWidth } = shell;
  const hue = hueOf(g);
  const span = clawSpan(g);
  const head = Math.max(12, Math.min(34, mouthWidth * 0.27));
  const line = detail ? 3 : 6;
  const skin = `hsl(${hue} 78% 58%)`;

  ctx.save();
  // Local axes: +x points out of the shell, y runs along the mouth.
  ctx.translate(m.x - inward.x * shift, m.y - inward.y * shift);
  ctx.rotate(Math.atan2(-inward.y, -inward.x));
  ctx.lineCap = ctx.lineJoin = 'round';

  const limb = (points: number[][], width: number) => {
    for (const [color, w] of [[INK, width + line * 2], [skin, width]] as const) {
      ctx.beginPath();
      points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }
  };
  const half = mouthWidth / 2;
  for (const side of [-1, 1]) {
    limb([[4, side * head * 0.5], [head * 0.7, side * (half + 14)], [head * 1.5, side * (half + 22)]], 4);
    limb([[8, side * head * 0.4], [head * 1.2, side * (half + 2)], [head * 2, side * (half + 8)]], 4);
  }

  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.beginPath();
  ctx.ellipse(head * 0.3, 0, head, head * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const share = 0.35 + 0.3 * g[GENE.clawBalance];
  for (const [side, size] of [[-1, share], [1, 1 - share]]) {
    const radius = (span * size) / 2;
    const cy = side * (span / 2 - radius);
    const cx = head * 0.75 + radius * 0.35;
    ctx.fillStyle = skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.15, cy);
    ctx.ellipse(cx, cy, radius * 1.15, radius, 0, 0.32, Math.PI * 2 - 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const stalk = Math.max(head, span * 0.32) * (0.75 + g[GENE.eyes] * 0.8);
  for (const side of [-1, 1]) {
    const ex = head * 0.9 + stalk;
    const ey = side * head * 0.32;
    limb([[head * 0.9, ey], [ex, ey]], 3);
    ctx.fillStyle = '#fff';
    ctx.lineWidth = line;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.arc(ex, ey, head * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + 2, ey, head * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function boundsOf(points: Pt[]): Box {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function union(a: Box, b: Box): Box {
  const pad = 8;
  const x = Math.min(a.x, b.x) - pad;
  const y = Math.min(a.y, b.y) - pad;
  return {
    x,
    y,
    w: Math.max(a.x + a.w, b.x + b.w) + pad - x,
    h: Math.max(a.y + a.h, b.y + b.h) + pad - y,
  };
}

function crabBounds(g: Genome, shell: Shell, { x, y, r } = grow(g, shell), shift = 0): Box {
  const { mouthCenter: m, inward, mouthWidth } = shell;
  const points: Pt[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    points.push({ x: x[i] - r[i], y: y[i] - r[i] }, { x: x[i] + r[i], y: y[i] + r[i] });
  }
  const side = Math.max(mouthWidth / 2 + 28, clawSpan(g) / 2);
  const reach = shift + 50 + clawSpan(g) * 0.4;
  for (const s of [-side, side]) {
    points.push({ x: m.x - inward.y * s, y: m.y + inward.x * s });
    points.push({ x: m.x - inward.x * reach - inward.y * s, y: m.y - inward.y * reach + inward.x * s });
  }
  return boundsOf(points);
}

interface View {
  scale: number;
  x: number;
  y: number;
}

/** Centers bounds in a cell at the given scale, or smaller if they do not fit. */
function fitView(bounds: Box, cell: Box, scale: number): View {
  const s = Math.min(scale, cell.w / bounds.w, cell.h / bounds.h);
  return {
    scale: s,
    x: cell.x + cell.w / 2 - (bounds.x + bounds.w / 2) * s,
    y: cell.y + cell.h / 2 - (bounds.y + bounds.h / 2) * s,
  };
}

function withView(ctx: Ctx, view: View, draw: () => void) {
  ctx.save();
  ctx.translate(view.x, view.y);
  ctx.scale(view.scale, view.scale);
  draw();
  ctx.restore();
}

const place = (ctx: Ctx, bounds: Box, cell: Box, scale: number, draw: () => void) =>
  withView(ctx, fitView(bounds, cell, scale), draw);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixView = (a: View, b: View, t: number): View => ({
  scale: mix(a.scale, b.scale, t),
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
});
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const phase = (t: number, from: number, to: number) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));

function drawHollow(ctx: Ctx, shell: Shell) {
  trace(ctx, shell.ring);
  ctx.fillStyle = HOLLOW;
  ctx.fill();
}

export interface Cells {
  shell: Box;
  crab: Box;
  finale: Box;
}

/** The crab walks to the mouth, then backs into the shell. Time runs from 0 to 1. */
export function drawMoveIn(ctx: Ctx, shell: Shell, genome: Genome, cells: Cells, scale: number, time: number) {
  const approach = phase(time, 0, 0.4);
  const home = grow(genome, shell);
  const { body, headShift } = enter(home, shell, phase(time, 0.4, 1));
  const waiting = enter(home, shell, 0);
  const wall = boundsOf(shell.wall);
  const outside = crabBounds(genome, shell, waiting.body, waiting.headShift);
  const inPlace = crabBounds(genome, shell, home);
  const together = mixView(
    fitView(union(wall, outside), cells.finale, scale * 1.4),
    fitView(union(wall, inPlace), cells.finale, scale * 1.8),
    phase(time, 0.4, 1),
  );
  const shellView = mixView(fitView(wall, cells.shell, scale), together, approach);
  const crabView = mixView(fitView(inPlace, cells.crab, scale), together, approach);

  const pose = newBody();
  for (const key of ['x', 'y', 'r'] as const) {
    for (let i = 0; i < SAMPLES; i++) pose[key][i] = mix(home[key][i], body[key][i], approach);
  }
  withView(ctx, shellView, () => drawHollow(ctx, shell));
  withView(ctx, crabView, () => drawAbdomen(ctx, genome, pose, true));
  withView(ctx, shellView, () => drawWall(ctx, shell));
  withView(ctx, crabView, () => drawHead(ctx, genome, shell, true, headShift * approach));
}

/** The crab in place inside the shell, at a fixed scale, with one body segment marked. */
export function drawInShell(ctx: Ctx, shell: Shell, genome: Genome, cell: Box, segment: number | null) {
  const wall = boundsOf(shell.wall);
  const margin = 85;
  const bounds = { x: wall.x - margin, y: wall.y - margin, w: wall.w + margin * 2, h: wall.h + margin * 2 };
  place(ctx, bounds, cell, Infinity, () => {
    const body = grow(genome, shell);
    drawHollow(ctx, shell);
    drawAbdomen(ctx, genome, body, true);
    drawWall(ctx, shell);
    drawHead(ctx, genome, shell, true);
    if (segment === null) return;
    const i = segment * SUBSTEPS;
    ctx.beginPath();
    ctx.arc(body.x[i], body.y[i], body.r[i], 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 5;
    ctx.stroke();
  });
}

export function drawShell(ctx: Ctx, shell: Shell, cell: Box, scale: number) {
  place(ctx, boundsOf(shell.wall), cell, scale, () => {
    drawHollow(ctx, shell);
    drawWall(ctx, shell);
  });
}

export function drawCrab(ctx: Ctx, shell: Shell, genome: Genome, cell: Box, scale: number, detail: boolean) {
  place(ctx, crabBounds(genome, shell), cell, scale, () => {
    drawAbdomen(ctx, genome, grow(genome, shell), detail);
    drawHead(ctx, genome, shell, detail);
  });
}

let layer: HTMLCanvasElement | undefined;

/** A faint crab. The separate layer keeps the body discs that overlap at one opacity. */
export function drawGhost(ctx: Ctx, shell: Shell, genome: Genome, cell: Box, scale: number, alpha: number) {
  const ratio = window.devicePixelRatio || 1;
  layer ??= document.createElement('canvas');
  layer.width = Math.ceil(cell.w * ratio);
  layer.height = Math.ceil(cell.h * ratio);
  const off = layer.getContext('2d')!;
  off.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawCrab(off, shell, genome, { ...cell, x: 0, y: 0 }, scale, true);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, cell.x, cell.y, cell.w, cell.h);
  ctx.restore();
}

/** Matches the canvas buffer to its CSS size and returns a cleared context in CSS pixels. */
export function prepare(canvas: HTMLCanvasElement): { ctx: Ctx; w: number; h: number } {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const bw = Math.round(w * ratio);
  const bh = Math.round(h * ratio);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
