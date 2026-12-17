import AxeBuilder from '@axe-core/playwright';
import services from '../../src/data/services.json' with { type: 'json' };
import { expect, hasSideNav, isPhone, openHome, test } from './fixtures';

const unique = (label: string) => `${label}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;

test.describe('pages', () => {
  for (const route of ['/', '/product', '/privacy', '/terms']) {
    test(`${route} loads at the top with one h1 and no sideways scroll`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator('h1')).toHaveCount(1);
      const widths = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(widths[0]).toBeLessThanOrEqual(widths[1]);
    });
  }

  test('unknown paths get a real 404 with the styled page', async ({ page }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has no connections.');
  });

  test('header stays fixed while scrolling', async ({ page }) => {
    await openHome(page);
    await page.evaluate(() => scrollTo(0, 3000));
    await expect(page.locator('.site-header')).toBeInViewport();
    expect(await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
  });

  test('testimonials are absent and the newsletter appears exactly once', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('#testimonials')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Testimonials' })).toHaveCount(0);
    await expect(page.locator(`form[action="${services.forms.newsletter}"]`)).toHaveCount(1);
  });

  test('no serious or critical accessibility issues', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['/', '/product', '/privacy', '/terms']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in')));
      const results = await new AxeBuilder({ page }).analyze();
      const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${route}: ${v.id} ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    }
  });
});

test.describe('navigation', () => {
  test('every nav link reaches its section, below the fixed header, and highlights', async ({ page }) => {
    await openHome(page);
    const ids = ['how-it-works', 'governance', 'plans', 'faq', 'contact'];
    for (const id of ids) {
      if (hasSideNav(page)) {
        await page.locator('.site-nav').getByRole('link').and(page.locator(`[href="#${id}"]`)).click();
      } else {
        await page.getByRole('button', { name: 'Menu' }).click();
        await page.getByRole('dialog', { name: 'Menu' }).locator(`a[href="#${id}"]`).click();
        await expect(page.getByRole('dialog')).toHaveCount(0);
      }
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await page.waitForTimeout(300);
      const top = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
      const header = await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().height);
      expect(top).toBeGreaterThanOrEqual(header - 2);
      expect(top).toBeLessThan(header + 40);
      if (hasSideNav(page)) {
        await expect(page.locator(`.site-nav a[href="#${id}"]`)).toHaveClass(/is-active/);
      }
    }
  });

  test('header Qelvian Nexus X.1 button opens the product page; no Talk to us in the header or hero', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('.site-header').getByRole('link', { name: 'Talk to us' })).toHaveCount(0);
    await expect(page.locator('.hero').getByRole('link', { name: 'Talk to us' })).toHaveCount(0);
    if (page.viewportSize()!.width <= 420) {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('dialog').getByRole('link', { name: 'Qelvian Nexus X.1' }).click();
    } else {
      await page.locator('.site-header__cta').click();
    }
    await expect(page).toHaveURL(/\/product$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Qelvian Nexus X.1');
    await expect(page.locator('.site-header__cta')).toHaveAttribute('aria-current', 'page');
  });

  test('mobile menu traps focus and closes with Escape', async ({ page }) => {
    test.skip(hasSideNav(page), 'menu sheet is for narrower screens');
    await openHome(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    const sheet = page.getByRole('dialog', { name: 'Menu' });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(sheet.getByRole('link', { name: 'Qelvian Nexus X.1' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
  });

  test('footer links reach privacy and terms, which start at the top', async ({ page }) => {
    await openHome(page);
    await page.locator('.site-footer__nav').getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page).toHaveTitle('Privacy Policy | Qelvian');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.locator('.site-footer__base').getByRole('link', { name: 'Terms and Conditions' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms and Conditions');
    await page.locator('.site-footer__nav').getByRole('link', { name: 'Plans' }).click();
    await expect(page.locator('#plans')).toBeInViewport();
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await openHome(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('product page', () => {
  test('the hero button opens Qelvian Nexus X.1 on its own page, and Product is gone from the menus', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('.site-header').getByRole('link', { name: 'Product', exact: true })).toHaveCount(0);
    await expect(page.locator('.site-footer__nav').getByRole('link', { name: 'Product', exact: true })).toHaveCount(0);
    await expect(page.locator('#keeps')).toHaveCount(0);
    await page.locator('.hero').getByRole('link', { name: 'Qelvian Nexus X.1' }).click();
    await expect(page).toHaveURL(/\/product$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Qelvian Nexus X.1');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    // Its own content, none of the home page sections
    await expect(page.locator('#keeps')).toBeAttached();
    for (const id of ['how-it-works', 'trace', 'teams', 'governance', 'why', 'plans', 'faq', 'contact']) {
      await expect(page.locator(`#${id}`)).toHaveCount(0);
    }
    await expect(page.getByRole('heading', { name: 'Interactive Application Preview' })).toBeVisible();
  });

  test('Launch the Workspace opens central.qelvian.net in a new tab', async ({ page }) => {
    await page.goto('/product');
    const launch = page.getByRole('link', { name: 'Launch the Workspace' });
    await expect(launch).toHaveCount(2);
    for (const link of await launch.all()) {
      await expect(link).toHaveAttribute('href', 'https://central.qelvian.net');
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('Explore Architecture lands on the architecture section below the header', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product');
    await page.waitForLoadState('networkidle');
    await page.getByRole('link', { name: 'Explore Architecture' }).click();
    await expect(page).toHaveURL(/\/product#technical-architecture$/);
    const header = await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().bottom);
    await expect
      .poll(() => page.locator('#technical-architecture').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBeGreaterThanOrEqual(Math.floor(header) - 1);
    await expect(page.locator('#arch-title')).toBeInViewport();
  });

  test('its Talk to us button lands on the home contact form', async ({ page }) => {
    await page.goto('/product');
    await page.locator('.product-next').getByRole('link', { name: 'Talk to us' }).click();
    await expect(page).toHaveURL(/\/#contact-form$/);
    await expect(page.locator('#contact-form')).toBeInViewport();
  });
});

test.describe('office maps', () => {
  test('each office shows its Google map with the page, plus a link to Google Maps', async ({ page }) => {
    const google: string[] = [];
    // Counts the map requests only; the shared stand-ins still answer them.
    page.on('request', (req) => req.url().includes('/maps') && google.push(req.url()));
    await openHome(page);
    const maps = page.locator('.office-map');
    await expect(maps).toHaveCount(2);
    await expect(maps.getByRole('button')).toHaveCount(0);
    await expect(maps.first().locator('iframe')).toHaveAttribute('title', 'Map of the Colombo 01 office');
    await expect(maps.nth(1).locator('iframe')).toHaveAttribute('title', 'Map of the San Francisco office');
    await expect(maps.first().locator('iframe')).toHaveAttribute('src', /output=embed/);
    await expect(maps.first().getByRole('link', { name: /Open in Google Maps/ })).toHaveAttribute('href', /google\.com\/maps/);
    await maps.first().scrollIntoViewIfNeeded();
    await expect.poll(() => google.length).toBeGreaterThan(0);
  });
});

test.describe('atlas', () => {
  test('filters, search, selection, keyboard, list and reset all work', async ({ page }) => {
    await openHome(page);
    const atlas = page.locator('.atlas');
    await expect(atlas.locator('.ribbon')).toHaveCount(26);

    await atlas.getByRole('button', { name: 'owns', exact: true }).click();
    await expect(atlas.locator('.ribbon')).toHaveCount(16);

    // Two policy documents, plus Legal, which carries the policy tag
    await atlas.getByLabel('Find an entity').fill('policy');
    await expect(atlas.locator('.atlas__node.is-match')).toHaveCount(3);

    await atlas.getByRole('button', { name: 'Reset view' }).click();
    await expect(atlas.locator('.ribbon')).toHaveCount(26);
    await expect(atlas.getByLabel('Find an entity')).toHaveValue('');

    await atlas.locator('.atlas__node[data-id="d2"]').click();
    const panel = atlas.getByRole('complementary');
    await expect(panel.getByRole('heading', { name: 'Product Engineering' })).toBeVisible();
    await expect(atlas.locator('.atlas__node[data-id="d2"]')).toHaveClass(/is-selected/);
    await panel.getByRole('button', { name: 'Open Tomas R.' }).click();
    await expect(panel.getByRole('heading', { name: 'Tomas R.' })).toBeVisible();
    await expect(atlas.locator('.atlas__node[data-id="p2"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);

    await atlas.locator('.atlas__node[data-id="o1"]').focus();
    await page.keyboard.press('ArrowDown');
    await expect(atlas.locator('.atlas__node[data-id="d5"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(panel.getByRole('heading', { name: 'Customer Support' })).toBeVisible();
    await atlas.getByRole('button', { name: 'Unpin' }).click();

    const toggle = atlas.getByRole('button', { name: 'Show as list' });
    await toggle.click();
    await expect(atlas.getByRole('table')).toBeVisible();
    await expect(atlas.getByRole('table').locator('tbody tr')).toHaveCount(27);
    await atlas.getByRole('button', { name: 'Hide list' }).click();
    await expect(atlas.getByRole('table')).toBeHidden();
  });

  test('hovering a shape shows its label card on wider screens', async ({ page }) => {
    test.skip(isPhone(page), 'phones use tap to pin instead');
    await openHome(page);
    await page.locator('.atlas__node[data-id="pr1"]').hover();
    const card = page.locator('.atlas__card');
    await expect(card).toContainText('Field Sensor Kit');
    await expect(card).toContainText('Hardware');
  });
});

test.describe('path tracer', () => {
  test('traces routes, reports no connection and handles the same entity', async ({ page }) => {
    await openHome(page, '#trace');
    const tracer = page.locator('.tracer');
    const summary = tracer.getByRole('status');
    await expect(summary).toHaveText('3 hops from Nadia K. to Route Planner.');
    await tracer.getByLabel('From', { exact: true }).selectOption('p4');
    await tracer.getByLabel('To', { exact: true }).selectOption('pr3');
    await expect(summary).toHaveText('2 hops from Ben O. to Billing Portal.');
    await expect(tracer.locator('.tracer__hops li')).toHaveCount(2);
    await tracer.getByLabel('To', { exact: true }).selectOption('doc5');
    await expect(summary).toHaveText('No connection found between Ben O. and Travel Policy Draft.');
    await tracer.getByLabel('To', { exact: true }).selectOption('p4');
    await expect(summary).toContainText('Pick two different entities.');
    await tracer.getByLabel('To', { exact: true }).selectOption('pr3');
    await tracer.getByRole('checkbox', { name: 'owns' }).uncheck();
    await expect(summary).toHaveText('3 hops from Ben O. to Billing Portal.');
    await tracer.getByRole('button', { name: 'Swap' }).click();
    await expect(summary).toHaveText('3 hops from Billing Portal to Ben O.');
  });
});

test.describe('sections', () => {
  test('scenario strip scrolls with its buttons on wide screens', async ({ page }) => {
    test.skip(isPhone(page), 'phones show a plain stack');
    await openHome(page, '#teams');
    const strip = page.locator('.teams__strip');
    const overflow = await strip.evaluate((el) => el.scrollWidth > el.clientWidth);
    test.skip(!overflow, 'all three sheets fit');
    await page.getByRole('button', { name: 'Next scenario' }).click();
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Previous scenario' }).click();
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBe(0);
  });

  test('FAQ strips open and close', async ({ page }) => {
    await openHome(page, '#faq');
    const item = page.locator('.faq__item').filter({ hasText: 'Will it sync' });
    await item.locator('summary').click();
    await expect(item.getByText('External system synchronization')).toBeVisible();
    await item.locator('summary').click();
    await expect(item.getByText('External system synchronization')).toBeHidden();
  });

  test('plans look complete and preselect the plan in the contact form', async ({ page }) => {
    await openHome(page, '#plans');
    await expect(page.locator('.plan')).toHaveCount(3);
    await expect(page.locator('.plan__price')).toHaveText(['$99 per month', '$199 per month', 'Custom']);
    await expect(page.locator('.plans__switch')).toHaveCount(0);
    await page.getByRole('link', { name: 'Talk to us about the Enterprise plan' }).click();
    await expect(page.locator('#contact-form')).toBeInViewport();
    await expect(page.getByLabel(/Plan of interest/)).toHaveValue('enterprise');
  });
});

test.describe('forms', () => {
  test('contact form shows errors, asks for the robot check, then sends to Formspree', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', (req) => req.url() === services.forms.contact && posts.push(req.postData() ?? ''));
    await openHome(page, '#contact-form');
    const form = page.locator('.contact-form');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.getByText('Enter your full name.')).toBeVisible();
    await expect(form.getByLabel('Name')).toBeFocused();

    const email = unique('contact');
    await form.getByLabel('Name').fill('Playwright Person');
    await form.getByLabel('Work email').fill(email);
    await form.getByLabel('Organization').fill('Test Org');
    await form.getByLabel(/Plan of interest/).selectOption('starter');
    await form.getByLabel('Message').fill('Testing the contact form end to end.');
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.getByText('Tick the "I\'m not a robot" box before sending.')).toBeVisible();
    expect(posts).toHaveLength(0);

    await form.getByRole('button', { name: 'I am not a robot' }).click();
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message received' })).toBeVisible();
    await expect(page.getByText('Thanks, Playwright Person.')).toBeVisible();
    expect(posts).toHaveLength(1);
    for (const field of [email, 'starter', 'Test Org', 'e2e-token', 'New message from the qelvian.net contact form']) {
      expect(posts[0]).toContain(field);
    }
  });

  test('a refused robot check keeps what was typed and says why', async ({ page }) => {
    await page.route(services.forms.contact, (route) =>
      route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ errors: [{ code: 'RECAPTCHA_FAILED', message: 'reCAPTCHA failed' }] }) }),
    );
    await openHome(page, '#contact-form');
    const form = page.locator('.contact-form');
    await form.getByLabel('Name').fill('Playwright Person');
    await form.getByLabel('Work email').fill(unique('refused'));
    await form.getByLabel('Organization').fill('Test Org');
    await form.getByLabel('Message').fill('Testing a refused robot check.');
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'I am not a robot' }).click();
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.locator('.contact-form__status')).toContainText('The robot check did not go through');
    await expect(form.getByLabel('Name')).toHaveValue('Playwright Person');
    await expect(form.getByRole('button', { name: 'I am not a robot' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('newsletter checks the address and the robot box, then subscribes', async ({ page }) => {
    await openHome(page);
    const news = page.locator('.newsletter');
    const field = news.getByLabel(/Newsletter/);
    const email = unique('reader');

    await field.fill('not-an-email');
    await news.getByRole('button', { name: 'Subscribe' }).click();
    await expect(page.locator('#newsletter-status')).toHaveText('Enter an email address like name@example.com.');

    await field.fill(email);
    await news.getByRole('button', { name: 'Subscribe' }).click();
    await expect(news.getByText('Tick the "I\'m not a robot" box first.')).toBeVisible();

    await news.getByRole('button', { name: 'I am not a robot' }).click();
    await news.getByRole('button', { name: 'Subscribe' }).click();
    await expect(page.locator('#newsletter-status')).toContainText(`${email} is on the list`);
    await expect(field).toHaveValue('');
  });

  test('the Chatwoot chat starts once the page is idle', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('html')).toHaveAttribute('data-chat', 'ready');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the full text, the atlas list and the forms are there', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('See who owns each record');
    await expect(page.locator('.atlas__list table')).toBeVisible();
    await expect(page.locator('.atlas__controls')).toBeHidden();
    for (const id of ['how-it-works', 'trace', 'teams', 'governance', 'why', 'plans', 'faq', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    await expect(page.getByText('3 hops from Nadia K. to Route Planner.')).toBeVisible();
    await expect(page.locator('.office-map').first().locator('iframe')).toBeAttached();
    await expect(page.locator('.office-map').first().getByRole('link', { name: /Open in Google Maps/ })).toBeVisible();
    await expect(page.locator('.reveal').first()).toBeVisible();
  });

  test('both forms fall back to a normal post to Formspree', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.contact-form')).toHaveAttribute('action', services.forms.contact);
    await expect(page.locator('.newsletter')).toHaveAttribute('action', services.forms.newsletter);
    await expect(page.locator('.newsletter')).toHaveAttribute('method', 'post');
  });
});
