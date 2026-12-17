// Tests and screenshots never reach outside services. Local stand-ins answer for
// Google Maps, Google reCAPTCHA, Formspree and Chatwoot.

/** The robot check: a button that stands in for Google's box. */
const fakeRecaptcha = (onload) => `
window.grecaptcha = {
  boxes: [],
  render(el) {
    const id = this.boxes.length;
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'fake-captcha';
    box.textContent = 'I am not a robot';
    box.setAttribute('aria-pressed', 'false');
    box.onclick = () => box.setAttribute('aria-pressed', String(box.getAttribute('aria-pressed') !== 'true'));
    el.append(box);
    this.boxes.push(box);
    return id;
  },
  getResponse(id) { return this.boxes[id].getAttribute('aria-pressed') === 'true' ? 'e2e-token' : ''; },
  reset(id) { this.boxes[id].setAttribute('aria-pressed', 'false'); },
};
setTimeout(() => window[${JSON.stringify(onload)}] && window[${JSON.stringify(onload)}]());
`;

/** Formspree: accepts a post that carries a robot-check token, as the real one does. */
export async function answerFormspree(route) {
  const body = route.request().postData() ?? '';
  const passed = /name="g-recaptcha-response"\r\n\r\ne2e-token\r\n/.test(body);
  await route.fulfill(
    passed
      ? { status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, next: '/thanks' }) }
      : { status: 400, contentType: 'application/json', body: JSON.stringify({ errors: [{ code: 'RECAPTCHA_FAILED', message: 'reCAPTCHA failed' }] }) },
  );
}

/** Installs every stand-in on a page or browser context. */
export async function stubOutside(target) {
  await target.route(/^https:\/\/(www|maps)\.google\.com\//, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/recaptcha/api.js') {
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: fakeRecaptcha(url.searchParams.get('onload') ?? '') });
    }
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>map</title>' });
  });
  await target.route('https://formspree.io/**', answerFormspree);
  await target.route('https://app.chatwoot.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/javascript',
      body: 'window.chatwootSDK = { run(o) { document.documentElement.dataset.chat = o.websiteToken ? "ready" : "none"; } };',
    }),
  );
}
