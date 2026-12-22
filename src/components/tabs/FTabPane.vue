<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, watch, type ComputedRef } from 'vue';
import type { TabItem } from '../../types';

defineOptions({ name: 'FTabPane' });

const props = withDefaults(
  defineProps<{
    name: string;
    label: string;
    count?: number | string;
    disabled?: boolean;
  }>(),
  {
    count: undefined,
    disabled: false,
  }
);

const ctx = inject<{
  activeName: ComputedRef<string>;
  registerPane: (pane: TabItem) => void;
  unregisterPane: (name: string) => void;
} | null>('feiTabsContext', null);

const isActive = computed(() => ctx?.activeName.value === props.name);

onMounted(() => {
  ctx?.registerPane({
    name: props.name,
    label: props.label,
    count: props.count,
    disabled: props.disabled,
  });
});

watch(
  () => [props.name, props.label, props.count, props.disabled],
  () => {
    ctx?.registerPane({
      name: props.name,
      label: props.label,
      count: props.count,
      disabled: props.disabled,
    });
  }
);

onBeforeUnmount(() => {
  ctx?.unregisterPane(props.name);
});
</script>

<template>
  <div v-if="isActive" class="f-tabs__pane" role="tabpanel">
    <slot />
  </div>
</template>
