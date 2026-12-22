<script setup lang="ts">
import { computed } from 'vue';
import { useLocale } from '../../locale/index';
import FIcon from '../icon/FIcon.vue';
import FSelect from '../select/FSelect.vue';

defineOptions({ name: 'FPagination' });

const props = withDefaults(
  defineProps<{
    page: number;
    pageSize?: number;
    total: number;
    pageSizes?: number[];
    showTotal?: boolean;
    showSizer?: boolean;
  }>(),
  {
    pageSize: 10,
    pageSizes: () => [10, 20, 50, 100],
    showTotal: true,
    showSizer: false,
  }
);

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [size: number];
  change: [page: number, pageSize: number];
}>();

const locale = useLocale();
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.pageSize))));
const safePage = computed(() => Math.min(Math.max(1, props.page), totalPages.value));

const pageItems = computed<(number | 'dots-left' | 'dots-right')[]>(() => {
  const totalP = totalPages.value;
  const cur = safePage.value;
  if (totalP <= 7) {
    return Array.from({ length: totalP }, (_, i) => i + 1);
  }
  const items: (number | 'dots-left' | 'dots-right')[] = [1];
  const start = Math.max(2, cur - 1);
  const end = Math.min(totalP - 1, cur + 1);
  if (start > 2) items.push('dots-left');
  for (let i = start; i <= end; i++) items.push(i);
  if (end < totalP - 1) items.push('dots-right');
  items.push(totalP);
  return items;
});

const sizeOptions = computed(() =>
  props.pageSizes.map((s) => ({ label: locale.value.perPage(s), value: s }))
);

function goTo(next: number): void {
  const clamped = Math.min(Math.max(1, next), totalPages.value);
  if (clamped === safePage.value) return;
  emit('update:page', clamped);
  emit('change', clamped, props.pageSize);
}

function onPageSizeChange(val: string | number | (string | number)[] | null): void {
  if (typeof val !== 'number') return;
  emit('update:pageSize', val);
  emit('update:page', 1);
  emit('change', 1, val);
}
</script>

<template>
  <nav class="f-pagination" aria-label="分页导航">
    <span v-if="showTotal" class="f-pagination__total">{{ locale.total(total) }}</span>

    <div class="f-pagination__pages">
      <button
        type="button"
        class="f-pagination__btn"
        :aria-label="locale.prev"
        :disabled="safePage <= 1"
        @click="goTo(safePage - 1)"
      >
        <FIcon name="chevronLeft" :size="14" />
      </button>

      <template v-for="item in pageItems" :key="String(item)">
        <span v-if="item === 'dots-left' || item === 'dots-right'" class="f-pagination__dots">···</span>
        <button
          v-else
          type="button"
          class="f-pagination__btn"
          :class="{ 'is-active': item === safePage }"
          :aria-current="item === safePage ? 'page' : undefined"
          @click="goTo(item)"
        >
          {{ item }}
        </button>
      </template>

      <button
        type="button"
        class="f-pagination__btn"
        :aria-label="locale.next"
        :disabled="safePage >= totalPages"
        @click="goTo(safePage + 1)"
      >
        <FIcon name="chevronRight" :size="14" />
      </button>
    </div>

    <div v-if="showSizer" style="width: 108px">
      <FSelect
        :model-value="pageSize"
        :options="sizeOptions"
        size="sm"
        @update:model-value="onPageSizeChange"
      />
    </div>
  </nav>
</template>
