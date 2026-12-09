import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import styles from './SectionHeader.module.css';

// h1 is reserved for page titles; SectionHeader renders subsection headings
const HEADING_TAG = {
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
} as const;

type HeadingLevel = keyof typeof HEADING_TAG;

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  subtitle?: ReactNode;
  headingLevel?: HeadingLevel;
}

export const SectionHeader = forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ className, children, subtitle, headingLevel = 3, ...rest }, ref) => {
    const Heading = HEADING_TAG[headingLevel] ?? 'h3';
    const hasSubtitle =
      subtitle != null && subtitle !== false && subtitle !== '';
    return (
      <div ref={ref} className={cn(styles.sectionHeader, className)} {...rest}>
        <Heading className={styles.title}>{children}</Heading>
        {hasSubtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
    );
  },
);

SectionHeader.displayName = 'SectionHeader';
