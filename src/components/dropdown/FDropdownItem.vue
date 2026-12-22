<script setup lang="ts">
import { inject } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FDropdownItem' });

const props = withDefaults(
  defineProps<{
    command?: string | number;
    icon?: string;
    danger?: boolean;
    disabled?: boolean;
    divided?: boolean;
  }>(),
  {
    command: undefined,
    icon: undefined,
    danger: false,
    disabled: false,
    divided: false,
  }
);

const ctx = inject<{ onSelect: (cmd: string | number) => void } | null>('feiDropdownContext', null);

function handleClick(): void {
  if (props.disabled) return;
  if (props.command !== undefined) {
    ctx?.onSelect(props.command);
  }
}
</script>

<template>
  <li v-if="divided" class="f-dropdown__divider" role="separator" />
  <li role="none">
    <button
      type="button"
      role="menuitem"
      class="f-dropdown__item"
      :class="{ 'is-danger': danger }"
      :disabled="disabled"
      @click="handleClick"
    >
      <FIcon v-if="icon" :name="icon" :size="14" />
      <slot />
    </button>
  </li>
</template>
