<script setup lang="ts">
defineOptions({ name: 'FDivider' });

withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical';
    dashed?: boolean;
    align?: 'left' | 'center' | 'right';
  }>(),
  {
    direction: 'horizontal',
    dashed: false,
    align: 'center',
  }
);
</script>

<template>
  <span
    v-if="direction === 'vertical'"
    class="f-divider--vertical"
    :class="{ 'is-dashed': dashed }"
    role="separator"
    aria-orientation="vertical"
  />
  <div
    v-else
    class="f-divider"
    :class="[
      `f-divider--${align}`,
      {
        'is-dashed': dashed,
        'f-divider--empty': !$slots.default,
      },
    ]"
    role="separator"
  >
    <span v-if="$slots.default" class="f-divider__text">
      <slot />
    </span>
  </div>
</template>
