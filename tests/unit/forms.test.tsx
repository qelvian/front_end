import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from '../../src/components/ContactForm/ContactForm';
import { NewsletterForm } from '../../src/components/Newsletter/NewsletterForm';
import { PlanChoiceProvider, usePlanChoice } from '../../src/lib/planChoice';

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

async function fillContact(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Test Person');
  await user.type(screen.getByLabelText('Work email'), 'test@example.test');
  await user.type(screen.getByLabelText('Organization'), 'Example Org');
  await user.type(screen.getByLabelText('Message'), 'We want to map our contracts.');
  await user.click(screen.getByRole('checkbox'));
}

describe('ContactForm', () => {
  it('uses instruction placeholders', () => {
    render(<ContactForm />);
    expect(screen.getByPlaceholderText('Enter your full name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your work email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Your organization')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Tell us what you want to connect and keep track of')).toBeInTheDocument();
  });

  it('shows field errors and does not send an incomplete form', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true, message: 'x' });
    render(<ContactForm />);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText('Enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Tick the box so we may store your details to reply.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('shows success only when the server says the message is stored', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true, message: 'Thanks, Test Person. Your message is saved.' });
    render(<ContactForm />);
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetch).toHaveBeenCalledOnce();
    expect(await screen.findByText('Thanks, Test Person. Your message is saved.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send another message' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('shows the server error and keeps what was typed', async () => {
    const user = userEvent.setup();
    mockFetch(500, { ok: false, message: 'We could not save this on our side, so nothing was sent.' });
    render(<ContactForm />);
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('We could not save this on our side, so nothing was sent.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Test Person');
  });

  it('reports a network failure honestly', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    render(<ContactForm />);
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText(/could not reach the server/)).toBeInTheDocument();
  });

  it('preselects the plan chosen in the Plans section', async () => {
    const user = userEvent.setup();
    function Chooser() {
      const { choose } = usePlanChoice();
      return <button onClick={() => choose('enterprise')}>pick</button>;
    }
    render(
      <PlanChoiceProvider>
        <Chooser />
        <ContactForm />
      </PlanChoiceProvider>,
    );
    expect(screen.getByLabelText(/Plan of interest/)).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'pick' }));
    expect(screen.getByLabelText(/Plan of interest/)).toHaveValue('enterprise');
  });
});

describe('NewsletterForm', () => {
  it('rejects an invalid address without sending', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true, message: 'x' });
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(/Newsletter/), 'nope');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Enter an email address like name@example.com.');
  });

  it('shows the stored confirmation inline', async () => {
    const user = userEvent.setup();
    mockFetch(200, { ok: true, message: 'Thanks. reader@example.test is on the list.' });
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(/Newsletter/), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText('Thanks. reader@example.test is on the list.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Newsletter/)).toHaveValue('');
  });

  it('passes on the polite duplicate message', async () => {
    const user = userEvent.setup();
    mockFetch(409, { ok: false, message: 'That address is already on the list, so there is nothing more to do.' });
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(/Newsletter/), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText(/already on the list/)).toBeInTheDocument();
  });

  it('posts to the PHP handler so it also works without scripts', () => {
    render(<NewsletterForm />);
    const form = screen.getByRole('button', { name: 'Subscribe' }).closest('form')!;
    expect(form).toHaveAttribute('action', '/api/newsletter.php');
    expect(form).toHaveAttribute('method', 'post');
  });
});
