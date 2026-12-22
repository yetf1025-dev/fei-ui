<script setup lang="ts">
import { computed, provide } from 'vue';

defineOptions({ name: 'FBreadcrumb' });

const props = withDefaults(
  defineProps<{
    separator?: string;
  }>(),
  {
    separator: '/',
  }
);

provide(
  'feiBreadcrumbSeparator',
  computed(() => props.separator)
);
</script>

<template>
  <nav class="f-breadcrumb" aria-label="面包屑导航">
    <slot />
  </nav>
</template>
