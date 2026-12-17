import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { loadRecaptcha, recaptchaSiteKey, type Grecaptcha } from '../../lib/recaptcha';
import './Recaptcha.css';

export interface RecaptchaHandle {
  /** The answer token, or an empty string if the box is not ticked yet. */
  token(): string;
  /** Clears the box. Each token works once, so call this after every send. */
  reset(): void;
  /** True when Google's script could not load at all. */
  failed(): boolean;
}

interface Props {
  ref?: Ref<RecaptchaHandle>;
  id: string;
  error?: string;
}

/**
 * Google's "I'm not a robot" box. The script loads only when the form comes near the screen,
 * so pages that are only read never contact Google for it.
 */
export function Recaptcha({ ref, id, error }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Grecaptcha; id: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useImperativeHandle(ref, () => ({
    token: () => (widget.current ? widget.current.api.getResponse(widget.current.id) : ''),
    reset: () => widget.current?.api.reset(widget.current.id),
    failed: () => failed,
  }), [failed]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let cancelled = false;
    const start = () =>
      loadRecaptcha().then(
        (api) => {
          if (cancelled || widget.current || el.childElementCount) return;
          widget.current = { api, id: api.render(el, { sitekey: recaptchaSiteKey }) };
        },
        () => !cancelled && setFailed(true),
      );
    if (typeof IntersectionObserver === 'undefined') {
      start();
      return () => {
        cancelled = true;
      };
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          watcher.disconnect();
          start();
        }
      },
      { rootMargin: '600px 0px' },
    );
    watcher.observe(el);
    return () => {
      cancelled = true;
      watcher.disconnect();
    };
  }, []);

  return (
    <div className="recaptcha">
      <div ref={box} className="recaptcha__box" />
      {failed ? (
        <p id={id} className="field__error">
          The robot check could not load, so the form cannot be sent. Reload the page or email us instead.
        </p>
      ) : error ? (
        <p id={id} className="field__error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
