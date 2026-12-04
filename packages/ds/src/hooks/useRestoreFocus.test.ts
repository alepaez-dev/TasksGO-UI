import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useRestoreFocus } from './useRestoreFocus';

function appendButton(label: string, parent: HTMLElement): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = label;
  parent.appendChild(button);
  return button;
}

describe('useRestoreFocus', () => {
  let opener: HTMLButtonElement;
  let row: HTMLButtonElement;
  let elsewhere: HTMLButtonElement;
  let container: HTMLDivElement;
  let inside: HTMLButtonElement;

  beforeEach(() => {
    opener = appendButton('Opener', document.body);
    row = appendButton('Row', document.body);
    elsewhere = appendButton('Elsewhere', document.body);
    container = document.createElement('div');
    document.body.appendChild(container);
    inside = appendButton('Inside', container);
    opener.focus();
  });

  afterEach(() => {
    opener.remove();
    row.remove();
    elsewhere.remove();
    container.remove();
  });

  function activate(returnFocusTo?: () => HTMLElement | null) {
    return renderHook(
      ({ active }) =>
        useRestoreFocus({ current: container }, active, returnFocusTo),
      { initialProps: { active: true } },
    );
  }

  it('moves focus to the returnFocusTo target, ahead of the opener', () => {
    const { rerender } = activate(() => row);
    inside.focus();
    rerender({ active: false });
    expect(document.activeElement).toBe(row);
  });

  it('falls back to the element focused before activation', () => {
    const { rerender } = activate();
    inside.focus();
    rerender({ active: false });
    expect(document.activeElement).toBe(opener);
  });

  it('leaves focus alone when it already left the container', () => {
    const { rerender } = activate(() => row);
    elsewhere.focus();
    rerender({ active: false });
    expect(document.activeElement).toBe(elsewhere);
  });

  it('falls back to the opener when the returnFocusTo target has left the page', () => {
    const removed = appendButton('Removed', document.body);
    removed.remove();
    const { rerender } = activate(() => removed);
    inside.focus();
    rerender({ active: false });
    expect(document.activeElement).toBe(opener);
  });

  it('restores focus that had dropped to the page body', () => {
    const { rerender } = activate(() => row);
    inside.focus();
    inside.remove();
    rerender({ active: false });
    expect(document.activeElement).toBe(row);
  });
});
