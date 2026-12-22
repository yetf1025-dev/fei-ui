<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { markNotificationContainerMounted, notificationList, notify } from './notify';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FNotificationContainer' });

onMounted(() => {
  markNotificationContainerMounted(true);
});

onBeforeUnmount(() => {
  markNotificationContainerMounted(false);
});

function iconFor(tone: string): string {
  if (tone === 'success') return 'checkCircle';
  if (tone === 'error') return 'xCircle';
  if (tone === 'warn') return 'alert';
  return 'info';
}
</script>

<template>
  <div class="f-notifications" aria-live="polite">
    <div
      v-for="item in notificationList"
      :key="item.id"
      class="f-notification"
      :class="`f-notification--${item.tone}`"
      role="status"
    >
      <FIcon class="f-notification__icon" :name="iconFor(item.tone)" :size="18" />
      <div class="f-notification__body">
        <div class="f-notification__title">{{ item.title }}</div>
        <div v-if="item.description" class="f-notification__desc">{{ item.description }}</div>
      </div>
      <button
        v-if="item.closable"
        type="button"
        class="f-notification__close"
        aria-label="关闭通知"
        @click="notify.close(item.id)"
      >
        <FIcon name="close" :size="14" />
      </button>
    </div>
  </div>
</template>
