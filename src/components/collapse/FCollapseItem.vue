<script setup lang="ts">
import { computed, inject } from 'vue';
import FIcon from '../icon/FIcon.vue';
import type { CollapseContext } from './FCollapse.vue';

defineOptions({ name: 'FCollapseItem' });

const props = withDefaults(
  defineProps<{
    name: string;
    title: string;
    extra?: string;
    disabled?: boolean;
  }>(),
  {
    extra: undefined,
    disabled: false,
  }
);

const ctx = inject<CollapseContext | null>('feiCollapseContext', null);
const isOpen = computed(() => Boolean(ctx?.activeNames.value.includes(props.name)));

function toggle(): void {
  if (props.disabled) return;
  ctx?.toggleItem(props.name);
}
</script>

<template>
  <div class="f-collapse-item" :class="{ 'is-open': isOpen }">
    <button
      type="button"
      class="f-collapse-item__head"
      :aria-expanded="isOpen"
      :disabled="disabled"
      @click="toggle"
    >
      <span class="f-row" style="gap: 8px">
        <FIcon class="f-collapse-item__arrow" name="chevronRight" :size="14" />
        <span>{{ title }}</span>
      </span>
      <span v-if="extra || $slots.extra" class="f-collapse-item__extra">
        <slot name="extra">{{ extra }}</slot>
      </span>
    </button>
    <div v-if="isOpen" class="f-collapse-item__body">
      <slot />
    </div>
  </div>
</template>
