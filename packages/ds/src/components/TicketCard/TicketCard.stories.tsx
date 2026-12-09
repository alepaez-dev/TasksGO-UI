import type { Meta, StoryObj } from '@storybook/react';
import { TicketCard } from './TicketCard';
import { colors } from '../../tokens/colors';
import { cn } from '../../utils/cn';
import styles from './TicketCard.stories.module.css';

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

const meta: Meta<typeof TicketCard> = {
  title: 'Components/TicketCard',
  component: TicketCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    ticketId: 'ENG-1042',
    title: 'Implement dynamic edge-caching for API responses',
    status: 'in-progress',
    priority: 'high',
    engineer: jordan,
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
  decorators: [
    (Story, { parameters }) => (
      <div className={styles.page}>
        <ul className={cn(styles.list, parameters.narrow && styles.narrow)}>
          <Story />
        </ul>
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof TicketCard>;

export const Default: Story = {};

export const Active: Story = {
  args: { active: true },
};

export const Done: Story = {
  args: {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    priority: 'low',
    engineer: sam,
    prCount: 0,
  },
};

export const Unassigned: Story = {
  args: {
    ticketId: 'ENG-1072',
    title: 'Migrate session store to the new cluster',
    status: 'todo',
    priority: 'medium',
    engineer: null,
    prCount: 0,
  },
};

export const InQa: Story = {
  args: {
    ticketId: 'ENG-1033',
    title: 'Retry failed webhook deliveries with backoff',
    status: 'in-qa',
    priority: 'medium',
    engineer: sam,
    prCount: 0,
    qa: { passed: 3, total: 5, failed: 1 },
  },
};

export const CriticalPriority: Story = {
  args: {
    ticketId: 'ENG-1051',
    title: 'OAuth 2.1 migration for public API clients',
    status: 'in-progress',
    priority: 'critical',
    engineer: jordanL,
    prCount: 2,
  },
};

export const LongTitle: Story = {
  args: {
    title:
      'Implement dynamic edge-caching for API responses across every regional gateway, including the legacy EU cluster that still serves batch exports',
  },
};

export const Narrow: Story = {
  parameters: { narrow: true },
  args: {
    ticketId: 'ENG-1051',
    title: 'OAuth 2.1 migration for public API clients',
    status: 'in-progress',
    priority: 'critical',
    engineer: jordanL,
    prCount: 2,
  },
};
