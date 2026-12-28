import { describe, expect, it } from 'vitest';
import { enter, grow, SAMPLES } from '../src/crab';
import { Evolution, seededRng } from '../src/evolution';
import { outlineFromStroke, type Pt } from '../src/geometry';
import { PRESETS } from '../src/presets';
import { buildShell } from '../src/shell';

const shellFrom = (stroke: Pt[]) => {
  const result = outlineFromStroke(stroke);
  if (!result.ok) throw new Error(result.reason);
  return buildShell(result.outline);
};
const preset = (name: string) => shellFrom(PRESETS.find((p) => p.name === name)!.stroke);

const circle = (turn: number): Pt[] =>
  Array.from({ length: 100 }, (_, i) => ({
    x: 200 + 100 * Math.cos((i / 99) * turn * 2 * Math.PI),
    y: 200 + 100 * Math.sin((i / 99) * turn * 2 * Math.PI),
  }));

const SHELLS = [
  ...PRESETS,
  {
    name: '2016 triangle',
    stroke: [{ x: 2, y: 22 }, { x: 2, y: 10 }, { x: 25, y: 25 }, { x: 2, y: 48 }, { x: 2, y: 35 }],
  },
];

describe('outlineFromStroke', () => {
  it('opens a mouth in a closed or overshot loop', () => {
    for (const turn of [1, 1.05]) expect(shellFrom(circle(turn)).mouthWidth).toBeGreaterThan(40);
  });

  it('rejects lines, wide arcs and figure eights', () => {
    const eight = Array.from({ length: 100 }, (_, i) => {
      const a = (i / 99) * 2 * Math.PI + 0.7;
      return { x: 200 + 100 * Math.sin(a), y: 200 + 80 * Math.sin(2 * a) };
    });
    for (const stroke of [[], [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 300, y: 5 }], circle(0.5), eight]) {
      expect(outlineFromStroke(stroke).ok).toBe(false);
    }
  });

  it('gives a spiral one long passage from the mouth', () => {
    const shell = preset('Spiral');
    expect(shell.maxDepth).toBeGreaterThan(300);
  });
});

describe('enter', () => {
  it('starts outside the shell and ends in place', () => {
    const shell = preset('Horn');
    const evo = new Evolution(shell, seededRng(3));
    for (let i = 0; i < 100; i++) evo.step();
    const home = grow(evo.best.genome, shell);
    const waiting = enter(home, shell, 0);
    expect(waiting.headShift).toBeGreaterThan(50);
    const settled = enter(home, shell, 1);
    expect(settled.headShift).toBe(0);
    for (let i = 0; i < SAMPLES; i++) {
      expect(settled.body.x[i]).toBeCloseTo(home.x[i], 1);
      expect(settled.body.y[i]).toBeCloseTo(home.y[i], 1);
    }
  });
});

describe('Evolution', () => {
  for (const { name, stroke } of SHELLS) {
    it(`fits a crab to the ${name} shell`, () => {
      const shell = shellFrom(stroke);
      const evo = new Evolution(shell, seededRng(1));
      let previous = evo.best.fit.score;
      for (let i = 0; i < 500; i++) {
        evo.step();
        expect(evo.best.fit.score).toBeGreaterThanOrEqual(previous);
        previous = evo.best.fit.score;
      }
      expect(evo.best.fit.fill).toBeGreaterThan(0.6);
      expect(evo.best.fit.beyond).toBeLessThan(0.05);
    }, 30_000);
  }

  it('records the parents and the gene sources of each child', () => {
    const evo = new Evolution(preset('Conch'), seededRng(3));
    evo.step();
    const children = evo.beaches.flat().filter((c) => c.origin?.born === 1);
    expect(children).toHaveLength(236);
    for (const { genome, origin } of children) {
      const { parents, from, mutated } = origin!;
      genome.forEach((v, i) => mutated[i] || expect(v).toBeCloseTo(parents[from[i]][i], 2));
    }
  });


  it('fits worse on the radioactive beach', () => {
    const evo = new Evolution(preset('Horn'), seededRng(5));
    for (let i = 0; i < 200; i++) evo.step();
    const [normal, radioactive] = evo.beaches.map((b) => b[0].fit.score);
    expect(normal).toBeGreaterThan(radioactive + 0.05);
  }, 30_000);

  it('adapts when the shell changes', () => {
    const evo = new Evolution(preset('Spiral'), seededRng(7));
    for (let i = 0; i < 300; i++) evo.step();
    const settled = evo.best.fit.score;
    evo.changeShell(preset('Horn'));
    const moved = evo.best.fit.score;
    for (let i = 0; i < 400; i++) evo.step();
    expect(moved).toBeLessThan(settled);
    expect(evo.best.fit.score).toBeGreaterThan(moved + 0.1);
    expect(evo.best.fit.beyond).toBeLessThan(0.05);
    expect(evo.best.fit.spill).toBeLessThan(0.05);
  }, 30_000);
});
