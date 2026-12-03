import type { MatchRange } from './matchRanges';

const MENTION = /(^|[^\p{L}\p{N}_@])(@([\p{L}\p{N}_-]+))/gu;

function trimTrailingSeparators(handle: string): string {
  let end = handle.length;
  while (end > 0 && (handle[end - 1] === '-' || handle[end - 1] === '_')) {
    end -= 1;
  }
  return handle.slice(0, end);
}

export function mentionRanges(
  text: string,
  handles: readonly string[],
): MatchRange[] {
  if (handles.length === 0) return [];
  const known = new Set(handles.map((handle) => handle.toLowerCase()));
  const ranges: MatchRange[] = [];
  for (const match of text.matchAll(MENTION)) {
    const [, lead, , handle] = match;
    const name = known.has(handle.toLowerCase())
      ? handle
      : trimTrailingSeparators(handle);
    if (!known.has(name.toLowerCase())) continue;
    const start = match.index + lead.length;
    ranges.push({ start, end: start + 1 + name.length });
  }
  return ranges;
}
