import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import styles from './BoardCell.module.css';

export type BoardCellTone = 'default' | 'blocked';

export interface BoardCellProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onClick' | 'role' | 'aria-label' | 'aria-labelledby'
> {
  label: string;
  count: number;
  tone?: BoardCellTone;
  collapsed?: boolean;
  collapsedCaption?: string;
  onExpand?: () => void;
  footer?: ReactNode;
  children?: ReactNode;
}

export const BoardCell = forwardRef<HTMLDivElement, BoardCellProps>(
  (
    {
      label,
      count,
      tone = 'default',
      collapsed = false,
      collapsedCaption,
      onExpand,
      footer,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    if (collapsed) {
      return (
        <div
          ref={ref}
          className={cn(
            styles.cell,
            styles.collapsed,
            onExpand && styles.expandable,
            className,
          )}
          {...rest}
          role="presentation"
          aria-label={undefined}
          aria-labelledby={undefined}
          onClick={onExpand}
        >
          <span className={styles.count}>
            <span className={styles.srOnly}>{label}: </span>
            {count}
          </span>
          {collapsedCaption && (
            <span className={styles.vertical} aria-hidden="true">
              {collapsedCaption}
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(styles.cell, styles[tone], className)}
        {...rest}
        aria-label={undefined}
        aria-labelledby={undefined}
      >
        {count > 0 && (
          <ul className={styles.list} aria-label={label}>
            {children}
          </ul>
        )}
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    );
  },
);

BoardCell.displayName = 'BoardCell';
