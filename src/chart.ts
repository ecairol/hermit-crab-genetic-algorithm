import type { Moment } from './protocol';
import { INK, prepare } from './render';

export function drawChart(canvas: HTMLCanvasElement, history: Moment[], moves: number[], selected: number) {
  const { ctx, w, h } = prepare(canvas);
  const pad = 4;
  const last = Math.max(1, history.length - 1);
  const px = (i: number) => pad + (i / last) * (w - pad * 2);
  const py = (v: number) => h - pad - Math.max(0, Math.min(1, v)) * (h - pad * 2);

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgb(23 50 77 / 0.18)';
  for (const v of [0, 0.5, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, py(v));
    ctx.lineTo(w, py(v));
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.setLineDash([3, 4]);
  for (const i of moves) {
    ctx.beginPath();
    ctx.moveTo(px(i), 0);
    ctx.lineTo(px(i), h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (!history.length) return;

  const stride = Math.max(1, Math.floor(history.length / w));
  const line = (value: (m: Moment) => number, color: string, width: number) => {
    ctx.beginPath();
    ctx.moveTo(px(0), py(value(history[0])));
    for (let i = stride; i < history.length; i += stride) ctx.lineTo(px(i), py(value(history[i])));
    ctx.lineTo(px(history.length - 1), py(value(history[history.length - 1])));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  line((m) => m.median, '#3f8f8a', 2);
  line((m) => m.fit.score, '#d63c22', 3);

  const at = history[selected];
  ctx.beginPath();
  ctx.arc(px(selected), py(at.fit.score), 5, 0, Math.PI * 2);
  ctx.fillStyle = '#d63c22';
  ctx.fill();
}
