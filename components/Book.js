'use client';
import { useEffect, useState } from 'react';
import Photo from './Photo';
import { NAV, ROOMS, TYPES } from '@/lib/data';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, n) => <option key={n}>{a + n}</option>);

export default function Book() {
  const [today, setToday] = useState('');
  const [f, setF] = useState({ type: 'stay', room: '', from: '', to: '', adults: '2', children: '0', name: '', note: '' });
  const [err, setErr] = useState({});
  const [said, setSaid] = useState('');

  const set = (k) => (e) => {
    const v = e.target.value;
    setSaid('');
    setErr((x) => ({ ...x, [k]: '' }));
    setF((s) => ({ ...s, [k]: v, ...(k === 'type' ? { note: '' } : {}), ...(k === 'from' && v && s.to && s.to <= v ? { to: plus(v, 1) } : {}) }));
  };

  useEffect(() => {
    setToday(iso(new Date()));
    const on = (e) => {
      const { type, room = '', note = '' } = e.detail;
      setErr({});
      setSaid('');
      setF((s) => ({ ...s, type, room, note }));
    };
    addEventListener('anvaya:enquire', on);
    return () => removeEventListener('anvaya:enquire', on);
  }, []);

  const stay = f.type === 'stay';
  const to = TYPES[f.type].to;

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!stay && !f.name.trim()) x.name = 'Enter your name';
    if (!f.from) x.from = stay ? 'Choose an arrival date' : 'Choose a date';
    if (stay && !f.to) x.to = 'Choose a departure date';
    else if (stay && f.to <= f.from) x.to = 'Must be after arrival';
    setErr(x);
    const first = Object.keys(x)[0];
    if (first) { document.getElementById(`f-${first}`)?.focus(); return; }
    if (stay) {
      const q = new URLSearchParams({ s: 'results', property: 'idbal29145', arrival: f.from, departure: f.to, adults1: f.adults, children1: f.children, locale: 'en_GB', currency: 'IDR' });
      window.open(`https://www.book-secure.com/index.php?${q}`, '_blank', 'noopener');
      setSaid('The resort’s booking page has opened in a new tab with your dates.');
    } else {
      const about = TYPES[f.type].label + (f.note ? ` (${f.note})` : '');
      const body = [`Name: ${f.name}`, `About: ${about}`, `Date: ${f.from}`, `Guests: ${f.adults} adults, ${f.children} children`].join('\n');
      location.href = `mailto:${to}?subject=${encodeURIComponent(`Enquiry: ${about}`)}&body=${encodeURIComponent(body)}`;
      setSaid(`Your email app should open with a message to ${to}. Press send there to reach us.`);
    }
  };

  const bad = (k) => ({ id: `f-${k}`, name: k, value: f[k], onChange: set(k), 'aria-invalid': !!err[k], 'aria-describedby': err[k] ? `e-${k}` : undefined });
  const field = (k, label, input) => (
    <div className={`fld f-${k}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {input}
      {err[k] && <p className="err" id={`e-${k}`}>{err[k]}</p>}
    </div>
  );
  let hint = said;
  if (!hint && stay) hint = `Opens the resort’s secure booking page.${f.room || f.note ? ` Look for ${f.note || f.room} there.` : ''}`;
  if (!hint) hint = `Opens an email to ${to}${f.note ? ` about ${f.note}` : ''}.`;

  return (
    <section id="book" className="sec book" data-sec="" data-tone="slate" aria-labelledby="h-book">
      <div className="book-in">
        <div className="book-pic"><div className="ph"><Photo name="main10" alt="The Anvaya entrance pavilion lit at dusk" sizes="(min-width: 1000px) 46vw, 100vw" /></div></div>
        <div className="book-txt">
          <h2 id="h-book" data-split="">Plan your visit</h2>
          <form onSubmit={submit} noValidate>
            {field('type', 'I’d like to book', <select {...bad('type')}>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>)}
            {stay
              ? field('room', 'Preferred room', <select {...bad('room')}><option value="">Any room or suite</option>{ROOMS.map((r) => <option key={r.name}>{r.name}</option>)}</select>)
              : field('name', 'Your name', <input {...bad('name')} autoComplete="name" />)}
            {field('from', stay ? 'Arrival' : 'Date', <input {...bad('from')} type="date" min={today} />)}
            {stay && field('to', 'Departure', <input {...bad('to')} type="date" min={f.from ? plus(f.from, 1) : today} />)}
            {field('adults', 'Adults', <select {...bad('adults')}>{nums(1, 8)}</select>)}
            {field('children', 'Children', <select {...bad('children')}>{nums(0, 6)}</select>)}
            <button className="btn">{stay ? 'See rates' : 'Write the email'}</button>
            <p className="hint" role="status">{hint}</p>
          </form>
          <address>
            <a href="https://www.google.com/maps/search/?api=1&query=The+Anvaya+Beach+Resort+Bali" target="_blank" rel="noopener">Jl. Kartika Plaza, Tuban, Bali, Indonesia</a>
            <a href="tel:+623612090477">+62 361 2090 477</a>
            <a href="mailto:info@theanvayabali.com">info@theanvayabali.com</a>
          </address>
        </div>
      </div>
      <footer className="ft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a href="#top" aria-label="Back to top"><img src="/logo-white.svg" alt="The Anvaya Beach Resort Bali" width="1558" height="410" loading="lazy" /></a>
        <nav aria-label="Footer">{NAV.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>
        <div className="ft-s">
          <a href="https://www.instagram.com/theanvayabeachresortbali/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://www.facebook.com/theanvayabali/" target="_blank" rel="noopener">Facebook</a>
          <a href="https://www.theanvayabali.com/privacy-policy/" target="_blank" rel="noopener">Privacy policy</a>
        </div>
      </footer>
    </section>
  );
}
