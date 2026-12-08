import type { Meta, StoryObj } from '@storybook/react';
import { TicketRow } from './TicketRow';
import { TicketRowHeader } from './TicketRowHeader';
import { colors } from '../../tokens/colors';
import styles from './TicketRow.stories.module.css';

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
const alex = { name: 'Alex M.', initial: 'AM' };

const meta: Meta<typeof TicketRow> = {
  title: 'Components/TicketRow',
  component: TicketRow,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div className={styles.page}>
        <TicketRowHeader />
        <ul className={styles.card}>
          <Story />
        </ul>
      </div>
    ),
  ],
  args: {
    ticketId: 'ENG-1042',
    title: 'Implement dynamic edge-cache invalidation',
    status: 'in-progress',
    statusLabel: 'In progress',
    priority: 'high',
    engineer: jordan,
    reporter: alex,
    prCount: 1,
    active: false,
    onOpen: () => {},
  },
  argTypes: {
    priority: {
      control: 'select',
      options: ['critical', 'high', 'medium', 'low'],
    },
    status: {
      control: 'select',
      options: [
        'backlog',
        'todo',
        'in-progress',
        'in-review',
        'ready-for-qa',
        'in-qa',
        'blocked',
        'done',
      ],
    },
    active: { control: 'boolean' },
    prCount: { control: 'number' },
  },
};
export default meta;

type Story = StoryObj<typeof TicketRow>;

export const Default: Story = {};

export const Active: Story = {
  args: { active: true },
};

export const Done: Story = {
  args: {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    statusLabel: 'Done',
    priority: 'medium',
    engineer: sam,
    prCount: 0,
  },
};

export const Unassigned: Story = {
  args: {
    ticketId: 'ENG-1072',
    title: 'Migrate session store to the new cluster',
    status: 'blocked',
    statusLabel: 'Blocked',
    engineer: null,
    reporter: jordan,
    prCount: 0,
  },
};

export const InQa: Story = {
  args: {
    ticketId: 'ENG-1033',
    title: 'Retry failed webhook deliveries with backoff',
    status: 'in-qa',
    statusLabel: 'In QA',
    engineer: sam,
    prCount: 0,
    qa: { passed: 3, total: 5, failed: 1 },
  },
};

export const CriticalPriority: Story = {
  args: {
    ticketId: 'ENG-1070',
    title: 'Payment webhook signature check fails for EU merchants',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'critical',
    reporter: { name: 'Priya K.', initial: 'PK' },
    prCount: 0,
  },
};

export const LongContent: Story = {
  args: {
    ticketId: 'PLATFORM-100245',
    title:
      'Investigate intermittent 502 responses from the gateway when large uploads cross regions during the nightly sync window',
    engineer: {
      name: 'Maximiliana Fernández-Oyarzábal',
      initial: 'MF',
      tint: colors.avatarTone.profile.plum,
    },
    reporter: { name: 'Bartholomew Okonkwo-Lindqvist', initial: 'BO' },
    prCount: 12,
  },
};

export const ActiveStates: Story = {
  render: () => (
    <>
      <TicketRow
        active
        ticketId="ENG-1061"
        title="Add rate limits to the public search endpoint"
        status="in-review"
        statusLabel="In review"
        priority="medium"
        engineer={sam}
        reporter={alex}
        prCount={2}
        onOpen={() => {}}
      />
      <TicketRow
        active
        ticketId="ENG-1064"
        title="Tidy up unused feature flags"
        status="todo"
        statusLabel="Todo"
        priority="low"
        engineer={null}
        reporter={jordan}
        onOpen={() => {}}
      />
      <TicketRow
        active
        ticketId="ENG-1033"
        title="Retry failed webhook deliveries with backoff"
        status="in-qa"
        statusLabel="In QA"
        priority="high"
        engineer={sam}
        reporter={alex}
        qa={{ passed: 3, total: 5, failed: 1 }}
        onOpen={() => {}}
      />
      <TicketRow
        active
        ticketId="ENG-1018"
        title="Rotate the staging database credentials"
        status="done"
        statusLabel="Done"
        priority="low"
        engineer={jordan}
        reporter={alex}
        onOpen={() => {}}
      />
    </>
  ),
};
