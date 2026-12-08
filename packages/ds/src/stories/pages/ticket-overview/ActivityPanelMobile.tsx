import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  ActivityComposer,
  Badge,
  BottomSheet,
  CommentCard,
  HighlightedText,
  Icon,
  SearchInput,
  SectionHeader,
  SegmentedControl,
  TimelineDivider,
  TimelineEvent,
  TimelineGroup,
  answerOf,
  countActions,
  groupLeadingAt,
  type ActivityAttachment,
  type ActivityComposerProps,
  type ActivityEvent,
  type ActivityItem,
  type ActivitySegment,
  type ActivitySortDirection,
} from '../../../index';
import {
  ActivityThreadSheet,
  type ThreadComposerMode,
} from './ActivityThreadSheet';
import { formatTimeAgo } from './formatTimeAgo';
import type { UseActivityState } from './useActivityState';
import styles from './ActivityPanelMobile.module.css';

export interface ActivityPanelMobileProps {
  activity: UseActivityState;
  composer: ActivityComposerProps;
  now: string;
  mentions?: readonly string[];
}

const SEGMENT_LABEL: Record<ActivitySegment, string> = {
  all: 'All',
  comments: 'Comments',
  events: 'System',
};

const SORT_LABEL: Record<ActivitySortDirection, string> = {
  oldest: 'Oldest first',
  newest: 'Newest first',
};

const SORT_HINT: Record<ActivitySortDirection, string> = {
  oldest: 'Read the story top to bottom',
  newest: 'Latest activity at the top',
};

const CHANGE_BADGE = {
  'to do': 'todo',
  'in progress': 'progress',
  done: 'done',
  high: 'high',
  critical: 'critical',
} as const;

type ChangeBadgeVariant =
  | (typeof CHANGE_BADGE)[keyof typeof CHANGE_BADGE]
  | 'default';

function changeVariant(value: string): ChangeBadgeVariant {
  return (
    CHANGE_BADGE[value.toLowerCase() as keyof typeof CHANGE_BADGE] ?? 'default'
  );
}

export function ActivityPanelMobile({
  activity,
  composer,
  now,
  mentions,
}: ActivityPanelMobileProps) {
  const [searchRequested, setSearchRequested] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [composerRequested, setComposerRequested] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);
  const [threadMode, setThreadMode] = useState<ThreadComposerMode>('comment');
  const [threadDraft, setThreadDraft] = useState('');
  const [threadAttachments, setThreadAttachments] = useState<
    readonly ActivityAttachment[]
  >([]);
  const postedReplies = useRef(0);
  const postedAttachments = useRef(0);
  const searching = activity.query.trim() !== '';
  const searchOpen = searchRequested || activity.query !== '';
  const composerOpen = composerRequested || composer.value !== '';
  const threadItem = activity.itemById(threadId);
  const canAnswer =
    threadItem !== null &&
    threadItem.kind === 'ask' &&
    answerOf(threadItem) === null;
  const canReopen =
    threadItem !== null &&
    threadItem.kind === 'ask' &&
    answerOf(threadItem) !== null &&
    threadItem.actor.id === composer.actor.id;

  const openThread = (id: string, mode: ThreadComposerMode) => {
    setThreadMode(mode);
    setThreadId(id);
    setThreadOpen(true);
  };

  const closeThread = () => setThreadOpen(false);

  const clearThread = () => {
    setThreadId(null);
    setThreadDraft('');
    setThreadAttachments([]);
  };

  const attachToThread = (files: readonly File[]) => {
    setThreadAttachments((current) => [
      ...current,
      ...files.map((file) => ({
        id: `attachment-${postedAttachments.current++}`,
        name: file.name,
        kind: file.type.startsWith('image/')
          ? ('image' as const)
          : ('file' as const),
      })),
    ]);
  };

  const removeThreadAttachment = (id: string) => {
    setThreadAttachments((current) =>
      current.filter((attachment) => attachment.id !== id),
    );
  };

  const postReply = () => {
    const body = threadDraft.trim();
    if (threadId === null || (body === '' && threadAttachments.length === 0)) {
      return;
    }
    activity.addReply(
      threadId,
      {
        id: `reply-${postedReplies.current++}`,
        at: now,
        actor: composer.actor,
        body,
        attachments: threadAttachments,
      },
      { accepted: canAnswer && threadMode === 'answer' },
    );
    setThreadDraft('');
    setThreadAttachments([]);
    setThreadMode('comment');
  };

  const closeSearch = () => {
    activity.setQuery('');
    setSearchRequested(false);
  };

  const openComposer = () => {
    flushSync(() => setComposerRequested(true));
    composer.textareaRef?.current?.focus();
  };

  const openSearch = () => {
    flushSync(() => setSearchRequested(true));
    searchRef.current?.focus();
  };

  const renderEvent = (
    row: ActivityEvent,
    variant: 'nested' | 'badge',
  ): ReactNode => (
    <TimelineEvent
      key={row.id}
      variant={variant}
      icon={row.icon}
      timestamp={variant === 'nested' ? undefined : formatTimeAgo(row.at, now)}
      muted={row.actor.kind === 'system'}
    >
      <b>
        <HighlightedText text={row.actor.name} query={activity.query} />
      </b>{' '}
      <HighlightedText text={row.summary} query={activity.query} />
      {row.change && (
        <>
          {' '}
          {row.change.from !== undefined && (
            <Badge variant="previous">
              <HighlightedText text={row.change.from} query={activity.query} />
            </Badge>
          )}{' '}
          →{' '}
          <Badge variant={changeVariant(row.change.to)}>
            <HighlightedText text={row.change.to} query={activity.query} />
          </Badge>
        </>
      )}
    </TimelineEvent>
  );

  const renderComment = (node: ActivityItem): ReactNode => {
    const item = activity.itemById(node.id);
    if (item === null || item.kind === 'event') return null;
    const shared = {
      actor: item.actor,
      avatarSize: 'md' as const,
      body: item.body,
      timestamp: formatTimeAgo(item.at, now),
      query: activity.query,
      mentions,
      reactions: activity.reactionsOf(item.id),
      replies: item.replies.map((entry) => ({
        id: entry.id,
        actor: entry.actor,
        body: entry.body,
        timestamp: formatTimeAgo(entry.at, now),
        accepted: entry.accepted,
      })),
      onOpenThread: () => openThread(item.id, 'comment'),
      onReply: () => openThread(item.id, 'comment'),
      attachments: item.attachments,
      onToggleReaction: (emoji: string) =>
        activity.toggleReaction(item.id, emoji),
      pickerOpen: activity.pickerOpenId === item.id,
      onPickerOpenChange: (open: boolean) =>
        activity.setPickerOpen(open ? item.id : null),
      onPickReaction: (emoji: string) => activity.pickReaction(item.id, emoji),
    };
    return item.kind === 'ask' ? (
      <CommentCard
        key={item.id}
        kind="ask"
        answeredBy={answerOf(item)?.actor}
        onAnswer={() => openThread(item.id, 'answer')}
        {...shared}
      />
    ) : (
      <CommentCard key={item.id} kind="comment" {...shared} />
    );
  };

  return (
    <div className={styles.panel}>
      {searchOpen ? (
        <div className={styles.searchBar}>
          <SearchInput
            className={styles.search}
            ref={searchRef}
            borderless
            placeholder="Search activity…"
            aria-label="Search activity"
            value={activity.query}
            onChange={(event) => activity.setQuery(event.target.value)}
            onClear={() => activity.setQuery('')}
          />
          <button type="button" className={styles.cancel} onClick={closeSearch}>
            Cancel
          </button>
        </div>
      ) : (
        <div className={styles.tools}>
          <SegmentedControl
            variant="filter-compact"
            className={styles.chips}
            aria-label="Filter activity"
            value={activity.segment}
            onValueChange={(value) =>
              activity.setSegment(value as ActivitySegment)
            }
            options={(['all', 'comments', 'events'] as const).map((value) => ({
              value,
              label: SEGMENT_LABEL[value],
              count: activity.counts[value],
            }))}
          />
          <button
            type="button"
            className={styles.toolButton}
            aria-label="Search activity"
            onClick={openSearch}
          >
            <Icon name="search" size="sm" />
          </button>
          <button
            type="button"
            className={styles.toolButton}
            aria-label="Sort and view"
            aria-haspopup="dialog"
            onClick={() => setSortSheetOpen(true)}
          >
            <Icon name="unfold_more" size="sm" />
            {(activity.sort !== 'oldest' || !activity.grouped) && (
              <span className={styles.dot} aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {searching && (
        <div className={styles.count}>
          <b>{activity.matchCount}</b>{' '}
          {activity.matchCount === 1 ? 'match' : 'matches'} · pin one to see it
          in the full timeline
        </div>
      )}

      {activity.isEmpty ? (
        <div className={styles.empty}>
          <span className={styles.emptyTitle}>No matching activity</span>
          <span className={styles.emptyHint}>
            Try a different filter or search term.
          </span>
        </div>
      ) : (
        <ul className={styles.feed}>
          {activity.feed.map((node, index) => {
            if (node.type === 'dayDivider' || node.type === 'gapDivider') {
              return (
                <TimelineDivider
                  key={`divider-${index}`}
                  inset="none"
                  {...node}
                />
              );
            }
            if (node.type === 'group') {
              const label = activity.matchLabelOf(node);
              return (
                <TimelineGroup
                  key={node.id}
                  variant="badge"
                  count={countActions(node)}
                  summary={
                    node.actor.kind === 'system' ? (
                      <b>{countActions(node)} system events</b>
                    ) : (
                      <>
                        <b>
                          <HighlightedText
                            text={node.actor.name}
                            query={activity.query}
                          />
                        </b>{' '}
                        performed {countActions(node)} updates
                      </>
                    )
                  }
                  meta={
                    <>
                      <HighlightedText
                        text={node.fields.join(', ')}
                        query={activity.query}
                      />{' '}
                      · {formatTimeAgo(groupLeadingAt(node), now)}
                    </>
                  }
                  matchLabel={label ?? undefined}
                  open={activity.isGroupOpen(node.id)}
                  onOpenChange={() => activity.toggleGroup(node.id)}
                >
                  {activity
                    .visibleRowsOf(node)
                    .map((row) => renderEvent(row, 'nested'))}
                </TimelineGroup>
              );
            }
            return node.item.kind === 'event'
              ? renderEvent(node.item, 'badge')
              : renderComment(node.item);
          })}
        </ul>
      )}

      {composerOpen ? (
        <ActivityComposer {...composer} className={styles.composer} />
      ) : (
        <button
          type="button"
          className={styles.composerBar}
          onClick={openComposer}
        >
          <span className={styles.composerIcon} aria-hidden="true">
            <Icon name="attach_file" size="sm" />
          </span>
          <span className={styles.composerPlaceholder}>Comment or ask…</span>
        </button>
      )}

      <ActivityThreadSheet
        open={threadOpen}
        item={threadItem}
        now={now}
        mentions={mentions}
        mode={threadMode}
        draft={threadDraft}
        canAnswer={canAnswer}
        canReopen={canReopen}
        attachments={threadAttachments}
        onModeChange={setThreadMode}
        onDraftChange={setThreadDraft}
        onAttach={attachToThread}
        onRemoveAttachment={removeThreadAttachment}
        onSubmit={postReply}
        onClose={closeThread}
        onClosed={clearThread}
        onReopen={() => {
          if (threadId !== null) activity.reopenAsk(threadId);
        }}
      />

      <BottomSheet
        open={sortSheetOpen}
        onClose={() => setSortSheetOpen(false)}
        aria-label="Sort and view"
      >
        <SectionHeader headingLevel={3}>Order</SectionHeader>
        <ul className={styles.options}>
          {(['oldest', 'newest'] as const).map((direction) => (
            <li key={direction}>
              <button
                type="button"
                className={styles.option}
                aria-pressed={activity.sort === direction}
                onClick={() => {
                  if (activity.sort !== direction) activity.toggleSort();
                  setSortSheetOpen(false);
                }}
              >
                <span className={styles.optionText}>
                  <span className={styles.optionLabel}>
                    {SORT_LABEL[direction]}
                  </span>
                  <span className={styles.optionHint}>
                    {SORT_HINT[direction]}
                  </span>
                </span>
                {activity.sort === direction && (
                  <Icon name="check" size="sm" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>

        <SectionHeader headingLevel={3}>Grouping</SectionHeader>
        <ul className={styles.options}>
          <li>
            <button
              type="button"
              className={styles.option}
              aria-pressed={activity.grouped}
              onClick={() => activity.setGrouped(!activity.grouped)}
            >
              <span className={styles.optionText}>
                <span className={styles.optionLabel}>
                  Group consecutive updates
                </span>
                <span className={styles.optionHint}>
                  Same person within 30 min collapses into one row
                </span>
              </span>
              {activity.grouped && (
                <Icon name="check" size="sm" aria-hidden="true" />
              )}
            </button>
          </li>
        </ul>
      </BottomSheet>
    </div>
  );
}
