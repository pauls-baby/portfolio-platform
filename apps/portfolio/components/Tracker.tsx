'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Sends anonymous events to the platform's ingest API (through the Tyk gateway):
//   - one page view per navigation             path "/"
//   - each CV section the first time it is seen path "/#experience", "/#projects", ...
//   - clicks on links to other sites            path "/out/github.com", "/out/linkedin.com", "/out/email"
// Until NEXT_PUBLIC_EVENTS_URL is set at build time, it does nothing.
const EVENTS_URL = process.env.NEXT_PUBLIC_EVENTS_URL;

function sessionId(): string {
  try {
    let id = sessionStorage.getItem('pp_session');
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem('pp_session', id);
    }
    return id;
  } catch {
    return 'no-storage';
  }
}

function send(path: string) {
  if (!EVENTS_URL || typeof navigator.sendBeacon !== 'function') return;
  const event = {
    path,
    referrer: document.referrer || null,
    sessionId: sessionId(), // random per browser tab; no IP or personal data
    ts: new Date().toISOString(),
  };
  // text/plain avoids a CORS preflight; the ingest API parses the body as JSON anyway.
  navigator.sendBeacon(EVENTS_URL, new Blob([JSON.stringify(event)], { type: 'text/plain' }));
}

export default function Tracker() {
  const pathname = usePathname();

  // Page view
  useEffect(() => {
    send(pathname);
  }, [pathname]);

  // Sections read: counted once per page load, when the section reaches the middle of the screen.
  // (A "40% visible" rule would miss sections taller than the screen, which can never be 40% visible.)
  useEffect(() => {
    if (!EVENTS_URL || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting && !seen.has(id)) {
            seen.add(id);
            send(`/#${id}`);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }, // a thin line across the middle of the screen
    );
    document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  // Clicks on links that leave the site
  useEffect(() => {
    if (!EVENTS_URL) return;
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      if (!link) return;
      if (link.protocol === 'mailto:') return send('/out/email');
      if (link.host && link.host !== window.location.host) {
        send(`/out/${link.hostname.replace(/^www\./, '')}`);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
