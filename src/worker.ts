import { Evolution, RADIATION } from './evolution';
import { SHOWN_RANKS, type FromWorker, type Moment, type Speed, type ToWorker } from './protocol';

const DELAY: Record<Speed, number> = { slow: 250, normal: 60, fast: 0 };
const FRAME = 33;

let evo: Evolution | null = null;
let epoch = 0;
let running = false;
let speed: Speed = 'normal';
let radiation = RADIATION;
let timer: ReturnType<typeof setTimeout> | undefined;

function moment(e: Evolution): Moment {
  return { generation: e.generation, best: e.beaches.map((b) => b[0]) };
}

function send(e: Evolution, moments: Moment[]) {
  const message: FromWorker = {
    epoch,
    moments,
    beaches: e.beaches.map((b) => SHOWN_RANKS.map((rank) => b[rank - 1].genome)),
    mutated: e.mutated,
    settled: e.settled,
  };
  postMessage(message);
}

function tick() {
  if (!evo || !running) return;
  const moments: Moment[] = [];
  const end = performance.now() + FRAME;
  do {
    evo.step();
    moments.push(moment(evo));
  } while (speed === 'fast' && !evo.settled && performance.now() < end);
  if (evo.settled) running = false;
  send(evo, moments);
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (running) timer = setTimeout(tick, DELAY[speed]);
}

onmessage = ({ data }: MessageEvent<ToWorker>) => {
  if (data.type === 'shell') {
    epoch = data.epoch;
    if (evo && data.keep) evo.changeShell(data.shell);
    else evo = new Evolution(data.shell);
    evo.radiation = radiation;
    running = false;
    send(evo, [moment(evo)]);
  } else if (data.type === 'running') {
    running = data.running;
    if (running && evo?.settled) evo.restartSettling();
  } else if (data.type === 'speed') {
    speed = data.speed;
  } else {
    radiation = data.radiation;
    if (evo) evo.radiation = radiation;
  }
  schedule();
};
