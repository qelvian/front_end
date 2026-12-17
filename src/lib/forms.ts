export interface FormResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

interface FormspreeError {
  field?: string;
  message?: string;
  code?: string;
}

const offline = 'We could not reach the server. Check your connection and try again.';
const broken = 'Something went wrong on our side. Please try again later.';

/**
 * Sends a form to Formspree and turns its JSON answer into a FormResult.
 * The success message is the caller's, because Formspree only answers { ok: true }.
 */
export async function sendForm(url: string, data: FormData, success: string): Promise<FormResult> {
  let response: Response;
  try {
    response = await fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
  } catch {
    return { ok: false, message: offline };
  }
  const body = (await response.json().catch(() => null)) as { errors?: FormspreeError[]; error?: string } | null;
  if (response.ok) return { ok: true, message: success };

  const list = Array.isArray(body?.errors) ? body.errors : [];
  const errors: Record<string, string> = {};
  if (list.some((e) => e.field === 'email')) errors.email = 'Check the email address and try again.';
  const captcha = list.some((e) => /captcha/i.test(`${e.code ?? ''} ${e.message ?? ''}`));
  if (captcha) {
    errors.captcha = 'The robot check did not go through. Tick the box again and resend.';
    return { ok: false, message: errors.captcha, errors };
  }
  if (errors.email) return { ok: false, message: errors.email, errors };
  if (response.status === 429) return { ok: false, message: 'Too many messages in a short time. Please wait a few minutes and try again.' };
  return { ok: false, message: broken, errors };
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
