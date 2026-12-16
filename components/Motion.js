'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { clipHide, clipIn } from '@/lib/morph';
import { clipAt, cubeAt, trimAt } from '@/lib/scenes';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export default function Motion() {
  const veil = useRef(null), trim = useRef(null);
  useGSAP(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = matchMedia('(min-width: 1000px) and (min-height: 600px)').matches;
    // Touch screens scroll on their own thread, so there the arriving section rides the scroll
    // (and only its shape is drawn) rather than being held still by script.
    const hold = !matchMedia('(pointer: coarse)').matches;
    const root = document.documentElement;
    let lenis, gone = false;
    // Sections are 100svh tall. On phones the window itself grows once the address bar tucks
    // away, so progress is measured against the section height and only drawing uses the window.
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    let unit = probe.offsetHeight;
    const sized = () => { unit = probe.offsetHeight; paint(); };
    const tick = (t) => lenis.raf(t * 1000);

    const scenes = [...document.querySelectorAll('[data-mark]')].map((mark) => ({ mark, kind: mark.dataset.kind, el: document.getElementById(mark.dataset.mark), live: false }));
    const sceneOf = (el) => scenes.find((s) => s.el === el);
    const topOf = (el) => Math.round((sceneOf(el)?.mark ?? el).getBoundingClientRect().top + scrollY);

    /* Section transitions, driven directly by scroll position. */
    const wipe = (s) => { s.el.style.clipPath = ''; s.el.style.transform = ''; s.el.style.transformOrigin = ''; };
    const line = (kind, p, w, h, dy) => {
      const t = trimAt(kind, p, w, h), svg = trim.current;
      svg.style.visibility = t ? 'visible' : 'hidden';
      if (!t) return;
      const [a, b] = svg.children, glow = Math.min(1, Math.sin(Math.PI * p) * 2.4);
      svg.style.opacity = glow;
      svg.style.stroke = t.color;
      a.setAttribute('d', t.d); b.setAttribute('d', t.d2);
      a.setAttribute('transform', `translate(0 ${dy})`); b.setAttribute('transform', `translate(0 ${dy})`);
      a.style.strokeWidth = t.width; b.style.strokeWidth = kind === 'tide' ? t.width * 0.35 : t.width; b.style.opacity = 0.6;
    };
    const paint = () => {
      const vh = unit, win = hold ? unit : Math.max(unit, innerHeight), w = root.clientWidth;
      let busy = false;
      const tops = scenes.map((s) => s.mark.getBoundingClientRect().top);
      scenes.forEach((s, i) => {
        if (!i) return;
        const top = tops[i], p = Math.max(0, 1 - top / vh), drawn = 1 - top / win, prev = scenes[i - 1], live = drawn > 0.0015 && p < 0.9985;
        // Ready the outgoing section a little early, so its hold begins without a step.
        const near = top < vh * 1.5 && p < 0.9985;
        if (near !== !!s.near) { s.near = near; prev.el.classList.toggle('held', near); prev.el.style.top = ''; }
        if (near) prev.el.style.top = `${vh - prev.el.offsetHeight}px`;
        if (!live) { if (s.live) { s.live = false; wipe(s); wipe(prev); } return; }
        s.live = busy = true;
        // Below a section that is shorter than the window, carry on in that section's colour.
        if (win > vh) document.body.style.backgroundColor = getComputedStyle(prev.el).getPropertyValue('--bar');
        const h = hold ? vh : win - top, shift = hold ? `translateY(${-top}px)` : '';
        if (s.kind === 'cube') {
          const outTop = vh - prev.el.offsetHeight;
          prev.el.style.transformOrigin = `50% ${vh / 2 - outTop}px`;
          prev.el.style.transform = cubeAt(90 * p, vh);
          s.el.style.transformOrigin = `50% ${hold ? vh / 2 : 0}px`;
          s.el.style.transform = hold ? `${shift} ${cubeAt(90 * p - 90, vh)}` : `perspective(${vh * 1.6}px) rotateX(${-58 * (1 - p)}deg)`;
        } else {
          s.el.style.transform = shift;
          s.el.style.clipPath = clipAt(s.kind, drawn, w, h);
          // The scene being left leans in slightly, so the change has depth.
          prev.el.style.transformOrigin = `50% ${vh / 2 - (vh - prev.el.offsetHeight)}px`;
          prev.el.style.transform = `scale(${(1 + 0.07 * p).toFixed(4)})`;
        }
        line(s.kind, drawn, w, h, hold ? 0 : top);
      });
      if (!busy && !phase) trim.current.style.visibility = 'hidden';
    };

    /* A transition never rests half way: it finishes in the direction of travel. */
    let rest = 0, way = 1, lastY = scrollY, touching = false, settling = false;
    const settle = () => {
      rest = 0;
      if (gone || touching || phase || settling || visualViewport?.scale > 1.02) return;
      const vh = unit;
      for (const s of scenes.slice(1)) {
        const top = s.mark.getBoundingClientRect().top, p = 1 - top / vh;
        if (p < 0.004 || p > 0.996) continue;
        const on = way > 0 ? p > 0.03 : p > 0.97;
        settling = true;
        lenis.scrollTo(Math.round(scrollY + (on ? top : top - vh)), { duration: (hold ? 0.5 : 0.35) + (hold ? 0.95 : 0.6) * (on ? 1 - p : p), easing: (t) => 1 - Math.pow(1 - t, 2.4), onComplete: () => { settling = false; } });
        return;
      }
    };
    const moved = () => {
      // A finger's own momentum cancels the finishing scroll without telling it; let it try again.
      if (settling && lenis.isScrolling === 'native') settling = false;
      if (scrollY !== lastY && !settling) way = scrollY > lastY ? 1 : -1;
      lastY = scrollY;
      paint();
      ScrollTrigger.update();
      // Smooth scrolling trails off for a second or more; act once it has all but stopped.
      if (Math.abs(lenis.velocity) > 2.5 || !rest) { clearTimeout(rest); rest = setTimeout(settle, 90); }
    };
    const free = () => { settling = false; };
    const down = () => { touching = true; free(); };
    const up = () => { touching = false; clearTimeout(rest); rest = setTimeout(settle, 130); };

    /* Menu trips. Next door simply scrolls; anything further closes over in the target's
       colour with the target's own transition, then the same shape lets go of it. */
    let dest = null, phase = '', run = null;
    const focus = (el) => { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); };
    const cover = (kind, p) => {
      const v = veil.current, w = root.clientWidth, h = innerHeight, full = p > 0.9985;
      v.style.visibility = p > 0.0015 ? 'visible' : 'hidden';
      v.style.transform = kind === 'cube' && !full ? cubeAt(90 * p - 90, h) : '';
      v.style.clipPath = kind === 'cube' || full ? '' : clipAt(kind, p, w, h);
      line(kind, p, w, h, 0);
    };
    const far = (el) => {
      dest = el;
      veil.current.style.backgroundColor = getComputedStyle(el).getPropertyValue('--bar') || '#152730';
      // Already closing: simply open on the newer choice.
      if (phase === 'shut') return;
      const o = { p: phase ? run.o.p : 0 }, kind = phase ? run.kind : sceneOf(el).kind;
      run?.t.kill();
      phase = 'shut';
      lenis.stop();
      const t = gsap.timeline({ onComplete: () => { phase = ''; cover(kind, 0); trim.current.style.visibility = 'hidden'; } })
        .to(o, { p: 1, duration: 0.2 + 0.6 * (1 - o.p), ease: 'power1.inOut', onUpdate: () => cover(kind, o.p) })
        .add(() => {
          lenis.start();
          lenis.scrollTo(topOf(dest), { immediate: true, force: true });
          lastY = scrollY;
          paint();
          ScrollTrigger.update();
          focus(dest);
          phase = 'open';
        })
        .to(o, { p: 0, duration: 0.8, ease: 'power1.inOut', onUpdate: () => cover(kind, o.p) }, '+=0.05');
      run = { t, o, kind };
    };
    const go = (hash, instant) => {
      const el = document.getElementById(hash.slice(1));
      if (!el) return;
      const y = topOf(el);
      if (!lenis) { scrollTo(0, y); focus(el); return; }
      if (!instant && sceneOf(el) && (phase || Math.abs(y - scrollY) > innerHeight * 1.1)) { far(el); return; }
      settling = true;
      lenis.scrollTo(y, { immediate: instant, duration: 1.5, lock: true, force: true, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), onComplete: free });
      focus(el);
    };
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const h = a.getAttribute('href');
      if (a.dataset.type) dispatchEvent(new CustomEvent('anvaya:enquire', { detail: { ...a.dataset } }));
      history.pushState(null, '', h);
      go(h);
    };
    const pop = () => go(location.hash || '#top');
    document.addEventListener('click', click);
    addEventListener('popstate', pop);

    if (!reduce) {
      root.classList.add('stage');
      lenis = window.__lenis = new Lenis({ lerp: 0.1 });
      lenis.on('scroll', moved);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      addEventListener('resize', sized);
      for (const e of ['wheel', 'keydown', 'pointerdown']) addEventListener(e, free, { passive: true });
      addEventListener('touchstart', down, { passive: true });
      addEventListener('touchend', up, { passive: true });
      addEventListener('touchcancel', up, { passive: true });

      const all = (q) => gsap.utils.toArray(q);
      // Each reveal plays on arrival and re-arms once its section has dropped back out of view.
      const reveal = (el, hide, play, start = desktop ? 'top 66%' : 'top 86%') => {
        const trigger = desktop ? sceneOf(el.closest('[data-sec]')).mark : el.parentElement;
        hide();
        ScrollTrigger.create({ trigger, start, onEnter: play });
        ScrollTrigger.create({ trigger, start: 'top bottom', onLeaveBack: hide });
      };

      all('[data-morph]').forEach((el) => {
        const kind = el.dataset.morph, delay = +(el.dataset.at || 0) * 1000, img = el.querySelector('img');
        reveal(el, () => clipHide(el, kind), () => {
          clipIn(el, kind, { duration: 1300, delay });
          if (img) gsap.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 1.7, delay: delay / 1000, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
        });
      });

      all('[data-split]').forEach((el) => {
        const { chars } = SplitText.create(el, { type: 'words,chars', charsClass: 'ch' });
        const from = { yPercent: 70, rotationX: -80, opacity: 0, transformOrigin: '50% 100%', transformPerspective: 600 };
        reveal(el, () => { gsap.killTweensOf(chars); gsap.set(chars, from); }, () => gsap.to(chars, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.9, stagger: { amount: 0.45 }, ease: 'power3.out', delay: 0.1, overwrite: true }), desktop ? 'top 66%' : 'top 92%');
      });

      all('[data-rise]').forEach((el) => {
        const kids = [...el.children];
        reveal(el, () => { gsap.killTweensOf(kids); gsap.set(kids, { y: 34, opacity: 0 }); }, () => gsap.to(kids, { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, delay: 0.1, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }), desktop ? 'top 66%' : 'top 92%');
      });
    }

    document.fonts.ready.then(() => {
      if (gone) return;
      ScrollTrigger.refresh();
      if (location.hash) go(location.hash, true);
      if (lenis) paint();
    });
    return () => {
      gone = true;
      clearTimeout(rest);
      run?.t.kill();
      document.removeEventListener('click', click);
      removeEventListener('popstate', pop);
      removeEventListener('resize', sized);
      for (const e of ['wheel', 'keydown', 'pointerdown']) removeEventListener(e, free);
      removeEventListener('touchstart', down);
      removeEventListener('touchend', up);
      removeEventListener('touchcancel', up);
      root.classList.remove('stage');
      document.body.style.backgroundColor = '';
      probe.remove();
      scenes.forEach((s) => { wipe(s); s.el.classList.remove('held'); s.el.style.top = ''; });
      if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); window.__lenis = undefined; }
    };
  });
  return (
    <>
      <div ref={veil} className="veil" aria-hidden="true" />
      <svg ref={trim} className="trim" aria-hidden="true"><path /><path /></svg>
    </>
  );
}
