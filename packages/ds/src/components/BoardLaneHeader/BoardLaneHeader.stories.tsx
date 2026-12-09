import type { Meta, StoryObj } from '@storybook/react';
import { BoardLaneHeader } from './BoardLaneHeader';
import { colors } from '../../tokens/colors';
import styles from './BoardLaneHeader.stories.module.css';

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

const meta: Meta<typeof BoardLaneHeader> = {
  title: 'Components/BoardLaneHeader',
  component: BoardLaneHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    person: sam,
    count: 6,
    headingLevel: 2,
  },
  argTypes: {
    headingLevel: { control: 'select', options: [2, 3, 4] },
    count: { control: 'number' },
  },
  decorators: [
    (Story) => (
      <div className={styles.page}>
        <div className={styles.lane}>
          <Story />
        </div>
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof BoardLaneHeader>;

export const Default: Story = {};

export const You: Story = {
  args: { person: jordan, count: 8 },
};

export const Unassigned: Story = {
  args: { person: null, count: 5 },
};

export const LongName: Story = {
  args: {
    person: {
      name: 'Alexandra Montgomery-Fitzgerald',
      initial: 'AM',
      tint: colors.avatarTone.profile.plum,
      isYou: true,
    },
    count: 12,
  },
};
