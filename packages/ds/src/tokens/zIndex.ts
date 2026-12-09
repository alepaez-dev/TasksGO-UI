export const zIndex = {
  boardLane: '1',
  header: '30',
  bottomTabBar: '32',
  fab: '35',
  sidePanel: '36',
  dropdown: '40',
  overlay: '50',
  floatingSearch: '60',
  floatingActionBar: '60',
  modal: '70',
} as const;

export type ZIndexToken = keyof typeof zIndex;
