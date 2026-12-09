import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { Markdown } from '../Markdown';
import { ReactionBar } from '../ReactionBar';
import { HighlightedText } from '../HighlightedText';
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
  | { kind: 'comment'; answeredBy?: never; onAnswer?: never }
  | {
      kind: 'ask';
      answeredBy?: ActivityActor;
      onAnswer?: () => void;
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
    avatarSize?: 'md' | 'lg';
    replies?: readonly CommentCardReply[];
    onOpenThread?: () => void;
    reactions?: readonly ActivityReaction[];
    onReply?: () => void;
    onToggleReaction?: (emoji: string) => void;
    pickerOpen?: boolean;
    onPickerOpenChange?: (open: boolean) => void;
    onPickReaction?: (emoji: string) => void;
    onMore?: () => void;
  };

export interface CommentCardReply {
  readonly id: string;
  readonly actor: ActivityActor;
  readonly body: string;
  readonly timestamp: ReactNode;
  readonly accepted: boolean;
}

export const CommentCard = forwardRef<HTMLLIElement, CommentCardProps>(
  (
    {
      kind,
      actor,
      body,
      timestamp,
      query = '',
      avatarSize = 'lg',
      mentions,
      attachments = NO_ATTACHMENTS,
      onOpenAttachment,
      replies = [],
      onOpenThread,
      reactions = [],
      answeredBy,
      pinned = false,
      onReply,
      onAnswer,
      onToggleReaction,
      pickerOpen,
      onPickerOpenChange,
      onPickReaction,
      onMore,
      onPin,
      className,
      ...rest
    },
    ref,
  ) => {
    const answered = kind === 'ask' && answeredBy !== undefined;
    const previewed =
      replies.find((entry) => entry.accepted) ?? replies[replies.length - 1];

    return (
      <li
        ref={ref}
        tabIndex={pinned ? -1 : undefined}
        className={cn(
          styles.entry,
          avatarSize === 'md' ? styles.entryMd : styles.entryLg,
          pinned && styles.pinned,
          className,
        )}
        {...rest}
      >
        {pinned && <span className={styles.srOnly}>Pinned</span>}
        <Avatar
          size={avatarSize}
          variant="profile"
          initial={actor.initial}
          tint={actor.tint}
          aria-label={actor.name}
          className={styles.avatar}
        />
        <div className={styles.main}>
          <div
            className={cn(
              styles.head,
              avatarSize === 'md' ? styles.headMd : styles.headLg,
            )}
          >
            <span className={styles.author}>
              <HighlightedText text={actor.name} query={query} />
            </span>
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
                  aria-label={`Pin ${kind === 'ask' ? 'ask' : 'comment'} by ${actor.name}`}
                >
                  <Icon name="push_pin_filled" size="xs" />
                </button>
              )}
              {onMore && (
                <button
                  type="button"
                  className={styles.action}
                  aria-label="More actions"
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
              >
                <Icon name="reply" size="xs" />
                {kind === 'ask' ? 'Comment' : 'Reply'}
              </button>
            )}
            {answered && (
              <span className={cn(styles.footBtn, styles.solved)}>
                <Icon name="check_circle" size="xs" />
                Answered by{' '}
                <HighlightedText text={answeredBy.name} query={query} />
              </span>
            )}
            {kind === 'ask' && !answered && onAnswer && (
              <button
                type="button"
                className={styles.footBtn}
                onClick={onAnswer}
              >
                <Icon name="check" size="xs" />
                Answer
              </button>
            )}
            <ReactionBar
              reactions={reactions}
              onToggleReaction={onToggleReaction}
              pickerOpen={pickerOpen}
              onPickerOpenChange={onPickerOpenChange}
              onPickReaction={onPickReaction}
            />
          </div>

          {replies.length > 0 && onOpenThread !== undefined && (
            <button
              type="button"
              className={styles.replyPreview}
              onClick={onOpenThread}
            >
              <Avatar
                size="sm"
                variant="profile"
                initial={previewed.actor.initial}
                tint={previewed.actor.tint}
                aria-hidden="true"
                aria-label=""
              />
              <span className={styles.replyPreviewText}>
                <b>{previewed.actor.name}</b> {previewed.body}
              </span>
              <span className={styles.replyPreviewCount}>
                {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
              </span>
              <Icon name="chevron_right" size="xs" aria-hidden="true" />
            </button>
          )}

          {replies.length > 0 && onOpenThread === undefined && (
            <ul aria-label="Replies" className={styles.replies}>
              {replies.map((reply) => (
                <li key={reply.id} className={styles.reply}>
                  <Avatar
                    variant="profile"
                    initial={reply.actor.initial}
                    tint={reply.actor.tint}
                    aria-label={reply.actor.name}
                  />
                  <div>
                    <div className={styles.replyHead}>
                      <span className={styles.replyAuthor}>
                        <HighlightedText
                          text={reply.actor.name}
                          query={query}
                        />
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
