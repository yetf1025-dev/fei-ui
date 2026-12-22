<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted } from 'vue';

defineOptions({ name: 'FCarouselItem' });

const id = Symbol('slide');
const ctx = inject<{
  registerSlide: (s: symbol) => void;
  unregisterSlide: (s: symbol) => void;
} | null>('feiCarouselContext', null);

onMounted(() => ctx?.registerSlide(id));
onBeforeUnmount(() => ctx?.unregisterSlide(id));
</script>

<template>
  <div class="f-carousel__slide">
    <slot />
  </div>
</template>
