<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { AutoCompleteOption, ControlSize } from '../../types';
import { useFloating } from '../../utils/floating';

defineOptions({ name: 'FAutoComplete' });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    options: (string | AutoCompleteOption)[];
    placeholder?: string;
    size?: ControlSize;
    disabled?: boolean;
    trigger?: string;
    teleport?: boolean;
  }>(),
  {
    modelValue: '',
    placeholder: '',
    size: 'md',
    disabled: false,
    trigger: undefined,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  select: [option: AutoCompleteOption];
}>();

const rootRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const activeIdx = ref(-1);

const { floatingStyle } = useFloating(rootRef, panelRef, isOpen, {
  placement: 'bottom-start',
  matchWidth: true,
});

const normalizedOptions = computed<AutoCompleteOption[]>(() =>
  props.options.map((opt) => (typeof opt === 'string' ? { label: opt, value: opt } : opt))
);

const mentionContext = computed(() => {
  if (!props.trigger) return null;
  const idx = props.modelValue.lastIndexOf(props.trigger);
  if (idx === -1) return null;
  const after = props.modelValue.slice(idx + props.trigger.length);
  if (/\s/.test(after)) return null;
  return { idx, query: after.toLowerCase() };
});

const filteredOptions = computed(() => {
  if (props.trigger) {
    if (!mentionContext.value) return [];
    const q = mentionContext.value.query;
    return normalizedOptions.value.filter(
      (o) => !q || o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
  }
  const q = props.modelValue.trim().toLowerCase();
  if (!q) return normalizedOptions.value;
  return normalizedOptions.value.filter(
    (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
  );
});

function onInput(event: Event): void {
  const val = (event.target as HTMLInputElement).value;
  emit('update:modelValue', val);
  activeIdx.value = 0;
  if (props.trigger) {
    const idx = val.lastIndexOf(props.trigger);
    const after = idx >= 0 ? val.slice(idx + props.trigger.length) : '';
    isOpen.value = idx >= 0 && !/\s/.test(after);
  } else {
    isOpen.value = true;
  }
}

function chooseOption(opt: AutoCompleteOption): void {
  if (props.trigger && mentionContext.value) {
    const prefix = props.modelValue.slice(0, mentionContext.value.idx);
    emit('update:modelValue', `${prefix}${props.trigger}${opt.value} `);
  } else {
    emit('update:modelValue', opt.value);
  }
  emit('select', opt);
  isOpen.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (!isOpen.value || filteredOptions.value.length === 0) return;
  if (event.key === 'Escape') {
    isOpen.value = false;
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    activeIdx.value = (activeIdx.value + 1) % filteredOptions.value.length;
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    activeIdx.value = (activeIdx.value - 1 + filteredOptions.value.length) % filteredOptions.value.length;
  } else if (event.key === 'Enter' && activeIdx.value >= 0) {
    event.preventDefault();
    chooseOption(filteredOptions.value[activeIdx.value]);
  }
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) return;
  isOpen.value = false;
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
});
</script>

<template>
  <div ref="rootRef" style="position: relative; width: 100%">
    <div class="f-input-wrap" :class="[`f-input-wrap--${size}`, { 'is-disabled': disabled }]">
      <input
        type="text"
        class="f-input__control"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        @focus="!trigger && (isOpen = true)"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>

    <Teleport to="body" :disabled="!teleport">
      <ul
        v-if="isOpen && filteredOptions.length > 0"
        ref="panelRef"
        class="f-select__menu"
        :class="{ 'f-floating': teleport }"
        :style="teleport ? floatingStyle : undefined"
        role="listbox"
      >
        <li
          v-for="(opt, idx) in filteredOptions"
          :key="opt.value"
          role="option"
          class="f-select__option"
          :class="{ 'is-highlighted': idx === activeIdx }"
          @mouseenter="activeIdx = idx"
          @click="chooseOption(opt)"
        >
          <span>{{ opt.label }}</span>
          <span v-if="opt.description" class="f-tertiary" style="font-size: 11.5px">{{ opt.description }}</span>
        </li>
      </ul>
    </Teleport>
  </div>
</template>
