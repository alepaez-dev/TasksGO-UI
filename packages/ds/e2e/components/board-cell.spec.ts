import { test, expect } from '@playwright/test';
import { storyUrl } from '../helpers/storyUrl';

test.describe('A board wider than the window', () => {
  for (const story of ['board', 'lanes']) {
    test(`scrolls inside its scroller, not the page (${story})`, async ({
      page,
    }) => {
      await page.goto(storyUrl(`components-boardcell--${story}`));
      await page
        .getByRole('button', { name: /^Todo/ })
        .waitFor({ state: 'visible' });

      const pageScrollsSideways = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(pageScrollsSideways).toBe(false);
    });
  }
});
