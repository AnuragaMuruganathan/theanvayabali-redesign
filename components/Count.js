'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// Rolls from the last figure to the next.
export default function Count({ value }) {
  const el = useRef(null), from = useRef(+value);
  useEffect(() => {
    const to = +value, dp = value.includes('.') ? 1 : 0, o = { v: from.current };
    if (o.v === to) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = gsap.to(o, { v: to, duration: still ? 0 : 0.9, ease: 'power2.out', onUpdate: () => { from.current = o.v; if (el.current) el.current.textContent = o.v.toFixed(dp); }, onComplete: () => { if (el.current) el.current.textContent = value; } });
    return () => t.kill();
  }, [value]);
  // The first value is rendered once; afterwards the tween owns the text.
  const first = useRef(value);
  // eslint-disable-next-line react-hooks/refs
  return <span ref={el}>{first.current}</span>;
}
