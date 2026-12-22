<script setup lang="ts">
import { computed, ref } from 'vue';
import type { TransferItem } from '../../types';
import FButton from '../button/FButton.vue';
import FInput from '../input/FInput.vue';

defineOptions({ name: 'FTransfer' });

const props = withDefaults(
  defineProps<{
    data: TransferItem[];
    modelValue?: (string | number)[];
    titles?: [string, string];
    filterable?: boolean;
    disabled?: boolean;
  }>(),
  {
    modelValue: () => [],
    titles: () => ['待选列表', '已选列表'],
    filterable: false,
    disabled: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [keys: (string | number)[]];
  change: [keys: (string | number)[], direction: 'left' | 'right', movedKeys: (string | number)[]];
}>();

const leftChecked = ref<(string | number)[]>([]);
const rightChecked = ref<(string | number)[]>([]);
const leftQuery = ref('');
const rightQuery = ref('');

const targetSet = computed(() => new Set(props.modelValue));

const sourceItems = computed(() => {
  const q = leftQuery.value.trim().toLowerCase();
  return props.data.filter(
    (item) => !targetSet.value.has(item.key) && (!q || item.label.toLowerCase().includes(q))
  );
});

const targetItems = computed(() => {
  const q = rightQuery.value.trim().toLowerCase();
  return props.data.filter(
    (item) => targetSet.value.has(item.key) && (!q || item.label.toLowerCase().includes(q))
  );
});

function toggleChecked(side: 'left' | 'right', key: string | number): void {
  const refList = side === 'left' ? leftChecked : rightChecked;
  const set = new Set(refList.value);
  if (set.has(key)) set.delete(key);
  else set.add(key);
  refList.value = Array.from(set);
}

function toggleAll(side: 'left' | 'right', event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  const items = (side === 'left' ? sourceItems.value : targetItems.value).filter((i) => !i.disabled);
  const refList = side === 'left' ? leftChecked : rightChecked;
  refList.value = checked ? items.map((i) => i.key) : [];
}

function moveToRight(): void {
  if (leftChecked.value.length === 0) return;
  const moved = [...leftChecked.value];
  const next = Array.from(new Set([...props.modelValue, ...moved]));
  leftChecked.value = [];
  emit('update:modelValue', next);
  emit('change', next, 'right', moved);
}

function moveToLeft(): void {
  if (rightChecked.value.length === 0) return;
  const movedSet = new Set(rightChecked.value);
  const moved = [...rightChecked.value];
  const next = props.modelValue.filter((k) => !movedSet.has(k));
  rightChecked.value = [];
  emit('update:modelValue', next);
  emit('change', next, 'left', moved);
}
</script>

<template>
  <div class="f-transfer">
    <div class="f-transfer__panel">
      <div class="f-transfer__head">
        <label class="f-checkbox">
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled || sourceItems.length === 0"
            :checked="sourceItems.length > 0 && leftChecked.length === sourceItems.filter((i) => !i.disabled).length"
            @change="toggleAll('left', $event)"
          />
          <span>{{ titles[0] }}</span>
        </label>
        <span class="f-muted" style="font-size: 12px">{{ leftChecked.length }}/{{ sourceItems.length }}</span>
      </div>
      <div v-if="filterable" class="f-transfer__search">
        <FInput v-model="leftQuery" type="search" size="sm" clearable placeholder="筛选..." />
      </div>
      <div class="f-transfer__list">
        <label
          v-for="item in sourceItems"
          :key="String(item.key)"
          class="f-transfer__item"
          :class="{ 'is-disabled': disabled || item.disabled }"
        >
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled || item.disabled"
            :checked="leftChecked.includes(item.key)"
            @change="toggleChecked('left', item.key)"
          />
          <span>{{ item.label }}</span>
        </label>
      </div>
    </div>

    <div class="f-transfer__ops">
      <FButton
        size="sm"
        variant="primary"
        icon="chevronRight"
        icon-only
        aria-label="移入右侧"
        :disabled="disabled || leftChecked.length === 0"
        @click="moveToRight"
      />
      <FButton
        size="sm"
        icon="chevronLeft"
        icon-only
        aria-label="移回左侧"
        :disabled="disabled || rightChecked.length === 0"
        @click="moveToLeft"
      />
    </div>

    <div class="f-transfer__panel">
      <div class="f-transfer__head">
        <label class="f-checkbox">
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled || targetItems.length === 0"
            :checked="targetItems.length > 0 && rightChecked.length === targetItems.filter((i) => !i.disabled).length"
            @change="toggleAll('right', $event)"
          />
          <span>{{ titles[1] }}</span>
        </label>
        <span class="f-muted" style="font-size: 12px">{{ rightChecked.length }}/{{ targetItems.length }}</span>
      </div>
      <div v-if="filterable" class="f-transfer__search">
        <FInput v-model="rightQuery" type="search" size="sm" clearable placeholder="筛选..." />
      </div>
      <div class="f-transfer__list">
        <label
          v-for="item in targetItems"
          :key="String(item.key)"
          class="f-transfer__item"
          :class="{ 'is-disabled': disabled || item.disabled }"
        >
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled || item.disabled"
            :checked="rightChecked.includes(item.key)"
            @change="toggleChecked('right', item.key)"
          />
          <span>{{ item.label }}</span>
        </label>
      </div>
    </div>
  </div>
</template>
