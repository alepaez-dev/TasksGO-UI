import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { TimelineDivider } from './TimelineDivider';
import { TimelineEvent } from '../TimelineEvent';
import { TimelineGroup } from '../TimelineGroup';
import { Badge } from '../Badge';
import feedStyles from '../../stories/helpers/timelineFeed.module.css';

interface TimelineDividerStoryArgs {
  type: 'dayDivider' | 'gapDivider';
  at?: string;
  relative?: 'today' | 'yesterday' | null;
  sameYear?: boolean;
  durationMs?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  locale?: string;
  inset?: 'spine' | 'none';
}

const YESTERDAY = '2026-01-13T09:12:00.000Z';
const TODAY = '2026-01-14T08:30:00.000Z';
const LAST_WEEK = '2026-01-06T15:45:00.000Z';
const LAST_YEAR = '2025-11-02T10:20:00.000Z';

const meta = {
  title: 'Components/TimelineDivider',
  component: TimelineDivider as unknown as (
    props: TimelineDividerStoryArgs,
  ) => ReactNode,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Marks a break in the activity feed. Renders an `<li>`, so it drops straight into the feed’s `<ul>` alongside `TimelineEvent` and `TimelineGroup`. Its props mirror the divider nodes `withDividers` emits, so a page can spread one in: `<TimelineDivider {...node} />`. A day divider reads "Jan 13 · Yesterday", falling back to the date alone once a day is older than yesterday. A gap divider reports the time skipped and is worded without direction — dividers are recomputed for the active sort, so "later" would be wrong under newest-first. The hairline and the spine use `border-default`; the markers sit one step up on `border-medium`. The feed reads as one thread because the spine is continuous, and the markers punctuate it without the line itself having to carry weight.',
      },
    },
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['dayDivider', 'gapDivider'] },
    at: { control: 'text' },
    relative: {
      control: 'select',
      options: ['today', 'yesterday', 'none (older)'],
      mapping: {
        today: 'today',
        yesterday: 'yesterday',
        'none (older)': null,
      },
    },
    sameYear: { control: 'boolean' },
    durationMs: { control: 'number' },
    headingLevel: { control: 'inline-radio', options: [2, 3, 4, 5, 6] },
    locale: {
      control: 'select',
      options: ['en-US', 'en-GB', 'de-DE', 'ja-JP'],
    },
    inset: {
      control: 'inline-radio',
      options: ['spine', 'none'],
      description:
        'Left padding. `spine` clears the gutter a standalone timeline row reserves; `none` runs the rule full-bleed, which is what the badge-variant feeds use.',
    },
  },
  args: {
    type: 'dayDivider',
    at: YESTERDAY,
    relative: 'yesterday',
  },
  decorators: [
    (Story) => (
      <ul
        className={`${feedStyles.timelineFeed} ${feedStyles.boxed}`}
        style={{ width: 620 }}
      >
        <li className={feedStyles.spine} aria-hidden="true" />
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<TimelineDividerStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Yesterday: Story = {};

export const Today: Story = {
  args: { at: TODAY, relative: 'today' },
};

export const EarlierDate: Story = {
  args: { at: LAST_WEEK, relative: null },
  parameters: {
    docs: {
      description: {
        story:
          'Anything older than yesterday has no relative name, so the date stands alone — no trailing separator with nothing after it.',
      },
    },
  },
};

export const PreviousYear: Story = {
  args: { at: LAST_YEAR, relative: null, sameYear: false },
  parameters: {
    docs: {
      description: {
        story:
          'Once a day falls outside the current year the heading names it, because `relative` is null this far back and two "Jan 13"s a year apart would otherwise be identical. `withDividers` decides this and reports it as `sameYear` — the component never reads the clock.',
      },
    },
  },
};

export const FullBleed: Story = {
  args: { inset: 'none' },
  parameters: {
    docs: {
      description: {
        story:
          'No gutter to clear, so the rule starts at the feed edge. Pair this with the `badge` variants of TimelineEvent and TimelineGroup, which carry no spine.',
      },
    },
  },
};

export const Gap: Story = {
  args: { type: 'gapDivider', durationMs: 4 * 60 * 60 * 1000 },
  parameters: {
    docs: {
      description: {
        story:
          'Emitted when consecutive nodes sit `gapMs` apart within the same day — across a day the day divider already marks the break. The unit is attributive, so it stays singular: "4 hour gap", not "4 hours gap".',
      },
    },
  },
};

export const ShortGap: Story = {
  args: { type: 'gapDivider', durationMs: 45 * 60 * 1000 },
  parameters: {
    docs: {
      description: {
        story:
          '`GAP_DIVIDER_MS` defaults to four hours, but `withDividers` takes a `gapMs` override, so sub-hour gaps reach this component in real feeds.',
      },
    },
  },
};

const RUNS = [
  {
    id: 'a',
    count: 8,
    summary: 'Jordan D. performed 8 updates',
    meta: '· status, description, labels · 1d 8h ago',
  },
  {
    id: 'b',
    count: 2,
    summary: 'Jordan D. performed 2 updates',
    meta: '· labels, sprint · 1d 2h ago',
  },
  {
    id: 'c',
    count: 2,
    summary: 'Jordan D. performed 2 updates',
    meta: '· status, description · 23h ago',
  },
] as const;

function RichFeed() {
  const [openId, setOpenId] = useState<string | null>(null);
  const renderRun = (runData: (typeof RUNS)[number]) => {
    return (
      <TimelineGroup
        count={runData.count}
        summary={
          <>
            <b>Jordan D.</b> performed {runData.count} updates
          </>
        }
        meta={runData.meta}
        open={openId === runData.id}
        onOpenChange={(next) => setOpenId(next ? runData.id : null)}
      >
        <TimelineEvent variant="nested" icon="schedule" timestamp="1d 8h ago">
          changed status <Badge variant="todo">To Do</Badge> →{' '}
          <Badge variant="progress">In Progress</Badge>
        </TimelineEvent>
        <TimelineEvent variant="nested" icon="edit" timestamp="1d 8h ago">
          updated the description
        </TimelineEvent>
      </TimelineGroup>
    );
  };

  return (
    <>
      <TimelineDivider type="dayDivider" at={YESTERDAY} relative="yesterday" />
      {renderRun(RUNS[0])}
      <TimelineDivider type="gapDivider" durationMs={6 * 60 * 60 * 1000} />
      {renderRun(RUNS[1])}
      {renderRun(RUNS[2])}
      <TimelineEvent icon="person" timestamp="22h ago">
        <b>Alex M.</b> assigned ticket to <b>Jordan D.</b>
      </TimelineEvent>
      <TimelineEvent icon="tag" timestamp="21h ago">
        <b>Jordan D.</b> added label{' '}
        <Badge variant="progress">edge-cache</Badge>
      </TimelineEvent>
      <TimelineDivider type="dayDivider" at={TODAY} relative="today" />
      <TimelineEvent icon="comment_filled" timestamp="4h ago">
        <b>Jordan D.</b> commented
      </TimelineEvent>
    </>
  );
}

export const InAFeed: Story = {
  render: () => <RichFeed />,
  parameters: {
    docs: {
      description: {
        story:
          'A day heading anchors left; a gap sits centred between two rules, because it names a distance rather than a place. The runs are collapsed — click one to open it. The alignment contract is visible here too: every divider label, row icon and group pill shares one 50px column.',
      },
    },
  },
};
