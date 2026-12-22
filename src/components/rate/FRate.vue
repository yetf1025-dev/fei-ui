<script setup lang="ts">
import { computed, ref } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FRate' });

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    count?: number;
    allowHalf?: boolean;
    allowClear?: boolean;
    disabled?: boolean;
    showText?: boolean;
    texts?: string[];
  }>(),
  {
    modelValue: 0,
    count: 5,
    allowHalf: false,
    allowClear: true,
    disabled: false,
    showText: false,
    texts: () => ['极差', '较差', '一般', '不错', '极佳'],
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
  change: [value: number];
}>();

const hoverValue = ref<number | null>(null);
const currentDisplay = computed(() => hoverValue.value ?? props.modelValue);

const activeText = computed(() => {
  const idx = Math.ceil(currentDisplay.value) - 1;
  return idx >= 0 && idx < props.texts.length ? props.texts[idx] : '';
});

function resolveValue(index: number, event: MouseEvent): number {
  if (!props.allowHalf) return index;
  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  if (rect.width > 0 && event.clientX - rect.left < rect.width / 2) {
    return index - 0.5;
  }
  return index;
}

function onMove(index: number, event: MouseEvent): void {
  if (props.disabled) return;
  hoverValue.value = resolveValue(index, event);
}

function onClick(index: number, event: MouseEvent): void {
  if (props.disabled) return;
  const picked = resolveValue(index, event);
  const next = props.allowClear && picked === props.modelValue ? 0 : picked;
  emit('update:modelValue', next);
  emit('change', next);
}
</script>

<template>
  <div class="f-rate" @mouseleave="hoverValue = null">
    <div class="f-rate__stars" role="radiogroup" aria-label="评分">
      <button
        v-for="n in count"
        :key="n"
        type="button"
        class="f-rate__star"
        :class="{ 'is-active': currentDisplay >= n }"
        :disabled="disabled"
        :aria-label="`${n} 星`"
        @mousemove="onMove(n, $event)"
        @click="onClick(n, $event)"
      >
        <FIcon :name="currentDisplay >= n ? 'starFilled' : 'star'" :size="18" />
        <span
          v-if="allowHalf && currentDisplay >= n - 0.5 && currentDisplay < n"
          class="f-rate__half"
        >
          <FIcon name="starFilled" :size="18" />
        </span>
      </button>
    </div>
    <span v-if="showText && activeText" class="f-rate__text">{{ activeText }}</span>
  </div>
</template>
