<script setup lang="ts">
defineOptions({ name: 'FListItem' });

withDefaults(
  defineProps<{
    title?: string;
    description?: string;
  }>(),
  {
    title: undefined,
    description: undefined,
  }
);
</script>

<template>
  <div class="f-list-item" role="listitem">
    <div v-if="$slots.prefix" class="f-list-item__prefix">
      <slot name="prefix" />
    </div>
    <div class="f-list-item__main">
      <div v-if="title" class="f-list-item__title">{{ title }}</div>
      <div v-if="description" class="f-list-item__desc">{{ description }}</div>
      <slot />
    </div>
    <div v-if="$slots.extra" class="f-list-item__extra">
      <slot name="extra" />
    </div>
    <div v-if="$slots.actions" class="f-list-item__actions">
      <slot name="actions" />
    </div>
  </div>
</template>
