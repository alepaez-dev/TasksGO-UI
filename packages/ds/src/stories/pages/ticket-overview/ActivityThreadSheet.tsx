import { useRef } from 'react';
import {
  Avatar,
  BottomSheet,
  Icon,
  Markdown,
  answerOf,
  type ActivityAttachment,
  type ActivityItem,
} from '../../../index';
import { FileChip } from '../../../components/_internal/FileChip';
import { formatTimeAgo } from './formatTimeAgo';
import styles from './ActivityThreadSheet.module.css';

export type ThreadComposerMode = 'comment' | 'answer';

export interface ActivityThreadSheetProps {
  open: boolean;
  item: ActivityItem | null;
  now: string;
  mentions?: readonly string[];
  mode: ThreadComposerMode;
  draft: string;
  canAnswer: boolean;
  canReopen: boolean;
  attachments: readonly ActivityAttachment[];
  onModeChange: (mode: ThreadComposerMode) => void;
  onDraftChange: (draft: string) => void;
  onAttach: (files: readonly File[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmit: () => void;
  onClose: () => void;
  onClosed: () => void;
  onReopen: () => void;
}

export function ActivityThreadSheet({
  open,
  item,
  now,
  mentions,
  mode,
  draft,
  canAnswer,
  canReopen,
  attachments,
  onModeChange,
  onDraftChange,
  onAttach,
  onRemoveAttachment,
  onSubmit,
  onClose,
  onClosed,
  onReopen,
}: ActivityThreadSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  if (item === null || item.kind === 'event') {
    return (
      <BottomSheet
        open={false}
        onClose={onClose}
        onClosed={onClosed}
        aria-label="Thread"
      />
    );
  }

  const isAsk = item.kind === 'ask';
  const answer = answerOf(item);
  const replies = item.replies;
  const answering = canAnswer && mode === 'answer';
  const firstName = item.actor.name.split(' ')[0] ?? item.actor.name;
  const sendLabel = answering ? 'Answer' : 'Comment';

  const footer = (
    <>
      {canAnswer && (
        <div className={styles.modes} role="radiogroup" aria-label="Reply as">
          {(['comment', 'answer'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              className={styles.mode}
              data-answer={value === 'answer' ? '' : undefined}
              onClick={() => onModeChange(value)}
            >
              <Icon
                name={value === 'answer' ? 'check' : 'reply'}
                size="xs"
                aria-hidden="true"
              />
              {value === 'answer' ? 'Answer' : 'Comment'}
            </button>
          ))}
        </div>
      )}

      {attachments.length > 0 && (
        <div className={styles.drafts}>
          {attachments.map((attachment) => (
            <FileChip
              key={attachment.id}
              label={attachment.name}
              kind={attachment.kind}
              onRemove={() => onRemoveAttachment(attachment.id)}
            />
          ))}
        </div>
      )}

      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className={styles.fileInput}
          onChange={(event) => {
            const chosen = event.target.files;
            if (chosen !== null && chosen.length > 0) {
              onAttach(Array.from(chosen));
            }
            event.target.value = '';
          }}
        />
        <button
          type="button"
          className={styles.attach}
          aria-label="Attach a file"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon name="attach_file" size="sm" />
        </button>
        <input
          type="text"
          className={styles.input}
          value={draft}
          placeholder={answering ? `Answer ${firstName}…` : 'Comment…'}
          aria-label={answering ? `Answer ${item.actor.name}` : 'Comment'}
          onChange={(event) => onDraftChange(event.target.value)}
        />
        <button
          type="submit"
          className={styles.send}
          data-answer={answering ? '' : undefined}
          disabled={draft.trim() === '' && attachments.length === 0}
        >
          {sendLabel}
        </button>
      </form>
    </>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onClosed={onClosed}
      aria-label={isAsk ? 'Ask thread' : 'Comment thread'}
      footer={footer}
    >
      <div className={styles.head}>
        <span className={styles.title}>{isAsk ? 'Ask' : 'Comment'}</span>
        <span className={styles.subtitle}>
          {item.actor.name} · {formatTimeAgo(item.at, now)}
        </span>
      </div>

      <div className={styles.body}>
        <div className={styles.root}>
          <Avatar
            size="md"
            variant="profile"
            initial={item.actor.initial}
            tint={item.actor.tint}
            aria-label={item.actor.name}
          />
          <div className={styles.rootMain}>
            <span className={styles.rootName}>{item.actor.name}</span>
            <Markdown source={item.body} mentions={mentions} />
          </div>
        </div>

        {isAsk && answer !== null && (
          <p className={styles.answered}>
            <Icon name="check_circle" size="xs" aria-hidden="true" />
            Answered by {answer.actor.name} · {formatTimeAgo(answer.at, now)}
            {canReopen && (
              <button
                type="button"
                className={styles.reopen}
                onClick={onReopen}
              >
                Re-open
              </button>
            )}
          </p>
        )}

        {isAsk && answer === null && (
          <p className={styles.openState}>
            <Icon name="help" size="xs" aria-hidden="true" />
            Open · no answer yet
          </p>
        )}

        {replies.length > 0 && (
          <>
            <p className={styles.count}>
              {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
            </p>
            <ul aria-label="Replies" className={styles.replies}>
              {replies.map((reply) => (
                <li
                  key={reply.id}
                  className={styles.reply}
                  data-accepted={reply.accepted ? '' : undefined}
                >
                  <Avatar
                    size="sm"
                    variant="profile"
                    initial={reply.actor.initial}
                    tint={reply.actor.tint}
                    aria-label={reply.actor.name}
                  />
                  <div className={styles.replyMain}>
                    <span className={styles.replyHead}>
                      <span className={styles.replyName}>
                        {reply.actor.name}
                      </span>
                      <span className={styles.replyTime}>
                        {formatTimeAgo(reply.at, now)}
                      </span>
                      {reply.accepted && (
                        <span className={styles.acceptedChip}>Answer</span>
                      )}
                    </span>
                    <div className={styles.replyBody}>
                      <Markdown source={reply.body} mentions={mentions} />
                    </div>
                    {reply.attachments.length > 0 && (
                      <div className={styles.replyAttachments}>
                        {reply.attachments.map((attachment) => (
                          <FileChip
                            key={attachment.id}
                            label={attachment.name}
                            kind={attachment.kind}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
