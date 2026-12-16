// The site's motion signature. "Anvaya" means connection, so things are woven in:
// horizontal bands slide from alternating sides, like weft threads crossing a loom.
export function weft(p, n = 9) {
  const pts = [];
  const spread = 0.45;
  for (let i = 0; i < n; i++) {
    const q = Math.min(1, Math.max(0, p * (1 + spread) - (spread * i) / (n - 1)));
    const left = i % 2 === 0;
    const [x0, x1] = (left ? [0, q] : [1 - q, 1]).map((v) => (v * 100).toFixed(2) + '%');
    const a = ((i / n) * 100 - (i ? 0.08 : 0)).toFixed(2) + '%';
    const b = (((i + 1) / n) * 100).toFixed(2) + '%';
    pts.push(`0% ${a}`, `${x0} ${a}`, `${x1} ${a}`, `${x1} ${b}`, `${x0} ${b}`, `${x0} ${a}`, `0% ${a}`, `0% ${b}`);
  }
  return `polygon(${pts.join(',')})`;
}
