import { useState } from 'react';
import { emailPattern, postForm, type FormResult } from '../../lib/forms';
import './NewsletterForm.css';

type Status = { state: 'idle' } | { state: 'sending' } | ({ state: 'done' } & FormResult);

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const [error, setError] = useState('');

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
    setStatus({ state: 'sending' });
    const result = await postForm(form.action, data);
    setStatus({ state: 'done', ...result });
    if (result.ok) form.reset();
    else if (result.errors?.email) setError(result.errors.email);
  }

  const done = status.state === 'done' ? status : null;

  return (
    <form className="newsletter" action="/api/newsletter.php" method="post" noValidate onSubmit={onSubmit}>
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
      <div className="hp" aria-hidden="true">
        <label htmlFor="newsletter-company">Leave this field empty</label>
        <input id="newsletter-company" name="company_site" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <p id="newsletter-consent" className="newsletter__consent">
        By subscribing you agree that we store your address to send the newsletter. Every email has an unsubscribe
        link. See the <a href="/privacy">Privacy Policy</a>.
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
