import './tokens/tokens.css';
import './tokens/typography.css';

export { Button, type ButtonProps } from './components/Button';
export { Icon, type IconProps, type IconName } from './components/Icon';
export { IconButton, type IconButtonProps } from './components/IconButton';
export { Fab, type FabProps } from './components/Fab';
export {
  AddIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  AttachmentIcon,
  AutoAwesomeIcon,
  BugReportIcon,
  CallMergeIcon,
  CancelIcon,
  CheckIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CodeIcon,
  CommentFilledIcon,
  ConfirmationNumberIcon,
  ConfirmationNumberFilledIcon,
  ContentCopyIcon,
  DescriptionIcon,
  DescriptionFilledIcon,
  DownloadIcon,
  DragIndicatorIcon,
  EditIcon,
  ExpandLessIcon,
  ExpandMoreIcon,
  FileUploadIcon,
  FilterListIcon,
  FlagIcon,
  FolderZipIcon,
  ForkRightIcon,
  FormatBoldIcon,
  FormatItalicIcon,
  FormatListBulletedIcon,
  FormatQuoteIcon,
  HeadingIcon,
  HelpIcon,
  ImageIcon,
  LinkIcon,
  LockIcon,
  MenuIcon,
  MoodIcon,
  MoreHorizIcon,
  OpenInFullIcon,
  OpenInNewIcon,
  PersonIcon,
  PushPinFilledIcon,
  ReplyIcon,
  ScheduleIcon,
  ScienceIcon,
  SearchIcon,
  SettingsIcon,
  SignalCellularAltIcon,
  SignalCellularAlt1BarIcon,
  SignalCellularAlt2BarIcon,
  TagIcon,
  TaskAltIcon,
  UnfoldMoreIcon,
  ViewKanbanIcon,
  WarningIcon,
  iconRegistry,
} from './icons';
export { Avatar, type AvatarProps } from './components/Avatar';
export { AvatarGroup, type AvatarGroupProps } from './components/AvatarGroup';
export {
  ChecklistRow,
  type ChecklistRowProps,
} from './components/ChecklistRow';
export { StatusDot, type StatusDotProps } from './components/StatusDot';
export {
  StatusIcon,
  type StatusIconProps,
  type TicketStatus,
} from './components/StatusIcon';
export { StepList, type StepListProps } from './components/StepList';
export { Badge, type BadgeProps } from './components/Badge';
export { NavItem, type NavItemProps } from './components/NavItem';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { TicketId, type TicketIdProps } from './components/TicketId';
export { DateCell, type DateCellProps } from './components/DateCell';
export { RefLabel, type RefLabelProps } from './components/RefLabel';
export { RefLink, type RefLinkProps } from './components/RefLink';
export {
  ExternalLink,
  type ExternalLinkProps,
} from './components/ExternalLink';
export { ActivityRow, type ActivityRowProps } from './components/ActivityRow';
export {
  TimelineEvent,
  type TimelineEventProps,
} from './components/TimelineEvent';
export {
  TimelineGroup,
  type TimelineGroupProps,
} from './components/TimelineGroup';
export {
  TimelineDivider,
  type TimelineDividerProps,
} from './components/TimelineDivider';
export {
  SectionHeader,
  type SectionHeaderProps,
} from './components/SectionHeader';
export {
  PriorityLabel,
  type PriorityLabelProps,
  type PriorityLabelAppearance,
} from './components/PriorityLabel';
export {
  Breadcrumb,
  type BreadcrumbProps,
  type BreadcrumbSegment,
} from './components/Breadcrumb';
export { SearchInput, type SearchInputProps } from './components/SearchInput';
export {
  SearchPalette,
  getSearchPaletteOptionId,
  type SearchPaletteProps,
  type SearchPaletteResult,
  type SearchPaletteGroup,
} from './components/SearchPalette';
export {
  Scratchpad,
  type ScratchpadProps,
  type ScratchpadLine,
  type ScratchpadTaskRef,
} from './components/Scratchpad';
export { BottomSheet, type BottomSheetProps } from './components/BottomSheet';
export { TaskSection, type TaskSectionProps } from './components/TaskSection';
export {
  TaskRow,
  type TaskRowProps,
  type TaskRowBadge,
  type TaskRowRef,
  type TaskRowDate,
} from './components/TaskRow';
export {
  TicketRow,
  TicketRowHeader,
  type TicketRowProps,
  type TicketRowHeaderProps,
} from './components/TicketRow';
export { TicketGroup, type TicketGroupProps } from './components/TicketGroup';
export { TicketCard, type TicketCardProps } from './components/TicketCard';
export {
  BoardColumnHeader,
  type BoardColumnHeaderProps,
} from './components/BoardColumnHeader';
export {
  BoardLaneHeader,
  type BoardLaneHeaderProps,
} from './components/BoardLaneHeader';
export {
  BoardCell,
  type BoardCellProps,
  type BoardCellTone,
} from './components/BoardCell';
export { Sidebar, type SidebarProps } from './components/Sidebar';
export {
  BottomTabBar,
  type BottomTabBarProps,
} from './components/BottomTabBar';
export { Header, type HeaderProps } from './components/Header';
export {
  FloatingActionBar,
  type FloatingActionBarProps,
} from './components/FloatingActionBar';
export {
  FloatingSearch,
  type FloatingSearchProps,
} from './components/FloatingSearch';
export { Footer, type FooterProps } from './components/Footer';
export {
  Selector,
  type SelectorProps,
  type SelectorOption,
  type SelectorAction,
} from './components/Selector';
export {
  OptionList,
  type OptionListProps,
  type OptionListOption,
  type OptionListAction,
} from './components/OptionList';
export {
  ProjectPicker,
  type ProjectPickerProps,
  type ProjectPickerProject,
} from './components/ProjectPicker';
export { Drawer, type DrawerProps } from './components/Drawer';
export { SidePanel, type SidePanelProps } from './components/SidePanel';
export {
  TaskDrawer,
  TaskDrawerField,
  TaskDrawerSection,
  type TaskDrawerProps,
  type TaskDrawerFieldProps,
  type TaskDrawerSectionProps,
} from './components/TaskDrawer';
export { PropertyRow, type PropertyRowProps } from './components/PropertyRow';
export {
  EditableMarkdown,
  type EditableMarkdownProps,
} from './components/EditableMarkdown';
export {
  EditableTitle,
  type EditableTitleProps,
} from './components/EditableTitle';
export { Callout, type CalloutProps } from './components/Callout';
export { Card, type CardProps } from './components/Card';
export {
  CollapsibleCard,
  type CollapsibleCardProps,
} from './components/CollapsibleCard';
export {
  PipelineStageIndicator,
  type PipelineStageIndicatorProps,
  type PipelineStage,
} from './components/PipelineStageIndicator';
export { Popover, type PopoverProps } from './components/Popover';
export {
  PipelineHierarchyPanel,
  type AddStageMessage,
  type PipelineHierarchyPanelProps,
  type PipelineHierarchyStage,
  type PipelineHierarchyStageStatus,
} from './components/PipelineHierarchyPanel';
export {
  Tabs,
  getTabId,
  getTabPanelId,
  type TabsProps,
  type TabItem,
} from './components/Tabs';
export {
  TicketTitleBlock,
  type TicketTitleBlockProps,
  type TicketTitleBlockBadge,
} from './components/TicketTitleBlock';
export {
  TestScenarioCard,
  type TestScenarioCardProps,
  type TestScenarioStatus,
  type TestScenarioCardPosition,
  type TestScenarioEvidence,
  type TestScenarioSection,
} from './components/TestScenarioCard';
export { EditToggle, type EditToggleProps } from './components/EditToggle';
export type { DialogLifecycleProps, DialogPresentation } from './types/dialog';
export type { EvidenceItem } from './types/evidence';
export type { TicketPerson, TicketQa } from './types/ticket';
export {
  ConfirmDialog,
  type ConfirmDialogProps,
  type ConfirmDialogField,
  type ConfirmDialogPresetProps,
} from './components/ConfirmDialog';
export {
  WaiveScenarioDialog,
  type WaiveScenarioDialogProps,
} from './components/WaiveScenarioDialog';
export {
  ReopenPendingDialog,
  type ReopenPendingDialogProps,
} from './components/ReopenPendingDialog';
export {
  AddScenarioDialog,
  type AddScenarioDialogProps,
  type RejectedEvidence,
  getMissingScenarioFields,
  type NewScenarioDraft,
  type NewScenarioTextField,
  type NewScenarioStatus,
} from './components/AddScenarioDialog';
export {
  FilePreviewOverlay,
  type FilePreviewOverlayProps,
} from './components/FilePreviewOverlay';
export {
  RecentTaskList,
  type RecentTaskListProps,
  type RecentTaskItem,
} from './components/RecentTaskList';
export { ProgressBar, type ProgressBarProps } from './components/ProgressBar';
export { Markdown, type MarkdownProps } from './components/Markdown';
export {
  SegmentedControl,
  getSegmentId,
  getSegmentPanelId,
  type SegmentedControlProps,
  type SegmentedControlOption,
} from './components/SegmentedControl';
export {
  MarkdownToolbar,
  type MarkdownToolbarProps,
  type MarkdownToolbarAction,
  type MarkdownToolbarGroup,
} from './components/MarkdownToolbar';
export type { MarkdownAction } from './utils/markdown/applyMarkdownAction';
export {
  MarkdownEditor,
  type MarkdownEditorProps,
  type MarkdownEditorStatus,
} from './components/MarkdownEditor';

export {
  filterItems,
  sortItems,
  searchItems,
  buildSearchIndex,
  matchesQuery,
  groupItems,
  countActions,
  withDividers,
  GROUP_GAP_MS,
  GAP_DIVIDER_MS,
  type ActivityActor,
  type ActivityActorKind,
  type ActivityAsk,
  type ActivityComment,
  type ActivityDayDivider,
  type ActivityEvent,
  type ActivityEventChange,
  type ActivityFeedNode,
  type ActivityGapDivider,
  type ActivityGroup,
  type ActivityItemNode,
  type ActivityItem,
  type ActivityNode,
  type ActivityReaction,
  type ActivityRef,
  type ActivityRefType,
  type ActivityRelativeDay,
  type ActivityReply,
  type ActivitySearchIndex,
  type ActivitySegment,
  type ActivitySortDirection,
  type GroupItemsOptions,
  type WithDividersOptions,
} from './utils/activity';

export { useClickOutside } from './hooks/useClickOutside';
export {
  useMarkdownEditor,
  type UseMarkdownEditorOptions,
  type UseMarkdownEditorResult,
} from './hooks/useMarkdownEditor';
export { useAutoGrowTextarea } from './hooks/useAutoGrowTextarea';
export { useKeyboardInset, type KeyboardInset } from './hooks/useKeyboardInset';
export { useFocusTrap } from './hooks/useFocusTrap';
export {
  useDragToDismiss,
  type UseDragToDismissOptions,
  type UseDragToDismissHandlers,
  type UseDragToDismissReturn,
} from './hooks/useDragToDismiss';
export { useSwipe, type UseSwipeOptions } from './hooks/useSwipe';
// exported so a consuming app can read the same breakpoint the components do
export { useMediaQuery } from './hooks/useMediaQuery';
export {
  useSelectorState,
  useSelectorGroup,
  type UseSelectorStateReturn,
  type SelectorGroupEntry,
} from './hooks/useSelector';
export {
  useScratchpad,
  type UseScratchpadControls,
} from './hooks/useScratchpad';

export {
  colors,
  fontFamilies,
  fontWeights,
  typographyScale,
  spacing,
  radius,
  elevation,
  effects,
  iconography,
  breakpoints,
  interaction,
  transitionDurations,
  zIndex,
  type ColorGroup,
  type TypographyScale,
  type TypographyScaleName,
  type FontFamily,
  type FontWeight,
  type SpacingGroup,
  type RadiusToken,
  type ElevationToken,
  type EffectToken,
  type IconSize,
  type Breakpoint,
  type TransitionDuration,
  type ZIndexToken,
} from './tokens';
