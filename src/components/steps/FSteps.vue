<script setup lang="ts">
import type { StepItem } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FSteps' });

const props = withDefaults(
  defineProps<{
    current: number;
    items: StepItem[];
    clickable?: boolean;
  }>(),
  {
    clickable: false,
  }
);

const emit = defineEmits<{
  change: [index: number];
}>();

function resolveStatus(item: StepItem, index: number): 'wait' | 'process' | 'finish' | 'error' {
  if (item.status) return item.status;
  if (index < props.current) return 'finish';
  if (index === props.current) return 'process';
  return 'wait';
}

function handleStepClick(index: number): void {
  if (!props.clickable) return;
  emit('change', index);
}
</script>

<template>
  <div class="f-steps" role="list">
    <div
      v-for="(item, idx) in items"
      :key="idx"
      class="f-step"
      :class="`is-${resolveStatus(item, idx)}`"
      role="listitem"
    >
      <button
        type="button"
        class="f-step__trigger"
        :class="{ 'is-clickable': clickable }"
        :disabled="!clickable"
        @click="handleStepClick(idx)"
      >
        <span class="f-step__num">
          <FIcon v-if="resolveStatus(item, idx) === 'finish'" name="check" :size="13" />
          <FIcon v-else-if="resolveStatus(item, idx) === 'error'" name="close" :size="13" />
          <template v-else>{{ idx + 1 }}</template>
        </span>
        <span class="f-step__meta">
          <span class="f-step__title">{{ item.title }}</span>
          <span v-if="item.description" class="f-step__desc">{{ item.description }}</span>
        </span>
      </button>
      <span v-if="idx < items.length - 1" class="f-step__line" aria-hidden="true" />
    </div>
  </div>
</template>
