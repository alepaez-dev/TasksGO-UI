import { describe, it, expect } from 'vitest';
import { colors } from './colors';

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Avatar initials are 9-13px, so WCAG AA large-text (3:1) never applies.
const AA_NORMAL_TEXT = 4.5;
const NON_TEXT_MIN = 3;

describe('avatarTone palette', () => {
  it('draws profile initials in dark and project initials in white', () => {
    expect(colors.avatar.profileText).toBe(colors.text.primary);
    expect(colors.avatar.text).toBe(colors.surface.primary);
  });

  it.each(Object.entries(colors.avatarTone.profile))(
    'profile tone %s meets AA against the dark initials',
    (_name, tint) => {
      expect(contrast(tint, colors.avatar.profileText)).toBeGreaterThanOrEqual(
        AA_NORMAL_TEXT,
      );
    },
  );

  it.each(Object.entries(colors.avatarTone.project))(
    'project tone %s meets AA against the white initials',
    (_name, tint) => {
      expect(contrast(tint, colors.avatar.text)).toBeGreaterThanOrEqual(
        AA_NORMAL_TEXT,
      );
    },
  );

  it('keeps the two groups disjoint so a tone cannot be used on the wrong variant', () => {
    const profile: string[] = Object.values(colors.avatarTone.profile);
    const project: string[] = Object.values(colors.avatarTone.project);
    expect(profile.filter((tint) => project.includes(tint))).toEqual([]);
  });
});

function blend(rgba: string, over: string): string {
  const [r, g, b, a] = rgba.match(/[\d.]+/g)?.map(Number) ?? [];
  const base = over.replace('#', '');
  return `#${[r, g, b]
    .map((c, i) => {
      const below = parseInt(base.slice(i * 2, i * 2 + 2), 16);
      return Math.round(c * a + below * (1 - a))
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

describe('ticket row text on highlight', () => {
  const openRow = blend(
    colors.ticketRow.activeBackground,
    colors.surface.primary,
  );

  it.each(['critical', 'high', 'medium', 'low', 'doneTitle'] as const)(
    '%s keeps 4.5:1 on the open-row tint and the hover gray',
    (name) => {
      const text = colors.ticketRow.onHighlight[name];
      expect(contrast(text, openRow)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
      expect(contrast(text, colors.surface.secondary)).toBeGreaterThanOrEqual(
        AA_NORMAL_TEXT,
      );
    },
  );
});

describe('avatar empty border', () => {
  it('keeps 3:1 against every surface it sits on', () => {
    for (const surface of [
      colors.surface.primary,
      colors.surface.secondary,
      colors.surface.hover,
    ]) {
      expect(
        contrast(colors.avatar.emptyBorder, surface),
      ).toBeGreaterThanOrEqual(NON_TEXT_MIN);
    }
  });
});

describe('board backgrounds', () => {
  it.each([
    'cellBackground',
    'blockedBackground',
    'collapsedBackground',
    'collapsedHoverBackground',
  ] as const)('%s keeps secondary text at 4.5:1 over the page gray', (name) => {
    const surface = blend(colors.board[name], colors.surface.secondary);
    expect(contrast(colors.text.secondary, surface)).toBeGreaterThanOrEqual(
      AA_NORMAL_TEXT,
    );
  });
});

describe('button quiet text', () => {
  it('keeps 4.5:1 on white and on the page gray', () => {
    for (const surface of [colors.surface.primary, colors.surface.secondary]) {
      expect(contrast(colors.button.quietText, surface)).toBeGreaterThanOrEqual(
        AA_NORMAL_TEXT,
      );
    }
  });
});

describe('statusIcon palette', () => {
  const surfaces = [
    colors.surface.primary,
    colors.surface.secondary,
    colors.surface.hover,
  ];

  it.each(Object.entries(colors.statusIcon))(
    'status icon %s keeps 3:1 against every surface it sits on',
    (_name, tint) => {
      for (const surface of surfaces) {
        expect(contrast(tint, surface)).toBeGreaterThanOrEqual(NON_TEXT_MIN);
      }
    },
  );
});
