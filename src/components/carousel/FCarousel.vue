<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FCarousel' });

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    autoplay?: boolean;
    interval?: number;
    arrows?: boolean;
    dots?: boolean;
    height?: string;
  }>(),
  {
    modelValue: 0,
    autoplay: false,
    interval: 4000,
    arrows: true,
    dots: true,
    height: '220px',
  }
);

const emit = defineEmits<{
  'update:modelValue': [index: number];
  change: [index: number];
}>();

const slideIds = ref<symbol[]>([]);
const innerIndex = ref(props.modelValue);
let timer: ReturnType<typeof setInterval> | null = null;

watch(
  () => props.modelValue,
  (val) => {
    innerIndex.value = val;
  }
);

const total = computed(() => slideIds.value.length);

function goTo(idx: number): void {
  if (total.value === 0) return;
  const wrapped = ((idx % total.value) + total.value) % total.value;
  innerIndex.value = wrapped;
  emit('update:modelValue', wrapped);
  emit('change', wrapped);
}

function startTimer(): void {
  stopTimer();
  if (props.autoplay && total.value > 1) {
    timer = setInterval(() => {
      goTo(innerIndex.value + 1);
    }, props.interval);
  }
}

function stopTimer(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

provide('feiCarouselContext', {
  registerSlide: (id: symbol) => {
    if (!slideIds.value.includes(id)) slideIds.value.push(id);
  },
  unregisterSlide: (id: symbol) => {
    slideIds.value = slideIds.value.filter((item) => item !== id);
  },
});

watch(() => [props.autoplay, props.interval, total.value], startTimer);

onMounted(startTimer);
onBeforeUnmount(stopTimer);
</script>

<template>
  <div
    class="f-carousel"
    :style="{ height }"
    @mouseenter="stopTimer"
    @mouseleave="startTimer"
  >
    <div
      class="f-carousel__track"
      :style="{ transform: `translateX(-${innerIndex * 100}%)` }"
    >
      <slot />
    </div>

    <button
      v-if="arrows && total > 1"
      type="button"
      class="f-carousel__arrow f-carousel__arrow--prev"
      aria-label="上一张"
      @click="goTo(innerIndex - 1)"
    >
      <FIcon name="chevronLeft" :size="15" />
    </button>

    <button
      v-if="arrows && total > 1"
      type="button"
      class="f-carousel__arrow f-carousel__arrow--next"
      aria-label="下一张"
      @click="goTo(innerIndex + 1)"
    >
      <FIcon name="chevronRight" :size="15" />
    </button>

    <div v-if="dots && total > 1" class="f-carousel__dots">
      <button
        v-for="(_, i) in slideIds"
        :key="i"
        type="button"
        class="f-carousel__dot"
        :class="{ 'is-active': i === innerIndex }"
        :aria-label="`切换到第 ${i + 1} 张`"
        @click="goTo(i)"
      />
    </div>
  </div>
</template>
