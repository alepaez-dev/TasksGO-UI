import { useRef, useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SidePanel } from './SidePanel';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Icon } from '../Icon';
import { Popover } from '../Popover';
import { SectionHeader } from '../SectionHeader';
import styles from './SidePanel.stories.module.css';

type StoryProps = Omit<
  Partial<React.ComponentProps<typeof SidePanel>>,
  'aria-label' | 'aria-labelledby'
>;

const meta: Meta<typeof SidePanel> = {
  title: 'Components/SidePanel',
  component: SidePanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    tintPage: true,
    closeLabel: 'Close',
  },
  argTypes: {
    tintPage: { control: 'boolean' },
    closeLabel: { control: 'text' },
  },
};
export default meta;

type Story = StoryObj<typeof SidePanel>;

const SECTIONS = [
  {
    title: 'Description',
    paragraphs: [
      'We need to introduce a caching layer at the edge for specific API gateway routes that are read-heavy and computationally expensive. This will significantly reduce latency for global users and decrease pressure on our core database clusters during traffic spikes.',
      'The rollout is staged behind a feature flag for five percent of traffic before general availability, so the first week doubles as a load test for the new cache tier.',
    ],
  },
  {
    title: 'Why',
    paragraphs: [
      'Current time to first byte for the assets endpoint exceeds 400ms in the Asia South region, and database CPU peaks at 85% during the morning sync windows.',
      'Projected savings are about $2.4k per month on data transfer once the cache absorbs repeat reads from the dashboard and mobile clients.',
    ],
  },
  {
    title: 'Scope',
    paragraphs: [
      'Included: the read-only gateway routes, cache invalidation on writes, and dashboards for hit rate and eviction. Excluded: authenticated per-user responses and any change to the write path.',
      'The infra window for the Redis client upgrade is still pending, which blocks the final cutover until the platform team confirms a date.',
    ],
  },
  {
    title: 'Rollout',
    paragraphs: [
      'Week one serves five percent of anonymous traffic from the cache while the origin keeps answering the rest. Week two raises it to fifty percent if the hit rate stays above eighty percent and error budgets hold.',
      'Every stage has a one-click rollback: turning the flag off sends all reads back to the origin within a minute, and the cache warms again on the next enable.',
    ],
  },
  {
    title: 'Risks',
    paragraphs: [
      'Stale reads are the main risk. Invalidation runs on every write, but a dropped event could serve an old response until its time to live expires, so the time to live starts at sixty seconds.',
      'The new tier adds one more component to page through on call. The runbook covers draining a node, flushing a key prefix and reading the eviction dashboards.',
    ],
  },
  {
    title: 'Open questions',
    paragraphs: [
      'Should the mobile clients send a cache-busting header after a user edits their own profile, or is the sixty-second time to live short enough?',
      'Do we keep the old origin capacity for a full quarter, or scale it down after the fifty percent stage proves stable?',
    ],
  },
  {
    title: 'Follow-ups',
    paragraphs: [
      'Move the dashboard reads behind the same cache once the gateway routes are stable, and add a weekly report of the most-evicted keys.',
      'Write the postmortem template for cache incidents so the first one has a place to land.',
    ],
  },
] as const;

const leading = (
  <>
    <span className={styles.ticketId}>ENG-1055</span>
    <span className={styles.status}>Blocked</span>
  </>
);

const actions = (
  <>
    <IconButton icon="link" aria-label="Copy link" />
    <Button variant="ghost">
      <Icon name="open_in_full" size="sm" />
      Open full page
    </Button>
  </>
);

function TicketBody({ children }: { children?: ReactNode }) {
  return (
    <div className={styles.body}>
      {children}
      {SECTIONS.map((section) => (
        <section key={section.title} className={styles.section}>
          <SectionHeader headingLevel={2}>{section.title}</SectionHeader>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className={styles.text}>
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

function DefaultRender(props: StoryProps) {
  const [open, setOpen] = useState(false);
  const [clicks, setClicks] = useState(0);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Tickets</h1>
      <Button onClick={() => setOpen(true)}>Open panel</Button>
      <Button variant="secondary" onClick={() => setClicks((n) => n + 1)}>
        Clicked {clicks} times
      </Button>
      <SidePanel
        {...props}
        open={open}
        onClose={() => setOpen(false)}
        aria-label="Ticket ENG-1055"
        leading={leading}
        actions={actions}
      >
        <TicketBody />
      </SidePanel>
    </div>
  );
}

function OpenRender(props: StoryProps) {
  return (
    <SidePanel
      {...props}
      open
      onClose={() => {}}
      aria-label="Ticket ENG-1055"
      leading={leading}
      actions={actions}
    >
      <TicketBody />
    </SidePanel>
  );
}

function WithPopoverRender(props: StoryProps) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <div className={styles.page}>
      <p className={styles.text}>
        {open ? 'The panel is open.' : 'The panel is closed.'}
      </p>
      <SidePanel
        {...props}
        open={open}
        onClose={() => setOpen(false)}
        aria-label="Ticket ENG-1055"
        leading={leading}
        actions={actions}
      >
        <TicketBody>
          <Button
            ref={anchorRef}
            variant="secondary"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((o) => !o)}
          >
            Show details
          </Button>
          <Popover
            open={detailsOpen}
            onOpenChange={setDetailsOpen}
            anchorRef={anchorRef}
            placement="bottom-start"
            aria-label="Details"
          >
            <div className={styles.popoverContent}>
              <p className={styles.text}>Created by Jamie Liu on Nov 3.</p>
              <Button onClick={() => setCopied(true)}>
                {copied ? 'Copied' : 'Copy ID'}
              </Button>
            </div>
          </Popover>
        </TicketBody>
      </SidePanel>
    </div>
  );
}

export const Default: Story = {
  render: (args) => <DefaultRender {...args} />,
};

export const Open: Story = {
  render: (args) => <OpenRender {...args} />,
};

export const WithoutTint: Story = {
  args: { tintPage: false },
  render: (args) => <OpenRender {...args} />,
};

export const WithPopover: Story = {
  render: (args) => <WithPopoverRender {...args} />,
};
