import { forwardRef, type HTMLAttributes } from 'react';
import { Avatar } from '../Avatar';
import type { TicketPerson } from '../../types/ticket';
import { cn } from '../../utils/cn';
import styles from './BoardLaneHeader.module.css';

const HEADING_TAG = { 2: 'h2', 3: 'h3', 4: 'h4' } as const;

type BoardLaneHeadingLevel = keyof typeof HEADING_TAG;

export interface BoardLaneHeaderProps extends HTMLAttributes<HTMLDivElement> {
  person: TicketPerson | null;
  count: number;
  headingLevel?: BoardLaneHeadingLevel;
}

export const BoardLaneHeader = forwardRef<HTMLDivElement, BoardLaneHeaderProps>(
  ({ person, count, headingLevel = 2, className, ...rest }, ref) => {
    const Heading = HEADING_TAG[headingLevel] ?? 'h2';

    return (
      <div ref={ref} className={cn(styles.lane, className)} {...rest}>
        {person ? (
          <Avatar
            variant="profile"
            size="sm"
            initial={person.initial}
            tint={person.tint}
            aria-label={person.name}
            aria-hidden="true"
            className={styles.avatar}
          />
        ) : (
          <Avatar
            variant="empty"
            size="sm"
            aria-label="Unassigned"
            aria-hidden="true"
            className={styles.avatar}
          />
        )}
        <Heading className={styles.name}>
          {person ? person.name : 'Unassigned'}
        </Heading>
        {person?.isYou && <span className={styles.you}>You</span>}
        <span className={styles.count}>{count}</span>
      </div>
    );
  },
);

BoardLaneHeader.displayName = 'BoardLaneHeader';
