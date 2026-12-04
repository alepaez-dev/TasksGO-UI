import { test, expect } from '@playwright/test';
import { storyUrl } from '../helpers/storyUrl';

const DEFAULT_STORY_ID = 'components-sidepanel--default';
const POPOVER_STORY_ID = 'components-sidepanel--with-popover';

test.describe('SidePanel over a page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(storyUrl(DEFAULT_STORY_ID));
    await page.getByRole('button', { name: 'Open panel' }).click();
    await page
      .getByRole('dialog', { name: 'Ticket ENG-1055' })
      .waitFor({ state: 'visible' });
  });

  test('moves focus into the panel when it opens', async ({ page }) => {
    await expect(
      page.getByRole('dialog', { name: 'Ticket ENG-1055' }),
    ).toBeFocused();
  });

  test('keeps the page clickable behind the tint', async ({ page }) => {
    await page.getByRole('button', { name: 'Clicked 0 times' }).click();
    await expect(
      page.getByRole('button', { name: 'Clicked 1 times' }),
    ).toBeVisible();
    await expect(
      page.getByRole('dialog', { name: 'Ticket ENG-1055' }),
    ).toBeVisible();
  });

  test('lets Shift+Tab leave the panel for the page', async ({ page }) => {
    await expect(
      page.getByRole('dialog', { name: 'Ticket ENG-1055' }),
    ).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(
      page.getByRole('button', { name: 'Clicked 0 times' }),
    ).toBeFocused();
  });

  test('closes on Escape and returns focus to the opener', async ({ page }) => {
    await expect(
      page.getByRole('dialog', { name: 'Ticket ENG-1055' }),
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: 'Open panel' }),
    ).toBeFocused();
  });
});

test.describe('SidePanel with a popover opened inside it', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(storyUrl(POPOVER_STORY_ID));
    await page.getByRole('button', { name: 'Show details' }).click();
    await expect(page.getByRole('dialog', { name: 'Details' })).toBeFocused();
  });

  test("the panel does not cover the popover's buttons", async ({ page }) => {
    const details = page.getByRole('dialog', { name: 'Details' });
    await details
      .getByRole('button', { name: 'Copy ID' })
      .click({ timeout: 2_000 });
    await expect(details.getByRole('button', { name: 'Copied' })).toBeVisible();
  });

  test('Escape inside the popover closes only the popover', async ({
    page,
  }) => {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Details' })).toHaveCount(0);
    await expect(page.getByText('The panel is open.')).toBeVisible();
  });
});
