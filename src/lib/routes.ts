export interface RouteMeta {
  path: string;
  file: string;
  title: string;
  description: string;
  /** Pages that should not be indexed or listed in the sitemap */
  noindex?: boolean;
}

export const routes: RouteMeta[] = [
  {
    path: '/',
    file: 'index.html',
    title: 'Qelvian: see who owns a record and what it connects to',
    description:
      'Qelvian is a web-based knowledge and relationship management platform. Your team records entities, connects them with typed relationships, classifies them and explores the links as a graph.',
  },
  {
    path: '/product',
    file: 'product.html',
    title: 'Qelvian Nexus X.1: records of your entities and how they connect | Qelvian',
    description:
      'Qelvian Nexus X.1 keeps entities, typed relationships, categories, tags and change histories that your team enters, and shows how the records connect on a graph.',
  },
  {
    path: '/privacy',
    file: 'privacy.html',
    title: 'Privacy Policy | Qelvian',
    description:
      'What the Qelvian website collects through its contact form and newsletter, how long we keep it, your rights and how to contact us.',
  },
  {
    path: '/terms',
    file: 'terms.html',
    title: 'Terms and Conditions | Qelvian',
    description: 'The terms for using the qelvian.net website, its contact form and its newsletter.',
  },
  {
    path: '/unsubscribe',
    file: 'unsubscribe.html',
    title: 'Unsubscribe from the newsletter | Qelvian',
    description: 'Remove your address from the Qelvian newsletter list.',
    noindex: true,
  },
  {
    path: '/404',
    file: '404.html',
    title: 'Page not found | Qelvian',
    description: 'This page does not exist on qelvian.net.',
    noindex: true,
  },
];

export function metaFor(pathname: string): RouteMeta {
  const clean = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return routes.find((r) => r.path === clean) ?? routes.find((r) => r.path === '/404')!;
}
