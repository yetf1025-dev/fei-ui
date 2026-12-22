<script setup lang="ts">
defineOptions({ name: 'FDescriptionItem' });

withDefaults(
  defineProps<{
    label: string;
    span?: number;
  }>(),
  {
    span: 1,
  }
);
</script>

<template>
  <div class="f-desc__item" :style="span > 1 ? { gridColumn: `span ${span}` } : undefined">
    <dt class="f-desc__label">{{ label }}</dt>
    <dd class="f-desc__value" style="margin: 0">
      <slot />
    </dd>
  </div>
</template>
