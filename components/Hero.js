'use client';
import { useEffect, useRef, useState } from 'react';
import DepthStage from './DepthStage';
import { outline } from '@/lib/morph';

// One day at the resort: morning pool, golden hour, dusk. Plays once, then rests on dusk.
const SCENES = [
  { img: 'pool-beach', water: 0.37, fx: 0.62, fy: 0.3, small: '-m' },
  { img: 'model8', fx: 0.6, small: '-m' },
  { img: 'main01', water: 0.42, fx: 0.55, small: '-m' },
];

// The opening frame is the resort's own pavilion roof, which grows into the full picture.
// Written as CSS so it is already in place when the page first paints.
const open = (id, r) => `@keyframes ${id}{0%{clip-path:${outline('roof', r, 0.5, 0, 72)}}34%{clip-path:${outline('roof', r, 0.8, 0, 72)};animation-timing-function:cubic-bezier(.65,0,.15,1)}100%{clip-path:${outline('roof', r, 1, 1, 72)}}}`;
const CSS = `${open('roof-w', 1.75)}${open('roof-t', 0.5)}.hero-pic{animation:roof-w 1.9s both}@media (max-aspect-ratio:1/1){.hero-pic{animation-name:roof-t}}`;
const TITLE = 'Inspired Balinese elegance on Kuta Beach'.split(' ');

export default function Hero() {
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const scroll = useRef(0);

  useEffect(() => {
    const on = () => { scroll.current = Math.min(1, Math.max(0, scrollY / innerHeight)); };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!ready || i >= SCENES.length - 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI(i + 1), 5500);
    return () => clearTimeout(t);
  }, [ready, i]);

  return (
    <section id="top" className="hero" data-sec="" data-tone="photo" aria-label="The Anvaya Beach Resort Bali">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="hero-pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/pool-beach.webp" srcSet="/img/pool-beach-m.webp 1400w, /img/pool-beach.webp 2200w" sizes="(max-width: 799px) 700px, 100vw" alt="The resort pool under rain trees and palms, with Kuta Beach beyond" width="2200" height="1467" fetchPriority="high" />
        <DepthStage scenes={SCENES} index={i} scrollRef={scroll} onReady={() => setReady(true)} eager />
      </div>
      <div className="hero-txt">
        <h1>{TITLE.map((w, n) => <span key={w} style={{ '--n': n }}>{w}{n < TITLE.length - 1 ? ' ' : ''}</span>)}</h1>
        <div className="row">
          <a href="#book" className="btn" data-type="stay">Check availability</a>
          <a href="#rooms" className="btn line">See the rooms</a>
        </div>
      </div>
    </section>
  );
}
