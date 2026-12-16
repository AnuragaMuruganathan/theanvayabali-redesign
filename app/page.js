import { Fragment } from 'react';
import Motion from '@/components/Motion';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Resort from '@/components/Resort';
import Rooms from '@/components/Rooms';
import Dining from '@/components/Dining';
import Experiences from '@/components/Experiences';
import Spa from '@/components/Spa';
import Celebrations from '@/components/Celebrations';
import WhatsOn from '@/components/WhatsOn';
import Book from '@/components/Book';

// Every section arrives with its own transition; see lib/scenes.js.
const SCENES = [
  ['top', Hero, 'roof'], ['resort', Resort, 'weave'], ['rooms', Rooms, 'gate'], ['dining', Dining, 'arches'], ['experiences', Experiences, 'cube'],
  ['spa', Spa, 'bloom'], ['celebrations', Celebrations, 'tide'], ['whats-on', WhatsOn, 'fan'], ['book', Book, 'poleng'],
];

const ld = {
  '@context': 'https://schema.org', '@type': 'Resort', name: 'The Anvaya Beach Resort Bali', url: 'https://www.theanvayabali.com/',
  telephone: '+62 361 2090 477', email: 'info@theanvayabali.com', numberOfRooms: 493, starRating: { '@type': 'Rating', ratingValue: 5 },
  address: { '@type': 'PostalAddress', streetAddress: 'Jl. Kartika Plaza, Tuban', addressRegion: 'Bali', addressCountry: 'ID' },
};

export default function Page() {
  return (
    <>
      <a className="skip" href="#resort">Skip to content</a>
      <Header />
      <main>
        {SCENES.map(([id, Section, kind]) => (
          <Fragment key={id}>
            {/* Marks the section's true place in the page while the section itself is held on screen. */}
            <i className="mark" data-mark={id} data-kind={kind} />
            <Section />
          </Fragment>
        ))}
      </main>
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
