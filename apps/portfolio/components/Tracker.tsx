'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Sends one page-view event per navigation to the platform's ingest API (Phase 2).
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

export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!EVENTS_URL || typeof navigator.sendBeacon !== 'function') return;
    const event = {
      path: pathname,
      referrer: document.referrer || null,
      sessionId: sessionId(), // random per browser tab; no IP or personal data
      ts: new Date().toISOString(),
    };
    // text/plain avoids a CORS preflight; the ingest API parses the body as JSON anyway.
    navigator.sendBeacon(EVENTS_URL, new Blob([JSON.stringify(event)], { type: 'text/plain' }));
  }, [pathname]);

  return null;
}
