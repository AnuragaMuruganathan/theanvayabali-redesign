'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import Photo from './Photo';
import { ACTS } from '@/lib/data';

gsap.registerPlugin(Flip);

// Choosing a small picture trades its place with the large one; both reshape on the way.
export default function Experiences() {
  const [order, setOrder] = useState(() => ACTS.map((_, n) => n));
  const root = useRef(null), was = useRef(null), run = useRef(null);

  const pick = (act) => {
    const slot = order.indexOf(act);
    if (!slot) return;
    run.current?.progress(1);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    was.current = still ? null : { act, big: order[0], state: Flip.getState(root.current.querySelectorAll('.tile')) };
    setOrder(order.map((a, s) => (s === 0 ? act : s === slot ? order[0] : a)));
  };
  useLayoutEffect(() => {
    if (!was.current) return;
    const { act, big, state } = was.current;
    was.current = null;
    const tiles = [...root.current.querySelectorAll('.tile')];
    const two = [tiles[act], tiles[big]];
    gsap.set(two, { zIndex: (n) => 3 - n });
    run.current = Flip.from(state, { targets: two, duration: 1.05, ease: 'power3.inOut', absolute: true, onComplete: () => gsap.set(two, { clearProps: 'all' }) });
    run.current.fromTo(two.map((t) => t.querySelector('img')), { scale: 1 }, { scale: 1.16, duration: 0.52, yoyo: true, repeat: 1, ease: 'sine.inOut', clearProps: 'transform' }, 0);
  }, [order]);

  return (
    <section id="experiences" className="sec" data-sec="" data-tone="sand" aria-labelledby="h-exp">
      <div className="exp" ref={root}>
        <h2 id="h-exp" data-split="">Craft, coast and pool days</h2>
        {ACTS.map(([img, t, alt, pos], n) => {
          const s = order.indexOf(n);
          return (
            <button key={img} className="tile" data-slot={'abcdef'[s]} aria-pressed={s === 0} onClick={() => pick(n)}>
              <span className="ph"><Photo name={img} alt={alt} pos={pos} sizes={s ? '(min-width: 1000px) 25vw, 50vw' : '(min-width: 1000px) 50vw, 100vw'} /></span>
              <span className="cap">{t}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
