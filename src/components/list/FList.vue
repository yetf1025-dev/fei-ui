<script setup lang="ts">
defineOptions({ name: 'FList' });

withDefaults(
  defineProps<{
    bordered?: boolean;
    hoverable?: boolean;
    size?: 'sm' | 'md';
    split?: boolean;
  }>(),
  {
    bordered: true,
    hoverable: false,
    size: 'md',
    split: true,
  }
);
</script>

<template>
  <div
    class="f-list"
    :class="[
      `f-list--${size}`,
      {
        'is-bordered': bordered,
        'is-hoverable': hoverable,
        'is-split': split,
      },
    ]"
    role="list"
  >
    <slot />
  </div>
</template>
