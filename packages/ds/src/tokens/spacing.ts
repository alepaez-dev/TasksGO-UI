const fabBottomOffset = '24px';

export const spacing = {
  // WCAG 2.2 AA (2.5.8) only requires 24px, and WCAG 2.1 AA — the project's
  // stated bar — has no target-size criterion at all. 44px is the Apple HIG
  // figure, reserved for controls a thumb aims at repeatedly.
  touch: {
    target: '44px',
    // for controls that sit two-to-a-row, where the full target makes the
    // container heavier than the design; still clear of the 24px floor
    compact: '36px',
  },
  layout: {
    sidebarWidth: '288px',
    rightRailWidth: '320px',
    headerHeight: '56px',
    contentMaxWidth: '1024px',
    contentPaddingX: '40px',
    contentPaddingY: '64px',
    sectionGap: '32px',
  },
  row: {
    paddingActive: '16px',
    paddingDone: '12px',
    gapInternal: '24px',
  },
  nav: {
    itemPaddingX: '12px',
    itemPaddingY: '8px',
    itemGap: '12px',
    listGap: '4px',
    smPaddingY: '6px',
    verticalGap: '4px',
    verticalPaddingY: '8px',
  },
  badge: {
    paddingX: '8px',
    paddingY: '2px',
  },
  callout: {
    paddingX: '16px',
    paddingY: '12px',
  },
  ticketId: {
    paddingX: '6px',
    paddingY: '2px',
    minWidth: '3.5em',
  },
  button: {
    smPaddingX: '12px',
    smPaddingY: '6px',
    mdPaddingX: '16px',
    mdPaddingY: '8px',
    gap: '8px',
    groupGap: '12px',
  },
  avatar: {
    size: '28px',
    sizeSm: '20px',
    sizeLg: '36px',
  },
  statusDot: {
    size: '6px',
  },
  stepList: {
    markerSize: '20px',
  },
  checkbox: {
    size: '16px',
  },
  timelineEvent: {
    gutter: '36px',
    contentIndent: '14px',
    rowGap: '18px',
    inlineGap: '7px',
    markerSize: '9px',
    markerOffset: '4px',
    iconOffset: '3px',
  },
  timelineGroup: {
    pillPaddingY: '7px',
    pillPaddingRight: '13px',
    pillPaddingLeft: '9px',
    pillGap: '9px',
    countSize: '20px',
    countPaddingX: '6px',
    itemsGap: '11px',
    itemsOffset: '12px',
  },
  timelineDivider: {
    paddingY: '2px',
    dayRuleGap: '22px',
    gapRuleGap: '10px',
  },
  highlight: {
    paddingX: '2px',
  },
  pinned: {
    ringWidth: '2px',
  },
  commentCard: {
    gutterGap: '14px',
    headGap: '8px',
    chipGap: '5px',
    chipPaddingX: '8px',
    chipPaddingY: '2px',
    actionGap: '2px',
    actionSize: '28px',
    bubbleOffset: '6px',
    bubblePaddingX: '16px',
    bubblePaddingY: '13px',
    askRuleWidth: '3px',
    attachmentsGap: '8px',
    attachmentsOffset: '10px',
    footGap: '4px',
    footOffset: '7px',
    footBtnGap: '6px',
    footBtnHeight: '28px',
    footBtnPaddingX: '9px',
    repliesOffset: '12px',
    repliesIndent: '18px',
    repliesRuleWidth: '2px',
    repliesGap: '14px',
    replyGap: '11px',
    replyBodyOffset: '3px',
  },
  activityComposer: {
    gutterGap: '14px',
    modeGap: '2px',
    modeIconGap: '6px',
    modeHeight: '30px',
    modePaddingX: '11px',
    modesPaddingTop: '8px',
    modesPaddingX: '10px',
    areaMinHeight: '74px',
    areaPaddingTop: '10px',
    areaPaddingX: '14px',
    areaPaddingBottom: '4px',
    footGap: '3px',
    footPaddingY: '8px',
    footPaddingX: '10px',
    attachSize: '30px',
    attachmentsGap: '8px',
    attachmentsPaddingBottom: '12px',
    attachActivePaddingX: '8px',
    attachCountGap: '3px',
    toolbarButtonSize: '28px',
    toolbarIconSize: '16px',
    hintGap: '8px',
  },
  fileChip: {
    barHeight: '2px',
    maxWidth: '220px',
  },
  reactionBar: {
    gap: '5px',
    chipGap: '5px',
    chipHeight: '26px',
    chipPaddingX: '9px',
  },
  checklistRow: {
    badgeSize: '16px',
  },
  scale: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  breadcrumb: {
    gap: '8px',
  },
  searchInput: {
    paddingX: '12px',
    paddingY: '8px',
    iconGap: '8px',
  },
  searchPalette: {
    mobileGroupPaddingX: '24px',
    mobileGroupPaddingY: '8px',
    mobileResultPaddingX: '24px',
    mobileResultPaddingY: '12px',
    mobileIconSize: '18px',
  },
  taskSection: {
    headerGap: '8px',
    contentPaddingTop: '12px',
  },
  dropdown: {
    inset: '6px',
    optionPaddingY: '12px',
    endWidth: '320px',
  },
  header: {
    gap: '48px',
    searchMaxWidth: '320px',
  },
  sidebar: {
    paddingX: '16px',
    paddingY: '24px',
    sectionGap: '24px',
  },
  floatingSearch: {
    maxWidth: '448px',
    height: '48px',
    paddingX: '16px',
    bottomOffset: '32px',
  },
  floatingActionBar: {
    height: '48px',
    paddingX: '16px',
    bottomOffset: '32px',
  },
  iconButton: {
    smSize: '24px',
    mdSize: '32px',
  },
  drawer: {
    closeButtonInsetTop: '3px',
    closeButtonInsetRight: '3px',
    width: '480px',
  },
  taskDrawer: {
    paddingX: '32px',
    paddingY: '24px',
    bodyPaddingY: '32px',
    bodyGap: '24px',
    fieldGap: '8px',
    sectionMarginTop: '16px',
    textareaMinHeight: '120px',
    textareaLineHeight: '1.6',
  },
  fab: {
    size: '48px',
    rightOffset: '24px',
    bottomOffset: fabBottomOffset,
    extendedPaddingX: '20px',
    extendedGap: '8px',
    bottomOffsetAboveTabBar: `calc(var(--ds-space-bottom-tab-bar-height) + env(safe-area-inset-bottom) + ${fabBottomOffset})`,
  },
  bottomTabBar: {
    height: '64px',
  },
  // The mobile ticket tab bar. Must be at least the tabs' own rendered height
  // (~34.8px at size="sm"); below that they overflow the bar, and no test
  // catches it. Also feeds --ds-scratchpad-toolbar-offset, so the Dev toolbar
  // sticks flush beneath it.
  ticketTabsBar: {
    height: '35px',
  },
  bottomSheet: {
    maxHeight: '85vh',
    topRadius: '16px',
    paddingX: '16px',
    paddingBottom: '24px',
    handleTop: '8px',
    handleWidth: '36px',
    handleHeight: '4px',
    contentPaddingTop: '24px',
  },
  columnWidths: {
    priority: '80px',
    ticketId: '100px',
    date: '80px',
  },
} as const;

export type SpacingGroup = keyof typeof spacing;
