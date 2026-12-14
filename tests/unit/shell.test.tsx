import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Header } from '../../src/components/Header/Header';
import { Footer } from '../../src/components/Footer/Footer';
import { navItems } from '../../src/lib/nav';

const inRouter = (ui: React.ReactNode, path = '/') => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);

describe('Header', () => {
  it('links every nav item to its section on the home page', () => {
    inRouter(<Header />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const item of navItems()) {
      expect(within(nav).getByRole('link', { name: item.label })).toHaveAttribute('href', `#${item.id}`);
    }
  });

  it('points nav links back at the home page from other pages', () => {
    inRouter(<Header />, '/privacy');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Plans' })).toHaveAttribute('href', '/#plans');
  });

  it('opens the menu sheet, traps focus and closes on Escape', async () => {
    const user = userEvent.setup();
    inRouter(<Header />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    await user.click(toggle);
    const sheet = screen.getByRole('dialog', { name: 'Menu' });
    expect(sheet).toBeVisible();
    expect(within(sheet).getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(within(sheet).getByRole('link', { name: 'Qelvian Nexus X.1' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it('closes the menu sheet when a link is chosen', async () => {
    const user = userEvent.setup();
    inRouter(<Header />);
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'FAQ' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Footer', () => {
  it('shows both legal entities, phone links and the email link', () => {
    inRouter(<Footer />);
    expect(screen.getByText('Qelvian Technologies (Private) Limited')).toBeInTheDocument();
    expect(screen.getByText('Qelvian Technologies, Inc.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '+94\u00A011\u00A0232\u00A01824' })).toHaveAttribute('href', 'tel:+94112321824');
    expect(screen.getByRole('link', { name: '+1\u00A0415\u2011635\u20113500' })).toHaveAttribute('href', 'tel:+14156353500');
    expect(screen.getByRole('link', { name: 'info@qelvian.net' })).toHaveAttribute('href', 'mailto:info@qelvian.net');
  });

  it('shows the current year and the single newsletter field', () => {
    inRouter(<Footer />);
    expect(screen.getByText(String(new Date().getFullYear()))).toBeInTheDocument();
    expect(screen.getAllByLabelText(/newsletter/i)).toHaveLength(1);
  });
});
