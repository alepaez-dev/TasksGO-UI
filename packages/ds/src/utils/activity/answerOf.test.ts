import { describe, expect, it } from 'vitest';
import { answerOf } from './answerOf';
import { ALEX, JORDAN, MIKE, ask, reply } from './testFixtures';

const open = ask(ALEX, 0, { id: 'a1', body: 'what TTL?' });

describe('answerOf', () => {
  it('reports no answer while the ask has no replies', () => {
    expect(answerOf(open)).toBeNull();
  });

  it('reports no answer when every reply is an ordinary comment', () => {
    const chatted = {
      ...open,
      replies: [reply(MIKE, 10, { body: '+1 for fan-out' })],
    };
    expect(answerOf(chatted)).toBeNull();
  });

  it('returns the reply that was accepted as the answer', () => {
    const accepted = reply(JORDAN, 20, {
      id: 'r2',
      body: 'fan-out',
      accepted: true,
    });
    const answered = {
      ...open,
      replies: [reply(MIKE, 10, { body: '+1' }), accepted],
    };
    expect(answerOf(answered)).toEqual(accepted);
  });

  it('takes the first accepted reply when more than one is marked', () => {
    const first = reply(JORDAN, 20, { id: 'r2', accepted: true });
    const second = reply(MIKE, 30, { id: 'r3', accepted: true });
    const answered = { ...open, replies: [first, second] };
    expect(answerOf(answered)).toEqual(first);
  });

  it('has no answer for a comment, which cannot be answered', () => {
    expect(answerOf({ ...open, kind: 'comment' } as never)).toBeNull();
  });
});
