import { useCallback, useMemo, useState } from 'react';
import type { ActivityItem, ActivityReply } from '../../../utils/activity';

export interface UseActivityThreadsOptions {
  items: readonly ActivityItem[];
}

export interface AddReplyOptions {
  accepted?: boolean;
}

export interface UseActivityThreads {
  repliesOf: (itemId: string) => readonly ActivityReply[];
  addReply: (
    itemId: string,
    reply: Omit<ActivityReply, 'accepted'>,
    options?: AddReplyOptions,
  ) => void;
  reopenAsk: (itemId: string) => void;
}

export function useActivityThreads({
  items,
}: UseActivityThreadsOptions): UseActivityThreads {
  const [overrides, setOverrides] = useState<
    ReadonlyMap<string, readonly ActivityReply[]>
  >(() => new Map());

  const base = useMemo(() => {
    const byId = new Map<string, readonly ActivityReply[]>();
    for (const item of items) {
      if (item.kind === 'comment' || item.kind === 'ask') {
        byId.set(item.id, item.replies);
      }
    }
    return byId;
  }, [items]);

  const repliesOf = useCallback(
    (itemId: string): readonly ActivityReply[] =>
      overrides.get(itemId) ?? base.get(itemId) ?? [],
    [overrides, base],
  );

  const write = useCallback(
    (
      itemId: string,
      change: (current: readonly ActivityReply[]) => readonly ActivityReply[],
    ) => {
      setOverrides((current) => {
        const existing = current.get(itemId) ?? base.get(itemId) ?? [];
        return new Map(current).set(itemId, change(existing));
      });
    },
    [base],
  );

  const addReply = useCallback(
    (
      itemId: string,
      entry: Omit<ActivityReply, 'accepted'>,
      options: AddReplyOptions = {},
    ) => {
      write(itemId, (current) =>
        options.accepted === true
          ? [
              ...current.map((reply) => ({ ...reply, accepted: false })),
              { ...entry, accepted: true },
            ]
          : [...current, { ...entry, accepted: false }],
      );
    },
    [write],
  );

  const reopenAsk = useCallback(
    (itemId: string) => {
      write(itemId, (current) =>
        current.map((reply) => ({ ...reply, accepted: false })),
      );
    },
    [write],
  );

  return { repliesOf, addReply, reopenAsk };
}
