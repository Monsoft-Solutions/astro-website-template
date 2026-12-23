import { defaultLocale } from '@i18n/index';
import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

// Page and endpoints come from `fixture-site/`: two copies of a request form and a signup form.

const form = (page: Page, id: string) => page.locator(`form#${id}`);

async function fillRequest(page: Page, id: string, outcome: string) {
  const request = form(page, id);
  await request.getByLabel('Email').fill('ada@example.com');
  await request.getByLabel('Outcome').selectOption(outcome);
  await request.getByLabel('Details').fill('Ten characters or more.');
  await request.getByLabel('Terms').check();
}

test('every control is tied to its own label and hint', async ({ page }) => {
  await page.goto('/e2e/forms/');
  const repeated = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  expect(repeated).toEqual([]);

  for (const id of ['request-top', 'request-bottom']) {
    for (const label of ['Email', 'Outcome', 'Details', 'Terms']) {
      const control = form(page, id).getByLabel(label);
      await expect(control).toHaveCount(1);
      await expect(control).toHaveAccessibleDescription(`${label} hint`);
    }
    await expect(form(page, id).locator('[required]')).toHaveCount(3);
  }
});

for (const locale of locales) {
  const t = useTranslations(locale);
  const path = localePath(locale, '/e2e/forms/');

  test(`a failed send reports on the submitted form only (${locale})`, async ({ page }) => {
    await page.goto(path);
    await fillRequest(page, 'request-bottom', 'fail');
    await form(page, 'request-bottom').getByRole('button').click();

    await expect(page).toHaveURL(`${path}?status=error&reason=send#request-bottom`);
    const alert = page.getByRole('alert');
    await expect(alert).toHaveCount(1);
    await expect(form(page, 'request-bottom').getByRole('alert')).toContainText(
      t.forms.reasons.send,
    );
    await expect(alert).toBeFocused();
    await expect(alert).toBeInViewport();

    const bottom = form(page, 'request-bottom');
    await expect(bottom.getByLabel('Email')).toHaveValue('ada@example.com');
    await expect(bottom.getByLabel('Outcome')).toHaveValue('fail');
    await expect(bottom.getByLabel('Details')).toHaveValue('Ten characters or more.');
    await expect(bottom.getByLabel('Terms')).toBeChecked();
    await expect(form(page, 'request-top').getByLabel('Email')).toHaveValue('');
    await expect(form(page, 'signup').getByLabel('Email')).toHaveValue('');
  });

  test(`success clears the stored input (${locale})`, async ({ page }) => {
    await page.goto(path);
    await fillRequest(page, 'request-top', 'crash');
    await form(page, 'request-top').getByRole('button').click();
    await expect(page).toHaveURL(`${path}?status=error&reason=server#request-top`);
    // Shown once the other fields are restored; before that the form is incomplete.
    await expect(form(page, 'request-top').getByRole('alert')).toBeVisible();

    await form(page, 'request-top').getByLabel('Outcome').selectOption('send');
    await form(page, 'request-top').getByRole('button').click();
    await expect(page).toHaveURL(`${path}?status=success#request-top`);
    const status = page.getByRole('status');
    await expect(status).toHaveText(t.forms.success);
    await expect(status).toBeFocused();
    await expect(form(page, 'request-top').getByLabel('Email')).toHaveValue('');
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  });
}

test('two different forms work on one page', async ({ page }) => {
  await page.goto('/e2e/forms/');
  await form(page, 'signup').getByLabel('Email').fill('ada@example.com');
  await form(page, 'signup').getByRole('button').click();
  await expect(page).toHaveURL('/e2e/forms/?status=success#signup');
  await expect(page.getByRole('status')).toHaveText('Signed up');
});

test('native validation covers every kind of control', async ({ page }) => {
  const { fieldErrors } = useTranslations(defaultLocale).forms;
  await page.goto('/e2e/forms/');
  const request = form(page, 'request-bottom');
  await request.getByLabel('Email').fill('nope');
  await request.getByLabel('Details').pressSequentially('Short');
  await request.getByRole('button').click();

  await expect(request.getByLabel('Email')).toBeFocused();
  const expected = {
    Email: fieldErrors.email,
    Outcome: fieldErrors.required,
    Details: fieldErrors.tooShort(10),
    Terms: fieldErrors.required,
  };
  for (const [label, error] of Object.entries(expected)) {
    const control = request.getByLabel(label);
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toHaveAccessibleDescription(`${label} hint ${error}`);
  }
  await expect(form(page, 'request-top').locator('[aria-invalid]')).toHaveCount(0);

  await request.getByLabel('Terms').check();
  await expect(request.getByLabel('Terms')).not.toHaveAttribute('aria-invalid');
});

test('choices made before the form script runs win over the stored ones', async ({ page }) => {
  await page.goto('/e2e/forms/');
  await fillRequest(page, 'request-top', 'crash');
  const request = form(page, 'request-top');
  await request.getByLabel('Events').check();
  await request.getByLabel('Basic').check();

  // `interactive` comes right before module scripts run, like a visitor on a slow connection.
  await page.addInitScript(() => {
    document.addEventListener(
      'readystatechange',
      () => {
        const request = document.querySelector('#request-top');
        const outcome = request?.querySelector<HTMLSelectElement>('[name="outcome"]');
        if (outcome) outcome.value = 'send';
        request?.querySelector<HTMLInputElement>('[value="News"]')?.click();
        request?.querySelector<HTMLInputElement>('[value="Full"]')?.click();
      },
      { once: true },
    );
  });
  await request.getByRole('button').click();
  await expect(page).toHaveURL(/reason=server/);

  await expect(request.getByLabel('Details')).toHaveValue('Ten characters or more.');
  await expect(request.getByLabel('Terms')).toBeChecked();
  await expect(request.getByLabel('Events')).toBeChecked();
  await expect(request.getByLabel('Outcome')).toHaveValue('send');
  await expect(request.getByLabel('News')).toBeChecked();
  await expect(request.getByLabel('Full')).toBeChecked();
});

test('controls that share a name show one error and clear it together', async ({ page }) => {
  const { fieldErrors } = useTranslations(defaultLocale).forms;
  await page.goto('/e2e/forms/?status=error&reason=validation&field=topic.invalid#request-top');
  const request = form(page, 'request-top');
  await expect(request.getByText(fieldErrors.invalid)).toHaveCount(1);
  await expect(request.getByLabel('News')).toHaveAccessibleDescription(fieldErrors.invalid);
  await expect(request.getByLabel('News')).toBeFocused();
  await request.getByLabel('Events').check();
  await expect(request.locator('[aria-invalid]')).toHaveCount(0);
  await expect(request.getByText(fieldErrors.invalid)).toHaveCount(0);

  await fillRequest(page, 'request-top', 'send');
  for (const plan of ['Basic', 'Full']) {
    await request.getByLabel(plan).evaluate((radio: HTMLInputElement) => (radio.required = true));
  }
  await request.getByRole('button').click();
  await expect(request.getByText(fieldErrors.required)).toHaveCount(1);
  await expect(request.getByLabel('Basic')).toBeFocused();
  await request.getByLabel('Full').check();
  await expect(request.locator('[aria-invalid]')).toHaveCount(0);
});
