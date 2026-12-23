import { computed, inject, ref, type ComputedRef } from 'vue';

export type LocaleCode = 'zh-CN' | 'en-US';

export interface FeiLocaleMessages {
  code: LocaleCode;
  selectPlaceholder: string;
  filterPlaceholder: string;
  noData: string;
  noMatch: string;
  today: string;
  confirm: string;
  cancel: string;
  total: (total: number) => string;
  perPage: (size: number) => string;
  copy: string;
  copied: string;
  copyFailed: string;
  searchPlaceholder: string;
  weekdays: string[];
  uploadHint: (mb: number) => string;
  clear: string;
  close: string;
  prev: string;
  next: string;
}

export const zhCN: FeiLocaleMessages = {
  code: 'zh-CN',
  selectPlaceholder: '请选择',
  filterPlaceholder: '输入关键词筛选...',
  noData: '暂无数据',
  noMatch: '暂无匹配选项',
  today: '今天',
  confirm: '确定',
  cancel: '取消',
  total: (total) => `共 ${total} 条`,
  perPage: (size) => `${size} 条/页`,
  copy: '复制',
  copied: '已复制',
  copyFailed: '复制失败，请手动选中复制',
  searchPlaceholder: '搜索...',
  weekdays: ['一', '二', '三', '四', '五', '六', '日'],
  uploadHint: (mb) => `单个文件不超过 ${mb} MB`,
  clear: '清空',
  close: '关闭',
  prev: '上一页',
  next: '下一页',
};

export const enUS: FeiLocaleMessages = {
  code: 'en-US',
  selectPlaceholder: 'Select...',
  filterPlaceholder: 'Type to filter...',
  noData: 'No data',
  noMatch: 'No matching options',
  today: 'Today',
  confirm: 'Confirm',
  cancel: 'Cancel',
  total: (total) => `${total} items`,
  perPage: (size) => `${size} / page`,
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy failed, please copy manually',
  searchPlaceholder: 'Search...',
  weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  uploadHint: (mb) => `Max file size ${mb} MB`,
  clear: 'Clear',
  close: 'Close',
  prev: 'Previous',
  next: 'Next',
};

const localeMap: Record<LocaleCode, FeiLocaleMessages> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

export const currentLocale = ref<LocaleCode>('zh-CN');

export function setLocale(code: LocaleCode): void {
  currentLocale.value = code;
}

export function useLocale(): ComputedRef<FeiLocaleMessages> {
  const injected = inject<ComputedRef<LocaleCode> | null>('feiLocaleCode', null);
  return computed(() => localeMap[injected?.value ?? currentLocale.value] ?? zhCN);
}
