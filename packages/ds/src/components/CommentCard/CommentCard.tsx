import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { Markdown } from '../Markdown';
import { ReactionBar } from '../ReactionBar';
import { FileChip } from '../_internal/FileChip';
import { cn } from '../../utils/cn';
import type {
  ActivityActor,
  ActivityAttachment,
  ActivityReaction,
} from '../../utils/activity';
import styles from './CommentCard.module.css';

const NO_ATTACHMENTS: readonly ActivityAttachment[] = [];

const chipClass = {
  comment: styles.chipComment,
  ask: styles.chipAsk,
} as const;

const bubbleClass = {
  comment: styles.bubbleComment,
  ask: styles.bubbleAsk,
} as const;

type CommentCardKindState =
  | {
      kind: 'comment';
      answeredBy?: never;
      onMarkAnswered?: never;
      markAnsweredDisabled?: never;
    }
  | {
      kind: 'ask';
      answeredBy?: ActivityActor;
      onMarkAnswered?: () => void;
      markAnsweredDisabled?: boolean;
    };

type CommentCardPinState =
  | { pinned: true; onPin?: never }
  | { pinned?: false; onPin?: () => void };

export type CommentCardProps = CommentCardKindState &
  CommentCardPinState &
  Omit<HTMLAttributes<HTMLLIElement>, 'children'> & {
    actor: ActivityActor;
    body: string;
    timestamp: ReactNode;
    query?: string;
    mentions?: readonly string[];
    attachments?: readonly ActivityAttachment[];
    onOpenAttachment?: (id: string) => void;
    replies?: readonly CommentCardReply[];
    reactions?: readonly ActivityReaction[];
    onReply?: () => void;
    onToggleReaction?: (emoji: string) => void;
    onAddReaction?: () => void;
    onMore?: () => void;
  };

export interface CommentCardReply {
  readonly id: string;
  readonly actor: ActivityActor;
  readonly body: string;
  readonly timestamp: ReactNode;
}

export const CommentCard = forwardRef<HTMLLIElement, CommentCardProps>(
  (
    {
      kind,
      actor,
      body,
      timestamp,
      query = '',
      mentions,
      attachments = NO_ATTACHMENTS,
      onOpenAttachment,
      replies = [],
      reactions = [],
      answeredBy,
      pinned = false,
      onReply,
      onMarkAnswered,
      markAnsweredDisabled = false,
      onToggleReaction,
      onAddReaction,
      onMore,
      onPin,
      className,
      ...rest
    },
    ref,
  ) => {
    const answered = kind === 'ask' && answeredBy !== undefined;
    const subject = `${kind === 'ask' ? 'ask' : 'comment'} by ${actor.name}`;

    return (
      <li
        ref={ref}
        tabIndex={pinned ? -1 : undefined}
        className={cn(styles.entry, pinned && styles.pinned, className)}
        {...rest}
      >
        {pinned && <span className={styles.srOnly}>Pinned</span>}
        <Avatar
          size="lg"
          variant="profile"
          initial={actor.initial}
          tint={actor.tint}
          decorative
          className={styles.avatar}
        />
        <div className={styles.main}>
          <div className={styles.head}>
            <span className={styles.author}>{actor.name}</span>
            <span className={cn(styles.chip, chipClass[kind])}>
              <Icon
                name={kind === 'ask' ? 'help' : 'comment_filled'}
                size="xs"
              />
              {kind === 'ask' ? 'Asked' : 'Comment'}
            </span>
            {answered && (
              <span className={cn(styles.chip, styles.chipAnswered)}>
                <Icon name="check_circle" size="xs" />
                Answered
              </span>
            )}
            <span className={styles.time}>{timestamp}</span>
            <span className={styles.actions}>
              {onPin && (
                <button
                  type="button"
                  className={styles.action}
                  onClick={onPin}
                  aria-label={`Pin ${subject}`}
                >
                  <Icon name="push_pin_filled" size="xs" />
                </button>
              )}
              {onMore && (
                <button
                  type="button"
                  className={styles.action}
                  aria-label={`More actions for ${subject}`}
                  onClick={onMore}
                >
                  <Icon name="more_horiz" size="xs" />
                </button>
              )}
            </span>
          </div>

          <Markdown
            source={body}
            query={query}
            mentions={mentions}
            className={cn(
              styles.bubble,
              bubbleClass[kind],
              answered && styles.bubbleAnswered,
            )}
          />

          {attachments.length > 0 && (
            <div className={styles.attachments}>
              {attachments.map((attachment) => (
                <FileChip
                  key={attachment.id}
                  label={attachment.name}
                  kind={attachment.kind}
                  onOpen={
                    onOpenAttachment
                      ? () => onOpenAttachment(attachment.id)
                      : undefined
                  }
                />
              ))}
            </div>
          )}

          <div className={styles.foot}>
            {onReply && (
              <button
                type="button"
                className={styles.footBtn}
                onClick={onReply}
                aria-label={`Reply to ${subject}`}
              >
                <Icon name="reply" size="xs" />
                {kind === 'ask' ? 'Reply to Ask' : 'Reply'}
              </button>
            )}
            {answered && (
              <span className={cn(styles.footBtn, styles.solved)}>
                <Icon name="check_circle" size="xs" />
                Answered by {answeredBy.name}
              </span>
            )}
            {kind === 'ask' && !answered && onMarkAnswered && (
              <button
                type="button"
                className={styles.footBtn}
                disabled={markAnsweredDisabled}
                onClick={onMarkAnswered}
                aria-label={`Mark as answered for ${subject}`}
              >
                <Icon name="check" size="xs" />
                Mark as answered
              </button>
            )}
            <ReactionBar
              reactions={reactions}
              onToggleReaction={onToggleReaction}
              onAddReaction={onAddReaction}
              addReactionLabel={`Add reaction to ${subject}`}
            />
          </div>

          {replies.length > 0 && (
            <ul aria-label="Replies" className={styles.replies}>
              {replies.map((reply) => (
                <li key={reply.id} className={styles.reply}>
                  <Avatar
                    variant="profile"
                    initial={reply.actor.initial}
                    tint={reply.actor.tint}
                    decorative
                  />
                  <div>
                    <div className={styles.replyHead}>
                      <span className={styles.replyAuthor}>
                        {reply.actor.name}
                      </span>
                      <span className={styles.time}>{reply.timestamp}</span>
                    </div>
                    <Markdown
                      source={reply.body}
                      query={query}
                      mentions={mentions}
                      className={styles.replyBody}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </li>
    );
  },
);

CommentCard.displayName = 'CommentCard';
