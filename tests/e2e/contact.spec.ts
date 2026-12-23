import type { Locator, Page } from '@playwright/test';
import { contactLimits } from '@schemas/contact';

import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

const name = 'Ada Lovelace';
const message = 'First line of the message.\nSecond line: ñ & "quotes".';

// The browser accepts this address and the server does not, so no email is ever sent.
const rejectedEmail = 'ada@localhost';

async function submitRejected(
  page: Page,
  writeMessage: (field: Locator) => Promise<void> = (field) => field.fill(message),
) {
  await page.locator('[name="name"]').fill(name);
  await page.locator('[name="email"]').fill(rejectedEmail);
  await writeMessage(page.locator('[name="message"]'));
  await fillOtherRequired(page);
  await submit(page);
}

/** Fields a site added to the form, so requiring one does not mean editing these tests. */
async function fillOtherRequired(page: Page) {
  await page.locator('form[action="/api/contact"]').evaluate((form: HTMLFormElement) => {
    for (const control of form.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      'input:required, select:required, textarea:required',
    )) {
      if (control.validity.valid) continue;
      if (control instanceof HTMLSelectElement) {
        control.selectedIndex = control.options.length - 1;
      } else if (control.type === 'checkbox' || control.type === 'radio') {
        control.checked = true;
      } else {
        control.value =
          { tel: '+15555550100', date: '2026-01-15', number: '1' }[control.type] ?? 'Test';
      }
    }
    // A required group has no `required` control: the native attribute would demand every box.
    for (const group of form.querySelectorAll('fieldset[data-required]')) {
      if (group.querySelector('input:checked')) continue;
      const box = group.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (box) box.checked = true;
    }
  });
}

const submit = (page: Page) =>
  page.locator('form[action="/api/contact"] button[type="submit"]').click();

for (const locale of locales) {
  const t = useTranslations(locale);
  const { emailHint, messageHint, nameRequired, emailRequired } = t.pages.contact;
  const path = localePath(locale, '/contact/');

  test(`contact form keeps what was typed when the server rejects it (${locale})`, async ({
    page,
  }) => {
    await page.goto(path);
    await submitRejected(page);

    await expect(page).toHaveURL(
      `${path}?status=error&reason=validation&field=email.email#contact-form`,
    );
    const alert = page.getByRole('alert');
    await expect(alert).toContainText(t.forms.error);
    await expect(alert).toContainText(t.forms.reasons.validation);

    await expect(page.locator('[name="name"]')).toHaveValue(name);
    await expect(page.locator('[name="message"]')).toHaveValue(message);
    const email = page.locator('[name="email"]');
    await expect(email).toHaveValue(rejectedEmail);
    await expect(email).toBeFocused();
    await expect(email).toBeInViewport();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription(`${emailHint} ${t.forms.fieldErrors.email}`);
    await expect(page.getByText(t.forms.fieldErrors.email)).toBeVisible();
    await expect(page.locator('[name="name"]')).not.toHaveAttribute('aria-invalid');

    await email.fill('ada@example.com');
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(page.getByText(t.forms.fieldErrors.email)).toBeHidden();
  });

  test(`contact form explains missing fields in the page language (${locale})`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.locator('[name="name"]').fill(name);
    await page.locator('[name="message"]').pressSequentially('Short');
    await submit(page);

    await expect(page).toHaveURL(path);
    const email = page.locator('[name="email"]');
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription(`${emailHint} ${emailRequired}`);
    await expect(page.locator('[name="message"]')).toHaveAccessibleDescription(
      `${messageHint} ${t.forms.fieldErrors.tooShort(contactLimits.message.min)}`,
    );
  });

  test(`an empty form says what to write in each field (${locale})`, async ({ page }) => {
    await page.goto(path);
    await submit(page);
    for (const text of [
      nameRequired,
      emailRequired,
      t.forms.fieldErrors.tooShort(contactLimits.message.min),
    ]) {
      await expect(page.getByText(text)).toBeVisible();
    }
    await expect(page.getByText(t.forms.fieldErrors.required)).toHaveCount(0);
  });

  test(`Enter in an invalid field speaks its error (${locale})`, async ({ page }) => {
    await page.goto(path);
    const email = page.locator('[name="email"]');
    const spoken = page.locator('[data-announcer][aria-live="assertive"]');
    await page.locator('[name="name"]').fill(name);
    await email.fill('ada');
    await expect(spoken).toBeEmpty();
    await email.press('Enter');
    await expect(spoken).toHaveText(t.forms.fieldErrors.email);
    await expect(email).toBeFocused();

    await email.fill('');
    await expect(spoken).toBeEmpty();
    await email.press('Enter');
    await expect(spoken).toHaveText(emailRequired);
  });

  test(`a message that is too long is reported, not cut (${locale})`, async ({ page }) => {
    await page.goto(path);
    const { max } = contactLimits.message;
    const long = 'a'.repeat(max + 1000);
    await submitRejected(page, async (field) => {
      // Unlike `fill`, this is subject to `maxlength`, as a paste is.
      await field.focus();
      await page.keyboard.insertText(long);
    });
    await expect(page).toHaveURL(/field=message\.tooLong/);
    const field = page.locator('[name="message"]');
    await expect(field).toHaveValue(long);
    await expect(field).toHaveAccessibleDescription(
      `${messageHint} ${t.forms.fieldErrors.tooLong(max)}`,
    );
  });
}

test('typed values stay out of the URL and cookies, and leave with the next visit', async ({
  page,
  context,
}) => {
  await page.goto('/contact/');
  await submitRejected(page);
  await expect(page).toHaveURL(/status=error/);
  const drafts = () => page.evaluate(() => JSON.stringify(sessionStorage));

  expect(decodeURIComponent(page.url())).not.toMatch(/ada|lovelace|line/i);
  expect(await context.cookies()).toEqual([]);
  expect(await drafts()).toContain(name);

  await page.goto('/contact/');
  await expect(page.locator('[name="name"]')).toHaveValue('');
  expect(await drafts()).toBe('{}');

  await submitRejected(page);
  await expect(page).toHaveURL(/status=error/);
  await page.goto('/about/');
  await expect.poll(drafts).toBe('{}');
});

test('reloading after an error keeps newer edits', async ({ page }) => {
  await page.goto('/contact/');
  await submitRejected(page);
  // Set by the form script, so its `pagehide` listener is in place too.
  await expect(page.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('[name="message"]').fill('A rewritten message.');
  await page.reload();
  await expect(page.locator('[name="message"]')).toHaveValue('A rewritten message.');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of locales) {
    test(`contact form still posts and says it cannot confirm (${locale})`, async ({ page }) => {
      const path = localePath(locale, '/contact/');
      await page.goto(path);
      // The template opens on its notes, and only a script remembers the choice.
      const example = page.locator('#explain-mode-example');
      if (await example.count()) await example.check();
      await submitRejected(page);
      await expect(page).toHaveURL(
        `${path}?status=error&reason=validation&field=email.email#contact-form`,
      );
      // `getByText` never looks inside `<noscript>`.
      const note = page.locator('main noscript p').filter({ visible: true });
      await expect(note).toBeVisible();
      await expect(note).toContainText(useTranslations(locale).forms.noScript);
    });
  }
});
