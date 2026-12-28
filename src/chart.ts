import type { Moment } from './protocol';
import { BEACH_LINE, INK, prepare } from './render';

const DASH = [[], [8, 5]];

export function drawChart(canvas: HTMLCanvasElement, history: Moment[], moves: number[], selected: number) {
  const { ctx, w, h } = prepare(canvas);
  const pad = 7;
  const left = 30;
  const last = Math.max(1, history.length - 1);
  const px = (i: number) => left + (i / last) * (w - left - pad);
  const py = (v: number) => h - pad - Math.max(0, Math.min(1, v)) * (h - pad * 2);

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgb(16 42 60 / 0.25)';
  ctx.fillStyle = INK;
  ctx.font = `600 11px ${getComputedStyle(canvas).fontFamily}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const v of [0, 0.5, 1]) {
    ctx.beginPath();
    ctx.moveTo(left, py(v));
    ctx.lineTo(w, py(v));
    ctx.stroke();
    ctx.fillText(String(v * 100), left - 8, py(v));
  }
  ctx.strokeStyle = INK;
  ctx.setLineDash([2, 4]);
  for (const i of moves) {
    ctx.beginPath();
    ctx.moveTo(px(i), 0);
    ctx.lineTo(px(i), h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (!history.length) return;

  const stride = Math.max(1, Math.floor(history.length / w));
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  BEACH_LINE.forEach((color, beach) => {
    const y = (i: number) => py(history[i].best[beach].fit.score);
    ctx.beginPath();
    ctx.moveTo(px(0), y(0));
    for (let i = stride; i < history.length; i += stride) ctx.lineTo(px(i), y(i));
    ctx.lineTo(px(history.length - 1), y(history.length - 1));
    ctx.strokeStyle = color;
    ctx.setLineDash(DASH[beach]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  BEACH_LINE.forEach((color, beach) => {
    const x = px(selected);
    const y = py(history[selected].best[beach].fit.score);
    ctx.beginPath();
    if (beach) ctx.rect(x - 5, y - 5, 10, 10);
    else ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fbf6ea';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}
