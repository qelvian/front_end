export interface FormResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

const offline = 'We could not reach the server. Check your connection and try again.';

/** Posts a form to a PHP handler and reads its JSON answer. */
export async function postForm(url: string, data: FormData): Promise<FormResult> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
    });
    const body = (await response.json().catch(() => null)) as FormResult | null;
    if (body && typeof body.ok === 'boolean' && typeof body.message === 'string') return body;
    return { ok: false, message: 'Something went wrong on our side. Please try again later.' };
  } catch {
    return { ok: false, message: offline };
  }
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
