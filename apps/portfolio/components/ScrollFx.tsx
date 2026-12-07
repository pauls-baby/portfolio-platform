'use client';

import { useEffect } from 'react';

// Page-wide effects: reveal-on-scroll, number counters, scroll progress bar, back-to-top button,
// navbar background + active section, card spotlight.
export default function ScrollFx() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Count numbers up from 0 when they become visible
    const countUp = (el: HTMLElement) => {
      const target = Number(el.dataset.count);
      const prefix = el.dataset.prefix ?? '';
      const suffix = el.dataset.suffix ?? '';
      if (reduced || Number.isNaN(target)) return;
      const start = performance.now();
      const duration = 1600;
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('in');
          el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
          observer.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    // Progress bar + back-to-top + navbar background
    const toTop = document.getElementById('to-top');
    const nav = document.querySelector('.nav');
    const links = new Map<string, HTMLAnchorElement>();
    document.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((a) => links.set(a.hash.slice(1), a));
    const linkBar = document.querySelector<HTMLElement>('.nav-links');
    let activeId: string | null = null;
    const setActive = (id: string | null) => {
      if (id === activeId) return;
      activeId = id;
      links.forEach((a, key) => a.classList.toggle('active', key === id));
      // On narrow screens the links scroll sideways: bring the active one into view
      const a = id ? links.get(id) : null;
      if (linkBar && linkBar.scrollWidth > linkBar.clientWidth) {
        const left = a ? a.offsetLeft - (linkBar.clientWidth - a.offsetWidth) / 2 : 0;
        linkBar.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
      }
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      // set on <html> so both the progress bar and the background glows can use it
      document.documentElement.style.setProperty('--p', String(p));
      toTop?.classList.toggle('show', window.scrollY > 700);
      nav?.classList.toggle('scrolled', window.scrollY > 20);
      if (window.scrollY < window.innerHeight * 0.5) setActive(null); // back on the hero
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Navbar: highlight the section crossing the middle of the screen
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    [...links.keys(), 'contact'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });

    // Card spotlight: tell the hovered card where the mouse is
    const onMove = (e: PointerEvent) => {
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>('.card') : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    if (!reduced) document.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      observer.disconnect();
      spy.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);

  return null;
}
