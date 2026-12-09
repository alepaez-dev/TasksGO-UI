import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Icon } from '../Icon';
import { StatusIcon, type TicketStatus } from '../StatusIcon';
import { cn } from '../../utils/cn';
import styles from './BoardColumnHeader.module.css';

export interface BoardColumnHeaderProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  status: TicketStatus;
  label: string;
  count: number;
  collapsed?: boolean;
}

export const BoardColumnHeader = forwardRef<
  HTMLButtonElement,
  BoardColumnHeaderProps
>(({ status, label, count, collapsed = false, className, ...rest }, ref) => (
  <button
    ref={ref}
    className={cn(styles.header, collapsed && styles.collapsed, className)}
    {...rest}
    type="button"
    aria-expanded={!collapsed}
  >
    <StatusIcon
      status={status}
      label={label}
      aria-hidden="true"
      className={styles.icon}
    />
    <span className={collapsed ? styles.srOnly : styles.label}>{label}</span>{' '}
    <span className={collapsed ? styles.srOnly : styles.count}>{count}</span>
    {!collapsed && (
      <Icon name="chevron_left" size="xs" className={styles.chevron} />
    )}
  </button>
));

BoardColumnHeader.displayName = 'BoardColumnHeader';
