<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue';
import { useFloating } from '../../utils/floating';

defineOptions({ name: 'FDropdown' });

const props = withDefaults(
  defineProps<{
    trigger?: 'click' | 'hover';
    placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
    disabled?: boolean;
    teleport?: boolean;
  }>(),
  {
    trigger: 'click',
    placement: 'bottom-start',
    disabled: false,
    teleport: true,
  }
);

const emit = defineEmits<{
  select: [command: string | number];
}>();

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: computed(() => props.placement),
});

function open(): void {
  if (!props.disabled) isOpen.value = true;
}

function close(): void {
  isOpen.value = false;
}

function toggle(): void {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
}

provide('feiDropdownContext', {
  onSelect: (command: string | number) => {
    emit('select', command);
    close();
  },
});

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  close();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') close();
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div
    ref="rootRef"
    class="f-dropdown"
    @mouseenter="trigger === 'hover' ? open() : undefined"
    @mouseleave="trigger === 'hover' ? close() : undefined"
  >
    <div ref="triggerRef" style="display: inline-flex" @click="trigger === 'click' ? toggle() : undefined">
      <slot />
    </div>
    <Teleport to="body" :disabled="!teleport">
      <ul
        v-if="isOpen"
        ref="panelRef"
        class="f-dropdown__menu"
        :class="teleport ? 'f-floating' : `f-dropdown__menu--${placement}`"
        :style="teleport ? floatingStyle : undefined"
        role="menu"
        @mouseenter="trigger === 'hover' ? open() : undefined"
        @mouseleave="trigger === 'hover' ? close() : undefined"
      >
        <slot name="menu" />
      </ul>
    </Teleport>
  </div>
</template>
