import { useState } from 'react';
import plansData from '../../data/plans.json';
import { SectionHead } from '../../components/SectionHead/SectionHead';
import { usePlanChoice } from '../../lib/planChoice';
import './Plans.css';

type Value = number | string | boolean | null;

export interface Plan {
  id: string;
  name: string;
  icon: string;
  summary: string;
  /** A fixed price label, such as "$99" or "Custom". When set it is shown as given. */
  price?: string | null;
  priceMonthly: number | null;
  priceYearly: number | null;
  values: Record<string, Value>;
}

export interface PlansData {
  currency: string;
  note: string;
  rows: { key: string; label: string }[];
  plans: Plan[];
}

export function formatValue(value: Value | undefined): string {
  if (value === null || value === undefined || value === '') return 'On request';
  if (value === true) return 'Included';
  if (value === false) return 'Not included';
  if (typeof value === 'number') return value.toLocaleString('en-US');
  return value;
}

function formatPrice(amount: number | null, currency: string, period: 'month' | 'year'): string {
  if (amount === null) return 'Pricing on request';
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  return `${money} per ${period}`;
}

export function Plans({ data = plansData as PlansData }: { data?: PlansData }) {
  const { choose } = usePlanChoice();
  // The switch only makes sense when some plan has both a monthly and a yearly price.
  const canSwitch = data.plans.some((p) => p.priceMonthly !== null && p.priceYearly !== null);
  const [period, setPeriod] = useState<'month' | 'year'>('month');

  return (
    <section id="plans" className="plans band band--paper" data-nav="plans" aria-labelledby="plans-title">
      <div className="wrap">
        <div className="plans__head">
          <SectionHead
            id="plans-title"
            number="06"
            shape="circle"
            colour="amber"
            title="Plans"
            lede="Three sizes of the same product. Tell us roughly how much you want to record and we will put the numbers in writing."
          />
          {canSwitch && (
            <div className="plans__switch" role="group" aria-label="Billing period">
              <button type="button" aria-pressed={period === 'month'} onClick={() => setPeriod('month')}>
                Monthly
              </button>
              <button type="button" aria-pressed={period === 'year'} onClick={() => setPeriod('year')}>
                Yearly
              </button>
            </div>
          )}
        </div>

        <div className="plans__grid">
          {data.plans.map((plan, i) => {
            const amount = period === 'year' ? plan.priceYearly : plan.priceMonthly;
            const shown = canSwitch ? amount : (plan.priceMonthly ?? plan.priceYearly);
            const shownPeriod = canSwitch ? period : plan.priceMonthly !== null ? 'month' : 'year';
            return (
              <article key={plan.id} className={`plan plan--${i + 1}`} aria-labelledby={`plan-${plan.id}`}>
                <div className="plan__top">
                  <img className="plan__icon" src={plan.icon} alt="" width={48} height={48} loading="lazy" />
                  <h3 id={`plan-${plan.id}`} className="plan__name">
                    {plan.name}
                  </h3>
                </div>
                <p className="plan__summary">{plan.summary}</p>
                <p className="plan__price">{plan.price || formatPrice(shown, data.currency, shownPeriod)}</p>
                <dl className="plan__rows">
                  {data.rows.map((row) => (
                    <div key={row.key} className="plan__row">
                      <dt>{row.label}</dt>
                      <dd>{formatValue(plan.values[row.key])}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  className="button plan__cta"
                  href="#contact-form"
                  onClick={() => choose(plan.id)}
                  aria-label={`Talk to us about the ${plan.name} plan`}
                >
                  Talk to us
                </a>
              </article>
            );
          })}
        </div>
        <p className="plans__note">{data.note}</p>
      </div>
    </section>
  );
}
