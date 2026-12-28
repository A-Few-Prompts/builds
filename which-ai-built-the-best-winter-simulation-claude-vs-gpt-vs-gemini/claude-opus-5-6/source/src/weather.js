// Weather state: user targets -> smoothed live values -> coupled derived quantities.
import { clamp, lerp, smooth, damp } from './gpu.js';
export const PRESETS = {
  clear: { label: 'Clear sun', temp: -7, snow: 0, wind: 2.2, gust: .25, cloud: .16, fog: .06, haze: .05 },
  overcast: { label: 'Overcast', temp: -4, snow: 0, wind: 3.5, gust: .3, cloud: .80, fog: .16, haze: .22 },
  gentle: { label: 'Gentle snow', temp: -3, snow: .34, wind: 2.0, gust: .25, cloud: .74, fog: .14, haze: .18 },
  storm: { label: 'Snowstorm', temp: -8, snow: .72, wind: 10.5, gust: .55, cloud: .92, fog: .20, haze: .3 },
  blizzard: { label: 'Blizzard', temp: -14, snow: 1, wind: 19, gust: .8, cloud: 1, fog: .22, haze: .35 },
  night: { label: 'Freezing night', temp: -24, snow: 0, wind: 1.2, gust: .15, cloud: .06, fog: .12, haze: .02, hour: 22.6 },
};
export const DEFAULTS = { hour: 10.6, flow: true, daySpeed: 1, temp: -7, snow: 0, accum: 1, depth: 45, wind: 2.2, dir: 292, gust: .25, cloud: .16, fog: .06, melt: 1, speed: 1, haze: .05 };
export class Weather {
  constructor() { this.t = { ...DEFAULTS }; this.v = { ...DEFAULTS }; this.preset = 'clear'; this.rateK = .22; this.auto = false; this.autoT = 50; this.off = [0, 0]; this.live = {}; this.hourGoal = null; }
  set(k, v) { this.t[k] = v; this.preset = null; this.rateK = .9; if (['flow', 'speed', 'daySpeed', 'accum', 'melt'].includes(k)) this.v[k] = v; if (k === 'hour') { this.v.hour = v; this.hourGoal = null; } }
  apply(name, instant) { const p = PRESETS[name]; this.preset = name; this.rateK = .22; for (const k in p) if (k !== 'label' && k !== 'hour') this.t[k] = p[k]; if (p.hour !== undefined && !(this.v.hour > 21 || this.v.hour < 4)) { this.hourGoal = p.hour; } else if (name !== 'night' && (this.v.hour > 18 || this.v.hour < 7)) this.hourGoal = 9.5; if (instant) { for (const k in p) if (k !== 'label') this.v[k] = p[k]; if (this.hourGoal !== null) { this.v.hour = this.hourGoal; this.hourGoal = null; } } }
  update(dt) {
    const v = this.v, t = this.t, k = 1 - Math.exp(-this.rateK * dt);
    for (const q of ['temp', 'snow', 'wind', 'gust', 'cloud', 'fog', 'haze']) v[q] += (t[q] - v[q]) * k; let d = t.dir - v.dir; d = ((d + 540) % 360) - 180; v.dir = (v.dir + d * k + 360) % 360;
    if (this.hourGoal !== null) { let g = this.hourGoal - v.hour; if (g < 0) g += 24; const st = Math.min(g, dt * (1.2 + g * .55)); v.hour = (v.hour + st) % 24; if (g < .02) this.hourGoal = null; } else if (v.flow) v.hour = (v.hour + dt * v.speed * v.daySpeed / 90) % 24; t.hour = v.hour;
    if (this.auto) { this.autoT -= dt * v.speed; if (this.autoT < 0) { this.autoT = 55 + Math.random() * 50; const o = ['clear', 'overcast', 'gentle', 'storm', 'blizzard', 'storm', 'gentle', 'overcast'], i = (this.autoI = ((this.autoI ?? 0) + 1) % o.length); const h = this.hourGoal; this.apply(o[i]); this.hourGoal = h; } }
    // coupling: snowfall needs cloud, cloud damps the daily temperature swing, wind and snow cut visibility
    const L = this.live, sunUp = Math.sin((v.hour - 9) / 24 * Math.PI * 2), swing = 3.4 * sunUp * (1 - .75 * v.cloud); L.temp = v.temp + swing; L.cloud = Math.max(v.cloud, smooth(.0, .35, v.snow) * .62 + v.snow * .36); L.snow = v.snow; L.wind = v.wind; L.dirRad = (v.dir + 180) * Math.PI / 180; L.wx = Math.sin(L.dirRad); L.wz = -Math.cos(L.dirRad);
    L.fog = v.fog; L.haze = clamp(v.haze + L.cloud * .12 + v.snow * .25, 0, 1); L.rate = Math.pow(v.snow, 1.35) * .00115 * v.accum; L.melt = v.melt; L.hour = v.hour; L.speed = v.speed; L.gust = v.gust; L.transport = smooth(6.5, 19, v.wind) * smooth(1, -2, L.temp); L.wet = damp(L.wet ?? 0, smooth(-.3, 3.2, L.temp), .25, dt * v.speed);
    // wind chill, Environment Canada / US NWS 2001 formula (km/h, valid at or below 10 C and above 4.8 km/h)
    const kmh = v.wind * 3.6; L.chill = L.temp <= 10 && kmh > 4.8 ? 13.12 + .6215 * L.temp - 11.37 * Math.pow(kmh, .16) + .3965 * L.temp * Math.pow(kmh, .16) : L.temp; return L;
  }
}
