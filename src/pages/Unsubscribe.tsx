import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { postForm, type FormResult } from '../lib/forms';
import { LegalPage } from './LegalPage';
import './Unsubscribe.css';

export function Unsubscribe() {
  const [params] = useSearchParams();
  const [token, setToken] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);

  // The code arrives in the link from the newsletter email.
  useEffect(() => setToken(params.get('token') ?? ''), [params]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token.trim()) {
      setResult({ ok: false, message: 'Paste the unsubscribe code from the newsletter email first.' });
      return;
    }
    setSending(true);
    setResult(await postForm(event.currentTarget.action, new FormData(event.currentTarget)));
    setSending(false);
  }

  return (
    <LegalPage
      title="Unsubscribe"
      shape="half"
      updated="10 December 2026"
      intro="Stop the Qelvian newsletter. Your address is deleted from the list as soon as you confirm."
    >
      {result?.ok ? (
        <div className="unsub__result is-ok paper" role="status">
          <h2>You are unsubscribed</h2>
          <p>{result.message} You will not get any more newsletter emails from us.</p>
        </div>
      ) : (
        <form className="unsub paper" action="/api/unsubscribe.php" method="post" onSubmit={onSubmit} noValidate>
          <label htmlFor="unsub-token">Unsubscribe code</label>
          <p id="unsub-help" className="unsub__help">
            The code is in the link at the bottom of every newsletter email. If you opened this page from that link, it
            is already filled in.
          </p>
          <input
            id="unsub-token"
            name="token"
            type="text"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="unsub-help unsub-status"
            placeholder="Paste the code from the email"
          />
          <button className="button" type="submit" disabled={sending}>
            {sending ? 'Removing' : 'Unsubscribe me'}
          </button>
          <p id="unsub-status" className={`unsub__status${result ? ' is-error' : ''}`} role="status" aria-live="polite">
            {result?.message ?? ''}
          </p>
        </form>
      )}
    </LegalPage>
  );
}
