import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import { useMergedRef } from '../../hooks/useMergedRef';
import styles from './Popover.module.css';

type PopoverPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

type PopoverLabelProps =
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-label'?: never; 'aria-labelledby': string };

export type PopoverProps = PopoverLabelProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby'> & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    anchorRef: RefObject<HTMLElement | null>;
    placement?: PopoverPlacement;
    manageFocus?: boolean;
    children: ReactNode;
  };

function setPosition(
  popoverEl: HTMLDivElement,
  anchorEl: HTMLElement,
  placement: PopoverPlacement,
) {
  const anchorRect = anchorEl.getBoundingClientRect();
  let top: number;
  let left: number;

  switch (placement) {
    case 'bottom-end':
      top = anchorRect.bottom;
      left = anchorRect.right - popoverEl.offsetWidth;
      break;
    case 'top-start':
      top = anchorRect.top - popoverEl.offsetHeight;
      left = anchorRect.left;
      break;
    case 'top-end':
      top = anchorRect.top - popoverEl.offsetHeight;
      left = anchorRect.right - popoverEl.offsetWidth;
      break;
    case 'bottom-start':
    default:
      top = anchorRect.bottom;
      left = anchorRect.left;
      break;
  }

  popoverEl.style.top = `${Math.round(top)}px`;
  popoverEl.style.left = `${Math.round(left)}px`;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      open,
      onOpenChange,
      anchorRef,
      placement = 'bottom-start',
      manageFocus = true,
      children,
      className,
      ...rest
    },
    ref,
  ) => {
    const innerRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(innerRef, ref);

    useLayoutEffect(() => {
      if (!open) return;
      const popoverEl = innerRef.current;
      const anchorEl = anchorRef.current;
      if (!popoverEl || !anchorEl) return;
      setPosition(popoverEl, anchorEl, placement);
    }, [open, anchorRef, placement]);

    useEffect(() => {
      if (!open) return;
      const reposition = () => {
        const popoverEl = innerRef.current;
        const anchorEl = anchorRef.current;
        if (!popoverEl || !anchorEl) return;
        setPosition(popoverEl, anchorEl, placement);
      };
      window.addEventListener('scroll', reposition, true);
      window.addEventListener('resize', reposition);
      return () => {
        window.removeEventListener('scroll', reposition, true);
        window.removeEventListener('resize', reposition);
      };
    }, [open, anchorRef, placement]);

    useEffect(() => {
      if (!open) return;
      // Handles Escape from outside the popover and outside open modals in the capture phase, and marks it handled.
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        const target = event.target;
        const fromPopover =
          target instanceof Node && innerRef.current?.contains(target);
        const fromOpenModal =
          target instanceof Element &&
          target.closest('[data-ds-overlay="open"]') !== null;
        if (fromPopover || fromOpenModal) return;
        event.preventDefault();
        onOpenChange(false);
      };
      document.addEventListener('keydown', onKeyDown, true);
      return () => document.removeEventListener('keydown', onKeyDown, true);
    }, [open, onOpenChange]);

    useEffect(() => {
      if (!open) return;
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node;
        const popoverEl = innerRef.current;
        const anchorEl = anchorRef.current;
        if (popoverEl?.contains(target)) return;
        if (anchorEl?.contains(target)) return;
        onOpenChange(false);
      };
      document.addEventListener('pointerdown', onPointerDown);
      return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open, anchorRef, onOpenChange]);

    useEffect(() => {
      if (!open || !manageFocus) return;
      const popoverEl = innerRef.current;
      const previouslyFocused = document.activeElement as HTMLElement | null;
      popoverEl?.focus();
      return () => {
        // Return focus to the previously focused element on close (typically the anchor).
        previouslyFocused?.focus();
      };
    }, [open, manageFocus]);

    if (!open) return null;
    if (typeof document === 'undefined') return null;

    function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onOpenChange(false);
    }

    return createPortal(
      <div role="presentation" onKeyDown={handleKeyDown}>
        <div
          ref={mergedRef}
          role="dialog"
          tabIndex={-1}
          className={cn(styles.popover, className)}
          {...rest}
        >
          {children}
        </div>
      </div>,
      document.body,
    );
  },
);

Popover.displayName = 'Popover';
