'use client';

import { useEffect, useRef, useState } from 'react';

// Logo from the devicon CDN; hides itself if the image can't be loaded (the name still shows).
export default function TechIcon({ src, name }: { src: string; name: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setBroken(true);
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      aria-hidden="true"
      width={22}
      height={22}
      loading="lazy"
      className={broken ? 'hidden' : undefined}
      onError={() => setBroken(true)}
      title={name}
    />
  );
}
