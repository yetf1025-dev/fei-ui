<script setup lang="ts">
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FTag' });

const props = withDefaults(
  defineProps<{
    tone?: 'default' | 'accent' | 'info' | 'success' | 'warn' | 'error';
    closable?: boolean;
    checkable?: boolean;
    checked?: boolean;
    size?: 'sm' | 'md';
  }>(),
  {
    tone: 'default',
    closable: false,
    checkable: false,
    checked: false,
    size: 'md',
  }
);

const emit = defineEmits<{
  close: [event: MouseEvent];
  'update:checked': [value: boolean];
}>();

function onClick(): void {
  if (!props.checkable) return;
  emit('update:checked', !props.checked);
}

function onClose(event: MouseEvent): void {
  emit('close', event);
}
</script>

<template>
  <span
    class="f-tag"
    :class="[
      `f-tag--${tone}`,
      `f-tag--${size}`,
      {
        'is-checkable': checkable,
        'is-checked': checkable && checked,
      },
    ]"
    :role="checkable ? 'button' : undefined"
    :aria-pressed="checkable ? checked : undefined"
    @click="onClick"
  >
    <slot />
    <button
      v-if="closable"
      type="button"
      class="f-tag__close"
      aria-label="移除标签"
      @click.stop="onClose"
    >
      <FIcon name="close" :size="11" />
    </button>
  </span>
</template>
