import { Link, useLocation } from 'react-router';
import site from '../../data/site.json';
import { BandEdge } from '../BandEdge/BandEdge';
import { NewsletterForm } from '../Newsletter/NewsletterForm';
import { OfficeLines } from '../Office/OfficeLines';
import { navItems } from '../../lib/nav';
import './Footer.css';

// Updated when the page is built; the browser replaces it with the current year.
const buildYear = new Date().getFullYear();

export function Footer() {
  const { pathname } = useLocation();
  const prefix = pathname === '/' ? '' : '/';
  const year = typeof window === 'undefined' ? buildYear : new Date().getFullYear();

  return (
    <footer className="site-footer band--plum" id="site-footer">
      <BandEdge kind="notch" fill="var(--ink)" />
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__word" aria-label="Qelvian, home">
            <img src="/logo.png" alt="" width={219} height={64} loading="lazy" />
          </Link>
          <p>Records of your organization's entities and how they connect, entered and kept by your team.</p>
          {site.email && (
            <p className="site-footer__email">
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          )}
        </div>

        <nav id="footer-nav" className="site-footer__nav" aria-label="Footer">
          <ul>
            {navItems().map((item) => (
              <li key={item.id}>
                <a href={`${prefix}#${item.id}`}>{item.label}</a>
              </li>
            ))}
            <li>
              <Link to="/privacy">Privacy</Link>
            </li>
            <li>
              <Link to="/terms">Terms</Link>
            </li>
          </ul>
        </nav>

        <div className="site-footer__news">
          <NewsletterForm />
        </div>

        <div className="site-footer__offices">
          {site.offices.map((office) => (
            <OfficeLines key={office.id} office={office} headingLevel="p" />
          ))}
        </div>
      </div>

      <div className="wrap site-footer__base">
        <p>
          © <span suppressHydrationWarning>{year}</span> Qelvian. All rights reserved.
        </p>
        <p>
          <Link to="/privacy">Privacy Policy</Link> <span aria-hidden="true">/</span> <Link to="/terms">Terms and Conditions</Link>
        </p>
      </div>
    </footer>
  );
}
