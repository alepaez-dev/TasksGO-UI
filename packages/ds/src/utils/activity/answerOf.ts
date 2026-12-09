import type { ActivityItem, ActivityReply } from './types';

export function answerOf(item: ActivityItem): ActivityReply | null {
  if (item.kind !== 'ask') return null;
  return item.replies.find((reply) => reply.accepted) ?? null;
}
