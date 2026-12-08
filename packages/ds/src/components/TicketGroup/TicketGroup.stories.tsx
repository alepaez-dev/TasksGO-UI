import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TicketGroup, type TicketGroupProps } from './TicketGroup';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { StatusIcon } from '../StatusIcon';
import { TicketRow, TicketRowHeader, type TicketRowProps } from '../TicketRow';
import { colors } from '../../tokens/colors';
import styles from './TicketGroup.stories.module.css';

const jordan = {
  name: 'Jordan D.',
  initial: 'JD',
  tint: colors.avatarTone.profile.steel,
  isYou: true,
};
const sam = {
  name: 'Sam K.',
  initial: 'SK',
  tint: colors.avatarTone.profile.sage,
};
const jordanL = {
  name: 'Jordan L.',
  initial: 'JL',
  tint: colors.avatarTone.profile.plum,
};
const priya = { name: 'Priya K.', initial: 'PK' };
const alex = { name: 'Alex M.', initial: 'AM' };

type Ticket = Omit<TicketRowProps, 'onOpen'>;

const blocked: Ticket[] = [
  {
    ticketId: 'ENG-1055',
    title: 'Upgrade Redis client — blocked on infra window',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'high',
    engineer: sam,
    reporter: jordan,
  },
  {
    ticketId: 'ENG-1070',
    title: 'Payment webhook signature check fails for EU merchants',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'critical',
    engineer: jordan,
    reporter: priya,
  },
  {
    ticketId: 'ENG-1071',
    title: 'CDN purge API — waiting on vendor fix',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'medium',
    engineer: jordanL,
    reporter: alex,
  },
  {
    ticketId: 'ENG-1072',
    title: 'Migrate session store — needs a maintenance window',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'high',
    engineer: null,
    reporter: jordan,
  },
];

const jordansTickets: Ticket[] = [
  {
    ticketId: 'ENG-1042',
    title: 'Implement dynamic edge-cache invalidation',
    status: 'in-progress',
    statusLabel: 'In progress',
    priority: 'high',
    engineer: jordan,
    reporter: alex,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1033',
    title: 'Retry failed webhook deliveries with backoff',
    status: 'in-qa',
    statusLabel: 'In QA',
    priority: 'medium',
    engineer: jordan,
    reporter: priya,
    qa: { passed: 3, total: 5, failed: 1 },
  },
  {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    statusLabel: 'Done',
    priority: 'low',
    engineer: jordan,
    reporter: sam,
  },
];

function rows(tickets: readonly Ticket[]) {
  return tickets.map((ticket) => (
    <TicketRow key={ticket.ticketId} {...ticket} onOpen={() => {}} />
  ));
}

const viewOnly = (
  <Button variant="quiet">
    View only this
    <Icon name="arrow_forward" size="xs" />
  </Button>
);

function BlockedGroup(props: Partial<TicketGroupProps>) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? blocked : blocked.slice(0, 3);

  return (
    <TicketGroup
      title="Blocked"
      count={blocked.length}
      icon={<StatusIcon status="blocked" label="Blocked" />}
      action={viewOnly}
      footer={
        <Button variant="quiet" onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Show less' : `Show ${blocked.length - 3} more`}
        </Button>
      }
      {...props}
    >
      {rows(shown)}
    </TicketGroup>
  );
}

const meta: Meta<typeof TicketGroup> = {
  title: 'Components/TicketGroup',
  component: TicketGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    headingLevel: { control: 'select', options: [2, 3, 4] },
  },
  decorators: [
    (Story) => (
      <div className={styles.page}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof TicketGroup>;

export const Default: Story = {
  args: { title: 'Blocked', count: blocked.length, headingLevel: 2 },
  render: (args) => (
    <>
      <TicketRowHeader />
      <BlockedGroup {...args} />
    </>
  ),
};

function JordanGroup() {
  return (
    <TicketGroup
      title="Jordan D."
      count={jordansTickets.length}
      icon={
        <Avatar
          variant="profile"
          size="sm"
          initial={jordan.initial}
          tint={jordan.tint}
          aria-label={jordan.name}
        />
      }
      action={viewOnly}
    >
      {rows(jordansTickets)}
    </TicketGroup>
  );
}

export const EngineerGroup: Story = {
  render: () => (
    <>
      <TicketRowHeader />
      <JordanGroup />
    </>
  ),
};

export const Empty: Story = {
  render: () => (
    <>
      <TicketRowHeader />
      <TicketGroup
        title="In review"
        count={0}
        icon={<StatusIcon status="in-review" label="In review" />}
        emptyState={<p className={styles.empty}>No tickets in review.</p>}
      />
    </>
  ),
};

export const Narrow: Story = {
  render: () => (
    <div className={styles.narrow}>
      <TicketRowHeader />
      <div className={styles.stack}>
        <BlockedGroup />
        <JordanGroup />
      </div>
    </div>
  ),
};
