<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FAvatar' });

const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    text?: string;
    icon?: string;
    size?: 'sm' | 'md' | 'lg' | number;
    shape?: 'circle' | 'square';
    tone?: 'default' | 'accent' | 'info' | 'success' | 'warn' | 'error';
    status?: 'online' | 'busy' | 'offline';
  }>(),
  {
    src: undefined,
    alt: '',
    text: undefined,
    icon: undefined,
    size: 'md',
    shape: 'circle',
    tone: 'default',
    status: undefined,
  }
);

const imgFailed = ref(false);

watch(
  () => props.src,
  () => {
    imgFailed.value = false;
  }
);

const customStyle = computed(() => {
  if (typeof props.size !== 'number') return undefined;
  return {
    width: `${props.size}px`,
    height: `${props.size}px`,
    fontSize: `${Math.max(11, Math.round(props.size * 0.38))}px`,
  };
});

const initials = computed(() => {
  if (props.text) return props.text.slice(0, 2).toUpperCase();
  if (props.alt) return props.alt.slice(0, 2).toUpperCase();
  return '';
});
</script>

<template>
  <span
    class="f-avatar-comp"
    :class="[
      typeof size === 'string' ? `f-avatar-comp--${size}` : '',
      `f-avatar-comp--${shape}`,
      tone !== 'default' ? `f-avatar-comp--${tone}` : '',
    ]"
    :style="customStyle"
  >
    <img
      v-if="src && !imgFailed"
      class="f-avatar-comp__img"
      :src="src"
      :alt="alt"
      @error="imgFailed = true"
    />
    <FIcon v-else-if="icon" :name="icon" :size="typeof size === 'number' ? Math.round(size * 0.5) : 16" />
    <span v-else>
      <slot>{{ initials }}</slot>
    </span>

    <span v-if="status" class="f-avatar-comp__status" :class="`f-avatar-comp__status--${status}`" />
  </span>
</template>
