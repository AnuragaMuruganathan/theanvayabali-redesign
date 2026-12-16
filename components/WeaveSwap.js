'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { clipIn } from '@/lib/morph';
import Photo from './Photo';

// Stacked photographs. The chosen one opens over the current one through its own silhouette.
export default function WeaveSwap({ items, index, sizes }) {
  const root = useRef(null);
  const last = useRef(0);
  const anim = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '100% 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (index === last.current) return;
    const layers = [...root.current.children];
    anim.current?.cancel();
    const from = layers[last.current], to = layers[index];
    last.current = index;
    layers.forEach((l) => { l.style.zIndex = l === to ? 2 : l === from ? 1 : 0; l.style.visibility = l === to || l === from ? 'visible' : 'hidden'; });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = anim.current = clipIn(to, items[index].shape || 'weave', { duration: 1350 });
    a.finished.then(() => { from.style.visibility = 'hidden'; }, () => {});
    const pic = (l) => l.querySelector('img');
    if (pic(to)) gsap.fromTo(pic(to), { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'power3.out', overwrite: true });
    if (pic(from)) gsap.fromTo(pic(from), { scale: 1 }, { scale: 1.12, duration: 1.4, ease: 'power2.inOut', overwrite: true });
  }, [index, items]);
  return (
    <div ref={root} className="swap">
      {items.map((it, i) => (
        <div key={it.img} style={{ zIndex: i ? 0 : 2, visibility: i ? 'hidden' : 'visible' }} aria-hidden={i !== index}>
          {(i === 0 || near) && <Photo name={it.img} alt={it.alt} sizes={sizes} pos={it.pos} />}
        </div>
      ))}
    </div>
  );
}
