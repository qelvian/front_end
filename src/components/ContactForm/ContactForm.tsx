import { useEffect, useRef, useState } from 'react';
import plansData from '../../data/plans.json';
import services from '../../data/services.json';
import { emailPattern, sendForm } from '../../lib/forms';
import { Recaptcha, type RecaptchaHandle } from '../Recaptcha/Recaptcha';
import { usePlanChoice } from '../../lib/planChoice';
import './ContactForm.css';

type Errors = Partial<Record<'name' | 'email' | 'organization' | 'plan' | 'message' | 'consent' | 'captcha', string>>;
type Status = { state: 'idle' | 'sending' } | { state: 'sent'; message: string } | { state: 'failed'; message: string };

function validate(data: FormData, captchaToken: string): Errors {
  const errors: Errors = {};
  const value = (key: string) => String(data.get(key) ?? '').trim();
  if (!value('name')) errors.name = 'Enter your full name.';
  if (!emailPattern.test(value('email'))) errors.email = 'Enter a work email address like name@company.com.';
  if (!value('organization')) errors.organization = 'Enter the name of your organization.';
  if (value('message').length < 10) errors.message = 'Tell us a little more, at least 10 characters.';
  if (data.get('consent') !== 'yes') errors.consent = 'Tick the box so we may store your details to reply.';
  if (!captchaToken) errors.captcha = 'Tick the "I\'m not a robot" box before sending.';
  return errors;
}

export function ContactForm() {
  const { plan } = usePlanChoice();
  const [planValue, setPlanValue] = useState(plan);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const captcha = useRef<RecaptchaHandle>(null);

  // A plan chosen in the Plans section arrives here preselected.
  useEffect(() => setPlanValue(plan), [plan]);

  useEffect(() => {
    if (status.state === 'sent') resultRef.current?.focus();
  }, [status.state]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const token = captcha.current?.token() ?? '';
    const found = validate(data, token);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      if (first !== 'captcha') form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setStatus({ state: 'idle' });
      return;
    }
    setStatus({ state: 'sending' });
    data.set('g-recaptcha-response', token);
    const name = String(data.get('name') ?? '').trim();
    const result = await sendForm(
      services.forms.contact,
      data,
      `Thanks, ${name}. Your message is on its way to our team, and we will reply to you by email.`,
    );
    captcha.current?.reset();
    if (result.ok) {
      setStatus({ state: 'sent', message: result.message });
      form.reset();
      setPlanValue('');
    } else {
      setErrors((result.errors ?? {}) as Errors);
      setStatus({ state: 'failed', message: result.message });
    }
  }

  if (status.state === 'sent') {
    return (
      <div className="contact-form__done" ref={resultRef} tabIndex={-1} role="status">
        <h3>Message received</h3>
        <p>{status.message}</p>
        <button type="button" className="button button--paper" onClick={() => setStatus({ state: 'idle' })}>
          Send another message
        </button>
      </div>
    );
  }

  const describe = (key: keyof Errors, help?: string) =>
    [help, errors[key] ? `contact-${key}-error` : ''].filter(Boolean).join(' ') || undefined;
  const errorLine = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className="field__error">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={formRef} className="contact-form" action={services.forms.contact} method="post" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required maxLength={120}
          placeholder="Enter your full name" aria-invalid={errors.name ? true : undefined} aria-describedby={describe('name')} />
        {errorLine('name')}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Work email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254}
          placeholder="Enter your work email" aria-invalid={errors.email ? true : undefined} aria-describedby={describe('email')} />
        {errorLine('email')}
      </div>
      <div className="field">
        <label htmlFor="contact-organization">Organization</label>
        <input id="contact-organization" name="organization" type="text" autoComplete="organization" required maxLength={160}
          placeholder="Your organization" aria-invalid={errors.organization ? true : undefined} aria-describedby={describe('organization')} />
        {errorLine('organization')}
      </div>
      <div className="field">
        <label htmlFor="contact-plan">
          Plan of interest <span className="field__optional">(optional)</span>
        </label>
        <select id="contact-plan" name="plan" value={planValue} onChange={(event) => setPlanValue(event.target.value)}
          aria-describedby={describe('plan')}>
          <option value="">No preference yet</option>
          {plansData.plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {errorLine('plan')}
      </div>
      <div className="field field--wide">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={6} required maxLength={5000}
          placeholder="Tell us what you want to connect and keep track of"
          aria-invalid={errors.message ? true : undefined} aria-describedby={describe('message')} />
        {errorLine('message')}
      </div>
      <input type="hidden" name="_subject" value="New message from the qelvian.net contact form" />
      <div className="hp" aria-hidden="true">
        <label htmlFor="contact-company-site">Leave this field empty</label>
        <input id="contact-company-site" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field field--wide field--check">
        <input id="contact-consent" name="consent" type="checkbox" value="yes" required
          aria-invalid={errors.consent ? true : undefined} aria-describedby={describe('consent')} />
        <label htmlFor="contact-consent">
          I agree that Qelvian stores these details to reply to me. See the <a href="/privacy">Privacy Policy</a>.
        </label>
        {errorLine('consent')}
      </div>
      <div className="field field--wide">
        <Recaptcha ref={captcha} id="contact-captcha-error" error={errors.captcha} />
      </div>
      <div className="field--wide contact-form__actions">
        <button className="button" type="submit" disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p className={`contact-form__status${status.state === 'failed' ? ' is-error' : ''}`} role="status" aria-live="polite">
          {status.state === 'failed' ? status.message : ''}
        </p>
      </div>
    </form>
  );
}
