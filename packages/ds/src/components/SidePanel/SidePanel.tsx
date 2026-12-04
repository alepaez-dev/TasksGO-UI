import {
  forwardRef,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../IconButton';
import { useOverlayLifecycle } from '../../hooks/useOverlayLifecycle';
import { useMergedRef } from '../../hooks/useMergedRef';
import { useRestoreFocus } from '../../hooks/useRestoreFocus';
import { cn } from '../../utils/cn';
import styles from './SidePanel.module.css';

const NON_TEXT_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'range',
  'color',
  'file',
  'button',
  'submit',
  'reset',
  'image',
]);

const TEXT_ENTRY_SELECTOR =
  'textarea, [contenteditable]:not([contenteditable="false"])';

function isTextEntry(target: Element): boolean {
  if (target instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has(target.type);
  }
  return target.closest(TEXT_ENTRY_SELECTOR) !== null;
}

type SidePanelLabelProps =
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-label'?: never; 'aria-labelledby': string };

export type SidePanelProps = SidePanelLabelProps &
  Omit<
    HTMLAttributes<HTMLDivElement>,
    'aria-label' | 'aria-labelledby' | 'role' | 'aria-modal'
  > & {
    open: boolean;
    onClose: () => void;
    leading?: ReactNode;
    actions?: ReactNode;
    closeLabel?: string;
    tintPage?: boolean;
    returnFocusTo?: () => HTMLElement | null;
    onOpened?: () => void;
    onClosed?: () => void;
  };

export const SidePanel = forwardRef<HTMLDivElement, SidePanelProps>(
  (
    {
      open,
      onClose,
      leading,
      actions,
      closeLabel = 'Close',
      tintPage = true,
      returnFocusTo,
      onOpened,
      onClosed,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const panelRef = useRef<HTMLDivElement>(null);

    function handleOpened() {
      if (onOpened) {
        onOpened();
        return;
      }
      panelRef.current?.focus({ preventScroll: true });
    }

    const { shouldRender, isVisible, backdropRef } = useOverlayLifecycle({
      open,
      duration: 'slow',
      onOpened: handleOpened,
      onClosed,
    });

    useRestoreFocus(panelRef, open, returnFocusTo);

    const setRefs = useMergedRef(panelRef, ref);

    function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
      const target = e.target;
      if (
        e.key !== 'Escape' ||
        e.defaultPrevented ||
        !(target instanceof Element) ||
        !panelRef.current?.contains(target) ||
        isTextEntry(target)
      ) {
        return;
      }
      e.preventDefault();
      onClose();
    }

    if (typeof document === 'undefined') return null;
    if (!shouldRender) return null;

    return createPortal(
      <div
        ref={backdropRef}
        role="presentation"
        className={cn(
          styles.layer,
          tintPage && styles.tint,
          isVisible && styles.open,
        )}
        onKeyDown={handleKeyDown}
      >
        <div
          {...rest}
          ref={setRefs}
          role="dialog"
          tabIndex={-1}
          className={cn(styles.panel, className)}
        >
          <div className={styles.bar}>
            <div className={styles.leading}>{leading}</div>
            <div className={styles.actions}>
              {actions}
              {actions && (
                <span className={styles.divider} aria-hidden="true" />
              )}
              <IconButton
                icon="close"
                aria-label={closeLabel}
                onClick={onClose}
              />
            </div>
          </div>
          {children}
        </div>
      </div>,
      document.body,
    );
  },
);

SidePanel.displayName = 'SidePanel';
