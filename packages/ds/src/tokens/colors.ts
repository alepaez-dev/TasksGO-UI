const accent = {
  primary: '#4f6f8f',
  secondary: '#5e778f',
  warm: '#d6c583',
  subtle: '#d9d1b2',
  warmText: '#856D4A',
  warmSurface: '#faf8f0',
} as const;

const text = {
  primary: '#1a1a1a',
  secondary: '#636363',
  disabled: '#a3a3a3',
  inverse: '#ffffff',
} as const;

const highlight = {
  background: '#ebdad2',
  text: text.primary,
} as const;

const border = {
  default: '#f0f0f0',
  medium: '#dcdcdc',
  strong: '#c8c8c8',
} as const;

const surface = {
  primary: '#FFFFFF',
  secondary: '#F8F9FA',
  muted: '#e5e7eb',
  hover: '#eff1f3',
} as const;

const scrollbar = {
  track: 'transparent',
  thumb: '#e5e5e5',
} as const;

const status = {
  critical: '#dc2626',
  high: '#b45309',
  medium: '#7560c2',
  low: '#737373',
  info: '#2563eb',
  active: '#22c55e',
  success: '#15803d',
  criticalText: '#b91c1c',
} as const;

const badgeTodoBg = '#f3f4f6';

const focus = {
  ring: 'rgba(79, 111, 143, 0.2)',
} as const;

export const colors = {
  accent,

  surface,

  text,

  border,

  focus,

  status,

  highlight,

  segmentedControl: {
    chipSelectedBackground: text.primary,
    chipSelectedText: surface.primary,
    chipSelectedCount: 'rgba(255, 255, 255, 0.6)',
  },
  activityThread: {
    openText: status.high,
    openBackground: 'rgba(180, 83, 9, 0.07)',
  },
  timelineEvent: {
    pinHoverBackground: 'rgba(180, 83, 9, 0.06)',
  },
  activityPanel: {
    bannerBackground: '#fdf6ec',
    bannerBorder: 'rgba(180, 83, 9, 0.22)',
  },
  activityComposer: {
    askTabBackground: 'rgba(180, 83, 9, 0.09)',
    attachActiveBackground: 'rgba(79, 111, 143, 0.08)',
    askSubmitHoverBackground: '#92400e',
  },
  commentCard: {
    askBackground: 'rgba(180, 83, 9, 0.04)',
    askBorder: 'rgba(180, 83, 9, 0.24)',
    askChipBackground: 'rgba(180, 83, 9, 0.10)',
    answeredBackground: 'rgba(34, 197, 94, 0.04)',
    answeredBorder: 'rgba(34, 197, 94, 0.28)',
    answeredChipBackground: 'rgba(34, 197, 94, 0.10)',
  },
  badge: {
    progress: {
      background: '#eff6ff',
      text: status.info,
      border: '#dbeafe',
    },
    todo: {
      background: badgeTodoBg,
      text: '#4b5563',
      border: '#e5e7eb',
    },
    done: {
      background: '#f9fafb',
      text: '#6b7280',
      border: badgeTodoBg,
    },
    high: {
      background: '#fff7ed',
      text: status.high,
      border: '#fed7aa',
    },
    critical: {
      background: '#fef2f2',
      text: status.criticalText,
      border: '#fecaca',
    },
    success: {
      background: '#f0fdf4',
      text: status.success,
      border: '#bbf7d0',
    },
    waived: {
      background: '#fffbeb',
      text: status.high,
      border: '#fde68a',
    },
    default: {
      background: 'transparent',
      text: text.secondary,
      border: border.default,
    },
    reference: {
      background: border.default,
      text: text.secondary,
      border: 'transparent',
    },
    previous: {
      background: surface.secondary,
      text: text.secondary,
      border: border.default,
    },
  },

  nav: {
    activeBg: surface.primary,
    activeText: text.primary,
    defaultText: text.secondary,
    hoverBg: surface.hover,
  },

  avatar: {
    background: text.primary,
    text: surface.primary,
    profileBackground: surface.muted,
    profileText: text.primary,
    profileBorder: border.default,
    tintTextLight: surface.primary,
    tintTextDark: text.primary,
  },
  avatarTone: {
    profile: {
      sage: '#7D9B84',
      tan: '#C38E70',
      steel: '#6C89A8',
      plum: '#887DA9',
    },
    project: {
      ocean: accent.primary,
      slate: accent.secondary,
      warm: accent.warmText,
      bronze: '#8B6F4E',
      violet: '#7B6B8E',
      indigo: '#6A5E8B',
      mauve: '#8B5E6A',
      denim: '#5A6B8E',
      orchid: '#8E5A7B',
      steelDark: '#5A7B8C',
      moss: '#5E7D4F',
      clay: '#BC5643',
      fern: '#567E60',
      sand: '#847354',
      teal: '#507E6D',
    },
  },

  checkbox: {
    border: '#d1d5db',
    borderSubtle: '#d9dce0',
    active: accent.primary,
    focusRing: focus.ring,
    completed: text.disabled,
  },

  ticketId: {
    text: '#374151',
    border: border.default,
    background: 'transparent',
  },

  button: {
    primaryBg: text.primary,
    primaryText: surface.primary,
    primaryHoverBg: '#333333',
    secondaryText: accent.primary,
    secondaryBorder: accent.primary,
    secondaryHoverBg: surface.hover,
    ghostText: text.primary,
    ghostHoverBg: surface.hover,
    aiBg: '#faf5ff',
    aiText: '#9333ea',
    aiBorder: '#f3e8ff',
    aiHoverBg: '#f3e8ff',
  },

  scrollbar,

  header: {
    background: 'rgba(255, 255, 255, 0.8)',
  },

  completedRow: {
    title: '#6b7280',
  },

  refLabel: {
    attachment: text.secondary,
    doc: accent.warmText,
    general: text.secondary,
  },

  searchInput: {
    border: border.default,
    hoverBorder: text.disabled,
    focusBorder: accent.primary,
    icon: text.secondary,
    placeholder: text.disabled,
    clearText: text.secondary,
  },

  searchPalette: {
    groupHeader: text.secondary,
    refTask: accent.primary,
    refTicket: status.info,
    refDoc: accent.warmText,
    mobileResultBorder: '#f3f4f6',
  },

  breadcrumb: {
    text: text.secondary,
    separator: text.disabled,
    activeText: text.primary,
  },

  taskSection: {
    chevron: text.secondary,
  },

  sidebar: {
    background: surface.secondary,
    border: border.default,
  },

  floatingSearch: {
    background: 'rgba(255, 255, 255, 0.9)',
    border: border.default,
  },

  floatingActionBar: {
    background: 'rgba(255, 255, 255, 0.9)',
    border: border.default,
  },

  overlay: {
    backdrop: 'rgba(0, 0, 0, 0.5)',
  },

  taskDrawer: {
    footerBg: 'rgba(248, 249, 250, 0.3)',
  },

  tabs: {
    activeBorder: status.info,
  },
} as const;

export type ColorGroup = keyof typeof colors;
