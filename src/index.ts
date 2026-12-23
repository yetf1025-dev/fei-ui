import type { App, Component, Plugin } from 'vue';
import './styles/index.css';

import FIcon from './components/icon/FIcon.vue';
import FButton from './components/button/FButton.vue';
import FAppShell from './components/app-shell/FAppShell.vue';
import FPageHeader from './components/page-header/FPageHeader.vue';
import FToolbar from './components/toolbar/FToolbar.vue';
import FCard from './components/card/FCard.vue';
import FTabs from './components/tabs/FTabs.vue';
import FTabPane from './components/tabs/FTabPane.vue';
import FSteps from './components/steps/FSteps.vue';
import FInput from './components/input/FInput.vue';
import FSelect from './components/select/FSelect.vue';
import FSwitch from './components/switch/FSwitch.vue';
import FCheckbox from './components/checkbox/FCheckbox.vue';
import FCheckboxGroup from './components/checkbox/FCheckboxGroup.vue';
import FRadioGroup from './components/radio/FRadioGroup.vue';
import FForm from './components/form/FForm.vue';
import FFormItem from './components/form/FFormItem.vue';
import FBadge from './components/badge/FBadge.vue';
import FTag from './components/tag/FTag.vue';
import FStatCard from './components/stat-card/FStatCard.vue';
import FDescriptions from './components/descriptions/FDescriptions.vue';
import FDescriptionItem from './components/descriptions/FDescriptionItem.vue';
import FTable from './components/table/FTable.vue';
import FPagination from './components/pagination/FPagination.vue';
import FEmpty from './components/empty/FEmpty.vue';
import FAlert from './components/alert/FAlert.vue';
import FToastContainer from './components/toast/FToastContainer.vue';
import FModal from './components/modal/FModal.vue';
import FDrawer from './components/drawer/FDrawer.vue';
import FTooltip from './components/tooltip/FTooltip.vue';

import FRow from './components/grid/FRow.vue';
import FCol from './components/grid/FCol.vue';
import FSpace from './components/space/FSpace.vue';
import FDivider from './components/divider/FDivider.vue';
import FSplit from './components/split/FSplit.vue';
import FBreadcrumb from './components/breadcrumb/FBreadcrumb.vue';
import FBreadcrumbItem from './components/breadcrumb/FBreadcrumbItem.vue';
import FMenu from './components/menu/FMenu.vue';
import FMenuItem from './components/menu/FMenuItem.vue';
import FSubMenu from './components/menu/FSubMenu.vue';
import FDropdown from './components/dropdown/FDropdown.vue';
import FDropdownItem from './components/dropdown/FDropdownItem.vue';
import FBackTop from './components/back-top/FBackTop.vue';
import FInputNumber from './components/input-number/FInputNumber.vue';
import FSlider from './components/slider/FSlider.vue';
import FDatePicker from './components/date-picker/FDatePicker.vue';
import FUpload from './components/upload/FUpload.vue';
import FAvatar from './components/avatar/FAvatar.vue';
import FAvatarGroup from './components/avatar/FAvatarGroup.vue';
import FTree from './components/tree/FTree.vue';
import FTreeNode from './components/tree/FTreeNode.vue';
import FCollapse from './components/collapse/FCollapse.vue';
import FCollapseItem from './components/collapse/FCollapseItem.vue';
import FTimeline from './components/timeline/FTimeline.vue';
import FTimelineItem from './components/timeline/FTimelineItem.vue';
import FList from './components/list/FList.vue';
import FListItem from './components/list/FListItem.vue';
import FCodeBlock from './components/code-block/FCodeBlock.vue';
import FPopover from './components/popover/FPopover.vue';
import FPopconfirm from './components/popconfirm/FPopconfirm.vue';
import FProgress from './components/progress/FProgress.vue';
import FSpin from './components/spin/FSpin.vue';
import FSkeleton from './components/skeleton/FSkeleton.vue';
import FNotificationContainer from './components/notification/FNotificationContainer.vue';
import FResult from './components/result/FResult.vue';

import FConfigProvider from './components/config-provider/FConfigProvider.vue';
import FCascader from './components/cascader/FCascader.vue';
import FTimePicker from './components/time-picker/FTimePicker.vue';
import FTreeSelect from './components/tree-select/FTreeSelect.vue';
import FTransfer from './components/transfer/FTransfer.vue';
import FAutoComplete from './components/auto-complete/FAutoComplete.vue';
import FRate from './components/rate/FRate.vue';
import FColorPicker from './components/color-picker/FColorPicker.vue';
import FImage from './components/image/FImage.vue';
import FCarousel from './components/carousel/FCarousel.vue';
import FCarouselItem from './components/carousel/FCarouselItem.vue';
import FWatermark from './components/watermark/FWatermark.vue';
import FAnchor from './components/anchor/FAnchor.vue';
import FStatistic from './components/statistic/FStatistic.vue';
import FCalendar from './components/calendar/FCalendar.vue';
import FLogViewer from './components/log-viewer/FLogViewer.vue';
import FDiffViewer from './components/diff-viewer/FDiffViewer.vue';
import FPermissionMatrix from './components/permission-matrix/FPermissionMatrix.vue';
import FMarkdown from './components/markdown/FMarkdown.vue';
import FCommandPalette from './components/command-palette/FCommandPalette.vue';

export { toast } from './components/toast/toast';
export { notify } from './components/notification/notify';
export { confirm } from './components/modal/confirm';
export { FEI_ICONS } from './icons/paths';
export { copyTextToClipboard } from './utils/clipboard';
export { computeLineDiff } from './utils/diff';
export type { DiffLine, DiffResult } from './utils/diff';
export { currentLocale, enUS, setLocale, useLocale, zhCN } from './locale/index';
export type { FeiLocaleMessages, LocaleCode } from './locale/index';
export {
  initTheme,
  resolvedTheme,
  setBrandColor,
  setPreset,
  setTheme,
  toggleTheme,
  useTheme,
} from './theme/index';
export type { ResolvedTheme, ThemeMode, ThemePreset } from './theme/index';
export type {
  AnchorItem,
  AppShellNavItem,
  AutoCompleteOption,
  ButtonVariant,
  CalendarEvent,
  CascaderOption,
  CommandItem,
  ConfirmOptions,
  ControlSize,
  DateShortcut,
  FormRule,
  NotificationOptions,
  PermissionAction,
  PermissionGroup,
  RadioOption,
  SelectOption,
  SortOrder,
  StepItem,
  TabItem,
  TableColumn,
  ToastOptions,
  Tone,
  TransferItem,
  TreeNode,
  UploadFileItem,
} from './types';

export {
  FIcon,
  FButton,
  FAppShell,
  FPageHeader,
  FToolbar,
  FCard,
  FTabs,
  FTabPane,
  FSteps,
  FInput,
  FSelect,
  FSwitch,
  FCheckbox,
  FCheckboxGroup,
  FRadioGroup,
  FForm,
  FFormItem,
  FBadge,
  FTag,
  FStatCard,
  FDescriptions,
  FDescriptionItem,
  FTable,
  FPagination,
  FEmpty,
  FAlert,
  FToastContainer,
  FModal,
  FDrawer,
  FTooltip,
  FRow,
  FCol,
  FSpace,
  FDivider,
  FSplit,
  FBreadcrumb,
  FBreadcrumbItem,
  FMenu,
  FMenuItem,
  FSubMenu,
  FDropdown,
  FDropdownItem,
  FBackTop,
  FInputNumber,
  FSlider,
  FDatePicker,
  FUpload,
  FAvatar,
  FAvatarGroup,
  FTree,
  FTreeNode,
  FCollapse,
  FCollapseItem,
  FTimeline,
  FTimelineItem,
  FList,
  FListItem,
  FCodeBlock,
  FPopover,
  FPopconfirm,
  FProgress,
  FSpin,
  FSkeleton,
  FNotificationContainer,
  FResult,
  FConfigProvider,
  FCascader,
  FTimePicker,
  FTreeSelect,
  FTransfer,
  FAutoComplete,
  FRate,
  FColorPicker,
  FImage,
  FCarousel,
  FCarouselItem,
  FWatermark,
  FAnchor,
  FStatistic,
  FCalendar,
  FLogViewer,
  FDiffViewer,
  FPermissionMatrix,
  FMarkdown,
  FCommandPalette,
};

export const version = '0.3.0';

const components: Record<string, Component> = {
  FIcon,
  FButton,
  FAppShell,
  FPageHeader,
  FToolbar,
  FCard,
  FTabs,
  FTabPane,
  FSteps,
  FInput,
  FSelect,
  FSwitch,
  FCheckbox,
  FCheckboxGroup,
  FRadioGroup,
  FForm,
  FFormItem,
  FBadge,
  FTag,
  FStatCard,
  FDescriptions,
  FDescriptionItem,
  FTable,
  FPagination,
  FEmpty,
  FAlert,
  FToastContainer,
  FModal,
  FDrawer,
  FTooltip,
  FRow,
  FCol,
  FSpace,
  FDivider,
  FSplit,
  FBreadcrumb,
  FBreadcrumbItem,
  FMenu,
  FMenuItem,
  FSubMenu,
  FDropdown,
  FDropdownItem,
  FBackTop,
  FInputNumber,
  FSlider,
  FDatePicker,
  FUpload,
  FAvatar,
  FAvatarGroup,
  FTree,
  FTreeNode,
  FCollapse,
  FCollapseItem,
  FTimeline,
  FTimelineItem,
  FList,
  FListItem,
  FCodeBlock,
  FPopover,
  FPopconfirm,
  FProgress,
  FSpin,
  FSkeleton,
  FNotificationContainer,
  FResult,
  FConfigProvider,
  FCascader,
  FTimePicker,
  FTreeSelect,
  FTransfer,
  FAutoComplete,
  FRate,
  FColorPicker,
  FImage,
  FCarousel,
  FCarouselItem,
  FWatermark,
  FAnchor,
  FStatistic,
  FCalendar,
  FLogViewer,
  FDiffViewer,
  FPermissionMatrix,
  FMarkdown,
  FCommandPalette,
};

export const FeiUI: Plugin = {
  install(app: App) {
    for (const [name, comp] of Object.entries(components)) {
      app.component(name, comp);
    }
  },
};

export default FeiUI;

declare module 'vue' {
  export interface GlobalComponents {
    FAlert: typeof FAlert;
    FAnchor: typeof FAnchor;
    FAppShell: typeof FAppShell;
    FAutoComplete: typeof FAutoComplete;
    FAvatar: typeof FAvatar;
    FAvatarGroup: typeof FAvatarGroup;
    FBackTop: typeof FBackTop;
    FBadge: typeof FBadge;
    FBreadcrumb: typeof FBreadcrumb;
    FBreadcrumbItem: typeof FBreadcrumbItem;
    FButton: typeof FButton;
    FCalendar: typeof FCalendar;
    FCard: typeof FCard;
    FCarousel: typeof FCarousel;
    FCarouselItem: typeof FCarouselItem;
    FCascader: typeof FCascader;
    FCheckbox: typeof FCheckbox;
    FCheckboxGroup: typeof FCheckboxGroup;
    FCodeBlock: typeof FCodeBlock;
    FCol: typeof FCol;
    FCollapse: typeof FCollapse;
    FCollapseItem: typeof FCollapseItem;
    FColorPicker: typeof FColorPicker;
    FCommandPalette: typeof FCommandPalette;
    FConfigProvider: typeof FConfigProvider;
    FDatePicker: typeof FDatePicker;
    FDescriptionItem: typeof FDescriptionItem;
    FDescriptions: typeof FDescriptions;
    FDiffViewer: typeof FDiffViewer;
    FDivider: typeof FDivider;
    FDrawer: typeof FDrawer;
    FDropdown: typeof FDropdown;
    FDropdownItem: typeof FDropdownItem;
    FEmpty: typeof FEmpty;
    FForm: typeof FForm;
    FFormItem: typeof FFormItem;
    FIcon: typeof FIcon;
    FImage: typeof FImage;
    FInput: typeof FInput;
    FInputNumber: typeof FInputNumber;
    FList: typeof FList;
    FListItem: typeof FListItem;
    FLogViewer: typeof FLogViewer;
    FMarkdown: typeof FMarkdown;
    FMenu: typeof FMenu;
    FMenuItem: typeof FMenuItem;
    FModal: typeof FModal;
    FNotificationContainer: typeof FNotificationContainer;
    FPagination: typeof FPagination;
    FPageHeader: typeof FPageHeader;
    FPermissionMatrix: typeof FPermissionMatrix;
    FPopconfirm: typeof FPopconfirm;
    FPopover: typeof FPopover;
    FProgress: typeof FProgress;
    FRadioGroup: typeof FRadioGroup;
    FRate: typeof FRate;
    FResult: typeof FResult;
    FRow: typeof FRow;
    FSelect: typeof FSelect;
    FSkeleton: typeof FSkeleton;
    FSlider: typeof FSlider;
    FSpace: typeof FSpace;
    FSpin: typeof FSpin;
    FSplit: typeof FSplit;
    FStatCard: typeof FStatCard;
    FStatistic: typeof FStatistic;
    FSteps: typeof FSteps;
    FSubMenu: typeof FSubMenu;
    FSwitch: typeof FSwitch;
    FTabPane: typeof FTabPane;
    FTable: typeof FTable;
    FTabs: typeof FTabs;
    FTag: typeof FTag;
    FTimePicker: typeof FTimePicker;
    FTimeline: typeof FTimeline;
    FTimelineItem: typeof FTimelineItem;
    FToastContainer: typeof FToastContainer;
    FToolbar: typeof FToolbar;
    FTooltip: typeof FTooltip;
    FTransfer: typeof FTransfer;
    FTree: typeof FTree;
    FTreeNode: typeof FTreeNode;
    FTreeSelect: typeof FTreeSelect;
    FUpload: typeof FUpload;
    FWatermark: typeof FWatermark;
  }
}
