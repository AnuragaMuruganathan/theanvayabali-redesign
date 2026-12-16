'use client';
import { useEffect, useRef, useState } from 'react';
import WeaveSwap from './WeaveSwap';
import Photo from './Photo';
import { ERAS } from '@/lib/data';

export default function Resort() {
  const wrap = useRef(null);
  const [i, setI] = useState(0);

  // On large screens the section is taller than the window and its content stays put (CSS sticky),
  // so scrolling walks through the three eras.
  const span = () => { const m = document.querySelector('[data-mark="resort"]'); return { top: m.getBoundingClientRect().top + scrollY, len: wrap.current.offsetHeight - innerHeight }; };
  useEffect(() => {
    const on = () => {
      const { top, len } = span();
      if (len < 50) return;
      const p = (scrollY - top) / len;
      setI(p < 0.34 ? 0 : p < 0.7 ? 1 : 2);
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  const pick = (n) => {
    const { top, len } = span();
    if (len < 50) return setI(n);
    const y = top + len * [0, 0.52, 1][n];
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 0.9 });
    else scrollTo(0, y);
  };

  return (
    <section id="resort" ref={wrap} data-sec="" data-tone="slate" aria-labelledby="h-resort">
      <div className="sec resort">
        <div className="resort-txt">
          <h2 id="h-resort" data-split="">Anvaya means connection</h2>
          <div className="resort-in ph"><Photo name="f-lobby" alt="Sunlight crossing the stone lobby and its star-shaped relief" sizes="36vw" pos="50% 30%" /></div>
          <div className="eras" role="group" aria-label="Eras of Balinese design">
            {ERAS.map((e, n) => (
              <div key={e.name} className="era" data-on={n === i}>
                <button onClick={() => pick(n)} aria-expanded={n === i} aria-controls={`era-${n}`}>{e.name}</button>
                <div className="era-b" id={`era-${n}`} inert={n !== i}><p>{e.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="resort-pic"><WeaveSwap items={ERAS} index={i} sizes="(min-width: 1000px) 62vw, 100vw" /></div>
      </div>
    </section>
  );
}
