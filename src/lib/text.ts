export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** Keeps a phone number on one line: non-breaking spaces and hyphens. */
export function unbreakable(text: string): string {
  return text.replace(/ /g, '\u00A0').replace(/-/g, '\u2011');
}
