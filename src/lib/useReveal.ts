import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Slides .reveal elements in as they reach the screen. Anything already on screen is
 * marked in before motion starts, so nothing above the fold blinks.
 */
export function useReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'));
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    for (const el of items) {
      const box = el.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0) el.classList.add('is-in');
      else observer.observe(el);
    }
    root.classList.add('motion-ready');
    return () => observer.disconnect();
  }, [pathname]);
}
