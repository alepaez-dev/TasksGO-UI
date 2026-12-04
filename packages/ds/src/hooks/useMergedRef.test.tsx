import { useRef, type ForwardedRef } from 'react';
import { render, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useMergedRef } from './useMergedRef';

function Box({ forwarded }: { forwarded: ForwardedRef<HTMLDivElement> }) {
  const internal = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(internal, forwarded);
  return <div ref={ref} />;
}

describe('useMergedRef', () => {
  it('sets the internal ref and calls a forwarded callback ref', () => {
    const internal = { current: null as HTMLDivElement | null };
    const forwarded = vi.fn();
    const { result } = renderHook(() => useMergedRef(internal, forwarded));
    const node = document.createElement('div');
    result.current(node);
    expect(internal.current).toBe(node);
    expect(forwarded).toHaveBeenCalledWith(node);
  });

  it('sets a forwarded object ref', () => {
    const internal = { current: null as HTMLDivElement | null };
    const forwarded = { current: null as HTMLDivElement | null };
    const { result } = renderHook(() => useMergedRef(internal, forwarded));
    const node = document.createElement('div');
    result.current(node);
    expect(forwarded.current).toBe(node);
  });

  it('sets only the internal ref when nothing is forwarded', () => {
    const internal = { current: null as HTMLDivElement | null };
    const { result } = renderHook(() => useMergedRef(internal, null));
    const node = document.createElement('div');
    result.current(node);
    expect(internal.current).toBe(node);
  });

  it('runs the cleanup a forwarded ref returns instead of calling it with null', () => {
    const cleanup = vi.fn();
    const forwarded = vi.fn((el: HTMLDivElement | null) =>
      el ? cleanup : undefined,
    );
    const { unmount } = render(<Box forwarded={forwarded} />);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(forwarded).not.toHaveBeenCalledWith(null);
  });

  it('calls an old-style forwarded callback with null on unmount', () => {
    const forwarded = vi.fn();
    const { unmount } = render(<Box forwarded={forwarded} />);
    unmount();
    expect(forwarded).toHaveBeenLastCalledWith(null);
  });

  it('clears a forwarded object ref on unmount', () => {
    const forwarded = { current: null as HTMLDivElement | null };
    const { unmount } = render(<Box forwarded={forwarded} />);
    expect(forwarded.current).not.toBeNull();
    unmount();
    expect(forwarded.current).toBeNull();
  });

  it('clears the internal ref when React detaches it', () => {
    const internal = { current: null as HTMLDivElement | null };
    const { result } = renderHook(() => useMergedRef(internal, null));
    const detach = result.current(document.createElement('div'));
    if (typeof detach === 'function') detach();
    expect(internal.current).toBeNull();
  });

  it('does not re-attach the forwarded ref when the component re-renders', () => {
    const forwarded = vi.fn();
    const { rerender } = render(<Box forwarded={forwarded} />);
    rerender(<Box forwarded={forwarded} />);
    expect(forwarded).toHaveBeenCalledTimes(1);
  });
});
