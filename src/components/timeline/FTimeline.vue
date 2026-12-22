<script setup lang="ts">
defineOptions({ name: 'FTimeline' });

withDefaults(
  defineProps<{
    pending?: boolean;
  }>(),
  {
    pending: false,
  }
);
</script>

<template>
  <ul class="f-timeline">
    <slot />
    <li v-if="pending" class="f-timeline-item">
      <div class="f-timeline-item__rail">
        <span class="f-timeline-item__dot f-timeline-item__dot--info" />
      </div>
      <div class="f-timeline-item__content">
        <span class="f-muted">等待后续步骤...</span>
      </div>
    </li>
  </ul>
</template>
