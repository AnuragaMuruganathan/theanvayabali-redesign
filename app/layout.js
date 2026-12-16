import { Nunito_Sans, Rosarivo } from 'next/font/google';
import './globals.css';

const sans = Nunito_Sans({ subsets: ['latin'], variable: '--f-sans', display: 'swap' });
const display = Rosarivo({ subsets: ['latin'], weight: '400', variable: '--f-display', display: 'swap' });

const description = 'A five-star resort with direct access to Kuta Beach: 493 rooms, suites and villas, three places to eat, Sakanti Spa and true Balinese hospitality.';
export const metadata = {
  metadataBase: new URL('https://theanvayabali-redesign.vercel.app'),
  title: 'The Anvaya Beach Resort Bali | Five-star resort on Kuta Beach',
  description,
  openGraph: { title: 'The Anvaya Beach Resort Bali', description, images: ['/img/pool-beach.webp'], type: 'website' },
};
export const viewport = { themeColor: '#152730', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
