import { useRef, useState } from 'react';
import services from '../../data/services.json';
import site from '../../data/site.json';
import { emailPattern, sendForm, type FormResult } from '../../lib/forms';
import { Recaptcha, type RecaptchaHandle } from '../Recaptcha/Recaptcha';
import './NewsletterForm.css';

type Status = { state: 'idle' } | { state: 'sending' } | ({ state: 'done' } & FormResult);

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const [error, setError] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const captcha = useRef<RecaptchaHandle>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get('email') ?? '').trim();
    if (!emailPattern.test(email)) {
      setError('Enter an email address like name@example.com.');
      form.querySelector<HTMLInputElement>('input[name=email]')?.focus();
      return;
    }
    setError('');
    const token = captcha.current?.token() ?? '';
    if (!token) {
      setCaptchaError('Tick the "I\'m not a robot" box first.');
      return;
    }
    setCaptchaError('');
    data.set('g-recaptcha-response', token);
    setStatus({ state: 'sending' });
    const result = await sendForm(services.forms.newsletter, data, `Thanks. ${email} is on the list.`);
    captcha.current?.reset();
    setStatus({ state: 'done', ...result });
    if (result.ok) form.reset();
    else if (result.errors?.email) setError(result.errors.email);
  }

  const done = status.state === 'done' ? status : null;
  const unsubscribe = site.email ? ` To stop it, email ${site.email} at any time.` : ' You can ask us to stop it at any time.';

  return (
    <form className="newsletter" action={services.forms.newsletter} method="post" noValidate onSubmit={onSubmit}>
      <label className="newsletter__label" htmlFor="newsletter-email">
        Newsletter: product notes, a few times a year
      </label>
      <div className="newsletter__row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Enter your email"
          aria-invalid={error ? true : undefined}
          aria-describedby="newsletter-consent newsletter-status"
        />
        <button className="button button--mint button--small" type="submit" disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Adding' : 'Subscribe'}
        </button>
      </div>
      <input type="hidden" name="_subject" value="New newsletter sign up on qelvian.net" />
      <div className="hp" aria-hidden="true">
        <label htmlFor="newsletter-company">Leave this field empty</label>
        <input id="newsletter-company" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <Recaptcha ref={captcha} id="newsletter-captcha-error" error={captchaError} />
      <p id="newsletter-consent" className="newsletter__consent">
        By subscribing you agree that we store your address to send the newsletter.{unsubscribe} See the{' '}
        <a href="/privacy">Privacy Policy</a>.
      </p>
      <p
        id="newsletter-status"
        className={`newsletter__status${done ? (done.ok ? ' is-ok' : ' is-error') : ''}${error ? ' is-error' : ''}`}
        role="status"
        aria-live="polite"
      >
        {error || done?.message || ''}
      </p>
    </form>
  );
}
