import services from '../data/services.json';

export interface Grecaptcha {
  render(container: HTMLElement, options: { sitekey: string; size?: 'normal' | 'compact' }): number;
  getResponse(id: number): string;
  reset(id: number): void;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
    qelvianRecaptchaReady?: () => void;
  }
}

export const recaptchaSiteKey = services.recaptcha.siteKey;

let loading: Promise<Grecaptcha> | null = null;

/** Loads Google's reCAPTCHA script once, the first time a form needs it. */
export function loadRecaptcha(): Promise<Grecaptcha> {
  if (loading) return loading;
  loading = new Promise<Grecaptcha>((resolve, reject) => {
    window.qelvianRecaptchaReady = () => (window.grecaptcha ? resolve(window.grecaptcha) : reject(new Error('reCAPTCHA')));
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js?onload=qelvianRecaptchaReady&render=explicit';
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('reCAPTCHA did not load'));
    };
    document.head.append(script);
  });
  return loading;
}
