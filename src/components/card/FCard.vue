<script setup lang="ts">
defineOptions({ name: 'FCard' });

withDefaults(
  defineProps<{
    title?: string;
    hint?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hoverable?: boolean;
  }>(),
  {
    title: undefined,
    hint: undefined,
    padding: 'md',
    hoverable: false,
  }
);
</script>

<template>
  <section class="f-card" :class="{ 'is-hoverable': hoverable }">
    <header v-if="title || $slots.header || $slots.extra" class="f-card__head">
      <slot name="header">
        <div class="f-card__title-wrap">
          <h3 v-if="title" class="f-card__title">{{ title }}</h3>
          <span v-if="hint" class="f-card__hint">{{ hint }}</span>
        </div>
      </slot>
      <div v-if="$slots.extra" class="f-card__extra">
        <slot name="extra" />
      </div>
    </header>
    <div class="f-card__body" :class="`f-card__body--${padding}`">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="f-card__foot">
      <slot name="footer" />
    </footer>
  </section>
</template>
