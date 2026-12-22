<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useBodyScrollLock } from '../../utils/floating';
import FButton from '../button/FButton.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FImage' });

const props = withDefaults(
  defineProps<{
    src: string;
    alt?: string;
    width?: string;
    height?: string;
    fit?: 'cover' | 'contain' | 'fill' | 'none';
    preview?: boolean;
  }>(),
  {
    alt: '',
    width: '100%',
    height: 'auto',
    fit: 'cover',
    preview: true,
  }
);

const failed = ref(false);
const previewOpen = ref(false);
const scale = ref(1);
const rotate = ref(0);

useBodyScrollLock(previewOpen);

watch(
  () => props.src,
  () => {
    failed.value = false;
  }
);

const previewTransform = computed(() => `scale(${scale.value}) rotate(${rotate.value}deg)`);

function openPreview(): void {
  if (!props.preview || failed.value) return;
  scale.value = 1;
  rotate.value = 0;
  previewOpen.value = true;
}

function closePreview(): void {
  previewOpen.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (previewOpen.value && event.key === 'Escape') {
    closePreview();
  }
}

watch(previewOpen, (open) => {
  if (typeof document === 'undefined') return;
  if (open) document.addEventListener('keydown', onKeydown);
  else document.removeEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onKeydown);
  }
});
</script>

<template>
  <div
    class="f-image"
    :class="{ 'is-previewable': preview && !failed }"
    :style="{ width, height }"
    @click="openPreview"
  >
    <img
      v-if="!failed"
      class="f-image__img"
      :src="src"
      :alt="alt"
      :style="{ objectFit: fit }"
      @error="failed = true"
    />
    <slot v-else name="error">
      <div class="f-image__fallback">
        <FIcon name="file" :size="20" />
        <span>加载失败</span>
      </div>
    </slot>

    <Teleport to="body">
      <div v-if="previewOpen" class="f-image-preview" role="dialog" aria-modal="true" @click.self="closePreview">
        <img
          class="f-image-preview__img"
          :src="src"
          :alt="alt"
          :style="{ transform: previewTransform }"
        />
        <div class="f-image-preview__bar">
          <FButton size="sm" variant="ghost" icon="zoomOut" icon-only aria-label="缩小" @click="scale = Math.max(0.4, Number((scale - 0.2).toFixed(1)))" />
          <FButton size="sm" variant="ghost" icon="zoomIn" icon-only aria-label="放大" @click="scale = Math.min(3, Number((scale + 0.2).toFixed(1)))" />
          <FButton size="sm" variant="ghost" icon="rotateCw" icon-only aria-label="旋转" @click="rotate = (rotate + 90) % 360" />
          <FButton size="sm" variant="ghost" icon="close" icon-only aria-label="关闭预览" @click="closePreview" />
        </div>
      </div>
    </Teleport>
  </div>
</template>
