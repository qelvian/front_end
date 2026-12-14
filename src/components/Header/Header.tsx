import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { navItems } from '../../lib/nav';
import { useActiveSection } from '../../lib/useActiveSection';
import './Header.css';

export function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const active = useActiveSection(isHome);
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLAnchorElement>(null);
  const items = navItems();
  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  // Focus stays inside the open menu sheet; Escape closes it.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const focusables = () => Array.from(sheet?.querySelectorAll<HTMLElement>('a, button') ?? []);
    focusables()[0]?.focus();
    document.body.classList.add('menu-open');

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      const list = focusables();
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="site-header">
      <div className="site-header__bar wrap">
        <Link to="/" className="brand" aria-label="Qelvian, home">
          <img className="brand__logo" src="/logo.png" alt="Qelvian" width={137} height={40} />
        </Link>

        <nav className="site-nav" aria-label="Main">
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={href(item.id)}
                  className={active === item.id ? 'is-active' : undefined}
                  aria-current={active === item.id ? 'location' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          to="/product"
          className="button button--small site-header__cta"
          aria-current={pathname === '/product' ? 'page' : undefined}
        >
          Qelvian Nexus X.1
        </Link>

        {/* Without scripts this is a plain link to the footer menu */}
        <a
          ref={toggleRef}
          href="#footer-nav"
          className="menu-toggle"
          role="button"
          aria-expanded={open}
          aria-controls="menu-sheet"
          onClick={(event) => {
            event.preventDefault();
            setOpen(true);
          }}
        >
          <span className="menu-toggle__bars" aria-hidden="true" />
          Menu
        </a>
      </div>

      <div
        id="menu-sheet"
        ref={sheetRef}
        className={`menu-sheet${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <button type="button" className="menu-sheet__close" onClick={() => setOpen(false)}>
          Close
        </button>
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <a href={href(item.id)} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/product"
              className="menu-sheet__cta"
              aria-current={pathname === '/product' ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              Qelvian Nexus X.1
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
