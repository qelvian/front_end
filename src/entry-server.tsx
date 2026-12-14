import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { MessagePage } from './pages/MessagePage';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';

export { routes } from './lib/routes';
export { default as site } from './data/site.json';
export { default as faq } from './data/faq.json';

async function toHtml(element: React.ReactNode): Promise<string> {
  const { prelude } = await prerender(element);
  return new Response(prelude).text();
}

const page = (url: string) => (
  <StrictMode>
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  </StrictMode>
);

/**
 * Full page HTML for one route. The first pass waits for the lazy sections to load;
 * the second renders them in place, so the output needs no inline scripts.
 */
export async function render(url: string): Promise<string> {
  await toHtml(page(url));
  return renderToString(page(url));
}

/** Static page the PHP handlers fill in when a form is posted without scripts. */
export function renderMessageTemplate(): Promise<string> {
  return toHtml(
    <StaticRouter location="/api/message">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <MessagePage />
      </main>
      <Footer />
    </StaticRouter>,
  );
}
