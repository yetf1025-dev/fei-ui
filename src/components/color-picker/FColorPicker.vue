<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useFloating } from '../../utils/floating';
import FInput from '../input/FInput.vue';

defineOptions({ name: 'FColorPicker' });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    presets?: string[];
    disabled?: boolean;
    teleport?: boolean;
  }>(),
  {
    modelValue: '#7b61ff',
    presets: () => ['#7b61ff', '#2d8cf0', '#10b981', '#d97706', '#e11d48', '#6b6b76', '#252529'],
    disabled: false,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
}>();

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const hexInput = ref(props.modelValue);

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
});

watch(
  () => props.modelValue,
  (val) => {
    hexInput.value = val;
  }
);

function commitColor(hex: string): void {
  const normalized = hex.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(normalized)) return;
  emit('update:modelValue', normalized);
  emit('change', normalized);
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) return;
  isOpen.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') isOpen.value = false;
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div ref="rootRef" style="display: inline-block">
    <button
      ref="triggerRef"
      type="button"
      class="f-color-trigger"
      :disabled="disabled"
      @click="!disabled && (isOpen = !isOpen)"
    >
      <span class="f-color-swatch" :style="{ background: modelValue }" />
      <span>{{ modelValue }}</span>
    </button>

    <Teleport to="body" :disabled="!teleport">
      <div
        v-if="isOpen"
        ref="panelRef"
        class="f-color-panel"
        :class="teleport ? 'f-floating' : 'f-select__menu'"
        :style="teleport ? floatingStyle : undefined"
      >
        <div class="f-color-presets">
          <button
            v-for="c in presets"
            :key="c"
            type="button"
            class="f-color-dot"
            :class="{ 'is-active': modelValue.toLowerCase() === c.toLowerCase() }"
            :style="{ background: c }"
            :aria-label="c"
            @click="commitColor(c)"
          />
        </div>
        <div class="f-row">
          <input
            type="color"
            :value="modelValue"
            aria-label="自定义颜色"
            style="width: 32px; height: 28px; border: none; background: transparent; padding: 0"
            @input="commitColor(($event.target as HTMLInputElement).value)"
          />
          <FInput
            v-model="hexInput"
            size="sm"
            placeholder="#7b61ff"
            @change="commitColor(hexInput)"
            @enter="commitColor(hexInput)"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>
