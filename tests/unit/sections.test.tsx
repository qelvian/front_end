import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Plans, formatValue, type PlansData } from '../../src/sections/Plans/Plans';
import { Testimonials } from '../../src/sections/Testimonials/Testimonials';
import { Faq } from '../../src/sections/Faq/Faq';
import { approvedTestimonials } from '../../src/lib/content';
import { navItems } from '../../src/lib/nav';
import plansData from '../../src/data/plans.json';
import faq from '../../src/data/faq.json';

const filled: PlansData = {
  ...(plansData as PlansData),
  plans: (plansData as PlansData).plans.map((p, i) => ({
    ...p,
    price: null,
    priceMonthly: [49, 199, null][i],
    priceYearly: [490, 1990, null][i],
    values: { ...p.values, entities: [500, 5000, null][i], graph: true, enterprise: i === 2 ? 'Custom configuration' : false },
  })),
};

describe('Plans', () => {
  it('shows the set prices, the plan icons and On request for empty values', () => {
    render(<Plans />);
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Starter', 'Professional', 'Enterprise']);
    expect([...document.querySelectorAll('.plan__price')].map((el) => el.textContent)).toEqual(['$99 per month', '$199 per month', 'Custom']);
    expect([...document.querySelectorAll('.plan__icon')].map((img) => img.getAttribute('src'))).toEqual([
      '/icons/plan-starter.svg',
      '/icons/plan-professional.svg',
      '/icons/plan-enterprise.svg',
    ]);
    expect(screen.getAllByText('On request')).toHaveLength(18);
    expect(screen.queryByRole('group', { name: 'Billing period' })).toBeNull();
    expect(screen.getByText('Plans are confirmed with you during onboarding.')).toBeInTheDocument();
  });

  it('shows filled values and a monthly and yearly switch when both prices exist', async () => {
    const user = userEvent.setup();
    render(<Plans data={filled} />);
    const starter = screen.getByRole('article', { name: 'Starter' });
    expect(within(starter).getByText('$49 per month')).toBeInTheDocument();
    expect(within(starter).getByText('500')).toBeInTheDocument();
    expect(within(starter).getByText('Not included')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Enterprise' })).getByText('Pricing on request')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Yearly' }));
    expect(within(starter).getByText('$490 per year')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Professional' })).getByText('$1,990 per year')).toBeInTheDocument();
  });

  it('formats every kind of value', () => {
    expect(formatValue(null)).toBe('On request');
    expect(formatValue(12000)).toBe('12,000');
    expect(formatValue(true)).toBe('Included');
    expect(formatValue('Unlimited')).toBe('Unlimited');
  });

  it('points each Talk to us button at the contact form', () => {
    render(<Plans />);
    expect(screen.getByRole('link', { name: 'Talk to us about the Professional plan' })).toHaveAttribute('href', '#contact-form');
  });
});

describe('Testimonials', () => {
  it('renders nothing and adds no nav item while the file is empty', () => {
    const { container } = render(<Testimonials />);
    expect(container).toBeEmptyDOMElement();
    expect(approvedTestimonials()).toEqual([]);
    expect(navItems().map((n) => n.id)).not.toContain('testimonials');
  });

  it('ignores entries that are not approved', () => {
    const list = [{ name: 'A', role: 'R', company: 'C', quote: 'Q', approved: false }];
    expect(approvedTestimonials(list)).toEqual([]);
  });

  it('shows approved quotes and the nav item when real entries exist', () => {
    const items = [{ name: 'Real Person', role: 'Data manager', company: 'Real Co', quote: 'A real quote.', approved: true }];
    render(<Testimonials items={approvedTestimonials(items)} />);
    expect(screen.getByText('A real quote.')).toBeInTheDocument();
    expect(screen.getByText('Data manager, Real Co')).toBeInTheDocument();
    expect(navItems(true).map((n) => n.id)).toContain('testimonials');
  });
});

describe('FAQ', () => {
  it('lists every question as a native accordion with its answer in the page', async () => {
    const user = userEvent.setup();
    render(<Faq />);
    expect(faq.length).toBeGreaterThanOrEqual(8);
    expect(faq.length).toBeLessThanOrEqual(10);
    const first = screen.getByText(faq[0].question).closest('details')!;
    expect(first).not.toHaveAttribute('open');
    await user.click(screen.getByText(faq[0].question));
    expect(first).toHaveAttribute('open');
    expect(within(first).getByText(faq[0].answer)).toBeVisible();
  });
});
