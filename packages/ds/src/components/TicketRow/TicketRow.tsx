import { forwardRef, type HTMLAttributes, type MouseEvent } from 'react';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { PriorityLabel, type PriorityLabelProps } from '../PriorityLabel';
import { ProgressBar } from '../ProgressBar';
import { StatusIcon, type TicketStatus } from '../StatusIcon';
import { TicketId } from '../TicketId';
import { cn } from '../../utils/cn';
import styles from './TicketRow.module.css';

const INTERACTIVE_SELECTOR =
  'button, a[href], input, select, textarea, [role="button"], [role="checkbox"]';

export type TicketPerson = Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>;

export type TicketQa = Readonly<{
  passed: number;
  total: number;
  failed: number;
}>;

export interface TicketRowProps extends Omit<
  HTMLAttributes<HTMLLIElement>,
  'title'
> {
  ticketId: string;
  title: string;
  status: TicketStatus;
  statusLabel: string;
  priority: PriorityLabelProps['priority'];
  engineer: TicketPerson | null;
  reporter: Omit<TicketPerson, 'tint'>;
  onOpen: () => void;
  active?: boolean;
  prCount?: number;
  qa?: TicketQa;
}

export const TicketRow = forwardRef<HTMLLIElement, TicketRowProps>(
  (
    {
      ticketId,
      title,
      status,
      statusLabel,
      priority,
      engineer,
      reporter,
      onOpen,
      active = false,
      prCount = 0,
      qa,
      className,
      ...rest
    },
    ref,
  ) => {
    const done = status === 'done';
    const hasPrs = prCount > 0;
    const hasExtras = hasPrs || qa !== undefined;

    function handleRowClick(e: MouseEvent<HTMLDivElement>) {
      const row = e.currentTarget;
      const interactive =
        e.target instanceof Element
          ? e.target.closest(INTERACTIVE_SELECTOR)
          : null;
      if (interactive && row.contains(interactive)) return;
      const selection = window.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        row.contains(selection.anchorNode)
      )
        return;
      onOpen();
    }

    return (
      <li
        ref={ref}
        className={cn(
          styles.item,
          active && styles.active,
          done && styles.done,
          className,
        )}
        {...rest}
      >
        <div
          role="presentation"
          className={cn(styles.grid, styles.row)}
          onClick={handleRowClick}
        >
          <span className={styles.status}>
            <StatusIcon status={status} label={statusLabel} />
          </span>
          <div className={styles.main}>
            <button
              type="button"
              className={styles.title}
              aria-current={active ? 'true' : undefined}
              onClick={onOpen}
            >
              {title}
            </button>
            <div className={styles.meta}>
              <TicketId className={styles.id}>{ticketId}</TicketId>
              <span className={styles.by}>by {reporter.name}</span>
              {hasExtras && (
                <span className={styles.extras}>
                  {hasPrs && (
                    <span className={styles.metaItem}>
                      <Icon name="call_merge" size="xs" />
                      <span className={styles.metaText}>
                        {prCount === 1 ? '1 PR' : `${prCount} PRs`}
                      </span>
                    </span>
                  )}
                  {qa && (
                    <span className={styles.metaItem}>
                      <ProgressBar
                        value={qa.passed}
                        max={qa.total}
                        tone="warning"
                        aria-label="QA progress"
                        aria-hidden="true"
                      />
                      <span className={styles.metaText}>
                        <span>
                          QA {qa.passed}/{qa.total}
                        </span>
                        {qa.failed > 0 && (
                          <>
                            {' '}
                            <span className={styles.failed}>
                              · {qa.failed} failed
                            </span>
                          </>
                        )}
                      </span>
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
          <span className={styles.priority}>
            <span className={styles.srOnly}>Priority: </span>
            <PriorityLabel priority={priority} appearance="icon-text" />
          </span>
          <span className={cn(styles.person, styles.engineer)}>
            {engineer ? (
              <>
                <Avatar
                  variant="profile"
                  size="sm"
                  initial={engineer.initial}
                  tint={engineer.tint}
                  aria-label={engineer.name}
                  aria-hidden="true"
                  className={styles.avatar}
                />
                <span className={styles.srOnly}>Engineer: </span>
                <span className={styles.name}>{engineer.name}</span>
                {engineer.isYou && <span className={styles.you}>You</span>}
              </>
            ) : (
              <>
                <Avatar
                  variant="empty"
                  size="sm"
                  aria-label="Unassigned"
                  aria-hidden="true"
                  className={styles.avatar}
                />
                <span className={styles.srOnly}>Engineer: </span>
                <span className={cn(styles.name, styles.muted)}>
                  Unassigned
                </span>
              </>
            )}
          </span>
          <span className={cn(styles.person, styles.reporter)}>
            <Avatar
              variant="profile"
              size="sm"
              initial={reporter.initial}
              aria-label={reporter.name}
              aria-hidden="true"
              className={styles.avatar}
            />
            <span className={styles.srOnly}>Reporter: </span>
            <span className={cn(styles.name, styles.muted)}>
              {reporter.name}
            </span>
            {reporter.isYou && <span className={styles.you}>You</span>}
          </span>
        </div>
      </li>
    );
  },
);

TicketRow.displayName = 'TicketRow';
