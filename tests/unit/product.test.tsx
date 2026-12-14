import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import site from '../../src/data/site.json';
import { Header } from '../../src/components/Header/Header';
import { Footer } from '../../src/components/Footer/Footer';
import { OfficeMap, mapEmbedUrl, mapLinkUrl, mapQuery } from '../../src/components/Office/OfficeMap';
import { Product } from '../../src/pages/Product';
import { navItems } from '../../src/lib/nav';

const inRouter = (ui: React.ReactNode, path = '/') => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);
const [colombo, sanFrancisco] = site.offices;

describe('Product in the menus', () => {
  it('is no longer a nav item', () => {
    expect(navItems().map((item) => item.label)).not.toContain('Product');
  });

  it('is absent from the header and the footer', () => {
    inRouter(
      <>
        <Header />
        <Footer />
      </>,
    );
    expect(within(screen.getByRole('navigation', { name: 'Main' })).queryByRole('link', { name: 'Product' })).toBeNull();
    expect(within(screen.getByRole('navigation', { name: 'Footer' })).queryByRole('link', { name: 'Product' })).toBeNull();
  });
});

describe('Product page', () => {
  it('is titled Qelvian Nexus X.1 and carries its own sections only', () => {
    const { container } = inRouter(<Product />, '/product');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qelvian Nexus X.1');
    expect(container.querySelector('#keeps')).not.toBeNull();
    for (const id of ['how-it-works', 'trace', 'teams', 'governance', 'why', 'plans', 'faq', 'contact']) {
      expect(container.querySelector(`#${id}`)).toBeNull();
    }
  });

  it('shows the sample record with its links from the sample graph, labelled Sample', () => {
    inRouter(<Product />, '/product');
    expect(screen.getByRole('heading', { name: 'Supplier Contract 2025' })).toBeInTheDocument();
    expect(screen.getByText('Procurement owns Supplier Contract 2025')).toBeInTheDocument();
    expect(screen.getByText('Supplier Contract 2025 documents Field Sensor Kit')).toBeInTheDocument();
    expect(screen.getAllByText('Sample').length).toBeGreaterThan(0);
  });

  it('says plainly what it does not do', () => {
    inRouter(<Product />, '/product');
    expect(screen.getByRole('heading', { name: 'What Nexus X.1 does not do' })).toBeInTheDocument();
    expect(screen.getByText(/Records are entered and kept by your team/)).toBeInTheDocument();
  });

  it('sends Talk to us to the contact form on the home page', () => {
    inRouter(<Product />, '/product');
    for (const link of screen.getAllByRole('link', { name: 'Talk to us' })) {
      expect(link).toHaveAttribute('href', '/#contact-form');
    }
  });
});

describe('Office maps', () => {
  it('builds the address line without blank parts', () => {
    expect(mapQuery(colombo)).toBe('No. 39, Canal Row, Colombo 01, Sri Lanka');
    expect(mapQuery(sanFrancisco)).toBe('580 California Street, 12th Floor, San Francisco, CA 94104, USA');
    expect(mapEmbedUrl(colombo)).toBe(
      'https://www.google.com/maps?q=No.%2039%2C%20Canal%20Row%2C%20Colombo%2001%2C%20Sri%20Lanka&output=embed',
    );
    expect(mapLinkUrl(sanFrancisco)).toContain('https://www.google.com/maps/search/?api=1&query=580%20California');
  });

  it('shows the map straight away, with a link to Google Maps', () => {
    render(<OfficeMap office={colombo} />);
    expect(screen.getByTitle('Map of the Colombo 01 office')).toHaveAttribute('src', mapEmbedUrl(colombo));
    expect(screen.getByTitle('Map of the Colombo 01 office')).toHaveAttribute('loading', 'lazy');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: /Open in Google Maps/ })).toHaveAttribute('target', '_blank');
  });
});
