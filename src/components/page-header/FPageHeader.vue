<script setup lang="ts">
import FButton from '../button/FButton.vue';

defineOptions({ name: 'FPageHeader' });

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    back?: boolean;
  }>(),
  {
    subtitle: undefined,
    back: false,
  }
);

const emit = defineEmits<{
  back: [];
}>();
</script>

<template>
  <div class="f-page-header">
    <div class="f-page-header__left">
      <FButton
        v-if="back"
        variant="ghost"
        size="sm"
        icon="chevronLeft"
        icon-only
        aria-label="返回"
        @click="emit('back')"
      />
      <div>
        <h1 class="f-page-header__title">{{ title }}</h1>
        <p v-if="subtitle" class="f-page-header__sub">{{ subtitle }}</p>
        <div v-if="$slots.meta" class="f-page-header__meta">
          <slot name="meta" />
        </div>
        <slot />
      </div>
    </div>
    <div v-if="$slots.extra" class="f-page-header__extra">
      <slot name="extra" />
    </div>
  </div>
</template>
