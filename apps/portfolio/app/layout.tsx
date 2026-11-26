import type { Metadata } from 'next';
import Tracker from '@/components/Tracker';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pauls Baby — DevOps / Platform Engineer',
  description: 'Portfolio: cloud, Kubernetes, CI/CD and observability projects.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Tracker />
        {children}
      </body>
    </html>
  );
}
