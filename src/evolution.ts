import { GENE, GENOME_SIZE, lengthOf, SEGMENTS, type Genome } from './crab';
import { measure, type Fit } from './fitness';
import type { Shell } from './shell';

export const BEACHES = 2;
export const PER_BEACH = 120;
export const RADIOACTIVE = 1;
export const RADIATION = 3;
const ELITE = 2;
const TOURNAMENT = 3;
const SETTLE_AFTER = 200;
const SETTLE_GAIN = 0.003;
const MUTATED_FROM = 0.005;

export type Rng = () => number;

export interface Origin {
  parents: [Genome, Genome];
  /** For each gene, the index of the parent that gave it. */
  from: Uint8Array;
  /** For each gene, 1 if mutation changed it. */
  mutated: Uint8Array;
  born: number;
}

export interface Crab {
  genome: Genome;
  fit: Fit;
  /** Absent on a crab of the random first generation. */
  origin?: Origin;
}

type Entry = Pick<Crab, 'genome' | 'origin'>;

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
  /** Scales how often and how far genes mutate on the radioactive beach. */
  radiation = RADIATION;
  /** Isolated populations, each with its best crab first. */
  beaches: Crab[][];
  private marks: { score: number; generation: number }[] = [];

  constructor(
    private shell: Shell,
    private rng: Rng = Math.random,
  ) {
    this.beaches = Array.from({ length: BEACHES }, () =>
      this.rank(Array.from({ length: PER_BEACH }, () => ({ genome: this.randomGenome() }))),
    );
    this.restartSettling();
  }

  get best(): Crab {
    return this.beaches.reduce((top, b) => (b[0].fit.score > top.fit.score ? b[0] : top), this.beaches[0][0]);
  }

  get settled(): boolean {
    return this.marks.every((m) => this.generation - m.generation >= SETTLE_AFTER);
  }

  /** For each beach, the mean number of mutated genes in a child of this generation. */
  get mutated(): (number | null)[] {
    return this.beaches.map((beach) => {
      const children = beach.filter((c) => c.origin?.born === this.generation);
      const total = children.reduce((sum, c) => sum + c.origin!.mutated.reduce((a, flag) => a + flag, 0), 0);
      return children.length ? total / children.length : null;
    });
  }

  /** Moves the living population into a new shell. */
  changeShell(shell: Shell) {
    this.shell = shell;
    this.beaches = this.beaches.map((b) => this.rank(b));
    this.restartSettling();
  }

  restartSettling() {
    this.marks = this.beaches.map((b) => ({ score: b[0].fit.score, generation: this.generation }));
  }

  step() {
    this.beaches = this.beaches.map((beach, i) => {
      const rate = i === RADIOACTIVE ? this.radiation : 1;
      const next: Entry[] = beach.slice(0, ELITE);
      while (next.length < PER_BEACH) next.push(this.breed(this.pick(beach), this.pick(beach), rate));
      return this.rank(next);
    });
    this.generation++;
    this.beaches.forEach((beach, i) => {
      const score = beach[0].fit.score;
      if (score > this.marks[i].score + SETTLE_GAIN) this.marks[i] = { score, generation: this.generation };
    });
  }

  private rank(entries: Entry[]): Crab[] {
    return entries
      .map(({ genome, origin }) => ({ genome, origin, fit: measure(genome, this.shell) }))
      .sort((a, b) => b.fit.score - a.fit.score);
  }

  private breed(a: Genome, b: Genome, rate: number): Entry {
    const from = new Uint8Array(GENOME_SIZE);
    const crossed = this.cross(a, b, from);
    const genome = this.mutate(crossed.slice(), rate);
    const mutated = Uint8Array.from(genome, (v, i) => Number(Math.abs(v - crossed[i]) > MUTATED_FROM));
    return { genome, origin: { parents: [a, b], from, mutated, born: this.generation + 1 } };
  }

  private pick(beach: Crab[]): Genome {
    let index = beach.length;
    for (let i = 0; i < TOURNAMENT; i++) index = Math.min(index, Math.floor(this.rng() * beach.length));
    return beach[index].genome;
  }

  private randomGenome(): Genome {
    const g = Float32Array.from({ length: GENOME_SIZE }, () => this.rng());
    for (let i = 0; i < SEGMENTS; i++) g[GENE.bends + i] = clamp(0.5 + this.gauss() * 0.2);
    return g;
  }

  /** One cut point for the whole body, so a child keeps a working front from one parent. */
  private cross(a: Genome, b: Genome, from: Uint8Array): Genome {
    const child = a.slice();
    if (this.rng() < 0.3) return child;
    for (let i = 0; i < GENE.widths; i++) if (this.rng() < 0.5) from[i] = 1;
    from[GENE.offset] = from[GENE.heading] = 0;
    const cut = Math.floor(this.rng() * (SEGMENTS + 1));
    for (let i = cut; i < SEGMENTS; i++) from[GENE.widths + i] = from[GENE.bends + i] = 1;
    from.forEach((parent, i) => parent && (child[i] = b[i]));
    return child;
  }

  private mutate(g: Genome, rate: number): Genome {
    const nudge = (i: number, size: number) => (g[i] = clamp(g[i] + this.gauss() * size * rate));
    const reach = this.rng() < 0.5 ? 0.02 : 0.1;
    for (let i = 0; i < GENE.hue; i++) if (this.rng() < 0.12 * rate) nudge(i, reach);
    for (let i = GENE.widths; i < GENOME_SIZE; i++) if (this.rng() < 0.1 * rate) nudge(i, reach);
    if (this.rng() < 0.05 * rate) g[GENE.widths + Math.floor(this.rng() * SEGMENTS * 2)] = this.rng();
    if (this.rng() < 0.3 * rate) {
      // Opposite bends on two neighbours shift the tail sideways without a swing.
      const i = GENE.bends + Math.floor(this.rng() * (SEGMENTS - 1));
      const d = this.gauss() * 0.08 * rate;
      g[i] = clamp(g[i] + d);
      g[i + 1] = clamp(g[i + 1] - d);
    }
    if (this.rng() < 0.1 * rate) this.trimOrExtend(g);
    g[GENE.hue] = (g[GENE.hue] + this.gauss() * 0.006 * rate + 1) % 1;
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
