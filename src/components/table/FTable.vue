<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { SortOrder, TableColumn } from '../../types';
import FButton from '../button/FButton.vue';
import FEmpty from '../empty/FEmpty.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FTable' });

const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    data: Record<string, any>[];
    rowKey?: string;
    slim?: boolean;
    selectable?: boolean;
    selectedKeys?: (string | number)[];
    loading?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    bordered?: boolean;
    maxHeight?: string;
    expandable?: boolean;
    expandedRowKeys?: (string | number)[];
    childrenKey?: string;
  }>(),
  {
    rowKey: 'id',
    slim: false,
    selectable: false,
    selectedKeys: () => [],
    loading: false,
    emptyTitle: undefined,
    emptyDescription: undefined,
    bordered: false,
    maxHeight: undefined,
    expandable: false,
    expandedRowKeys: undefined,
    childrenKey: undefined,
  }
);

const emit = defineEmits<{
  'update:selectedKeys': [keys: (string | number)[]];
  'update:expandedRowKeys': [keys: (string | number)[]];
  rowClick: [row: Record<string, any>, index: number];
  sortChange: [payload: { key: string; order: SortOrder }];
  filterChange: [filters: Record<string, (string | number)[]>];
  expandChange: [row: Record<string, any>, expanded: boolean];
}>();

const sortKey = ref<string | null>(null);
const sortOrder = ref<SortOrder>(null);
const activeFilterCol = ref<string | null>(null);
const filterValues = ref<Record<string, (string | number)[]>>({});
const innerExpandedKeys = ref<(string | number)[]>(props.expandedRowKeys ? [...props.expandedRowKeys] : []);
const tableWrapRef = ref<HTMLElement | null>(null);

const effectiveExpandedKeys = computed(() => props.expandedRowKeys ?? innerExpandedKeys.value);

function getRowId(row: Record<string, any>, index: number): string | number {
  const val = row[props.rowKey];
  return val !== undefined && val !== null ? val : index;
}

function isRowExpanded(row: Record<string, any>, index: number): boolean {
  return effectiveExpandedKeys.value.includes(getRowId(row, index));
}

function toggleExpand(row: Record<string, any>, index: number): void {
  const id = getRowId(row, index);
  const next = new Set(effectiveExpandedKeys.value);
  const expanding = !next.has(id);
  if (expanding) next.add(id);
  else next.delete(id);
  const arr = Array.from(next);
  innerExpandedKeys.value = arr;
  emit('update:expandedRowKeys', arr);
  emit('expandChange', row, expanding);
}

const filteredData = computed(() => {
  const activeCols = Object.entries(filterValues.value).filter(([, vals]) => vals.length > 0);
  if (activeCols.length === 0) return props.data;
  return props.data.filter((row) =>
    activeCols.every(([colKey, vals]) => vals.includes(row[colKey]))
  );
});

const sortedData = computed(() => {
  if (!sortKey.value || !sortOrder.value) return filteredData.value;
  const key = sortKey.value;
  const dir = sortOrder.value === 'asc' ? 1 : -1;
  return [...filteredData.value].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (va === vb) return 0;
    if (va === undefined || va === null) return -1 * dir;
    if (vb === undefined || vb === null) return 1 * dir;
    return String(va).localeCompare(String(vb), 'zh-CN', { numeric: true }) * dir;
  });
});

interface DisplayRow {
  row: Record<string, any>;
  depth: number;
  hasChildren: boolean;
  flatIndex: number;
}

const displayRows = computed<DisplayRow[]>(() => {
  const result: DisplayRow[] = [];
  const walk = (list: Record<string, any>[], depth: number) => {
    for (const row of list) {
      const idx = result.length;
      const children = props.childrenKey && Array.isArray(row[props.childrenKey]) ? (row[props.childrenKey] as Record<string, any>[]) : [];
      const hasChildren = children.length > 0;
      result.push({ row, depth, hasChildren, flatIndex: idx });
      if (hasChildren && effectiveExpandedKeys.value.includes(getRowId(row, idx))) {
        walk(children, depth + 1);
      }
    }
  };
  walk(sortedData.value, 0);
  return result;
});

const totalColumns = computed(
  () => props.columns.length + (props.selectable ? 1 : 0) + (props.expandable ? 1 : 0)
);

const allRowIds = computed(() => displayRows.value.map((d) => getRowId(d.row, d.flatIndex)));

const allSelected = computed(
  () => displayRows.value.length > 0 && allRowIds.value.every((id) => props.selectedKeys.includes(id))
);

const someSelected = computed(
  () => !allSelected.value && allRowIds.value.some((id) => props.selectedKeys.includes(id))
);

function isRowSelected(row: Record<string, any>, index: number): boolean {
  return props.selectedKeys.includes(getRowId(row, index));
}

function toggleSelectAll(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  if (checked) {
    const merged = new Set([...props.selectedKeys, ...allRowIds.value]);
    emit('update:selectedKeys', Array.from(merged));
  } else {
    const currentIds = new Set(allRowIds.value);
    emit(
      'update:selectedKeys',
      props.selectedKeys.filter((k) => !currentIds.has(k))
    );
  }
}

function toggleRow(row: Record<string, any>, index: number): void {
  const id = getRowId(row, index);
  const next = new Set(props.selectedKeys);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  emit('update:selectedKeys', Array.from(next));
}

function cycleSort(col: TableColumn): void {
  if (!col.sortable) return;
  if (sortKey.value !== col.key) {
    sortKey.value = col.key;
    sortOrder.value = 'asc';
  } else if (sortOrder.value === 'asc') {
    sortOrder.value = 'desc';
  } else {
    sortKey.value = null;
    sortOrder.value = null;
  }
  emit('sortChange', { key: col.key, order: sortOrder.value });
}

function toggleFilterValue(colKey: string, val: string | number): void {
  const cur = new Set(filterValues.value[colKey] ?? []);
  if (cur.has(val)) cur.delete(val);
  else cur.add(val);
  filterValues.value = {
    ...filterValues.value,
    [colKey]: Array.from(cur),
  };
  emit('filterChange', { ...filterValues.value });
}

function resetColFilter(colKey: string): void {
  filterValues.value = {
    ...filterValues.value,
    [colKey]: [],
  };
  activeFilterCol.value = null;
  emit('filterChange', { ...filterValues.value });
}

function onDocClick(event: MouseEvent): void {
  if (!activeFilterCol.value || !tableWrapRef.value) return;
  if (!tableWrapRef.value.contains(event.target as Node)) {
    activeFilterCol.value = null;
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
});
</script>

<template>
  <div ref="tableWrapRef" class="f-table-wrap">
    <div
      class="f-table-scroll"
      :class="{ 'is-sticky-head': Boolean(maxHeight) }"
      :style="maxHeight ? { maxHeight, overflowY: 'auto' } : undefined"
    >
      <table class="f-table" :class="{ 'is-slim': slim, 'is-bordered': bordered }">
        <thead>
          <tr>
            <th v-if="expandable" style="width: 38px" />
            <th v-if="selectable" class="f-table__check">
              <input
                type="checkbox"
                aria-label="全选"
                :checked="allSelected"
                :indeterminate="someSelected"
                @change="toggleSelectAll"
              />
            </th>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="{
                'is-fixed-left': col.fixed === 'left',
                'is-fixed-right': col.fixed === 'right',
              }"
              :style="{
                width: col.width,
                textAlign: col.align ?? 'left',
                position: col.filters?.length ? 'relative' : undefined,
              }"
            >
              <span class="f-table__th-inner">
                <button
                  v-if="col.sortable"
                  type="button"
                  class="f-table__sort"
                  @click="cycleSort(col)"
                >
                  <span>{{ col.title }}</span>
                  <FIcon
                    :name="sortKey === col.key && sortOrder === 'desc' ? 'chevronDown' : 'swap'"
                    :size="12"
                  />
                </button>
                <span v-else>{{ col.title }}</span>

                <button
                  v-if="col.filters?.length"
                  type="button"
                  class="f-table__filter-btn"
                  :class="{ 'is-active': (filterValues[col.key]?.length ?? 0) > 0 }"
                  :aria-label="`筛选 ${col.title}`"
                  @click.stop="activeFilterCol = activeFilterCol === col.key ? null : col.key"
                >
                  <FIcon name="filter" :size="12" />
                </button>
              </span>

              <div
                v-if="col.filters?.length && activeFilterCol === col.key"
                class="f-dropdown__menu f-dropdown__menu--bottom-start"
                style="min-width: 150px; padding: 8px; z-index: 20"
                @click.stop
              >
                <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px">
                  <label
                    v-for="opt in col.filters"
                    :key="String(opt.value)"
                    class="f-checkbox"
                    style="font-size: 12.5px"
                  >
                    <input
                      type="checkbox"
                      class="f-checkbox__input"
                      :checked="(filterValues[col.key] ?? []).includes(opt.value)"
                      @change="toggleFilterValue(col.key, opt.value)"
                    />
                    <span>{{ opt.label }}</span>
                  </label>
                </div>
                <div class="f-row" style="justify-content: flex-end">
                  <FButton size="sm" variant="ghost" @click="resetColFilter(col.key)">重置</FButton>
                  <FButton size="sm" variant="primary" @click="activeFilterCol = null">确定</FButton>
                </div>
              </div>
            </th>
          </tr>
        </thead>

        <tbody v-if="displayRows.length > 0">
          <template v-for="item in displayRows" :key="String(getRowId(item.row, item.flatIndex))">
            <tr
              :class="{ 'is-selected': selectable && isRowSelected(item.row, item.flatIndex) }"
              @click="emit('rowClick', item.row, item.flatIndex)"
            >
              <td v-if="expandable" @click.stop>
                <button
                  type="button"
                  class="f-table__expand-btn"
                  :class="{ 'is-open': isRowExpanded(item.row, item.flatIndex) }"
                  aria-label="展开行"
                  @click="toggleExpand(item.row, item.flatIndex)"
                >
                  <FIcon name="chevronRight" :size="13" />
                </button>
              </td>

              <td v-if="selectable" class="f-table__check" @click.stop>
                <input
                  type="checkbox"
                  aria-label="选择行"
                  :checked="isRowSelected(item.row, item.flatIndex)"
                  @change="toggleRow(item.row, item.flatIndex)"
                />
              </td>

              <td
                v-for="(col, cIndex) in columns"
                :key="col.key"
                :class="{
                  'f-table__cell--mono': col.mono,
                  'f-table__cell--ellipsis': col.ellipsis,
                  'is-fixed-left': col.fixed === 'left',
                  'is-fixed-right': col.fixed === 'right',
                }"
                :style="{ textAlign: col.align ?? 'left' }"
              >
                <div
                  v-if="cIndex === 0 && childrenKey"
                  class="f-table__tree-cell"
                  :style="{ paddingLeft: `${item.depth * 18}px` }"
                >
                  <button
                    v-if="item.hasChildren"
                    type="button"
                    class="f-table__expand-btn"
                    :class="{ 'is-open': isRowExpanded(item.row, item.flatIndex) }"
                    aria-label="展开子行"
                    @click.stop="toggleExpand(item.row, item.flatIndex)"
                  >
                    <FIcon name="chevronRight" :size="13" />
                  </button>
                  <span v-else style="width: 22px; flex: none" />
                  <slot
                    :name="`cell-${col.key}`"
                    :row="item.row"
                    :value="item.row[col.key]"
                    :index="item.flatIndex"
                  >
                    {{ item.row[col.key] ?? '—' }}
                  </slot>
                </div>

                <slot
                  v-else
                  :name="`cell-${col.key}`"
                  :row="item.row"
                  :value="item.row[col.key]"
                  :index="item.flatIndex"
                >
                  {{ item.row[col.key] ?? '—' }}
                </slot>
              </td>
            </tr>

            <tr
              v-if="expandable && isRowExpanded(item.row, item.flatIndex)"
              class="f-table__expand-row"
            >
              <td :colspan="totalColumns">
                <slot name="expand" :row="item.row" :index="item.flatIndex" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-if="displayRows.length === 0">
      <slot name="empty">
        <FEmpty
          :title="loading ? '加载中...' : emptyTitle"
          :description="emptyDescription"
          :icon="loading ? 'refresh' : 'box'"
          :compact="slim"
        />
      </slot>
    </div>

    <div v-if="$slots.footer" class="f-table__foot">
      <slot name="footer" />
    </div>
  </div>
</template>
