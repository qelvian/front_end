// Global styles first, so each component's own CSS can build on them.
import './styles/tokens.css';
import './styles/base.css';
// Styles for the page PHP sends after a form is posted without scripts (rendered at build time only).
import './pages/MessagePage.css';
import { Route, Routes } from 'react-router';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { Home } from './pages/Home';
import { Product } from './pages/Product';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Unsubscribe } from './pages/Unsubscribe';
import { NotFound } from './pages/NotFound';
import { usePageMeta } from './lib/usePageMeta';
import { useScrollManager } from './lib/useScrollManager';
import { useReveal } from './lib/useReveal';

export function App() {
  usePageMeta();
  useScrollManager();
  useReveal();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product" element={<Product />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
