<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

defineOptions({ name: 'FSplit' });

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    direction?: 'horizontal' | 'vertical';
    min?: number;
    max?: number;
  }>(),
  {
    modelValue: 0.5,
    direction: 'horizontal',
    min: 0.15,
    max: 0.85,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
  change: [value: number];
}>();

const rootRef = ref<HTMLElement | null>(null);
const dragging = ref(false);

const clampedRatio = computed(() => Math.min(props.max, Math.max(props.min, props.modelValue)));
const firstPaneStyle = computed(() => ({
  flex: `0 0 ${clampedRatio.value * 100}%`,
}));

function updateFromPointer(event: PointerEvent): void {
  if (!rootRef.value) return;
  const rect = rootRef.value.getBoundingClientRect();
  const total = props.direction === 'horizontal' ? rect.width : rect.height;
  if (total <= 0) return;
  const offset = props.direction === 'horizontal' ? event.clientX - rect.left : event.clientY - rect.top;
  const raw = offset / total;
  const next = Number(Math.min(props.max, Math.max(props.min, raw)).toFixed(4));
  emit('update:modelValue', next);
  emit('change', next);
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value) return;
  updateFromPointer(event);
}

function stopDrag(): void {
  dragging.value = false;
  if (typeof document !== 'undefined') {
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', stopDrag);
  }
}

function startDrag(event: PointerEvent): void {
  event.preventDefault();
  dragging.value = true;
  if (typeof document !== 'undefined') {
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', stopDrag);
  }
}

onBeforeUnmount(() => {
  stopDrag();
});
</script>

<template>
  <div
    ref="rootRef"
    class="f-split"
    :class="[
      props.direction === 'vertical' ? 'is-vertical' : 'is-horizontal',
      { 'is-dragging': dragging },
    ]"
  >
    <div class="f-split__pane" :style="firstPaneStyle">
      <slot name="first" />
    </div>
    <div
      class="f-split__handle"
      role="separator"
      :aria-orientation="direction"
      @pointerdown="startDrag"
    >
      <span class="f-split__grip" />
    </div>
    <div class="f-split__pane" style="flex: 1">
      <slot name="second" />
    </div>
  </div>
</template>
