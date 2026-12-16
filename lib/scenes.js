import { outlinePoints } from './morph';

// One full-screen transition per section. Each returns an SVG path, in pixels, for the part
// of a w × h window that the arriving section already fills; p runs 0..1 and 1 is all of it.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const n1 = (v) => v.toFixed(1);
const poly = (pts) => 'M' + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L') + 'Z';
const box = (x0, y0, x1, y1) => (x1 - x0 < 0.2 || y1 - y0 < 0.2 ? '' : poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]));

// Half of a candi bentar, from its sheer inner face outwards: width of each tier, height.
const TIERS = [[0.05, 1], [0.1, 0.86], [0.16, 0.7], [0.23, 0.54], [0.32, 0.38], [0.45, 0.24], [2, 0.13]];

const KINDS = {
  // Resort: weft threads cross from both sides.
  weave(p, w, h) {
    const n = 10;
    let d = '';
    for (let i = 0; i < n; i++) {
      const q = ramp(p, (i / n) * 0.4, (i / n) * 0.4 + 0.6);
      d += i % 2 ? box(w * (1 - q), (h * i) / n - 0.5, w, (h * (i + 1)) / n + 0.5) : box(0, (h * i) / n - 0.5, w * q, (h * (i + 1)) / n + 0.5);
    }
    return d;
  },
  // Rooms: the split gate rises, then its two halves meet.
  gate(p, w, h) {
    const rise = ramp(p, 0, 0.62), fill = ramp(p, 0.46, 1), gap = w * 0.06 * (1 - ramp(p, 0.5, 0.86));
    const half = (s) => {
      const pts = [[w / 2 + s * gap, h]];
      let x = w / 2 + s * gap;
      for (const [far, tall] of TIERS) {
        const y = h * (1 - mix(tall * 0.94 * rise, 1, fill));
        const nx = w / 2 + s * Math.min(w / 2, gap + far * w);
        pts.push([x, y], [nx, y]);
        x = nx;
      }
      pts.push([x, h]);
      return poly(pts);
    };
    return half(1) + half(-1);
  },
  // Dining: three garden arches climb and straighten into one room.
  arches(p, w, h) {
    let d = '';
    const n = w < 700 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const up = ramp(p, 0.1 * i, 0.62 + 0.1 * i), open = ramp(p, 0.42, 1);
      const hw = ((w / n) * mix(0.72, 1, open)) / 2 + (open === 1 ? 1 : 0), cx = (w / n) * (i + 0.5), r = hw * (1 - open);
      const top = h * (1 - up * mix(0.9, 1, open));
      if (h - top < 1) continue;
      const pts = [[cx - hw, h]];
      for (let k = 0; k <= 24; k++) { const a = Math.PI - (k / 24) * Math.PI; pts.push([cx + Math.cos(a) * hw, Math.min(h, top + r - Math.sin(a) * r)]); }
      pts.push([cx + hw, h]);
      d += poly(pts);
    }
    return d;
  },
  // Spa: a frangipani opens and turns, starting over the pavilion photo.
  bloom(p, w, h) {
    const cx = w > 999 ? w * 0.28 : w / 2, cy = w > 999 ? h * 0.54 : h * 0.3;
    const reach = Math.hypot(w - cx, Math.max(cy, h - cy)) / 0.5, size = Math.pow(p, 1.45) * reach * 1.04, turn = (1 - p) * 1.5, round = Math.pow(p, 4), pts = [];
    for (let i = 0; i < 180; i++) {
      const t = (i / 180) * Math.PI * 2, petal = 0.26 + 0.26 * Math.pow(Math.abs(Math.cos(2.5 * t)), 0.7), r = size * mix(petal, 0.52, round);
      pts.push([cx + Math.sin(t + turn) * r, cy - Math.cos(t + turn) * r]);
    }
    return poly(pts);
  },
  // Celebrations: the tide runs up the sand.
  tide(p, w, h) {
    const pts = [[0, h]];
    for (let i = 0; i <= 70; i++) pts.push([(w * i) / 70, clamp(tideAt(i / 70, p), -0.02, 1) * h]);
    return poly([...pts, [w, h]]);
  },
  // What's on: a dancer's pleated fan.
  fan(p, w, h) {
    const cy = h * 1.03, a = ramp(p, 0, 0.8) * 1.63, r = mix(h * 0.62, Math.hypot(w / 2, h) * 1.12, ramp(p, 0.3, 1)), n = 44, pts = [[w / 2, cy]];
    for (let i = 0; i <= n; i++) { const t = -a + (2 * a * i) / n, q = r * (i % 2 ? 1 : 0.955); pts.push([w / 2 + Math.sin(t) * q, cy - Math.cos(t) * q]); }
    return poly(pts);
  },
  // Book: saput poleng, the checked cloth. One set of squares fills in, then the other.
  poleng(p, w, h) {
    const cols = w < 700 ? 3 : 6, rows = Math.max(1, Math.round(h / (w / cols))), cw = w / cols, ch = h / rows;
    let d = '';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const late = (x + y) % 2 ? 0.3 : 0, wave = ((x / cols + (rows - 1 - y) / rows) / 2) * 0.4;
      const s = ramp(p, late + wave, late + wave + 0.32) * 0.5;
      const cx = (x + 0.5) * cw, cy = (y + 0.5) * ch, e = s > 0.499 ? 0.6 : 0;
      d += box(cx - cw * s - e, cy - ch * s - e, cx + cw * s + e, cy + ch * s + e);
    }
    return d;
  },
  // Back to the top: the pavilion roof that opened the page.
  roof(p, w, h) {
    return poly(outlinePoints('roof', w / h, ramp(p, 0, 0.6) || 0.001, ramp(p, 0.5, 1)).map(([x, y]) => [x * w, y * h]));
  },
};

const tideAt = (x, p) => {
  const swell = 0.045 * Math.sin(x * 8 + p * 9) + 0.02 * Math.sin(x * 21 - p * 13) + 0.1 * (x - 0.5) * Math.cos(p * 5);
  return 1.13 - p * 1.26 + swell;
};

// Fine lines that ride the moving edge: sea foam, and the ribs of the fan.
const TRIM = {
  tide(p, w, h) {
    const line = (lag) => Array.from({ length: 71 }, (_, i) => `${n1((w * i) / 70)} ${n1((tideAt(i / 70, p) + lag + 0.004 * Math.sin(i * 1.7)) * h)}`).join('L');
    return { d: `M${line(0)}`, d2: `M${line(0.022)}M${line(0.04)}`, color: '#fff', width: Math.max(5, h * 0.011) };
  },
  fan(p, w, h) {
    const cy = h * 1.03, a = ramp(p, 0, 0.8) * 1.63, r = mix(h * 0.62, Math.hypot(w / 2, h) * 1.12, ramp(p, 0.3, 1));
    let d = '';
    for (let i = 0; i <= 22; i++) { const t = -a + (2 * a * i) / 22; d += `M${n1(w / 2)} ${n1(cy)}L${n1(w / 2 + Math.sin(t) * r * 0.955)} ${n1(cy - Math.cos(t) * r * 0.955)}`; }
    return { d: '', d2: d, color: '#e1b07a', width: 2 };
  },
};

export const clipAt = (kind, p, w, h) => `path("${KINDS[kind](p, w, h) || 'M0 0Z'}")`;
export const trimAt = (kind, p, w, h) => TRIM[kind]?.(p, w, h);

// Experiences: both sections are faces of one block that turns towards you.
export const cubeAt = (deg, h) => `perspective(${Math.round(h * 2)}px) translateZ(${-h / 2}px) rotateX(${deg}deg) translateZ(${h / 2}px)`;
