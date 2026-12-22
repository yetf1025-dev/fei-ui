<script setup lang="ts">
import { computed, provide, type ComputedRef } from 'vue';

defineOptions({ name: 'FCollapse' });

export interface CollapseContext {
  activeNames: ComputedRef<string[]>;
  toggleItem: (name: string) => void;
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | string[];
    accordion?: boolean;
    bordered?: boolean;
  }>(),
  {
    modelValue: () => [],
    accordion: false,
    bordered: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]];
  change: [value: string | string[]];
}>();

const activeList = computed<string[]>(() => {
  if (Array.isArray(props.modelValue)) return props.modelValue;
  return props.modelValue ? [props.modelValue] : [];
});

function toggleItem(name: string): void {
  const exists = activeList.value.includes(name);
  if (props.accordion) {
    const next = exists ? '' : name;
    const emitted = Array.isArray(props.modelValue) ? (next ? [next] : []) : next;
    emit('update:modelValue', emitted);
    emit('change', emitted);
    return;
  }

  const nextSet = new Set(activeList.value);
  if (exists) nextSet.delete(name);
  else nextSet.add(name);
  const arr = Array.from(nextSet);
  emit('update:modelValue', arr);
  emit('change', arr);
}

provide<CollapseContext>('feiCollapseContext', {
  activeNames: activeList,
  toggleItem,
});
</script>

<template>
  <div class="f-collapse" :class="{ 'is-bordered': bordered }">
    <slot />
  </div>
</template>
