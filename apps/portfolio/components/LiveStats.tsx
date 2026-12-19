'use client';

import { useEffect, useState } from 'react';

// Live numbers from the pipeline described above (pageview-stats, through the Tyk gateway).
// Until NEXT_PUBLIC_STATS_URL is set at build time, nothing is shown.
const STATS_URL = process.env.NEXT_PUBLIC_STATS_URL;

type Summary = { totalViews: number; uniqueSessions: number; viewsLast24Hours: number };
type Day = { day: string; views: number };
type Page = { path: string; views: number };
type Data = { summary: Summary; daily: Day[]; pages: Page[] };

const LABELS: Record<string, string> = {
  '/': 'Page loads',
  '/#about': 'About',
  '/#skills': 'Skills',
  '/#experience': 'Experience',
  '/#projects': 'Projects',
  '/#education': 'Education',
  '/#contact': 'Contact',
  '/out/github.com': 'GitHub link',
  '/out/linkedin.com': 'LinkedIn link',
  '/out/email': 'Email link',
};

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(`${STATS_URL}${path}`, { signal });
  if (!res.ok) throw new Error(String(res.status));
  return res.json() as Promise<T>;
}

export default function LiveStats() {
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'offline'>('loading');

  useEffect(() => {
    if (!STATS_URL) return;
    let ctrl = new AbortController();

    const load = () => {
      ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000); // a stopped VM shouldn't keep the panel waiting
      Promise.all([
        getJson<Summary>('/summary', ctrl.signal),
        getJson<Day[]>('/daily?days=30', ctrl.signal),
        getJson<Page[]>('/top-pages?days=30&limit=50', ctrl.signal),
      ])
        .then(([summary, daily, pages]) => {
          setData({ summary, daily, pages });
          setState('ok');
        })
        .catch(() => setState('offline'))
        .finally(() => clearTimeout(timer));
    };

    load();
    // Refresh every minute while the tab is visible (the API allows 60 s caching, so no extra database load)
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 60_000);
    return () => {
      clearInterval(interval);
      ctrl.abort();
    };
  }, []);

  if (!STATS_URL) return null;

  const loads = data?.pages.find((p) => p.path === '/')?.views ?? 0;
  const sections = (data?.pages ?? []).filter((p) => p.path !== '/').slice(0, 6);
  const maxDay = Math.max(1, ...(data?.daily ?? []).map((d) => d.views));
  const maxSection = Math.max(1, ...sections.map((s) => s.views));

  return (
    <div className="card live-stats reveal">
      <div className="live-head">
        <div>
          <span className={`live-dot ${state}`} aria-hidden="true" />
          <h3>{state === 'offline' ? 'Pipeline offline' : 'Live from this pipeline'}</h3>
        </div>
        <p>
          {state === 'offline'
            ? 'Normally your visit travels through it: gateway → Kafka → PostgreSQL → this panel.'
            : 'Your visit just travelled through it: gateway → Kafka → PostgreSQL → this panel.'}
        </p>
      </div>

      {state === 'loading' && <p className="live-note">Asking the cluster…</p>}

      {state === 'offline' && (
        <p className="live-note">
          The demo backend is switched off right now to save cloud credit. It runs on demand. Ask me for a live
          walkthrough.
          <a
            className="live-link"
            href="https://github.com/pauls-baby/portfolio-platform#see-it-running"
            target="_blank"
            rel="noopener noreferrer"
          >
          Screenshots: live panel, Tempo trace and Prometheus dashboard in Grafana →
          </a>
        </p>
      )}

      {state === 'ok' && data && (
        <>
          <div className="live-numbers">
            <div><strong>{data.summary.uniqueSessions}</strong><span>visitors</span></div>
            <div><strong>{loads}</strong><span>page loads · 30 days</span></div>
            <div><strong>{data.daily.at(-1)?.views ?? 0}</strong><span>events today</span></div>
          </div>

          <div className="live-grid">
            <div>
              <h4>Activity per day · 30 days</h4>
              <svg className="live-bars" viewBox={`0 0 ${data.daily.length * 10} 60`} preserveAspectRatio="none">
                {data.daily.map((d, i) => {
                  const h = Math.max(1, (d.views / maxDay) * 56);
                  return (
                    <rect key={d.day} x={i * 10 + 1} y={60 - h} width="8" height={h} rx="1.5">
                      <title>{`${d.day}: ${d.views}`}</title>
                    </rect>
                  );
                })}
              </svg>
            </div>
            <div>
              <h4>What visitors read · 30 days</h4>
              <ul className="live-list">
                {sections.map((s) => (
                  <li key={s.path}>
                    <span>{LABELS[s.path] ?? s.path}</span>
                    <i style={{ width: `${(s.views / maxSection) * 100}%` }} />
                    <b>{s.views}</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
