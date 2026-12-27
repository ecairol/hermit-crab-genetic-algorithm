import type { Pt } from './geometry';

const polar = (cx: number, cy: number, r: number, a: number): Pt => ({
  x: cx + r * Math.cos(a),
  y: cy + r * Math.sin(a),
});

function spiral(): Pt[] {
  return Array.from({ length: 300 }, (_, i) => {
    const t = i / 299;
    return polar(0, 0, 22 * Math.exp(1.8 * t), t * Math.PI * 2 * 2.7);
  });
}

function throughPoints(p: number[][]): Pt[] {
  const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  const out: Pt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      const mix = (n: number) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * t +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
          (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push({ x: mix(0), y: mix(1) });
    }
  }
  return out;
}

export const PRESETS: { name: string; stroke: Pt[] }[] = [
  {
    name: 'Conch',
    stroke: throughPoints([
      [150, 330], [95, 285], [60, 215], [75, 165], [115, 145], [120, 112], [155, 100], [163, 70], [192, 60],
      [215, 18], [238, 60], [268, 72], [275, 102], [312, 116], [318, 150], [345, 180], [340, 240], [300, 300], [225, 345],
    ]),
  },
  { name: 'Spiral', stroke: spiral() },
  {
    name: 'Horn',
    stroke: throughPoints([
      [40, 250], [50, 170], [95, 90], [170, 45], [260, 40], [335, 75], [375, 140], [330, 118], [265, 112], [210, 130],
      [170, 175], [150, 250],
    ]),
  },
];
