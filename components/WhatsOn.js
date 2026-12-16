import Photo from './Photo';
import { FESTIVE, OFFERS } from '@/lib/data';

export default function WhatsOn() {
  return (
    <section id="whats-on" className="sec whats" data-sec="" data-tone="night" aria-labelledby="h-whats">
      <div className="fest">
        <div className="fest-hd">
          <h2 id="h-whats" data-split="">A festive season by the sea</h2>
          <a href="#book" className="btn" data-type="festive">Reserve a festive table</a>
        </div>
        <ol data-rise="">
          {FESTIVE.map((f) => (
            <li key={f.name}>
              <time dateTime={`2026-12-${f.d}`}><b>{f.d}</b> Dec</time>
              <div><h3>{f.name}</h3><p>{f.what}</p></div>
              <p>{f.where}, {f.time}</p>
              <p className="fest-p">{f.price}</p>
            </li>
          ))}
        </ol>
      </div>
      <ul className="offers">
        {OFFERS.map((o, n) => (
          <li key={o.name}>
            <a href="#book" data-type={o.type} data-note={o.name}>
              <div className="pic"><div className="ph" data-morph={o.shape} data-at={n * 0.14}><Photo name={o.img} alt={o.alt} sizes="(min-width: 1000px) 30vw, 90vw" w={960} h={700} /></div></div>
              <h3>{o.name}</h3><p>{o.text}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
