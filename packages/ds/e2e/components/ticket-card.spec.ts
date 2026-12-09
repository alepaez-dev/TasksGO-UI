import { test, expect } from '@playwright/test';
import { storyUrl } from '../helpers/storyUrl';

const NARROW_STORY_ID = 'components-ticketcard--narrow';

test.describe('TicketCard at the narrowest board column', () => {
  test('keeps a critical card with pull requests inside its border', async ({
    page,
  }) => {
    await page.goto(storyUrl(NARROW_STORY_ID));
    const card = page.getByRole('listitem');
    await card.waitFor({ state: 'visible' });
    const cardBox = await card.boundingBox();
    if (!cardBox) throw new Error('expected the card');

    for (const part of [
      page.getByText('ENG-1051'),
      page.getByText('JL', { exact: true }),
    ]) {
      const box = await part.boundingBox();
      if (!box) throw new Error('expected the part');
      expect(box.x + box.width).toBeLessThanOrEqual(cardBox.x + cardBox.width);
    }
    expect(
      await page
        .getByText('ENG-1051')
        .evaluate((id) => id.scrollWidth <= id.clientWidth),
    ).toBe(true);
  });
});
