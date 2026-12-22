<script setup lang="ts">
import { computed, ref } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FAlert' });

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'info' | 'success' | 'warn' | 'error';
    title?: string;
    closable?: boolean;
    showIcon?: boolean;
  }>(),
  {
    tone: 'info',
    title: undefined,
    closable: false,
    showIcon: true,
  }
);

const emit = defineEmits<{
  close: [];
}>();

const visible = ref(true);

const iconName = computed(() => {
  if (props.tone === 'success') return 'check';
  if (props.tone === 'warn' || props.tone === 'error') return 'alert';
  return 'info';
});

function handleClose(): void {
  visible.value = false;
  emit('close');
}
</script>

<template>
  <div v-if="visible" class="f-alert" :class="`f-alert--${tone}`" role="alert">
    <FIcon v-if="showIcon" class="f-alert__icon" :name="iconName" :size="15" />
    <div class="f-alert__body">
      <div v-if="title" class="f-alert__title">{{ title }}</div>
      <div>
        <slot />
      </div>
    </div>
    <button
      v-if="closable"
      type="button"
      class="f-alert__close"
      aria-label="关闭提示"
      @click="handleClose"
    >
      <FIcon name="close" :size="14" />
    </button>
  </div>
</template>
