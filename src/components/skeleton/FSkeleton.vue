<script setup lang="ts">
defineOptions({ name: 'FSkeleton' });

withDefaults(
  defineProps<{
    loading?: boolean;
    rows?: number;
    avatar?: boolean;
    title?: boolean;
    animated?: boolean;
  }>(),
  {
    loading: true,
    rows: 3,
    avatar: false,
    title: true,
    animated: true,
  }
);
</script>

<template>
  <div v-if="loading" class="f-skeleton" :class="{ 'is-animated': animated }" aria-busy="true">
    <div v-if="avatar" class="f-skeleton__avatar" />
    <div class="f-skeleton__lines">
      <div v-if="title" class="f-skeleton__bar f-skeleton__bar--title" />
      <div
        v-for="n in rows"
        :key="n"
        class="f-skeleton__bar"
        :style="{ width: n === rows ? '66%' : '100%' }"
      />
    </div>
  </div>
  <slot v-else />
</template>
