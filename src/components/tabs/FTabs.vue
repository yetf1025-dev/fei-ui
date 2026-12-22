<script setup lang="ts">
import { computed, provide, reactive } from 'vue';
import type { TabItem } from '../../types';

defineOptions({ name: 'FTabs' });

const props = withDefaults(
  defineProps<{
    modelValue: string;
    variant?: 'segmented' | 'line';
    items?: TabItem[];
  }>(),
  {
    variant: 'segmented',
    items: undefined,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
}>();

const registeredPanes = reactive<TabItem[]>([]);

function registerPane(pane: TabItem): void {
  const existing = registeredPanes.find((item) => item.name === pane.name);
  if (existing) {
    existing.label = pane.label;
    existing.count = pane.count;
    existing.disabled = pane.disabled;
  } else {
    registeredPanes.push(pane);
  }
}

function unregisterPane(name: string): void {
  const idx = registeredPanes.findIndex((item) => item.name === name);
  if (idx !== -1) {
    registeredPanes.splice(idx, 1);
  }
}

provide('feiTabsContext', {
  activeName: computed(() => props.modelValue),
  registerPane,
  unregisterPane,
});

const tabItems = computed<TabItem[]>(() => (props.items && props.items.length > 0 ? props.items : registeredPanes));

function selectTab(item: TabItem): void {
  if (item.disabled || item.name === props.modelValue) return;
  emit('update:modelValue', item.name);
  emit('change', item.name);
}
</script>

<template>
  <div class="f-tabs">
    <div class="f-tabs__bar" :class="`f-tabs__bar--${variant}`" role="tablist">
      <button
        v-for="item in tabItems"
        :key="item.name"
        type="button"
        role="tab"
        class="f-tabs__tab"
        :class="{ 'is-active': modelValue === item.name }"
        :aria-selected="modelValue === item.name"
        :disabled="item.disabled"
        @click="selectTab(item)"
      >
        <span>{{ item.label }}</span>
        <span v-if="item.count !== undefined" class="f-tabs__count">{{ item.count }}</span>
      </button>
    </div>
    <div v-if="$slots.default" class="f-tabs__panels">
      <slot />
    </div>
  </div>
</template>
