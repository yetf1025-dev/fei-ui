<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FBackTop' });

const props = withDefaults(
  defineProps<{
    visibilityHeight?: number;
    right?: number;
    bottom?: number;
    target?: string;
  }>(),
  {
    visibilityHeight: 300,
    right: 28,
    bottom: 28,
    target: undefined,
  }
);

const emit = defineEmits<{
  click: [];
}>();

const visible = ref(false);
let scrollEl: HTMLElement | Window | null = null;

function getScrollTop(): number {
  if (!scrollEl) return 0;
  if (scrollEl === window) {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }
  return (scrollEl as HTMLElement).scrollTop;
}

function onScroll(): void {
  visible.value = getScrollTop() >= props.visibilityHeight;
}

function scrollToTop(): void {
  if (scrollEl === window) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (scrollEl) {
    (scrollEl as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' });
  }
  emit('click');
}

onMounted(() => {
  if (typeof window === 'undefined') return;
  scrollEl = props.target ? (document.querySelector(props.target) as HTMLElement | null) ?? window : window;
  scrollEl.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});

onBeforeUnmount(() => {
  scrollEl?.removeEventListener('scroll', onScroll);
});
</script>

<template>
  <button
    v-if="visible"
    type="button"
    class="f-back-top"
    aria-label="回到顶部"
    :style="{ right: `${right}px`, bottom: `${bottom}px` }"
    @click="scrollToTop"
  >
    <slot>
      <FIcon name="arrowUp" :size="16" />
    </slot>
  </button>
</template>
