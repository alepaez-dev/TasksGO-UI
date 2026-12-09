import type { Meta, StoryObj } from '@storybook/react';
import { BoardCell } from './BoardCell';
import { BoardColumnHeader } from '../BoardColumnHeader';
import { BoardLaneHeader } from '../BoardLaneHeader';
import { Button } from '../Button';
import type { TicketStatus } from '../StatusIcon';
import { TicketCard, type TicketCardProps } from '../TicketCard';
import type { TicketPerson } from '../../types/ticket';
import { colors } from '../../tokens/colors';
import { cn } from '../../utils/cn';
import styles from './BoardCell.stories.module.css';

const people = {
  jd: {
    name: 'Jordan D.',
    initial: 'JD',
    tint: colors.avatarTone.profile.steel,
    isYou: true,
  },
  jl: {
    name: 'Jordan L.',
    initial: 'JL',
    tint: colors.avatarTone.profile.plum,
  },
  sk: { name: 'Sam K.', initial: 'SK', tint: colors.avatarTone.profile.sage },
  pk: { name: 'Priya K.', initial: 'PK', tint: colors.avatarTone.profile.tan },
} as const satisfies Record<string, TicketPerson>;

type Ticket = Omit<TicketCardProps, 'onOpen'>;
const tickets: readonly Ticket[] = [
  {
    ticketId: 'ENG-1080',
    title: 'Evaluate edge function cold starts',
    status: 'backlog',
    priority: 'low',
    engineer: null,
  },
  {
    ticketId: 'ENG-1081',
    title: 'Archive stale feature flags',
    status: 'backlog',
    priority: 'low',
    engineer: people.jl,
  },
  {
    ticketId: 'ENG-1082',
    title: 'Document on-call escalation paths',
    status: 'backlog',
    priority: 'medium',
    engineer: people.pk,
  },
  {
    ticketId: 'ENG-1083',
    title: 'Move the build cache to the new runners',
    status: 'backlog',
    priority: 'low',
    engineer: people.sk,
  },
  {
    ticketId: 'ENG-1084',
    title: 'Trim unused gateway routes',
    status: 'backlog',
    priority: 'medium',
    engineer: null,
  },
  {
    ticketId: 'ENG-1061',
    title: 'Cache warmup job for top 500 product pages',
    status: 'todo',
    priority: 'low',
    engineer: people.jd,
  },
  {
    ticketId: 'ENG-1066',
    title: 'Rate-limit the public search endpoint',
    status: 'todo',
    priority: 'medium',
    engineer: people.jd,
  },
  {
    ticketId: 'ENG-1062',
    title: 'Document gateway cache tiers',
    status: 'todo',
    priority: 'low',
    engineer: people.pk,
  },
  {
    ticketId: 'ENG-1073',
    title: 'Checkout returns 500 for carts over 50 items',
    status: 'todo',
    priority: 'critical',
    engineer: people.sk,
  },
  {
    ticketId: 'ENG-1042',
    title: 'Implement dynamic edge-caching for API responses',
    status: 'in-progress',
    priority: 'high',
    engineer: people.jd,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1051',
    title: 'OAuth 2.1 migration for public API clients',
    status: 'in-progress',
    priority: 'critical',
    engineer: people.jl,
    prCount: 2,
  },
  {
    ticketId: 'ENG-1063',
    title: 'Gateway returns 502 on large multipart uploads',
    status: 'in-progress',
    priority: 'high',
    engineer: people.sk,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1065',
    title: 'Structured logs for the auth service',
    status: 'in-progress',
    priority: 'low',
    engineer: people.pk,
  },
  {
    ticketId: 'ENG-1047',
    title: 'Webhook retries must be idempotent',
    status: 'in-review',
    priority: 'high',
    engineer: people.sk,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1049',
    title: 'Feature flag for new search ranking',
    status: 'in-review',
    priority: 'medium',
    engineer: people.jd,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1074',
    title: 'PII leaking into gateway access logs',
    status: 'in-review',
    priority: 'critical',
    engineer: people.pk,
    prCount: 1,
  },
  {
    ticketId: 'ENG-1044',
    title: 'Retry budget for downstream catalog calls',
    status: 'ready-for-qa',
    priority: 'medium',
    engineer: people.jl,
  },
  {
    ticketId: 'ENG-1077',
    title: 'Invoice PDFs render blank in Safari',
    status: 'ready-for-qa',
    priority: 'critical',
    engineer: people.jd,
  },
  {
    ticketId: 'ENG-1039',
    title: 'Search results ignore category filters',
    status: 'in-qa',
    priority: 'medium',
    engineer: people.jd,
    qa: { passed: 3, total: 5, failed: 0 },
  },
  {
    ticketId: 'ENG-1036',
    title: 'Rate-limit headers missing on 429 responses',
    status: 'in-qa',
    priority: 'high',
    engineer: people.sk,
    qa: { passed: 4, total: 6, failed: 0 },
  },
  {
    ticketId: 'ENG-1075',
    title: 'Token refresh logs users out on mobile',
    status: 'in-qa',
    priority: 'critical',
    engineer: people.jl,
    qa: { passed: 2, total: 5, failed: 1 },
  },
  {
    ticketId: 'ENG-1055',
    title: 'Upgrade Redis client — blocked on infra window',
    status: 'blocked',
    priority: 'high',
    engineer: people.sk,
  },
  {
    ticketId: 'ENG-1070',
    title: 'Payment webhook signature check fails for EU merchants',
    status: 'blocked',
    priority: 'critical',
    engineer: people.jd,
  },
  {
    ticketId: 'ENG-1071',
    title: 'CDN purge API — waiting on vendor fix',
    status: 'blocked',
    priority: 'medium',
    engineer: people.jl,
  },
  {
    ticketId: 'ENG-1072',
    title: 'Migrate session store — needs a maintenance window',
    status: 'blocked',
    priority: 'high',
    engineer: null,
  },
  {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    priority: 'low',
    engineer: people.jd,
  },
  {
    ticketId: 'ENG-1021',
    title: 'Remove the legacy session cookie',
    status: 'done',
    priority: 'medium',
    engineer: people.sk,
  },
  {
    ticketId: 'ENG-1024',
    title: 'Pin gateway TLS ciphers',
    status: 'done',
    priority: 'high',
    engineer: people.jl,
  },
  {
    ticketId: 'ENG-1027',
    title: 'Alert on cache hit-rate drops',
    status: 'done',
    priority: 'low',
    engineer: people.pk,
  },
];

const columns: ReadonlyArray<readonly [TicketStatus, string]> = [
  ['backlog', 'Backlog'],
  ['todo', 'Todo'],
  ['in-progress', 'In progress'],
  ['in-review', 'In review'],
  ['ready-for-qa', 'Ready for QA'],
  ['in-qa', 'In QA'],
  ['blocked', 'Blocked'],
  ['done', 'Done'],
];

const lanes: readonly (TicketPerson | null)[] = [
  people.jd,
  people.jl,
  people.sk,
  null,
];

function inColumn(status: TicketStatus, lane?: TicketPerson | null) {
  return tickets.filter(
    (ticket) =>
      ticket.status === status &&
      (lane === undefined || ticket.engineer === lane),
  );
}

function cards(list: readonly Ticket[]) {
  return list.map((ticket) => (
    <TicketCard key={ticket.ticketId} {...ticket} onOpen={() => {}} />
  ));
}

const meta: Meta<typeof BoardCell> = {
  title: 'Components/BoardCell',
  component: BoardCell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    label: 'In progress',
    count: inColumn('in-progress').length,
    tone: 'default',
    collapsed: false,
  },
  argTypes: {
    tone: { control: 'select', options: ['default', 'blocked'] },
    collapsed: { control: 'boolean' },
    count: { control: 'number' },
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

type Story = StoryObj<typeof BoardCell>;

export const Default: Story = {
  render: (args) => (
    <div className={styles.column}>
      <BoardCell {...args}>{cards(inColumn('in-progress'))}</BoardCell>
    </div>
  ),
};

export const Blocked: Story = {
  args: {
    label: 'Blocked',
    count: inColumn('blocked').length,
    tone: 'blocked',
  },
  render: (args) => (
    <div className={styles.column}>
      <BoardCell {...args}>{cards(inColumn('blocked'))}</BoardCell>
    </div>
  ),
};

export const WithFooter: Story = {
  args: { label: 'Done', count: inColumn('done').length },
  render: (args) => (
    <div className={styles.column}>
      <BoardCell
        {...args}
        footer={<Button variant="quiet">Show 1 more</Button>}
      >
        {cards(inColumn('done').slice(0, 3))}
      </BoardCell>
    </div>
  ),
};

export const Empty: Story = {
  args: { label: 'Ready for QA', count: 0 },
  render: (args) => (
    <div className={styles.column}>
      <BoardCell {...args} className={styles.emptyCell} />
    </div>
  ),
};

export const Collapsed: Story = {
  args: {
    label: 'Backlog',
    count: inColumn('backlog').length,
    collapsed: true,
    collapsedCaption: 'Backlog',
    onExpand: () => {},
  },
  render: (args) => (
    <div className={styles.collapsedColumn}>
      <BoardCell {...args} />
    </div>
  ),
};

const boardCollapsed: ReadonlySet<TicketStatus> = new Set(['backlog']);

export const Board: Story = {
  parameters: { testViewport: { width: 1920, height: 1080 } },
  render: () => (
    <div className={styles.scroller}>
      <div className={cn(styles.grid, styles.boardGrid)}>
        {columns.map(([status, label]) => (
          <BoardColumnHeader
            key={status}
            status={status}
            label={label}
            count={inColumn(status).length}
            collapsed={boardCollapsed.has(status)}
          />
        ))}
        {columns.map(([status, label]) => {
          const list = inColumn(status);
          const shown = status === 'done' ? list.slice(0, 3) : list;
          return (
            <BoardCell
              key={status}
              label={label}
              count={list.length}
              tone={status === 'blocked' ? 'blocked' : 'default'}
              collapsed={boardCollapsed.has(status)}
              collapsedCaption={label}
              className={styles.tall}
              footer={
                list.length > shown.length ? (
                  <Button variant="quiet">
                    Show {list.length - shown.length} more
                  </Button>
                ) : undefined
              }
            >
              {cards(shown)}
            </BoardCell>
          );
        })}
      </div>
    </div>
  ),
};

const lanesCollapsed: ReadonlySet<TicketStatus> = new Set(['backlog', 'done']);

export const Lanes: Story = {
  parameters: { testViewport: { width: 1920, height: 1080 } },
  render: () => (
    <div className={styles.scroller}>
      <div className={cn(styles.grid, styles.lanesGrid)}>
        <div className={styles.corner} />
        {columns.map(([status, label]) => (
          <BoardColumnHeader
            key={status}
            status={status}
            label={label}
            count={inColumn(status).length}
            collapsed={lanesCollapsed.has(status)}
          />
        ))}
        {lanes.map((person, index) => {
          const laneName = person ? person.name : 'Unassigned';
          return [
            <BoardLaneHeader
              key={`${laneName}-header`}
              person={person}
              count={
                tickets.filter((ticket) => ticket.engineer === person).length
              }
            />,
            ...columns.map(([status, label]) => {
              const list = inColumn(status, person);
              return (
                <BoardCell
                  key={`${laneName}-${status}`}
                  label={`${label}, ${laneName}`}
                  count={list.length}
                  tone={status === 'blocked' ? 'blocked' : 'default'}
                  collapsed={lanesCollapsed.has(status)}
                  collapsedCaption={index === 0 ? label : undefined}
                >
                  {cards(list)}
                </BoardCell>
              );
            }),
          ];
        })}
      </div>
    </div>
  ),
};
