import { useEffect, useState } from 'react';

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView(ref, { once = true, margin = '0px 0px -12% 0px' } = {}) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); if (once) io.disconnect(); } else if (!once) setSeen(false);
    }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, once, margin]);
  return seen;
}
