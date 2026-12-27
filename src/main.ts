import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import { drawChart } from './chart';
import type { Genome } from './crab';
import { outlineFromStroke, type Pt } from './geometry';
import { PRESETS } from './presets';
import { SHOWN_RANKS, type FromWorker, type Moment, type Speed, type ToWorker } from './protocol';
import { openLab } from './lab';
import { drawCrab, drawMoveIn, drawShell, INK, prepare, trace } from './render';
import { buildShell, type Shell } from './shell';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $<HTMLCanvasElement>('stage');
const chart = $<HTMLCanvasElement>('chart');
const familyView = $<HTMLCanvasElement>('families');
const scrub = $<HTMLInputElement>('scrub');
const runButton = $<HTMLButtonElement>('run');
const restartButton = $<HTMLButtonElement>('restart');
const message = $('message');
const result = $('result');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MOVE_IN_MS = 3200;
const drawButton = document.createElement('button');

const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
const post = (m: ToWorker) => worker.postMessage(m);

const DRAW_HINT = 'Draw the shell here in one stroke. Leave a gap for the mouth.';

let epoch = 0;
let shells: { shell: Shell; from: number }[] = [];
let history: Moment[] = [];
let families: Genome[][] = [];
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

function useStroke(stroke: Pt[]) {
  const result = outlineFromStroke(stroke);
  if (!result.ok) return say(result.reason, true);
  const evolved = (history.at(-1)?.generation ?? 0) > 0;
  useShell(buildShell(result.outline), evolved);
  setDrawing(false);
  say(evolved ? 'New shell. Click Start to see the next generations adapt.' : 'The shell is ready. Click Start.');
}

function celebrate() {
  const arrival = history[shells[shells.length - 1].from].generation;
  const last = history[history.length - 1];
  const winner = history.find((m) => m.generation >= arrival && m.fit.score === last.fit.score) ?? last;
  const count = winner.generation - arrival;
  const idle = last.generation - winner.generation;
  say('');
  $('result-count').textContent =
    `It took ${count.toLocaleString()} ${count === 1 ? 'generation' : 'generations'} of crabs to move into this shell.`;
  $('result-detail').textContent =
    `The winner fills ${Math.round(last.fit.fill * 100)}% of it.` +
    (idle > 1 ? ` The last ${idle.toLocaleString()} generations found nothing better.` : '');
  movedInAt = performance.now();
}

worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
  if (data.epoch !== epoch) return;
  history.push(...data.moments);
  families = data.families;
  if (live) selected = history.length - 1;
  if (data.settled && state === 'running') {
    setState('settled');
    celebrate();
  }
  stale = true;
};

const moveInTime = () =>
  movedInAt === null ? 0 : calm.matches ? 1 : Math.min(1, (performance.now() - movedInAt) / MOVE_IN_MS);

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
  const best = history[selected];
  if (!shell) return;
  const pad = 6;
  const half = w / 2;
  const scale = Math.min(half - pad * 2, h - pad * 2) / 415;
  if (movedInAt !== null && live && best) {
    const top = Math.max(0, result.getBoundingClientRect().bottom - stage.getBoundingClientRect().top) + pad;
    const cell = { x: pad, y: pad, w: half - pad * 2, h: h - pad * 2 };
    const cells = {
      shell: cell,
      crab: { ...cell, x: half + pad },
      finale: { x: pad, y: top, w: w - pad * 2, h: h - top - pad },
    };
    drawMoveIn(ctx, shell, best.genome, cells, scale, moveInTime());
    return;
  }
  const cell = { x: pad, y: pad, w: half - pad * 2, h: h - pad * 2 };
  drawShell(ctx, shell, cell, scale);
  if (best) drawCrab(ctx, shell, best.genome, { ...cell, x: half + pad }, scale, true);
}

function drawFamilies() {
  const { ctx, w, h } = prepare(familyView);
  const shell = shells.at(-1)?.shell;
  if (!shell) return;
  families.forEach((row, y) =>
    row.forEach((genome, x) => {
      const cw = w / row.length;
      const ch = h / families.length;
      const cell = { x: cw * x + 4, y: ch * y + 4, w: cw - 8, h: ch - 8 };
      drawCrab(ctx, shell, genome, cell, Math.min(cell.w, cell.h) / 440, false);
    }),
  );
}

function frame() {
  requestAnimationFrame(frame);
  const at = history[selected];
  if (stale) {
    drawFamilies();
    if (at) {
      drawChart(chart, history, shells.slice(1).map((s) => s.from), selected);
      scrub.disabled = false;
      scrub.max = String(history.length - 1);
      scrub.value = String(selected);
      $('fill').textContent = String(Math.round(at.fit.fill * 100));
      $('generation').textContent = at.generation.toLocaleString();
      $('generation-label').textContent = live ? 'generations' : 'generation, looking back';
      $('crab-generation').textContent = at.generation.toLocaleString();
    }
  }
  const finale = movedInAt !== null && live && !drawing;
  const moving = finale && !finished;
  finished = finale && moveInTime() === 1;
  result.classList.toggle('shown', finished);
  $('captions').classList.toggle('covered', drawing || finale);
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
  button.addEventListener('click', () => useStroke(stroke));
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
  label.textContent = rank === 1 ? '1st' : `${rank}th`;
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
$('mutation').addEventListener('input', (e) =>
  post({ type: 'mutation', mutation: Number((e.target as HTMLInputElement).value) }),
);
$('lab-open').addEventListener('click', () => {
  const shell = shellAt(selected);
  const best = history[selected];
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
useStroke(PRESETS[0].stroke);
say('Choose a shell or draw your own. Then click Start.');
frame();
