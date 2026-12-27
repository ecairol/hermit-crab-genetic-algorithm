import { GENE, GENOME_SIZE, lengthOf, SEGMENTS, type Genome } from './crab';
import { measure, type Fit } from './fitness';
import type { Shell } from './shell';

export const FAMILIES = 4;
export const PER_FAMILY = 60;
const ELITE = 2;
const TOURNAMENT = 3;
const MIGRATE_EVERY = 30;
const SETTLE_AFTER = 200;
const SETTLE_GAIN = 0.003;

export type Rng = () => number;

export interface Crab {
  genome: Genome;
  fit: Fit;
}

export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export class Evolution {
  generation = 0;
  /** Scales how often and how far genes mutate. */
  mutation = 1;
  families: Crab[][];
  private markScore = -Infinity;
  private markGeneration = 0;

  constructor(
    private shell: Shell,
    private rng: Rng = Math.random,
  ) {
    this.families = Array.from({ length: FAMILIES }, () =>
      this.rank(Array.from({ length: PER_FAMILY }, () => this.randomGenome())),
    );
    this.markScore = this.best.fit.score;
  }

  get best(): Crab {
    return this.families.reduce((top, b) => (b[0].fit.score > top.fit.score ? b[0] : top), this.families[0][0]);
  }

  get median(): number {
    const scores = this.families.flatMap((b) => b.map((c) => c.fit.score)).sort((a, b) => a - b);
    return scores[scores.length >> 1];
  }

  get settled(): boolean {
    return this.generation - this.markGeneration >= SETTLE_AFTER;
  }

  /** Moves the living population into a new shell. */
  changeShell(shell: Shell) {
    this.shell = shell;
    this.families = this.families.map((b) => this.rank(b.map((c) => c.genome)));
    this.restartSettling();
  }

  restartSettling() {
    this.markScore = this.best.fit.score;
    this.markGeneration = this.generation;
  }

  step() {
    this.families = this.families.map((family) => {
      const next = family.slice(0, ELITE).map((c) => c.genome);
      while (next.length < PER_FAMILY) {
        next.push(this.mutate(this.cross(this.pick(family), this.pick(family))));
      }
      return this.rank(next);
    });
    this.generation++;
    if (this.generation % MIGRATE_EVERY === 0) this.migrate();
    const score = this.best.fit.score;
    if (score > this.markScore + SETTLE_GAIN) {
      this.markScore = score;
      this.markGeneration = this.generation;
    }
  }

  private rank(genomes: Genome[]): Crab[] {
    return genomes
      .map((genome) => ({ genome, fit: measure(genome, this.shell) }))
      .sort((a, b) => b.fit.score - a.fit.score);
  }

  private migrate() {
    const travellers = this.families.map((b) => b[0]);
    this.families.forEach((family, i) => {
      family[family.length - 1] = travellers[(i + FAMILIES - 1) % FAMILIES];
      family.sort((a, b) => b.fit.score - a.fit.score);
    });
  }

  private pick(family: Crab[]): Genome {
    let index = family.length;
    for (let i = 0; i < TOURNAMENT; i++) index = Math.min(index, Math.floor(this.rng() * family.length));
    return family[index].genome;
  }

  private randomGenome(): Genome {
    const g = Float32Array.from({ length: GENOME_SIZE }, () => this.rng());
    for (let i = 0; i < SEGMENTS; i++) g[GENE.bends + i] = clamp(0.5 + this.gauss() * 0.2);
    return g;
  }

  /** One cut point for the whole body, so a child keeps a working front from one parent. */
  private cross(a: Genome, b: Genome): Genome {
    const child = a.slice();
    if (this.rng() < 0.3) return child;
    for (let i = 0; i < GENE.widths; i++) if (this.rng() < 0.5) child[i] = b[i];
    child[GENE.offset] = a[GENE.offset];
    child[GENE.heading] = a[GENE.heading];
    const cut = Math.floor(this.rng() * (SEGMENTS + 1));
    for (let i = cut; i < SEGMENTS; i++) {
      child[GENE.widths + i] = b[GENE.widths + i];
      child[GENE.bends + i] = b[GENE.bends + i];
    }
    return child;
  }

  private mutate(g: Genome): Genome {
    const nudge = (i: number, size: number) => (g[i] = clamp(g[i] + this.gauss() * size * this.mutation));
    const reach = this.rng() < 0.5 ? 0.02 : 0.1;
    for (let i = 0; i < GENE.hue; i++) if (this.rng() < 0.12 * this.mutation) nudge(i, reach);
    for (let i = GENE.widths; i < GENOME_SIZE; i++) if (this.rng() < 0.1 * this.mutation) nudge(i, reach);
    if (this.rng() < 0.05 * this.mutation) g[GENE.widths + Math.floor(this.rng() * SEGMENTS * 2)] = this.rng();
    if (this.rng() < 0.3 * this.mutation) {
      // Opposite bends on two neighbours shift the tail sideways without a swing.
      const i = GENE.bends + Math.floor(this.rng() * (SEGMENTS - 1));
      const d = this.gauss() * 0.08 * this.mutation;
      g[i] = clamp(g[i] + d);
      g[i + 1] = clamp(g[i + 1] - d);
    }
    if (this.rng() < 0.1 * this.mutation) this.trimOrExtend(g);
    g[GENE.hue] = (g[GENE.hue] + this.gauss() * 0.006 * this.mutation + 1) % 1;
    return g;
  }

  /** Changes the body length but keeps the front of the body where it is. */
  private trimOrExtend(g: Genome) {
    const before = lengthOf(g[GENE.length]);
    g[GENE.length] = clamp(g[GENE.length] + this.gauss() * 0.1);
    const ratio = lengthOf(g[GENE.length]) / before;
    const old = g.slice();
    for (let i = 0; i < SEGMENTS; i++) {
      const at = Math.min(SEGMENTS - 1, i * ratio);
      const low = Math.floor(at);
      const high = Math.min(SEGMENTS - 1, low + 1);
      const read = (base: number) => old[base + low] + (old[base + high] - old[base + low]) * (at - low);
      g[GENE.widths + i] = read(GENE.widths);
      g[GENE.bends + i] = clamp(0.5 + (read(GENE.bends) - 0.5) * ratio);
    }
  }

  private gauss(): number {
    return Math.sqrt(-2 * Math.log(1 - this.rng())) * Math.cos(2 * Math.PI * this.rng());
  }
}
