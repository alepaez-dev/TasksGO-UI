import { test, expect } from '@playwright/test';
import { storyUrl } from '../helpers/storyUrl';

const DEFAULT_STORY_ID = 'components-ticketgroup--default';
const NARROW_STORY_ID = 'components-ticketgroup--narrow';
const NARROW_BREAKPOINT = 760;
const GROUP_WIDTH = NARROW_BREAKPOINT + 5;
const STORY_PADDING = 24;

test.describe('TicketGroup with its rows just under the narrow breakpoint', () => {
  test.use({
    viewport: { width: GROUP_WIDTH + 2 * STORY_PADDING, height: 600 },
  });

  test('the column captions switch layouts together with the rows', async ({
    page,
  }) => {
    await page.goto(storyUrl(DEFAULT_STORY_ID));
    const group = page.getByRole('region', { name: 'Blocked' });
    await group.waitFor({ state: 'visible' });

    expect((await group.boundingBox())?.width).toBe(GROUP_WIDTH);
    await expect(page.getByText('Reporter', { exact: true })).toBeHidden();
    await expect(group.getByText('Reporter:').first()).toBeHidden();

    const captionStart = (
      await page.getByText('Priority', { exact: true }).boundingBox()
    )?.x;
    const cellStart = await group
      .getByText('Priority:')
      .first()
      .evaluate((label) => label.parentElement?.getBoundingClientRect().left);
    expect(captionStart).toBe(cellStart);
  });
});

test.describe('TicketGroup actions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(storyUrl(DEFAULT_STORY_ID));
    await page
      .getByRole('region', { name: 'Blocked' })
      .waitFor({ state: 'visible' });
  });

  test('ends the header action at the right edge of the rows', async ({
    page,
  }) => {
    const actionEnd = await page
      .getByRole('button', { name: 'View only this' })
      .evaluate((button) => {
        const icon = button.lastElementChild;
        if (icon === null) throw new Error('expected the arrow icon');
        return icon.getBoundingClientRect().right;
      });
    const rowsEnd = await page
      .getByRole('listitem')
      .first()
      .evaluate((item) => {
        const grid = item.firstElementChild;
        if (grid === null) throw new Error('expected the row grid');
        return (
          grid.getBoundingClientRect().right -
          parseFloat(getComputedStyle(grid).paddingRight)
        );
      });

    expect(actionEnd).toBeCloseTo(rowsEnd, 0);
  });

  test('starts the footer action at the title column', async ({ page }) => {
    const textStart = await page
      .getByRole('button', { name: 'Show 1 more' })
      .evaluate((button) => {
        const text = document.createRange();
        text.selectNodeContents(button);
        return text.getBoundingClientRect().left;
      });
    const titleStart = await page
      .getByRole('listitem')
      .first()
      .getByRole('button')
      .evaluate((title) => title.getBoundingClientRect().left);

    expect(textStart).toBeCloseTo(titleStart, 0);
  });
});

test.describe('TicketGroup people', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(storyUrl(DEFAULT_STORY_ID));
    await page.getByRole('button', { name: 'Show 1 more' }).click();
    await page
      .getByText('Unassigned', { exact: true })
      .waitFor({ state: 'visible' });
  });

  test("draws the unassigned ring the size of an assigned avatar's fill", async ({
    page,
  }) => {
    const assigned = await page
      .getByText('Sam K.', { exact: true })
      .evaluate((name) => {
        const avatar = name.parentElement?.firstElementChild;
        if (!avatar) throw new Error('expected the avatar');
        return {
          fill: avatar.clientWidth,
          nameStart: name.getBoundingClientRect().left,
        };
      });
    const unassigned = await page
      .getByText('Unassigned', { exact: true })
      .evaluate((name) => {
        const avatar = name.parentElement?.firstElementChild;
        if (!avatar) throw new Error('expected the avatar');
        return {
          ring: avatar.getBoundingClientRect().width,
          nameStart: name.getBoundingClientRect().left,
        };
      });

    expect(unassigned.ring).toBe(assigned.fill);
    expect(unassigned.nameStart).toBe(assigned.nameStart);
  });
});

test.describe('TicketGroup in the narrow layout', () => {
  test('keeps the reporter in view on rows with pull requests and QA', async ({
    page,
  }) => {
    await page.goto(storyUrl(NARROW_STORY_ID));
    const jordan = page.getByRole('region', { name: 'Jordan D.' });
    await jordan.waitFor({ state: 'visible' });

    for (const reporter of ['by Alex M.', 'by Priya K.']) {
      const fullyShown = await jordan.getByText(reporter).evaluate((by) => {
        const line = by.parentElement;
        if (line === null) throw new Error('expected the meta line');
        return (
          by.scrollWidth <= by.clientWidth &&
          by.getBoundingClientRect().right <=
            line.getBoundingClientRect().right + 0.5
        );
      });
      expect(fullyShown, reporter).toBe(true);
    }
  });
});
