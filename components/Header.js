/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect, useRef, useState } from 'react';
import { NAV } from '@/lib/data';

const unlock = () => { document.documentElement.style.overflow = ''; window.__lenis?.start(); };

export default function Header() {
  const [tone, setTone] = useState('photo');
  const [active, setActive] = useState('top');
  const [open, setOpen] = useState(false);
  const btn = useRef(null);

  useEffect(() => {
    const secs = [...document.querySelectorAll('[data-mark]')];
    let raf = 0;
    const read = () => {
      raf = 0;
      let s = secs[0];
      for (const x of secs) if (x.getBoundingClientRect().top <= innerHeight * 0.42) s = x;
      setTone(document.getElementById(s.dataset.mark).dataset.tone);
      setActive(s.dataset.mark);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const mq = matchMedia('(min-width: 1100px)');
    const wide = () => mq.matches && setOpen(false);
    addEventListener('keydown', key);
    mq.addEventListener('change', wide);
    return () => { unlock(); removeEventListener('keydown', key); mq.removeEventListener('change', wide); };
  }, [open]);

  const leave = () => { unlock(); setOpen(false); };

  return (
    <header className="hd" data-tone={open ? 'night' : tone}>
      <a href="#top" className="hd-logo" aria-label="The Anvaya Beach Resort Bali, back to top" onClick={leave}>
        <img src="/logo.svg" alt="" width="1558" height="410" className="lg-c" />
        <img src="/logo-white.svg" alt="" width="1558" height="410" className="lg-w" />
      </a>
      <nav className="hd-nav" aria-label="Main">
        {NAV.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>{t}</a>)}
      </nav>
      <a href="#book" className="btn hd-book" data-type="stay" onClick={leave}>Book a stay</a>
      <button ref={btn} className="hd-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu" className="menu" aria-label="Mobile" hidden={!open}>
        {NAV.map(([id, t]) => <a key={id} href={`#${id}`} onClick={leave}>{t}</a>)}
      </nav>
    </header>
  );
}
