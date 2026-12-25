// Hull form shared by the Blender script, the buoyancy cells, the water mask and the Babylon view.
// Boat frame: +Y up, +Z bow, +X port, y = 0 is the design waterline.
export const HALF_L = 3.8;
export const beam = t => 1.32 * (t < .45 ? .88 + .12 * t / .45 : Math.max(0, 1 - ((t - .45) / .55) ** 2.3) ** .8);
export const keel = t => t < .55 ? -.55 : -.55 + 1.25 * ((t - .55) / .45) ** 2.6;
export const gun = t => .62 + .5 * t ** 2.4;
export function section(t) {
  const b = beam(t), k = keel(t), g = gun(t);
  const ch = Math.min(k + (.34 + .22 * t) * Math.min(1, b / .6), g - .12);
  return { b, k, g, ch, cb: b * (.84 - .22 * t) };
}
export function width(t, y) {
  const { b, k, g, ch, cb } = section(t);
  if (y < k || y > g) return 0;
  if (y < ch) return cb * ((y - k) / (ch - k)) ** (1 / 1.15);
  return cb + (b - cb) * ((y - ch) / (g - ch)) ** .75;
}
// Splits the watertight hull into small boxes. Each carries its own buoyancy.
export function hullCells(nz = 12, nx = 5, ny = 6) {
  const cells = [], dz = 2 * HALF_L / nz;
  for (let i = 0; i < nz; i++) {
    const t = (i + .5) / nz, s = section(t), dy = (s.g - s.k) / ny;
    for (let j = 0; j < ny; j++) {
      const y = s.k + (j + .5) * dy, w = width(t, y);
      if (w < .03) continue;
      for (let q = 0; q < nx; q++)
        cells.push({ x: w * (-1 + (2 * q + 1) / nx), y, z: -HALF_L + (i + .5) * dz, vol: 2 * w / nx * dy * dz, h: dy, hull: true });
    }
  }
  // Closed wheelhouse: normally dry, but it rights the boat after a knock-down.
  for (const z of [.2, .7, 1.2]) for (const x of [-.6, 0, .6]) for (const y of [.95, 1.35, 1.75])
    cells.push({ x, y, z, vol: .19, h: .4, hull: false });
  return cells;
}
export const HULL_GLSL = /* glsl */`
float hullWidth(float t, float y){
  float b = 1.32*(t<.45 ? .88+.12*t/.45 : pow(max(0.,1.-pow((t-.45)/.55,2.3)),.8));
  float k = t<.55 ? -.55 : -.55+1.25*pow((t-.55)/.45,2.6);
  float g = .62+.5*pow(t,2.4);
  float ch = min(k+(.34+.22*t)*min(1.,b/.6), g-.12), cb = b*(.84-.22*t);
  if(y<k||y>g+.08) return -1.;
  if(y<ch) return cb*pow((y-k)/(ch-k),.87);
  return cb+(b-cb)*pow(min(1.,(y-ch)/(g-ch)),.75);
}`;
