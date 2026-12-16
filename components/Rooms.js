'use client';
import { useEffect, useRef, useState } from 'react';
import DepthStage from './DepthStage';
import Photo from './Photo';
import MorphText from './MorphText';
import Count from './Count';
import { ROOMS } from '@/lib/data';

const SCENES = ROOMS.map((r) => ({ img: r.img, small: '', water: r.img === 'r-villa' ? 0.36 : r.img === 'r-beachfront' ? 0.4 : 0 }));

// Open on the villa, the resort's signature stay.
const FIRST = ROOMS.length - 1;

export default function Rooms() {
  const [i, setI] = useState(FIRST);
  const [live, setLive] = useState(false);
  const list = useRef(null), warm = useRef(null);
  const r = ROOMS[i];

  const pick = (n, focus) => {
    setI(n);
    const l = list.current, b = l.children[n].firstChild;
    if (focus) b.focus({ preventScroll: true });
    if (l.scrollWidth > l.clientWidth + 2) l.scrollTo({ left: b.offsetLeft - l.clientWidth / 3, behavior: 'smooth' });
  };
  useEffect(() => { const l = list.current; if (l.scrollWidth > l.clientWidth + 2) l.scrollLeft = l.scrollWidth; }, []);
  const key = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); pick((i + d + ROOMS.length) % ROOMS.length, true); }
  };
  // Until the 3D stage is running (or if WebGL is missing) the plain photo follows the choice.
  const still = live ? ROOMS[FIRST] : r;

  return (
    <section id="rooms" className="sec rooms" data-sec="" data-tone="photo" aria-labelledby="h-rooms">
      <h2 id="h-rooms" className="sr">Rooms, suites and villa</h2>
      <div className="rooms-stage">
        <Photo name={still.img} alt={`${r.name} at The Anvaya`} sizes="100vw" />
        <DepthStage scenes={SCENES} index={i} warmRef={warm} drift={0.9} onReady={() => setLive(true)} />
      </div>
      <div className="rooms-cap">
        <p className="sr" role="status">{r.name}, {r.size} square metres, {r.bed.toLowerCase()}</p>
        <h3><MorphText text={r.name} /></h3>
        <p className="facts" aria-hidden="true"><b><Count value={r.size} /> m²</b>{r.bed}</p>
        <a href="#book" className="btn" data-type="stay" data-room={r.name}>Check dates</a>
      </div>
      <ul className="rooms-list" ref={list} onKeyDown={key}>
        {ROOMS.map((x, n) => (
          <li key={x.name} data-on={n === i}>
            <button aria-pressed={n === i} aria-label={x.name} title={x.name} onPointerEnter={() => warm.current?.(n)} onFocus={() => warm.current?.(n)} onClick={() => pick(n)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/${x.img}-s.webp`} alt="" width="760" height="405" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
