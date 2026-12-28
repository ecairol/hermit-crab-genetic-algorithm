import '@fontsource-variable/besley';
import '@fontsource-variable/libre-franklin';
import './style.css';
import { drawChart } from './chart';
import { GENOME_SIZE, SEGMENTS, type Genome } from './crab';
import type { Crab } from './evolution';
import { outlineFromStroke, type Pt } from './geometry';
import { PRESETS } from './presets';
import { SHOWN_RANKS, type FromWorker, type Moment, type Speed, type ToWorker } from './protocol';
import { openLab } from './lab';
import { BEACH_SAND, drawCrab, drawGhost, drawMoveIn, drawShell, INK, prepare, trace } from './render';
import { buildShell, type Shell } from './shell';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $<HTMLCanvasElement>('stage');
const chart = $<HTMLCanvasElement>('chart');
const beachView = $<HTMLCanvasElement>('beaches');
const scrub = $<HTMLInputElement>('scrub');
const radiation = $<HTMLInputElement>('radiation');
const runButton = $<HTMLButtonElement>('run');
const restartButton = $<HTMLButtonElement>('restart');
const message = $('message');
const pens = $('pens');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MOVE_IN_MS = 3200;
const drawButton = document.createElement('button');
const presetButtons: HTMLButtonElement[] = [];

const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
const post = (m: ToWorker) => worker.postMessage(m);

const DRAW_HINT = 'Draw the shell here in one stroke. Leave a gap for the mouth.';

let epoch = 0;
let shells: { shell: Shell; from: number }[] = [];
let history: Moment[] = [];
let beaches: Genome[][] = [];
let selected = 0;
let live = true;
let state: 'ready' | 'running' | 'paused' | 'settled' = 'ready';
let drawing = false;
let movedInAt: number | null = null;
let pen: Pt[] | null = null;
let stale = true;
let finished = false;

const shellAt = (index: number) => shells.findLast((s) => s.from <= index)?.shell;

function say(text: string, error = false) {
  message.textContent = text;
  message.classList.toggle('error', error);
}

const RUN_LABEL = { ready: 'Start', running: 'Pause', paused: 'Resume', settled: 'Keep evolving' };

function setState(next: typeof state) {
  state = next;
  if (next !== 'settled') movedInAt = null;
  runButton.textContent = RUN_LABEL[next];
}

function setDrawing(on: boolean) {
  drawing = on;
  stale = true;
  stage.classList.toggle('drawing', on);
  drawButton.textContent = on ? 'Cancel drawing' : 'Draw a shell';
}

/** Shows a shell with its waiting population. Evolution begins only at Start. */
function useShell(shell: Shell, keep: boolean) {
  epoch++;
  if (!keep) {
    shells = [];
    history = [];
  }
  shells.push({ shell, from: history.length });
  live = true;
  post({ type: 'shell', shell, epoch, keep });
  setState('ready');
}

const fitOf = (crab: Crab) => Math.max(0, Math.round(crab.fit.score * 100));

function useStroke(stroke: Pt[], preset?: HTMLButtonElement) {
  const result = outlineFromStroke(stroke);
  if (!result.ok) return say(result.reason, true);
  presetButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === preset)));
  const evolved = (history.at(-1)?.generation ?? 0) > 0;
  useShell(buildShell(result.outline), evolved);
  setDrawing(false);
  say(evolved ? 'New shell. Click Start to see the next generations adapt.' : 'The shell is ready. Click Start.');
}

function celebrate() {
  const last = history[history.length - 1];
  const count = last.generation - history[shells[shells.length - 1].from].generation;
  say(`After ${count.toLocaleString()} generations, neither beach finds a better crab. A crab moves into the shell on each beach.`);
  movedInAt = performance.now();
}

worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
  if (data.epoch !== epoch) return;
  history.push(...data.moments);
  beaches = data.beaches;
  data.mutated.forEach((mean, beach) => {
    $(`rate-${beach}`).textContent = mean === null ? 'No children yet' : `${mean.toFixed(1)} genes`;
    $(`rate-bar-${beach}`).style.width = `${((mean ?? 0) / GENOME_SIZE) * 100}%`;
  });
  if (live) selected = history.length - 1;
  if (data.settled && state === 'running') {
    setState('settled');
    celebrate();
  }
  stale = true;
};

const moveInTime = () =>
  movedInAt === null ? 0 : calm.matches ? 1 : Math.min(1, (performance.now() - movedInAt) / MOVE_IN_MS);

const GHOST_ALPHA = [0.5, 0.36, 0.24];

/** The best crabs at one half, one quarter, and one eighth of the run in the current shell. */
function ghostsOf(beach: number): Genome[] {
  const from = shells.findLast((s) => s.from <= selected)?.from ?? 0;
  const seen = new Set([history[selected].best[beach].fit.score]);
  return [2, 4, 8].flatMap((part) => {
    const { genome, fit } = history[from + Math.floor((selected - from) / part)].best[beach];
    if (seen.has(fit.score)) return [];
    seen.add(fit.score);
    return [genome];
  });
}

function drawStage() {
  const { ctx, w, h } = prepare(stage);
  if (drawing) {
    if (!pen) return;
    trace(ctx, pen);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.stroke();
    return;
  }
  const shell = shellAt(selected);
  if (!shell) return;
  const pad = 8;
  const gap = parseFloat(getComputedStyle(pens).columnGap) || 0;
  const width = (w - gap) / 2;
  const wide = Math.min(width / 2, h) > Math.min(width, h / 2);
  const finale = movedInAt !== null && live;
  BEACH_SAND.forEach((sand, i) => {
    const x = i * (width + gap);
    ctx.fillStyle = sand;
    ctx.fillRect(x, 0, width, h);
    const whole = { x: x + pad, y: pad, w: width - pad * 2, h: h - pad * 2 };
    const shellCell = wide ? { ...whole, w: whole.w / 2 } : { ...whole, h: whole.h / 2 };
    const crabCell = wide ? { ...shellCell, x: whole.x + whole.w / 2 } : { ...shellCell, y: whole.y + whole.h / 2 };
    const scale = Math.min(shellCell.w, shellCell.h) / 415;
    const shift = Math.min(14, crabCell.w * 0.07);
    const front = { x: crabCell.x, y: crabCell.y + shift * 1.5, w: crabCell.w - shift * 3, h: crabCell.h - shift * 1.5 };
    const best = history[selected]?.best[i];
    if (finale && best) {
      drawMoveIn(ctx, shell, best.genome, { shell: shellCell, crab: crabCell, finale: whole }, scale, moveInTime());
      return;
    }
    drawShell(ctx, shell, shellCell, scale);
    if (!best) return;
    ghostsOf(i)
      .reverse()
      .forEach((genome, n, all) => {
        const back = all.length - n;
        const cell = { ...front, x: front.x + shift * back, y: front.y - shift * 0.5 * back };
        drawGhost(ctx, shell, genome, cell, scale, GHOST_ALPHA[back - 1]);
      });
    drawCrab(ctx, shell, best.genome, front, scale, true);
  });
}

const LANES = ['Parent 1', 'Parent 2', 'Mutated'];
const GROUPS = ['Head and pose', 'Body width', 'Body bend'];
const lanes = BEACH_SAND.map((_, beach) => {
  const root = $(`lanes-${beach}`);
  const rows = LANES.map((name, row) => {
    const label = document.createElement('span');
    label.textContent = name;
    label.style.gridRow = String(row + 1);
    root.append(label);
    return Array.from({ length: GENOME_SIZE }, (_, gene) => {
      const cell = document.createElement('i');
      cell.classList.toggle('spot', row === 2);
      cell.style.gridArea = `${row + 1} / ${2 + gene + Math.floor(gene / SEGMENTS)}`;
      root.append(cell);
      return cell;
    });
  });
  GROUPS.forEach((name, group) => {
    const label = document.createElement('em');
    label.textContent = name;
    label.style.gridArea = `${LANES.length + 1} / ${2 + group * (SEGMENTS + 1)} / auto / span ${SEGMENTS}`;
    root.append(label);
  });
  return rows;
});
const parentKeys: string[] = [];
const genes = (n: number) => `${n} ${n === 1 ? 'gene' : 'genes'}`;

function drawParents(crab: Crab, beach: number) {
  const canvas = $<HTMLCanvasElement>(`family-${beach}`);
  const shell = shellAt(selected);
  if (!shell) return;
  const { origin } = crab;
  const key = [origin?.born, crab.fit.score, shell.maxDepth, canvas.clientWidth, devicePixelRatio].join();
  if (key === parentKeys[beach]) return;
  parentKeys[beach] = key;

  canvas.parentElement!.classList.toggle('unborn', !origin);
  lanes[beach].forEach((cells, row) =>
    cells.forEach((cell, gene) =>
      cell.classList.toggle('on', !!origin && (row === 2 ? origin.mutated[gene] === 1 : origin.from[gene] === row)),
    ),
  );
  if (origin) {
    const second = origin.from.reduce((sum, parent) => sum + parent, 0);
    const mutated = origin.mutated.reduce((sum, flag) => sum + flag, 0);
    $(`note-${beach}`).textContent =
      `Born in generation ${origin.born.toLocaleString()}. Parent 1 gave ${genes(GENOME_SIZE - second)}. ` +
      `Parent 2 gave ${genes(second)}. Mutation changed ${genes(mutated)}.`;
  } else {
    $(`note-${beach}`).textContent = 'This crab is from the random first generation. It has no parents.';
  }

  const { ctx, w, h } = prepare(canvas);
  const third = w / 3;
  const cell = (n: number) => ({ x: third * n + 16, y: 4, w: third - 32, h: h - 8 });
  const scale = Math.min(third - 32, h - 8) / 440;
  origin?.parents.forEach((genome, n) => drawCrab(ctx, shell, genome, cell(n), scale, false));
  drawCrab(ctx, shell, crab.genome, origin ? cell(2) : cell(1), scale, true);
  if (!origin) return;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineCap = ctx.lineJoin = 'round';
  const y = h / 2;
  ctx.beginPath();
  for (const d of [-1, 1]) {
    ctx.moveTo(third - 6, y - 6 * d);
    ctx.lineTo(third + 6, y + 6 * d);
  }
  ctx.moveTo(third * 2 - 9, y);
  ctx.lineTo(third * 2 + 9, y);
  ctx.moveTo(third * 2 + 3, y - 6);
  ctx.lineTo(third * 2 + 9, y);
  ctx.lineTo(third * 2 + 3, y + 6);
  ctx.stroke();
}

function drawBeaches() {
  const { ctx, w, h } = prepare(beachView);
  const shell = shells.at(-1)?.shell;
  if (!shell) return;
  beaches.forEach((row, y) =>
    row.forEach((genome, x) => {
      const cw = w / row.length;
      const ch = h / beaches.length;
      const cell = { x: cw * x + 4, y: ch * y + 4, w: cw - 8, h: ch - 8 };
      drawCrab(ctx, shell, genome, cell, Math.min(cell.w, cell.h) / 440, false);
    }),
  );
}

function frame() {
  requestAnimationFrame(frame);
  const at = history[selected];
  if (stale) {
    drawBeaches();
    if (at) {
      drawChart(chart, history, shells.slice(1).map((s) => s.from), selected);
      scrub.disabled = false;
      scrub.max = String(history.length - 1);
      scrub.value = String(selected);
      const fits = at.best.map(fitOf);
      at.best.forEach((crab, beach) => {
        $(`fit-${beach}`).textContent = `${fits[beach]}%`;
        drawParents(crab, beach);
      });
      scrub.setAttribute(
        'aria-valuetext',
        `Generation ${at.generation}. Normal crab fit ${fits[0]}%. Radioactive crab fit ${fits[1]}%.`,
      );
      $('generation').textContent = at.generation.toLocaleString();
      $('generation-label').textContent = live ? 'Generation' : 'Past generation';
    }
  }
  const finale = movedInAt !== null && live && !drawing;
  const moving = finale && !finished;
  finished = finale && moveInTime() === 1;
  if (stale || pen || moving) drawStage();
  stale = false;
}

const penPoint = (e: PointerEvent): Pt => {
  const box = stage.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
};
stage.addEventListener('pointerdown', (e) => {
  if (!drawing || !e.isPrimary || e.button !== 0) return;
  stage.setPointerCapture(e.pointerId);
  pen = [penPoint(e)];
  say('');
});
stage.addEventListener('pointermove', (e) => {
  if (pen && e.isPrimary) pen.push(penPoint(e));
});
const lift = (e: PointerEvent) => {
  if (!pen || !e.isPrimary) return;
  const stroke = pen;
  pen = null;
  stale = true;
  const length = stroke.reduce((sum, p, i) => sum + (i ? Math.hypot(p.x - stroke[i - 1].x, p.y - stroke[i - 1].y) : 0), 0);
  if (e.type === 'pointerup' && length > 120) useStroke(stroke);
  else say('Draw a larger shell, in one stroke.', true);
};
stage.addEventListener('pointerup', lift);
stage.addEventListener('pointercancel', lift);

for (const { name, stroke } of PRESETS) {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => useStroke(stroke, button));
  presetButtons.push(button);
  $('presets').append(button);
}
drawButton.addEventListener('click', () => {
  if (drawing) {
    setDrawing(false);
    return say('');
  }
  if (state === 'running') {
    post({ type: 'running', running: false });
    setState('paused');
  }
  setDrawing(true);
  say(DRAW_HINT);
});
$('presets').append(drawButton);

for (const rank of SHOWN_RANKS) {
  const label = document.createElement('span');
  label.textContent = String(rank);
  $('ranks').append(label);
}

runButton.addEventListener('click', () => {
  const running = state !== 'running';
  setState(running ? 'running' : 'paused');
  if (running) {
    setDrawing(false);
    live = true;
    selected = history.length - 1;
    say('');
  }
  stale = true;
  post({ type: 'running', running });
});
restartButton.addEventListener('click', () => {
  const shell = shells.at(-1)?.shell;
  if (!shell) return;
  setDrawing(false);
  useShell(shell, false);
  say('A new random population is ready. Click Start.');
});
$('speed').addEventListener('change', (e) =>
  post({ type: 'speed', speed: (e.target as HTMLInputElement).value as Speed }),
);
const sendRadiation = () => {
  const level = Number(radiation.value);
  $('radiation-value').textContent = `${level}× the mutation of the Normal beach`;
  post({ type: 'radiation', radiation: level });
};
radiation.addEventListener('input', sendRadiation);
$('lab-open').addEventListener('click', () => {
  const shell = shellAt(selected);
  const best = history[selected]?.best.reduce((top, crab) => (crab.fit.score > top.fit.score ? crab : top));
  if (!shell || !best) return;
  const wasRunning = state === 'running';
  if (wasRunning) {
    post({ type: 'running', running: false });
    setState('paused');
  }
  openLab(best.genome, shell, () => {
    if (!wasRunning) return;
    post({ type: 'running', running: true });
    setState('running');
  });
});
scrub.addEventListener('input', () => {
  selected = Number(scrub.value);
  live = selected === history.length - 1;
  stale = true;
});
new ResizeObserver(() => (stale = true)).observe(stage);
document.fonts.ready.then(() => (stale = true));

post({ type: 'speed', speed: document.querySelector<HTMLInputElement>('#speed input:checked')!.value as Speed });
sendRadiation();
useStroke(PRESETS[0].stroke, presetButtons[0]);
say('Choose a shell type or draw your own. Then click Start.');
frame();
