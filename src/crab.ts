import { cellAt, WALL_MARGIN, type Shell } from './shell';

export const SEGMENTS = 7;
export const SUBSTEPS = 10;
export const SAMPLES = SEGMENTS * SUBSTEPS;

/** Every gene is a number from 0 to 1. The body genes run from the mouth to the tail. */
export type Genome = Float32Array;

export const GENE = {
  offset: 0,
  heading: 1,
  length: 2,
  claw: 3,
  clawBalance: 4,
  eyes: 5,
  hue: 6,
  widths: 7,
  bends: 7 + SEGMENTS,
} as const;
export const GENOME_SIZE = GENE.bends + SEGMENTS;

export interface Body {
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  step: number;
}

export const newBody = (): Body => ({
  x: new Float32Array(SAMPLES),
  y: new Float32Array(SAMPLES),
  r: new Float32Array(SAMPLES),
  step: 0,
});

/** Body length as a multiple of the shell depth. */
export const lengthOf = (gene: number) => 0.15 + 2 * gene;

export const clawSpan = (g: Genome) => 16 + g[GENE.claw] * 160;

const MAX_BEND = (150 * Math.PI) / 180;

export function grow(g: Genome, shell: Shell, body: Body = newBody()): Body {
  const { mouthCenter: m, inward, mouthWidth } = shell;
  const slide = (g[GENE.offset] - 0.5) * mouthWidth * 0.6;
  let x = m.x + inward.x * 7 - inward.y * slide;
  let y = m.y + inward.y * 7 + inward.x * slide;
  let angle = Math.atan2(inward.y, inward.x) + (g[GENE.heading] - 0.5) * 2.4;
  const step = (shell.maxDepth * lengthOf(g[GENE.length])) / SAMPLES;
  body.step = step;

  for (let i = 0; i < SAMPLES; i++) {
    const seg = Math.floor(i / SUBSTEPS);
    const t = (i % SUBSTEPS) / SUBSTEPS;
    const w0 = g[GENE.widths + seg];
    const w1 = seg + 1 < SEGMENTS ? g[GENE.widths + seg + 1] : 0;
    body.x[i] = x;
    body.y[i] = y;
    body.r[i] = shell.maxRadius * (0.05 + (w0 + (w1 - w0) * t));
    angle += ((g[GENE.bends + seg] - 0.5) * 2 * MAX_BEND) / SUBSTEPS;
    x += Math.cos(angle) * step;
    y += Math.sin(angle) * step;
  }
  return body;
}

const WAITING_LENGTH = 150;
const WAITING_RADIUS = 95;

/**
 * The body while it backs into the shell, tail first.
 * At progress 0 the whole body waits outside, and at progress 1 it is in place.
 */
export function enter(home: Body, shell: Shell, progress: number): { body: Body; headShift: number } {
  const { inward, mouthWidth, room } = shell;
  const body = newBody();
  body.step = home.step;
  const length = home.step * (SAMPLES - 1);
  const gather = Math.min(1, WAITING_LENGTH / length);
  const left = (1 - progress) * length;
  for (let i = 0; i < SAMPLES; i++) {
    const s = i * home.step - left;
    if (s < 0) {
      const d = -s * gather;
      body.x[i] = home.x[0] - inward.x * d;
      body.y[i] = home.y[0] - inward.y * d;
      body.r[i] = Math.min(home.r[i], WAITING_RADIUS, mouthWidth * 0.42 + d * 0.8);
    } else {
      const at = Math.min(SAMPLES - 1, s / home.step);
      const low = Math.floor(at);
      const high = Math.min(SAMPLES - 1, low + 1);
      body.x[i] = home.x[low] + (home.x[high] - home.x[low]) * (at - low);
      body.y[i] = home.y[low] + (home.y[high] - home.y[low]) * (at - low);
      const cell = cellAt(body.x[i], body.y[i]);
      const limit = cell < 0 ? 0 : Math.max(0, room[cell]) + WALL_MARGIN;
      body.r[i] = Math.min(home.r[i], limit);
    }
  }
  return { body, headShift: left * gather };
}
