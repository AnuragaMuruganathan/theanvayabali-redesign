'use client';
import { useState } from 'react';
import Photo from './Photo';
import { DINING } from '@/lib/data';

// Three garden doorways. The one you choose widens and its arch straightens into a full picture.
export default function Dining() {
  const [i, setI] = useState(0);
  return (
    <section id="dining" className="sec dining" data-sec="" data-tone="night" aria-labelledby="h-dining">
      <div className="dining-hd">
        <h2 id="h-dining" data-split="">Ocean, dance and poolside dining</h2>
        <a href="#book" className="btn" data-type="dining">Reserve a table</a>
      </div>
      <div className="dining-set" data-on={i}>
        {DINING.map((d, n) => (
          <article key={d.name} className="dish" data-on={n === i} onPointerEnter={(e) => e.pointerType === 'mouse' && setI(n)}>
            <button className="dish-pic" onClick={() => setI(n)} onFocus={() => setI(n)} aria-label={`Show ${d.name}`} aria-pressed={n === i}>
              <Photo name={d.img} alt={d.alt} pos={d.pos} sizes="(min-width: 1000px) 55vw, 100vw" />
            </button>
            <h3>{d.name}</h3>
            <p className="facts">{d.hours}</p>
            <div className="dish-b"><p>{d.text}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}
