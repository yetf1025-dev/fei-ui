<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useFloating } from '../../utils/floating';

defineOptions({ name: 'FPopover' });

const props = withDefaults(
  defineProps<{
    title?: string;
    content?: string;
    trigger?: 'click' | 'hover';
    placement?: 'top' | 'bottom' | 'left' | 'right';
    width?: string;
    open?: boolean;
    teleport?: boolean;
  }>(),
  {
    title: undefined,
    content: undefined,
    trigger: 'click',
    placement: 'top',
    width: '240px',
    open: undefined,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const innerOpen = ref(Boolean(props.open));

const { floatingStyle } = useFloating(triggerRef, panelRef, innerOpen, {
  placement: computed(() => props.placement),
});

watch(
  () => props.open,
  (val) => {
    if (val !== undefined) innerOpen.value = val;
  }
);

function setOpen(next: boolean): void {
  innerOpen.value = next;
  emit('update:open', next);
}

function toggle(): void {
  setOpen(!innerOpen.value);
}

function onDocClick(event: MouseEvent): void {
  if (!innerOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  setOpen(false);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && innerOpen.value) {
    setOpen(false);
  }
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
    class="f-popover-wrap"
    @mouseenter="trigger === 'hover' ? setOpen(true) : undefined"
    @mouseleave="trigger === 'hover' ? setOpen(false) : undefined"
  >
    <div ref="triggerRef" style="display: inline-flex" @click="trigger === 'click' ? toggle() : undefined">
      <slot />
    </div>

    <Teleport to="body" :disabled="!teleport">
      <div
        v-if="innerOpen"
        ref="panelRef"
        class="f-popover"
        :class="teleport ? 'f-floating' : `f-popover--${placement}`"
        :style="[teleport ? floatingStyle : undefined, { width }]"
        role="dialog"
        @mouseenter="trigger === 'hover' ? setOpen(true) : undefined"
        @mouseleave="trigger === 'hover' ? setOpen(false) : undefined"
      >
        <div v-if="title" class="f-popover__title">{{ title }}</div>
        <div class="f-popover__body">
          <slot name="content">{{ content }}</slot>
        </div>
      </div>
    </Teleport>
  </div>
</template>
