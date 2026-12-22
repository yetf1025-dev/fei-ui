<script setup lang="ts">
import { inject, type ComputedRef } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FBreadcrumbItem' });

const props = withDefaults(
  defineProps<{
    href?: string;
    icon?: string;
    current?: boolean;
  }>(),
  {
    href: undefined,
    icon: undefined,
    current: false,
  }
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const separator = inject<ComputedRef<string> | null>('feiBreadcrumbSeparator', null);

function handleClick(event: MouseEvent): void {
  if (props.current) {
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <span class="f-breadcrumb__item">
    <a
      v-if="href && !current"
      class="f-breadcrumb__link"
      :href="href"
      @click="handleClick"
    >
      <FIcon v-if="icon" :name="icon" :size="14" />
      <slot />
    </a>
    <button
      v-else-if="!current"
      type="button"
      class="f-breadcrumb__link"
      @click="handleClick"
    >
      <FIcon v-if="icon" :name="icon" :size="14" />
      <slot />
    </button>
    <span v-else class="f-breadcrumb__link is-current" aria-current="page">
      <FIcon v-if="icon" :name="icon" :size="14" />
      <slot />
    </span>
    <span v-if="!current" class="f-breadcrumb__sep" aria-hidden="true">
      {{ separator ?? '/' }}
    </span>
  </span>
</template>
