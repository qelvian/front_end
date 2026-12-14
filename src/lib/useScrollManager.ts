import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/** A section jump keeps its target in place until the page has stopped growing for QUIET_MS, at most MAX_MS. */
const QUIET_MS = 1000;
const MAX_MS = 8000;

/** Every page starts at the top, unless the address points at a section. */
export function useScrollManager() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (!target) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }

    // Lay every section out at its real height first, so the jump lands exactly.
    document.documentElement.classList.add('cv-off');
    // Glide within a page; arriving from another page, go straight there. 'instant', not
    // 'auto': auto follows the CSS scroll-behavior, which is smooth for most visitors.
    target.scrollIntoView({ behavior: samePage ? 'smooth' : 'instant' });
    if (samePage || typeof ResizeObserver === 'undefined') return;

    // A page just opened: parts loaded on demand (the atlas, the path tracer) can still
    // arrive and push the target down. Keep it in place until the page settles, unless
    // the visitor starts scrolling first.
    let settled = false;
    let quiet = 0;
    const stop = () => {
      settled = true;
      observer.disconnect();
      window.clearTimeout(quiet);
      window.clearTimeout(limit);
      for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(type, stop);
    };
    const observer = new ResizeObserver(() => {
      if (settled) return;
      target.scrollIntoView({ behavior: 'instant' });
      window.clearTimeout(quiet);
      quiet = window.setTimeout(stop, QUIET_MS);
    });
    observer.observe(document.body);
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(type, stop, { passive: true });
    const limit = window.setTimeout(stop, MAX_MS);
    return stop;
  }, [pathname, hash]);
}
