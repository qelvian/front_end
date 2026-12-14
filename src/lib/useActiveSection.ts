import { useEffect, useState } from 'react';

/**
 * Watches every element with a data-nav attribute and returns the nav id of the one
 * crossing a line about a third of the way down the screen.
 */
export function useActiveSection(enabled: boolean): string {
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.nav ?? '');
        }
      },
      { rootMargin: '-34% 0px -65% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [enabled]);

  return active;
}
