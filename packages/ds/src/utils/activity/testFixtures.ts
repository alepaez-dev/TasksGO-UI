import type {
  ActivityActor,
  ActivityAsk,
  ActivityComment,
  ActivityEvent,
  ActivityReply,
} from './types';

export const JORDAN: ActivityActor = {
  id: 'jd',
  name: 'Jordan D.',
  initial: 'JD',
  kind: 'human',
  tint: '#4F6F8F',
};

export const ALEX: ActivityActor = {
  id: 'am',
  name: 'Alex M.',
  initial: 'AM',
  kind: 'human',
  tint: '#856D4A',
};

export const MIKE: ActivityActor = {
  id: 'mr',
  name: 'Mike R.',
  initial: 'MR',
  kind: 'human',
  tint: '#7560C2',
};

export const CI: ActivityActor = {
  id: 'ci',
  name: 'CI',
  initial: 'C',
  kind: 'system',
};

export const DEPLOY: ActivityActor = {
  id: 'deploy',
  name: 'Deploy Bot',
  initial: 'D',
  kind: 'system',
};

export const FIXTURE_BASE = Date.parse('2026-01-14T12:00:00.000Z');

export function at(minutes: number): string {
  return new Date(FIXTURE_BASE + minutes * 60_000).toISOString();
}

export function event(
  actor: ActivityActor,
  minutes: number,
  overrides: Partial<ActivityEvent> = {},
): ActivityEvent {
  return {
    kind: 'event',
    id: `${actor.id}-${minutes}`,
    at: at(minutes),
    actor,
    icon: 'schedule',
    summary: 'changed status',
    field: 'status',
    refs: [],
    ...overrides,
  };
}

export function comment(
  actor: ActivityActor,
  minutes: number,
  overrides: Partial<ActivityComment> = {},
): ActivityComment {
  return {
    kind: 'comment',
    id: `c-${actor.id}-${minutes}`,
    at: at(minutes),
    actor,
    body: 'hello',
    reactions: [],
    replies: [],
    attachments: [],
    ...overrides,
  };
}

export function ask(
  actor: ActivityActor,
  minutes: number,
  overrides: Partial<ActivityAsk> = {},
): ActivityAsk {
  return {
    kind: 'ask',
    id: `a-${actor.id}-${minutes}`,
    at: at(minutes),
    actor,
    body: 'what TTL?',
    reactions: [],
    replies: [],
    attachments: [],
    ...overrides,
  };
}

export function reply(
  actor: ActivityActor,
  minutes: number,
  overrides: Partial<ActivityReply> = {},
): ActivityReply {
  return {
    id: `r-${actor.id}-${minutes}`,
    at: at(minutes),
    actor,
    body: 'sounds good',
    accepted: false,
    attachments: [],
    ...overrides,
  };
}
