import {
  useCallback,
  type ForwardedRef,
  type RefCallback,
  type RefObject,
} from 'react';

export function useMergedRef<T>(
  internalRef: RefObject<T | null>,
  forwardedRef: ForwardedRef<T>,
): RefCallback<T> {
  return useCallback(
    (node: T | null) => {
      internalRef.current = node;
      const forwardedCleanup: unknown =
        typeof forwardedRef === 'function' ? forwardedRef(node) : undefined;
      if (forwardedRef && typeof forwardedRef !== 'function') {
        Object.assign(forwardedRef, { current: node });
      }
      return () => {
        internalRef.current = null;
        if (typeof forwardedCleanup === 'function') forwardedCleanup();
        else if (typeof forwardedRef === 'function') forwardedRef(null);
        else if (forwardedRef) Object.assign(forwardedRef, { current: null });
      };
    },
    [internalRef, forwardedRef],
  );
}
