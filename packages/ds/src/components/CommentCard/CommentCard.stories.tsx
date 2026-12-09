import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { CommentCard, type CommentCardReply } from './CommentCard';
import type {
  ActivityActor,
  ActivityAttachment,
  ActivityReaction,
} from '../../utils/activity';
import { ALEX, JORDAN, MIKE } from '../../utils/activity/testFixtures';

const reactions: readonly ActivityReaction[] = [
  {
    emoji: '👍',
    count: 2,
    reactedByViewer: true,
    actors: [
      { id: 'ap', name: 'Ale P.' },
      { id: 'sk', name: 'Sam K.' },
    ],
  },
];

const replies: readonly CommentCardReply[] = [
  {
    id: 'r1',
    actor: JORDAN,
    timestamp: '1h ago',
    body: "Good point — let's go with fan-out. I'll update the specs to reflect an SNS topic that fans out to SQS queues for the cache-invalidation workers.",
    accepted: false,
  },
];

interface CommentCardStoryArgs {
  kind: 'comment' | 'ask';
  actor: ActivityActor;
  body: string;
  timestamp: ReactNode;
  query?: string;
  mentions?: readonly string[];
  attachments?: readonly ActivityAttachment[];
  onOpenAttachment?: (index: number) => void;
  avatarSize?: 'md' | 'lg';
  replies?: readonly CommentCardReply[];
  onOpenThread?: () => void;
  reactions?: readonly ActivityReaction[];
  answeredBy?: ActivityActor;
  pinned?: boolean;
  onReply?: () => void;
  onAnswer?: () => void;
  onToggleReaction?: (emoji: string) => void;
  onPickerOpenChange?: (open: boolean) => void;
  onMore?: () => void;
  onPin?: () => void;
}

const meta = {
  title: 'Components/CommentCard',
  component: CommentCard as (props: CommentCardStoryArgs) => ReactNode,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A comment or ask in the activity feed. Renders an `<li>` — wrap cards in a `<ul>`, which owns the spacing between them. The body is markdown, so `query` marks matching terms and handles listed in `mentions` render as mentions. `kind="ask"` tints the bubble and switches the labels; passing `answeredBy` marks it answered and replaces the resolve button. Pass `onPin` to offer the pin button; `pinned` draws the ring instead and is mutually exclusive with it.',
      },
    },
  },
  argTypes: {
    kind: { control: 'inline-radio', options: ['comment', 'ask'] },
    avatarSize: {
      control: 'inline-radio',
      options: ['md', 'lg'],
      description:
        'Gutter avatar size. `lg` on desktop; `md` matches the 28px marker the mobile timeline rows use.',
    },
    mentions: { control: 'object' },
    query: { control: 'text' },
    pinned: { control: 'boolean' },
  },
  args: {
    kind: 'comment',
    actor: JORDAN,
    timestamp: '4h ago',
    body: "I've started looking into the edge-caching strategy. The main challenge will be invalidating the cache effectively when the underlying data changes — I'm thinking a combination of time-based expiry and explicit invalidation triggers.\n\nDoes anyone recall if we have existing patterns for SNS topic subscriptions in the gateway service?",
  },
} satisfies Meta<CommentCardStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

const inFeed = (story: () => ReactNode) => (
  <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxWidth: 720 }}>
    {story()}
  </ul>
);

export const Default: Story = {
  decorators: [inFeed],
  args: {
    reactions,
    onReply: () => {},
    onPickerOpenChange: () => {},
    onMore: () => {},
  },
};

export const CompactAvatar: Story = {
  decorators: [inFeed],
  args: {
    avatarSize: 'md',
    reactions,
    onReply: () => {},
    onPickerOpenChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story:
          'The size the mobile feed uses, so the author name lines up with the 28px markers on timeline rows.',
      },
    },
  },
};

export const WithAttachments: Story = {
  decorators: [inFeed],
  args: {
    reactions,
    onReply: () => {},
    onOpenAttachment: () => {},
    attachments: [
      { id: 'a1', name: 'cache-hit-ratio-grafana.png', kind: 'image' },
      { id: 'a2', name: 'gateway-topology.png', kind: 'image' },
      { id: 'a3', name: 'SNS-invalidation-RFC.pdf', kind: 'file' },
    ],
  },
};

export const AnsweredAsk: Story = {
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: ALEX,
    timestamp: '2h ago',
    body: 'For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan',
    answeredBy: JORDAN,
    mentions: ['jordan'],
    replies,
    onReply: () => {},
    onMore: () => {},
  },
};

export const ThreadPreview: Story = {
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: ALEX,
    timestamp: '2h ago',
    body: 'For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan',
    answeredBy: JORDAN,
    mentions: ['jordan'],
    replies,
    onReply: () => {},
    onOpenThread: () => {},
  },
  parameters: {
    docs: {
      description: {
        story:
          'Passing `onOpenThread` collapses the replies that `AnsweredAsk` lists inline into one summary row that opens the thread. The handler is the switch — there is no separate display prop.',
      },
    },
  },
};

export const OpenAsk: Story = {
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: MIKE,
    timestamp: '40m ago',
    body: 'What TTL are we defaulting to for `/v1/assets`? QA needs a number to write the burst-threshold scenario against.',
    onReply: () => {},
    onAnswer: () => {},
  },
};

export const WithSearchMatch: Story = {
  decorators: [inFeed],
  args: { query: 'cache', reactions, onReply: () => {}, onPin: () => {} },
};

export const Pinned: Story = {
  decorators: [inFeed],
  args: { pinned: true, reactions, onReply: () => {} },
};
