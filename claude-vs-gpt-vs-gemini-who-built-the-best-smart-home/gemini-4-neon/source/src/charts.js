// Interactive SVG Energy Charts — 24h Solar vs Load Spline Area Chart & Live Category Breakdown

import { formatTime } from './state.js';

export function renderEnergySplineChart(container, state) {
  const data = state.telemetry.history24h;
  if (!data || data.length === 0) return;

  const W = 304;
  const H = 138;
  const padL = 26;
  const padR = 8;
  const padT = 14;
  const padB = 22;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  let maxVal = 9.5;
  for (const d of data) {
    if (d.load > maxVal) maxVal = Math.ceil(d.load + 1);
    if (d.solar > maxVal) maxVal = Math.ceil(d.solar + 1);
  }

  const xOf = (idx) => padL + (idx / 23) * chartW;
  const yOf = (val) => padT + chartH - (Math.max(0, val) / maxVal) * chartH;

  function buildPath(key) {
    return data
      .map((d, i) => {
        const x = xOf(i);
        const y = yOf(d[key]);
        if (i === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
        const px = xOf(i - 1);
        const py = yOf(data[i - 1][key]);
        const cx = ((px + x) / 2).toFixed(1);
        return `C ${cx} ${py.toFixed(1)}, ${cx} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }

  const loadLine = buildPath('load');
  const solarLine = buildPath('solar');
  const baseY = (padT + chartH).toFixed(1);
  const loadArea = `${loadLine} L ${xOf(23).toFixed(1)} ${baseY} L ${xOf(0).toFixed(1)} ${baseY} Z`;
  const solarArea = `${solarLine} L ${xOf(23).toFixed(1)} ${baseY} L ${xOf(0).toFixed(1)} ${baseY} Z`;

  const nowX = padL + ((((state.timeOfDay % 24) + 24) % 24) / 23.99) * chartW;
  const nowLoadY = yOf(state.telemetry.totalKw);
  const nowSolarY = yOf(state.telemetry.solarKw);

  const gridVals = [0, Math.round(maxVal / 2), Math.round(maxVal)];
  const xTicks = [0, 6, 12, 18, 23];

  container.innerHTML = `
    <svg class="energy-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="gradLoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d6a96c" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#d6a96c" stop-opacity="0.01"/>
        </linearGradient>
        <linearGradient id="gradSolar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4ade80" stop-opacity="0.30"/>
          <stop offset="100%" stop-color="#4ade80" stop-opacity="0.01"/>
        </linearGradient>
      </defs>

      ${gridVals
        .map((v) => {
          const gy = yOf(v).toFixed(1);
          return `
            <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="2 3"/>
            <text x="${padL - 5}" y="${Number(gy) + 3}" fill="rgba(255,255,255,0.42)" font-size="8.5" text-anchor="end">${v}</text>
          `;
        })
        .join('')}

      ${xTicks
        .map((h) => {
          const tx = xOf(h).toFixed(1);
          const lbl = h === 23 ? '24h' : `${String(h).padStart(2, '0')}h`;
          return `<text x="${tx}" y="${H - 5}" fill="rgba(255,255,255,0.42)" font-size="8.5" text-anchor="middle">${lbl}</text>`;
        })
        .join('')}

      <path d="${solarArea}" fill="url(#gradSolar)"/>
      <path d="${loadArea}" fill="url(#gradLoad)"/>
      <path d="${solarLine}" fill="none" stroke="#4ade80" stroke-width="1.6"/>
      <path d="${loadLine}" fill="none" stroke="#d6a96c" stroke-width="1.8"/>

      <!-- Live Current Time Marker -->
      <line x1="${nowX.toFixed(1)}" y1="${padT}" x2="${nowX.toFixed(1)}" y2="${baseY}" stroke="rgba(255,255,255,0.42)" stroke-width="1" stroke-dasharray="2 2"/>
      <circle cx="${nowX.toFixed(1)}" cy="${nowSolarY.toFixed(1)}" r="3.2" fill="#4ade80" stroke="#0b0f16" stroke-width="1.4"/>
      <circle cx="${nowX.toFixed(1)}" cy="${nowLoadY.toFixed(1)}" r="3.5" fill="#d6a96c" stroke="#0b0f16" stroke-width="1.4"/>

      <!-- Interactive invisible hover columns -->
      ${data
        .map((d, i) => {
          const cx = xOf(i);
          const colW = chartW / 23;
          return `<rect class="chart-hit" data-hour="${d.hour}" data-load="${d.load}" data-solar="${d.solar}" x="${(cx - colW / 2).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${chartH}" fill="transparent"/>`;
        })
        .join('')}
    </svg>
    <div class="chart-tooltip" id="energyChartTooltip">
      <span>${formatTime(state.timeOfDay)}</span>
      <span class="tt-load">Load ${state.telemetry.totalKw.toFixed(2)} kW</span>
      <span class="tt-solar">Solar ${state.telemetry.solarKw.toFixed(2)} kW</span>
    </div>
  `;

  const tooltip = container.querySelector('#energyChartTooltip');
  container.querySelectorAll('.chart-hit').forEach((rect) => {
    rect.addEventListener('mouseenter', () => {
      const h = rect.getAttribute('data-hour');
      const load = Number(rect.getAttribute('data-load')).toFixed(2);
      const solar = Number(rect.getAttribute('data-solar')).toFixed(2);
      if (tooltip) {
        tooltip.innerHTML = `
          <span>${String(h).padStart(2, '0')}:00</span>
          <span class="tt-load">Load ${load} kW</span>
          <span class="tt-solar">Solar ${solar} kW</span>
        `;
      }
    });
  });
}

export function renderEnergyBreakdown(container, state) {
  const b = state.telemetry.breakdown;
  const total = Math.max(0.01, state.telemetry.totalKw);
  const items = [
    { key: 'ev', label: 'EV Charger', val: b.ev, color: '#34d399' },
    { key: 'pool', label: 'Pool & Terrace', val: b.pool, color: '#5ec2d6' },
    { key: 'hvac', label: 'Climate & Hearth', val: b.hvac, color: '#f59e0b' },
    { key: 'appliances', label: 'Appliances & Hub', val: b.appliances, color: '#d6a96c' },
    { key: 'lighting', label: 'Architectural LEDs', val: b.lighting, color: '#e2e8f0' },
  ].sort((a, c) => c.val - a.val);

  container.innerHTML = items
    .map((it) => {
      const pct = Math.min(100, Math.round((it.val / total) * 100));
      return `
        <div class="bd-row">
          <div class="bd-head">
            <span class="bd-label"><i class="bd-dot" style="background:${it.color}"></i>${it.label}</span>
            <span class="bd-val">${it.val.toFixed(2)} kW <small>${pct}%</small></span>
          </div>
          <div class="bd-track">
            <div class="bd-fill" style="width:${pct}%;background:${it.color}"></div>
          </div>
        </div>
      `;
    })
    .join('');
}
