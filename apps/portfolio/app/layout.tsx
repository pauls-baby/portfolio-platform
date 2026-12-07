import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import ScrollFx from '@/components/ScrollFx';
import Tracker from '@/components/Tracker';
import './globals.css';

// 'opsz' turns on Inter's optical sizes: big headings automatically use the Inter Display cut
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', axes: ['opsz'] });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-jb', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://pauls-baby.pages.dev'),
  title: 'Pauls Baby — DevOps / Platform Engineer',
  description:
    'DevOps / Platform Engineer: AWS, Kubernetes, Terraform, CI/CD and observability. 3 years at a BillDesk subsidiary; M.Sc. at TU Dortmund. Available full-time from June 2027.',
  openGraph: {
    title: 'Pauls Baby — DevOps / Platform Engineer',
    description: 'AWS · Kubernetes · CI/CD · Observability. Available full-time from June 2027.',
    url: 'https://pauls-baby.pages.dev',
    type: 'profile',
    images: ['/profile.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>
        {/* Without JavaScript, show everything instead of waiting for scroll animations */}
        <noscript>
          <style>{'.reveal{opacity:1!important;transform:none!important;filter:none!important}.kicker::after{transform:none!important}'}</style>
        </noscript>
        <Tracker />
        <ScrollFx />
        {children}
      </body>
    </html>
  );
}
