import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from '../../src/components/ContactForm/ContactForm';
import { NewsletterForm } from '../../src/components/Newsletter/NewsletterForm';
import { PlanChoiceProvider, usePlanChoice } from '../../src/lib/planChoice';
import services from '../../src/data/services.json';

// Google's robot check is replaced by a box the tests can tick.
const robot = vi.hoisted(() => ({ ticked: true, resets: 0 }));
vi.mock('../../src/lib/recaptcha', () => ({
  recaptchaSiteKey: 'test-key',
  loadRecaptcha: () =>
    Promise.resolve({
      render: () => 0,
      getResponse: () => (robot.ticked ? 'test-token' : ''),
      reset: () => {
        robot.resets++;
      },
    }),
}));

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
  robot.ticked = true;
  robot.resets = 0;
});

/** The robot box loads a moment after the form appears. */
const ready = () => new Promise((resolve) => setTimeout(resolve, 0));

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

  it('asks for the robot check before sending', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true });
    robot.ticked = false;
    render(<ContactForm />);
    await ready();
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText('Tick the "I\'m not a robot" box before sending.')).toBeInTheDocument();
  });

  it('sends to Formspree with the token and shows success once Formspree accepts it', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true, next: '/thanks' });
    render(<ContactForm />);
    await ready();
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe(services.forms.contact);
    const sent = init.body as FormData;
    expect(sent.get('g-recaptcha-response')).toBe('test-token');
    expect(sent.get('email')).toBe('test@example.test');
    expect(sent.get('_gotcha')).toBe('');
    expect(await screen.findByText(/Thanks, Test Person\. Your message is on its way/)).toBeInTheDocument();
    expect(robot.resets).toBe(1);
    await user.click(screen.getByRole('button', { name: 'Send another message' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('explains a refused robot check and keeps what was typed', async () => {
    const user = userEvent.setup();
    mockFetch(400, { errors: [{ code: 'RECAPTCHA_FAILED', message: 'reCAPTCHA failed' }] });
    render(<ContactForm />);
    await ready();
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findAllByText(/The robot check did not go through/)).not.toHaveLength(0);
    expect(screen.getByLabelText('Name')).toHaveValue('Test Person');
  });

  it('shows a plain error when Formspree fails and keeps what was typed', async () => {
    const user = userEvent.setup();
    mockFetch(500, { error: 'Server error' });
    render(<ContactForm />);
    await ready();
    await fillContact(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('Something went wrong on our side. Please try again later.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Test Person');
  });

  it('reports a network failure honestly', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    render(<ContactForm />);
    await ready();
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

  it('asks for the robot check before sending', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true });
    robot.ticked = false;
    render(<NewsletterForm />);
    await ready();
    await user.type(screen.getByLabelText(/Newsletter/), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText('Tick the "I\'m not a robot" box first.')).toBeInTheDocument();
  });

  it('shows the confirmation inline once Formspree accepts it', async () => {
    const user = userEvent.setup();
    const fetch = mockFetch(200, { ok: true });
    render(<NewsletterForm />);
    await ready();
    await user.type(screen.getByLabelText(/Newsletter/), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText('Thanks. reader@example.test is on the list.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Newsletter/)).toHaveValue('');
    expect(fetch.mock.calls[0][0]).toBe(services.forms.newsletter);
  });

  it('passes on an email error from Formspree', async () => {
    const user = userEvent.setup();
    mockFetch(422, { errors: [{ field: 'email', code: 'TYPE_EMAIL', message: 'should be an email' }] });
    render(<NewsletterForm />);
    await ready();
    await user.type(screen.getByLabelText(/Newsletter/), 'reader@example.test');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText('Check the email address and try again.')).toBeInTheDocument();
  });

  it('posts to Formspree so it also works without scripts', () => {
    render(<NewsletterForm />);
    const form = screen.getByRole('button', { name: 'Subscribe' }).closest('form')!;
    expect(form).toHaveAttribute('action', services.forms.newsletter);
    expect(form).toHaveAttribute('method', 'post');
  });
});
