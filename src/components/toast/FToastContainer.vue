<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { markToastContainerMounted, toastList } from './toast';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FToastContainer' });

onMounted(() => {
  markToastContainerMounted(true);
});

onBeforeUnmount(() => {
  markToastContainerMounted(false);
});

function iconFor(tone: string): string {
  if (tone === 'success') return 'check';
  if (tone === 'error' || tone === 'warn') return 'alert';
  return 'info';
}
</script>

<template>
  <div class="f-toasts" aria-live="polite">
    <div
      v-for="item in toastList"
      :key="item.id"
      class="f-toast"
      :class="`f-toast--${item.tone}`"
      role="status"
    >
      <FIcon class="f-toast__icon" :name="iconFor(item.tone)" :size="15" />
      <span>{{ item.message }}</span>
    </div>
  </div>
</template>
