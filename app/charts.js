/* Charts drawn with plain canvas — no library, no network.
   A donut for the 50/30/20 split and grouped bars for monthly spend. */

const COLORS = { needs: '#0f766e', wants: '#d97706', savings: '#1d4ed8' };

export function drawDonut(canvas, parts, totalLabel) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 300;
  const h = canvas.clientHeight || 300;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 14;
  const total = parts.reduce((t, p) => t + p.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const p of parts) {
    const sweep = (p.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();
  ctx.fillStyle = '#14332f';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(totalLabel, cx, cy - 2);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#5b6b66';
  ctx.fillText('a month', cx, cy + 18);
}

export function drawBars(canvas, months, series) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 640;
  const h = canvas.clientHeight || 260;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(...months.map((_, i) => series.reduce((t, s) => t + s.values[i], 0))) * 1.08;
  const padL = 52;
  const padB = 26;
  const padT = 12;
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  ctx.strokeStyle = '#d8ddd6';
  ctx.fillStyle = '#5b6b66';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const y = padT + plotH - (plotH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - 12, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round((max * g) / 4 / 100) * 100, padL - 6, y + 4);
  }
  const groupW = plotW / months.length;
  const barW = Math.min(22, groupW / 4.2);
  months.forEach((m, i) => {
    let y = padT + plotH;
    series.forEach((s) => {
      const bh = (s.values[i] / max) * plotH;
      y -= bh;
      ctx.fillStyle = s.color;
      ctx.fillRect(padL + i * groupW + groupW / 2 - barW / 2, y, barW, bh);
    });
    ctx.fillStyle = '#14332f';
    ctx.textAlign = 'center';
    ctx.fillText(m, padL + i * groupW + groupW / 2, h - 8);
  });
}

export function drawLine(canvas, labels, values) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 640;
  const h = canvas.clientHeight || 240;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const min = Math.min(...values) * 0.96;
  const max = Math.max(...values) * 1.04;
  const padL = 56;
  const padB = 26;
  const padT = 14;
  const plotW = w - padL - 14;
  const plotH = h - padT - padB;
  const x = (i) => padL + (plotW * i) / (values.length - 1);
  const y = (v) => padT + plotH - ((v - min) / (max - min)) * plotH;
  ctx.strokeStyle = '#d8ddd6';
  ctx.fillStyle = '#5b6b66';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 3; g++) {
    const v = min + ((max - min) * g) / 3;
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(padL, yy);
    ctx.lineTo(w - 14, yy);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padL - 6, yy + 4);
  }
  ctx.beginPath();
  values.forEach((v, i) => (i === 0 ? ctx.moveTo(x(i), y(v)) : ctx.lineTo(x(i), y(v))));
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineWidth = 1;
  values.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(x(i), y(v), 5, 0, Math.PI * 2);
    ctx.fillStyle = '#0f766e';
    ctx.fill();
    ctx.fillStyle = '#14332f';
    ctx.textAlign = 'center';
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), x(i), y(v) - 10);
  });
  ctx.fillStyle = '#14332f';
  ctx.textAlign = 'center';
  labels.forEach((m, i) => ctx.fillText(m, x(i), h - 8));
}

export { COLORS };
