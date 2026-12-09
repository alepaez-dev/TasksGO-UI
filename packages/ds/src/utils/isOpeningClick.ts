const INTERACTIVE_SELECTOR =
  'button, a[href], input, select, textarea, [role="button"], [role="checkbox"]';

export function isOpeningClick(
  container: Element,
  target: EventTarget | null,
  selection: Selection | null,
): boolean {
  const interactive =
    target instanceof Element ? target.closest(INTERACTIVE_SELECTOR) : null;
  if (interactive && container.contains(interactive)) return false;
  if (
    selection &&
    !selection.isCollapsed &&
    container.contains(selection.anchorNode)
  )
    return false;
  return true;
}
