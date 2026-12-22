<script setup lang="ts">
import { computed, inject } from 'vue';
import FIcon from '../icon/FIcon.vue';
import type { MenuContext } from './FMenu.vue';

defineOptions({ name: 'FMenuItem' });

const props = withDefaults(
  defineProps<{
    itemKey: string;
    icon?: string;
    disabled?: boolean;
    badge?: string | number;
  }>(),
  {
    icon: undefined,
    disabled: false,
    badge: undefined,
  }
);

const menuCtx = inject<MenuContext | null>('feiMenuContext', null);
const subClose = inject<(() => void) | null>('feiSubMenuClose', null);

const isActive = computed(() => menuCtx?.activeKey.value === props.itemKey);

function handleClick(): void {
  if (props.disabled) return;
  menuCtx?.selectItem(props.itemKey);
  subClose?.();
}
</script>

<template>
  <li role="none">
    <button
      type="button"
      role="menuitem"
      class="f-menu__item"
      :class="{ 'is-active': isActive }"
      :disabled="disabled"
      @click="handleClick"
    >
      <FIcon v-if="icon" :name="icon" :size="16" />
      <span class="f-menu__item-label"><slot /></span>
      <span v-if="badge !== undefined" class="f-menu__badge">{{ badge }}</span>
    </button>
  </li>
</template>
