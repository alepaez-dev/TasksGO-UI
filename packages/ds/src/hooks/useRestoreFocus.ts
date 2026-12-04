import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

export function useRestoreFocus(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  returnFocusTo?: () => HTMLElement | null,
): void {
  const previouslyFocusedRef = useRef<Element | null>(null);
  const returnFocusToRef = useRef(returnFocusTo);
  useEffect(() => {
    returnFocusToRef.current = returnFocusTo;
  });

  useLayoutEffect(() => {
    if (active) previouslyFocusedRef.current = document.activeElement;
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;

    return () => {
      const current = document.activeElement;
      const focusWasLost = current === null || current === document.body;
      if (!focusWasLost && !container?.contains(current)) return;

      const previouslyFocused = previouslyFocusedRef.current;
      const fallback =
        previouslyFocused instanceof HTMLElement &&
        previouslyFocused !== document.body &&
        previouslyFocused.isConnected
          ? previouslyFocused
          : null;
      const preferred = returnFocusToRef.current?.();
      const target = preferred?.isConnected ? preferred : fallback;
      target?.focus({ preventScroll: true });
    };
  }, [active, containerRef]);
}
