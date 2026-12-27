import { GENE, GENOME_SIZE, SEGMENTS, type Genome } from './crab';
import { measure } from './fitness';
import { outlineFromStroke, type Pt } from './geometry';
import { PRESETS } from './presets';
import { drawInShell, prepare } from './render';
import { buildShell, type Shell } from './shell';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(`lab-${id}`) as T;
const dialog = document.getElementById('lab') as HTMLDialogElement;
const stage = $<HTMLCanvasElement>('stage');

const POSE: [number, string][] = [
  [GENE.offset, 'Place in the mouth'],
  [GENE.heading, 'First direction'],
  [GENE.length, 'Body length'],
  [GENE.claw, 'Claw size'],
  [GENE.clawBalance, 'Claw balance'],
  [GENE.eyes, 'Eye stalks'],
  [GENE.hue, 'Color'],
];

function presetShell(stroke: Pt[]): Shell {
  const made = outlineFromStroke(stroke);
  if (!made.ok) throw new Error(made.reason);
  return buildShell(made.outline);
}

let original: Genome = new Float32Array(GENOME_SIZE);
let genome: Genome = original.slice();
let current: Shell;
let shell: Shell;
let segment: number | null = null;
const inputs = new Map<number, HTMLInputElement>();

function draw() {
  const { ctx, w, h } = prepare(stage);
  drawInShell(ctx, shell, genome, { x: 0, y: 0, w, h }, segment);
}

function update() {
  const fit = measure(genome, shell);
  $('score').textContent = String(Math.max(0, Math.round(fit.score * 100)));
  $('fill').textContent = String(Math.round(fit.fill * 100));
  $('spill').textContent = String(Math.round(fit.spill * 100));
  draw();
}

function setGenome(next: Genome) {
  genome = next;
  for (const [gene, input] of inputs) input.value = String(genome[gene]);
  update();
}

function slider(gene: number, name: string, mark: number | null): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '1';
  input.step = '0.005';
  input.value = String(genome[gene]);
  input.setAttribute('aria-label', name);
  input.addEventListener('input', () => {
    genome[gene] = Number(input.value);
    update();
  });
  if (mark !== null) {
    const show = (next: number | null) => () => {
      segment = next;
      draw();
    };
    input.addEventListener('pointerenter', show(mark));
    input.addEventListener('pointerleave', show(null));
    input.addEventListener('focus', show(mark));
    input.addEventListener('blur', show(null));
  }
  inputs.set(gene, input);
  return input;
}

for (const [gene, name] of POSE) {
  const label = document.createElement('label');
  label.className = 'gene';
  label.append(name, slider(gene, name, null));
  $('pose').append(label);
}
for (const [id, base, name] of [['widths', GENE.widths, 'Width'], ['bends', GENE.bends, 'Bend']] as const) {
  for (let i = 0; i < SEGMENTS; i++) {
    const label = document.createElement('label');
    label.append(slider(base + i, `${name} ${i + 1}`, i), String(i + 1));
    $(id).append(label);
  }
}

const choices = [
  { name: 'Current shell', make: () => current },
  ...PRESETS.map(({ name, stroke }) => ({ name, make: () => presetShell(stroke) })),
];
const buttons = choices.map(({ name }, i) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => {
    chooseShell(i);
    update();
  });
  $('shells').append(button);
  return button;
});

function chooseShell(index: number) {
  shell = choices[index].make();
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
}

$('random').addEventListener('click', () => setGenome(Float32Array.from({ length: GENOME_SIZE }, Math.random)));
$('mutate').addEventListener('click', () =>
  setGenome(
    genome.map((v, gene) => {
      const size = gene >= GENE.bends ? 0.042 : 0.06;
      return Math.max(0, Math.min(1, v + (Math.random() - 0.5) * size));
    }),
  ),
);
$('reset').addEventListener('click', () => setGenome(original.slice()));

$('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
new ResizeObserver(() => {
  if (dialog.open) draw();
}).observe(stage);

/** Opens the gene editor on a copy of a crab. */
export function openLab(startGenome: Genome, startShell: Shell, onClose: () => void) {
  original = startGenome.slice();
  current = startShell;
  segment = null;
  chooseShell(0);
  dialog.showModal();
  dialog.scrollTop = 0;
  setGenome(original.slice());
  dialog.addEventListener('close', onClose, { once: true });
}
