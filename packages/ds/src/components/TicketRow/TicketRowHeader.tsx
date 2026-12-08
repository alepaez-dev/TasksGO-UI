import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import styles from './TicketRow.module.css';

export type TicketRowHeaderProps = HTMLAttributes<HTMLDivElement>;

export const TicketRowHeader = forwardRef<HTMLDivElement, TicketRowHeaderProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.headerRoot, className)} {...rest}>
      <div className={cn(styles.grid, styles.captions)} aria-hidden="true">
        <span className={styles.main}>Ticket</span>
        <span className={styles.priority}>Priority</span>
        <span className={styles.engineer}>Engineer</span>
        <span className={styles.reporter}>Reporter</span>
      </div>
    </div>
  ),
);

TicketRowHeader.displayName = 'TicketRowHeader';
