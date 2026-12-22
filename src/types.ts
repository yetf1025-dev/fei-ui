export type ButtonVariant = 'default' | 'primary' | 'soft' | 'danger' | 'ghost';
export type ControlSize = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'info' | 'success' | 'warn' | 'error' | 'accent' | 'muted';

export interface AppShellNavItem {
  key: string;
  label: string;
  icon: string;
  badge?: boolean;
  disabled?: boolean;
}

export interface TabItem {
  name: string;
  label: string;
  count?: number | string;
  disabled?: boolean;
}

export interface StepItem {
  title: string;
  description?: string;
  status?: 'wait' | 'process' | 'finish' | 'error';
}

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface RadioOption {
  label: string;
  value: string | number;
  description?: string;
  disabled?: boolean;
}

export interface TableColumn {
  key: string;
  title: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  mono?: boolean;
  ellipsis?: boolean;
  sortable?: boolean;
  fixed?: 'left' | 'right';
  filters?: { label: string; value: string | number }[];
}

export type SortOrder = 'asc' | 'desc' | null;

export interface ToastOptions {
  message: string;
  tone?: 'info' | 'success' | 'warn' | 'error';
  duration?: number;
}

export interface TreeNode {
  key: string | number;
  label: string;
  icon?: string;
  disabled?: boolean;
  children?: TreeNode[];
}

export interface UploadFileItem {
  uid: string;
  name: string;
  size: number;
  status: 'ready' | 'uploading' | 'done' | 'error';
  percent?: number;
  raw?: File;
}

export interface NotificationOptions {
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warn' | 'error';
  duration?: number;
  closable?: boolean;
}

export interface ConfirmOptions {
  title: string;
  content?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger';
  size?: 'sm' | 'md';
}

export interface CascaderOption {
  label: string;
  value: string | number;
  disabled?: boolean;
  children?: CascaderOption[];
}

export interface DateShortcut {
  label: string;
  value: () => string | [string, string];
}

export interface TransferItem {
  key: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface AutoCompleteOption {
  label: string;
  value: string;
  description?: string;
}

export interface AnchorItem {
  href: string;
  title: string;
  children?: AnchorItem[];
}

export interface CalendarEvent {
  date: string;
  title: string;
  tone?: 'accent' | 'info' | 'success' | 'warn' | 'error';
}

export interface FormRule {
  required?: boolean;
  message?: string;
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (value: unknown, model: Record<string, unknown>) => boolean | string | Promise<boolean | string>;
  trigger?: 'blur' | 'change';
}

export interface PermissionAction {
  key: string;
  label: string;
  code?: string;
  disabled?: boolean;
}

export interface PermissionGroup {
  key: string;
  title: string;
  description?: string;
  actions: PermissionAction[];
}

export interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  group?: string;
  icon?: string;
  shortcut?: string;
  keywords?: string[];
  action?: () => void;
}
