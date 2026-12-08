import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useActivityThreads } from './useActivityThreads';
import {
  ALEX,
  JORDAN,
  MIKE,
  ask,
  comment,
  reply,
} from '../../../utils/activity/testFixtures';
import type { ActivityItem } from '../../../utils/activity';

const answered = ask(ALEX, 0, {
  id: 'a1',
  replies: [
    reply(MIKE, 10, { id: 'r1', body: '+1' }),
    reply(JORDAN, 20, { id: 'r2', body: 'fan-out', accepted: true }),
  ],
});
const open = ask(MIKE, 30, { id: 'a2', replies: [] });
const chat = comment(JORDAN, 40, { id: 'c1' });

const items: readonly ActivityItem[] = [answered, open, chat];
const setup = () => renderHook(() => useActivityThreads({ items }));

describe('useActivityThreads', () => {
  it('starts from the replies the item came with', () => {
    const { result } = setup();
    expect(result.current.repliesOf('a1').map((r) => r.id)).toEqual([
      'r1',
      'r2',
    ]);
    expect(result.current.repliesOf('a2')).toEqual([]);
  });

  it('adds a reply to the end of the thread', () => {
    const { result } = setup();
    act(() =>
      result.current.addReply('a2', {
        id: 'new',
        at: '2026-01-14T12:00:00.000Z',
        actor: JORDAN,
        body: 'about 60s',
        attachments: [],
      }),
    );
    expect(result.current.repliesOf('a2').map((r) => r.id)).toEqual(['new']);
  });

  it('marks a posted answer as the accepted reply', () => {
    const { result } = setup();
    act(() =>
      result.current.addReply(
        'a2',
        {
          id: 'new',
          at: '2026-01-14T12:00:00.000Z',
          actor: JORDAN,
          body: '60s',
          attachments: [],
        },
        { accepted: true },
      ),
    );
    expect(result.current.repliesOf('a2')[0].accepted).toBe(true);
  });

  it('accepts only one reply at a time', () => {
    const { result } = setup();
    act(() =>
      result.current.addReply(
        'a1',
        {
          id: 'r3',
          at: '2026-01-14T12:00:00.000Z',
          actor: MIKE,
          body: 'no',
          attachments: [],
        },
        { accepted: true },
      ),
    );
    const accepted = result.current.repliesOf('a1').filter((r) => r.accepted);
    expect(accepted.map((r) => r.id)).toEqual(['r3']);
  });

  it('re-opening an ask clears its accepted reply but keeps the replies', () => {
    const { result } = setup();
    act(() => result.current.reopenAsk('a1'));
    expect(result.current.repliesOf('a1').map((r) => r.id)).toEqual([
      'r1',
      'r2',
    ]);
    expect(result.current.repliesOf('a1').some((r) => r.accepted)).toBe(false);
  });

  it('keeps each thread separate', () => {
    const { result } = setup();
    act(() =>
      result.current.addReply('a2', {
        id: 'new',
        at: '2026-01-14T12:00:00.000Z',
        actor: JORDAN,
        body: 'x',
        attachments: [],
      }),
    );
    expect(result.current.repliesOf('a1')).toHaveLength(2);
    expect(result.current.repliesOf('c1')).toEqual([]);
  });
});
