import { weft } from './weft';

// Silhouettes borrowed from the resort itself. Each is sampled along the same rays as a
// plain rectangle, so the browser can morph any of them into a full picture.
const arc = (f, n = 90) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));
const mirror = (half) => [...half, ...half.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const SHAPES = {
  // Tiered pavilion roof on its posts.
  roof: mirror([[0, -0.5], [0.05, -0.43], [0.13, -0.33], [0.2, -0.29], [0.2, -0.26], [0.17, -0.25], [0.27, -0.16], [0.4, -0.08], [0.58, -0.03], [0.58, 0.02], [0.45, 0.03], [0.45, 0.46]]),
  // Garden doorway.
  arch: [...Array.from({ length: 31 }, (_, i) => { const a = Math.PI - (i / 30) * Math.PI; return [Math.cos(a) * 0.36, -0.12 - Math.sin(a) * 0.36]; }), [0.36, 0.48], [-0.36, 0.48]],
  // Five-petal frangipani.
  petal: arc((t) => { const r = 0.25 + 0.23 * Math.pow(Math.abs(Math.cos(2.5 * (t + Math.PI / 2))), 0.7); return [Math.cos(t) * r, Math.sin(t) * r]; }, 160),
  circle: arc((t) => [Math.cos(t) * 0.46, Math.sin(t) * 0.46]),
};
export const RAYS = 120;

function reach(poly, dx, dy) {
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
    const ex = bx - ax, ey = by - ay, det = dx * ey - dy * ex;
    if (Math.abs(det) < 1e-9) continue;
    const t = (ax * ey - ay * ex) / det, s = (ax * dy - ay * dx) / det;
    if (t > best && s >= -1e-6 && s <= 1 + 1e-6) best = t;
  }
  return best;
}

// `size` 1 is the silhouette at full height; `m` 0..1 morphs it to the rectangle.
export function outlinePoints(kind, aspect, size, m = 0, rays = RAYS) {
  const poly = SHAPES[kind].map(([x, y]) => [x / aspect, y]);
  return Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    const full = 0.5 / Math.max(Math.abs(dx), Math.abs(dy));
    const r = reach(poly, dx, dy) * size * (1 - m) + full * m;
    return [0.5 + dx * r, 0.5 + dy * r];
  });
}
export const outline = (...a) => `polygon(${outlinePoints(...a).map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(',')})`;

let woven;
const weave = () => (woven ??= Array.from({ length: 12 }, (_, i) => ({ clipPath: weft(i / 11) })));

function frames(kind, el) {
  if (kind === 'weave') return weave();
  const r = el.clientWidth / (el.clientHeight || 1) || 1;
  return [
    { clipPath: outline(kind, r, 0.02) },
    { clipPath: outline(kind, r, 0.92), offset: 0.46, easing: 'cubic-bezier(.6,0,.2,1)' },
    { clipPath: outline(kind, r, 1, 1) },
  ];
}

// Hide an element behind the first frame of its reveal.
export const clipHide = (el, kind) => { el.getAnimations().forEach((a) => a.id === 'clip' && a.cancel()); el.style.clipPath = kind === 'weave' ? weave()[0].clipPath : 'circle(0)'; };

export function clipIn(el, kind, { duration = 1200, delay = 0 } = {}) {
  const f = frames(kind, el);
  el.getAnimations().forEach((a) => a.id === 'clip' && a.cancel());
  el.style.clipPath = '';
  return el.animate(f, { id: 'clip', duration, delay, easing: kind === 'weave' ? 'cubic-bezier(.6,0,.3,1)' : 'linear', fill: 'backwards' });
}
