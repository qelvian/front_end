import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { metaFor } from './routes';
import site from '../data/site.json';

/** Keeps title, description and canonical in step after client-side navigation. */
export function usePageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    if (meta.path !== '/404') {
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', site.url + (meta.path === '/' ? '/' : meta.path));
    }
  }, [pathname]);
}
