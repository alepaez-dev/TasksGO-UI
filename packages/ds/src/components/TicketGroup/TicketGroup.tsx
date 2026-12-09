import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { cn } from '../../utils/cn';
import styles from './TicketGroup.module.css';

const HEADING_TAG = { 2: 'h2', 3: 'h3', 4: 'h4' } as const;

type TicketGroupHeadingLevel = keyof typeof HEADING_TAG;

export interface TicketGroupProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'title'
> {
  title: string;
  count: number;
  headingLevel?: TicketGroupHeadingLevel;
  icon?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  emptyState?: ReactNode;
  children?: ReactNode;
}

export const TicketGroup = forwardRef<HTMLElement, TicketGroupProps>(
  (
    {
      title,
      count,
      headingLevel = 2,
      icon,
      action,
      footer,
      emptyState,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const titleId = useId();
    const Heading = HEADING_TAG[headingLevel] ?? 'h2';
    const hasRows = count > 0;

    return (
      <section
        ref={ref}
        className={cn(styles.group, className)}
        {...rest}
        aria-labelledby={titleId}
      >
        <div className={styles.header}>
          {icon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          <Heading id={titleId} className={styles.title}>
            {title}
          </Heading>
          <Badge variant="count">{count}</Badge>
          {action && <div className={styles.action}>{action}</div>}
        </div>
        {hasRows ? (
          <ul className={styles.rows}>{children}</ul>
        ) : (
          emptyState && <div className={styles.inset}>{emptyState}</div>
        )}
        {footer && <div className={styles.inset}>{footer}</div>}
      </section>
    );
  },
);

TicketGroup.displayName = 'TicketGroup';
