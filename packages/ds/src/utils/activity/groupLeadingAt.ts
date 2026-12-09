import type { ActivityGroup } from './types';

export function groupLeadingAt(group: ActivityGroup): string {
  return group.items[0].at;
}
