'use client';

import { useEffect, useRef, useState } from 'react';

// Logo from the devicon CDN. `src` can be a list: if one file fails to load, the next is tried.
// If none load, the image hides itself (the name still shows).
export default function TechIcon({ src, name }: { src: string | string[]; name: string }) {
  const sources = typeof src === 'string' ? [src] : src;
  const ref = useRef<HTMLImageElement>(null);
  const [index, setIndex] = useState(0);
  const broken = index >= sources.length;

  // An image can fail before React hydrates, so onError is missed: check once mounted
  useEffect(() => {
    const img = ref.current;
    if (broken) return; // all sources failed: stop trying
    if (img && img.complete && img.naturalWidth === 0) setIndex((i) => i + 1);
  }, [index, broken]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={sources[Math.min(index, sources.length - 1)]}
      alt=""
      aria-hidden="true"
      width={22}
      height={22}
      loading="lazy"
      className={broken ? 'hidden' : undefined}
      onError={() => setIndex((i) => i + 1)}
      title={name}
    />
  );
}
