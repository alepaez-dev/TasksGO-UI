import type { Meta, StoryObj } from '@storybook/react';
import { withDefaultViewport } from '../../../.storybook/decorators';
import {
  desktopViewports,
  mobileViewportOptions,
} from '../../../.storybook/preview';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'quiet', 'ai'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
  args: {
    children: 'Button',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { viewport: { options: desktopViewports } },
};

export const Secondary: Story = {
  parameters: { viewport: { options: desktopViewports } },
  args: { variant: 'secondary' },
};

export const Mobile: Story = {
  decorators: [withDefaultViewport('mobile')],
  parameters: {
    viewport: {
      options: mobileViewportOptions,
    },
  },
  args: { size: 'md' },
};

export const MobileAllVariants: Story = {
  decorators: [withDefaultViewport('mobile')],
  parameters: {
    viewport: {
      options: mobileViewportOptions,
    },
  },
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 'var(--ds-space-button-group-gap)',
        alignItems: 'center',
      }}
    >
      <Button size="md" variant="primary">
        Primary
      </Button>
      <Button size="md" variant="secondary">
        Secondary
      </Button>
      <Button size="md" variant="ghost">
        Ghost
      </Button>
      <Button size="md" variant="quiet">
        Quiet
      </Button>
      <Button size="md" variant="ai">
        AI
      </Button>
    </div>
  ),
};

export const Ghost: Story = {
  parameters: { viewport: { options: desktopViewports } },
  args: { variant: 'ghost' },
};

export const Quiet: Story = {
  parameters: { viewport: { options: desktopViewports } },
  args: { variant: 'quiet' },
};

export const AI: Story = {
  parameters: { viewport: { options: desktopViewports } },
  args: { variant: 'ai', children: 'Generate with AI' },
};

export const Disabled: Story = {
  parameters: { viewport: { options: desktopViewports } },
  args: { disabled: true },
};
