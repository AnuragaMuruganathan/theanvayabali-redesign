'use client';
import { useState } from 'react';
import WeaveSwap from './WeaveSwap';

const SIDES = [
  { key: 'wedding', name: 'Weddings on the sand', img: 'w-beach', shape: 'arch', pos: '50% 72%', alt: 'A couple beneath a flower-draped arch on Kuta Beach', cta: 'Get a quote' },
  { key: 'meeting', name: 'Meetings and galas', img: 'm-03', shape: 'roof', pos: '50% 60%', alt: 'The ballroom set with round tables for a gala dinner', cta: 'Plan an event' },
];

export default function Celebrations() {
  const [i, setI] = useState(0);
  return (
    <section id="celebrations" className="sec cele" data-sec="" data-tone="foam" aria-labelledby="h-cele">
      <h2 id="h-cele" className="sr">Weddings, meetings and events</h2>
      <div className="cele-pic"><div className="fill"><WeaveSwap items={SIDES} index={i} sizes="100vw" /></div></div>
      <div className="cele-set" data-on={i}>
        {SIDES.map((s, n) => (
          <article key={s.key} data-on={n === i} onPointerEnter={(e) => e.pointerType === 'mouse' && setI(n)} onFocus={() => setI(n)}>
            <h3><button onClick={() => setI(n)} aria-pressed={n === i}>{s.name}</button></h3>
            <a href="#book" className="btn" data-type={s.key}>{s.cta}</a>
          </article>
        ))}
      </div>
    </section>
  );
}
