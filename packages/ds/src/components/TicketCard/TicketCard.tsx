import { forwardRef, type HTMLAttributes, type MouseEvent } from 'react';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { PriorityLabel, type PriorityLabelProps } from '../PriorityLabel';
import { ProgressBar } from '../ProgressBar';
import type { TicketStatus } from '../StatusIcon';
import { TicketId } from '../TicketId';
import type { TicketPerson, TicketQa } from '../../types/ticket';
import { cn } from '../../utils/cn';
import { isOpeningClick } from '../../utils/isOpeningClick';
import styles from './TicketCard.module.css';

export interface TicketCardProps extends Omit<
  HTMLAttributes<HTMLLIElement>,
  'title'
> {
  ticketId: string;
  title: string;
  status: TicketStatus;
  priority: PriorityLabelProps['priority'];
  engineer: TicketPerson | null;
  onOpen: () => void;
  active?: boolean;
  prCount?: number;
  qa?: TicketQa;
}

export const TicketCard = forwardRef<HTMLLIElement, TicketCardProps>(
  (
    {
      ticketId,
      title,
      status,
      priority,
      engineer,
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
    const showsPriorityText = priority === 'critical' || priority === 'high';

    function handleCardClick(e: MouseEvent<HTMLDivElement>) {
      if (isOpeningClick(e.currentTarget, e.target, window.getSelection()))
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
          className={styles.card}
          onClick={handleCardClick}
        >
          <button
            type="button"
            className={styles.title}
            aria-current={active ? 'true' : undefined}
            onClick={onOpen}
          >
            <span className={styles.titleText}>{title}</span>
          </button>
          <div className={styles.meta}>
            <span className={styles.start}>
              <TicketId className={styles.id}>{ticketId}</TicketId>
              {qa && (
                <span className={styles.fact}>
                  <ProgressBar
                    value={qa.passed}
                    max={qa.total}
                    tone="warning"
                    aria-label="QA progress"
                    aria-hidden="true"
                  />
                  <span>
                    <span className={styles.srOnly}>QA </span>
                    {qa.passed}/{qa.total}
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
              )}
              {prCount > 0 && (
                <span className={styles.fact}>
                  <Icon name="call_merge" size="xs" />
                  <span>
                    <span className={styles.srOnly}>Pull requests: </span>
                    {prCount}
                  </span>
                </span>
              )}
            </span>
            <span className={styles.end}>
              <span className={styles.priority}>
                <span className={styles.srOnly}>Priority: </span>
                <PriorityLabel
                  priority={priority}
                  appearance={showsPriorityText ? 'icon-text' : 'icon'}
                />
              </span>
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
                  <span className={styles.srOnly}>
                    Engineer: {engineer.name}
                  </span>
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
                  <span className={styles.srOnly}>Engineer: Unassigned</span>
                </>
              )}
            </span>
          </div>
        </div>
      </li>
    );
  },
);

TicketCard.displayName = 'TicketCard';
