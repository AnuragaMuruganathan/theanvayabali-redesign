'use client';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

// Letters melt from one name into the next: both are blurred, then re-hardened by a threshold filter.
export default function MorphText({ text }) {
  const box = useRef(null), was = useRef(text), tw = useRef(null);
  useLayoutEffect(() => {
    if (was.current === text) return;
    const [a, b] = box.current.children;
    a.textContent = was.current;
    was.current = text;
    tw.current?.kill();
    const o = { p: 0 };
    const set = () => {
      const p = o.p, q = 1 - p;
      a.style.filter = `blur(${Math.min(1.9 / Math.max(q, 0.01) - 1.9, 14)}px)`; a.style.opacity = Math.pow(q, 0.45);
      b.style.filter = `blur(${Math.min(1.9 / Math.max(p, 0.01) - 1.9, 14)}px)`; b.style.opacity = Math.pow(p, 0.45);
    };
    const done = () => { a.textContent = ''; b.style.cssText = ''; box.current && (box.current.style.filter = ''); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    box.current.style.filter = 'url(#melt)';
    set();
    tw.current = gsap.to(o, { p: 1, duration: 0.95, ease: 'sine.inOut', onUpdate: set, onComplete: done });
  }, [text]);
  return (
    <>
      <svg width="0" height="0" className="melt" aria-hidden="true"><filter id="melt" x="-5%" y="-40%" width="110%" height="180%"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 15 -3.2" /></filter></svg>
      <span ref={box} className="melts"><span aria-hidden="true" /><span>{text}</span></span>
    </>
  );
}
