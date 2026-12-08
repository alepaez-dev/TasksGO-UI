import { describe, it, expect } from 'vitest';
import { groupLeadingAt } from './groupLeadingAt';
import { groupItems } from './groupItems';
import { JORDAN, event } from './testFixtures';
import type { ActivityGroup } from './types';

const groupOf = (minutes: readonly number[]): ActivityGroup => {
  const nodes = groupItems(
    minutes.map((m, index) => event(JORDAN, m, { id: `e${index}` })),
  );
  const group = nodes[0];
  if (group.type !== 'group') throw new Error('expected a group');
  return group;
};

describe('groupLeadingAt', () => {
  it('reports the time of the row the group leads with', () => {
    const group = groupOf([0, 5, 9]);
    expect(groupLeadingAt(group)).toBe(group.items[0].at);
  });

  it('follows the feed order rather than always the earliest', () => {
    const oldestFirst = groupOf([0, 5, 9]);
    const newestFirst = groupOf([9, 5, 0]);
    expect(groupLeadingAt(oldestFirst)).not.toBe(groupLeadingAt(newestFirst));
  });
});
