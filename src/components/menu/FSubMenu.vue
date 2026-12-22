<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, provide, ref } from 'vue';
import FIcon from '../icon/FIcon.vue';
import type { MenuContext } from './FMenu.vue';

defineOptions({ name: 'FSubMenu' });

const props = withDefaults(
  defineProps<{
    itemKey: string;
    title: string;
    icon?: string;
  }>(),
  {
    icon: undefined,
  }
);

const menuCtx = inject<MenuContext | null>('feiMenuContext', null);
const rootRef = ref<HTMLElement | null>(null);
const popoverOpen = ref(false);

const isPopoverMode = computed(
  () => menuCtx?.mode.value === 'horizontal' || Boolean(menuCtx?.collapsed.value)
);

const isOpen = computed(() =>
  isPopoverMode.value ? popoverOpen.value : Boolean(menuCtx?.openKeys.value.includes(props.itemKey))
);

function toggle(): void {
  if (isPopoverMode.value) {
    popoverOpen.value = !popoverOpen.value;
    return;
  }
  menuCtx?.toggleSub(props.itemKey);
}

provide('feiSubMenuClose', () => {
  if (isPopoverMode.value) {
    popoverOpen.value = false;
  }
});

function onDocClick(event: MouseEvent): void {
  if (!isPopoverMode.value || !popoverOpen.value || !rootRef.value) return;
  if (!rootRef.value.contains(event.target as Node)) {
    popoverOpen.value = false;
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
  <li ref="rootRef" class="f-menu__sub" :class="{ 'is-open': isOpen }" role="none">
    <button
      type="button"
      class="f-menu__item"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <FIcon v-if="icon" :name="icon" :size="16" />
      <span class="f-menu__item-label">{{ title }}</span>
      <FIcon class="f-menu__arrow" name="chevronDown" :size="14" />
    </button>

    <ul
      v-if="isOpen"
      :class="isPopoverMode ? 'f-menu__sub-popover' : 'f-menu__sub-children'"
      role="menu"
    >
      <slot />
    </ul>
  </li>
</template>
