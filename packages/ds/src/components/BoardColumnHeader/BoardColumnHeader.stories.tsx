import type { Meta, StoryObj } from '@storybook/react';
import { BoardColumnHeader } from './BoardColumnHeader';
import type { TicketStatus } from '../StatusIcon';
import styles from './BoardColumnHeader.stories.module.css';

const columns: ReadonlyArray<readonly [TicketStatus, string, number]> = [
  ['backlog', 'Backlog', 5],
  ['todo', 'Todo', 3],
  ['in-progress', 'In progress', 4],
  ['in-review', 'In review', 3],
  ['ready-for-qa', 'Ready for QA', 2],
  ['in-qa', 'In QA', 3],
  ['blocked', 'Blocked', 4],
  ['done', 'Done', 4],
];

const meta: Meta<typeof BoardColumnHeader> = {
  title: 'Components/BoardColumnHeader',
  component: BoardColumnHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    status: 'in-progress',
    label: 'In progress',
    count: 4,
    collapsed: false,
  },
  argTypes: {
    status: {
      control: 'select',
      options: columns.map(([status]) => status),
    },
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

type Story = StoryObj<typeof BoardColumnHeader>;

export const Default: Story = {
  render: (args) => (
    <div className={styles.column}>
      <BoardColumnHeader {...args} />
    </div>
  ),
};

export const Collapsed: Story = {
  args: { status: 'backlog', label: 'Backlog', count: 5, collapsed: true },
  render: (args) => (
    <div className={styles.collapsedColumn}>
      <BoardColumnHeader {...args} />
    </div>
  ),
};

export const AllStatuses: Story = {
  render: () => (
    <div className={styles.row}>
      {columns.map(([status, label, count]) => (
        <div key={status} className={styles.column}>
          <BoardColumnHeader status={status} label={label} count={count} />
        </div>
      ))}
    </div>
  ),
};
