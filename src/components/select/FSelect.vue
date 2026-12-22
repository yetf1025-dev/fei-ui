<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, type ComputedRef } from 'vue';
import { useLocale } from '../../locale/index';
import type { ControlSize, SelectOption } from '../../types';
import { useFloating } from '../../utils/floating';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FSelect' });

type SelectValue = string | number | (string | number)[] | null;

const props = withDefaults(
  defineProps<{
    modelValue?: SelectValue;
    options: SelectOption[];
    placeholder?: string;
    size?: ControlSize;
    disabled?: boolean;
    clearable?: boolean;
    error?: boolean;
    multiple?: boolean;
    filterable?: boolean;
    filterPlaceholder?: string;
    teleport?: boolean;
  }>(),
  {
    modelValue: null,
    placeholder: undefined,
    size: 'md',
    disabled: false,
    clearable: false,
    error: false,
    multiple: false,
    filterable: false,
    filterPlaceholder: undefined,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: SelectValue];
  change: [value: SelectValue];
  clear: [];
}>();

const locale = useLocale();
const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const highlightedIndex = ref(-1);
const query = ref('');

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
  matchWidth: true,
});

const effectivePlaceholder = computed(() => props.placeholder ?? locale.value.selectPlaceholder);
const effectiveFilterPlaceholder = computed(() => props.filterPlaceholder ?? locale.value.filterPlaceholder);

const selectedArray = computed<(string | number)[]>(() => {
  if (!props.multiple) return [];
  return Array.isArray(props.modelValue) ? props.modelValue : [];
});

const selectedOption = computed(() => {
  if (props.multiple) return null;
  return props.options.find((opt) => opt.value === props.modelValue) ?? null;
});

const selectedOptions = computed(() =>
  props.options.filter((opt) => selectedArray.value.includes(opt.value))
);

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!props.filterable || !q) return props.options;
  return props.options.filter((opt) => opt.label.toLowerCase().includes(q));
});

const hasSelection = computed(() =>
  props.multiple ? selectedArray.value.length > 0 : selectedOption.value !== null
);

const canClear = computed(() => props.clearable && !isDisabled.value && hasSelection.value);

function isSelected(opt: SelectOption): boolean {
  if (props.multiple) {
    return selectedArray.value.includes(opt.value);
  }
  return opt.value === props.modelValue;
}

function toggleMenu(): void {
  if (isDisabled.value) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    query.value = '';
    highlightedIndex.value = filteredOptions.value.findIndex((o) => isSelected(o));
  }
}

function closeMenu(): void {
  isOpen.value = false;
  query.value = '';
}

function selectOption(opt: SelectOption): void {
  if (opt.disabled) return;
  if (props.multiple) {
    const next = new Set(selectedArray.value);
    if (next.has(opt.value)) {
      next.delete(opt.value);
    } else {
      next.add(opt.value);
    }
    const arr = Array.from(next);
    emit('update:modelValue', arr);
    emit('change', arr);
    return;
  }
  emit('update:modelValue', opt.value);
  emit('change', opt.value);
  closeMenu();
}

function removeTag(val: string | number): void {
  if (isDisabled.value) return;
  const arr = selectedArray.value.filter((item) => item !== val);
  emit('update:modelValue', arr);
  emit('change', arr);
}

function clearValue(): void {
  const emptyVal: SelectValue = props.multiple ? [] : null;
  emit('update:modelValue', emptyVal);
  emit('change', emptyVal);
  emit('clear');
  closeMenu();
}

function handleKeydown(event: KeyboardEvent): void {
  if (isDisabled.value) return;
  if (event.key === 'Escape') {
    closeMenu();
    return;
  }
  if ((event.key === 'Enter' || event.key === ' ') && !(event.target instanceof HTMLInputElement)) {
    event.preventDefault();
    if (!isOpen.value) {
      toggleMenu();
    } else if (highlightedIndex.value >= 0 && filteredOptions.value[highlightedIndex.value]) {
      selectOption(filteredOptions.value[highlightedIndex.value]);
    }
    return;
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!isOpen.value) {
      toggleMenu();
      return;
    }
    const len = filteredOptions.value.length;
    if (!len) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    let next = highlightedIndex.value;
    for (let i = 0; i < len; i++) {
      next = (next + step + len) % len;
      if (!filteredOptions.value[next].disabled) {
        highlightedIndex.value = next;
        break;
      }
    }
  }
}

function handleDocumentClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  closeMenu();
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
});
</script>

<template>
  <div
    ref="rootRef"
    class="f-select"
    :class="[
      `f-select--${size}`,
      {
        'is-open': isOpen,
        'is-error': error,
      },
    ]"
    @keydown="handleKeydown"
  >
    <button
      ref="triggerRef"
      type="button"
      class="f-select__trigger"
      :class="{ 'is-multiple': multiple }"
      :disabled="isDisabled"
      role="combobox"
      :aria-expanded="isOpen"
      @click="toggleMenu"
    >
      <div v-if="multiple" class="f-select__tags">
        <span v-if="selectedOptions.length === 0" class="f-select__placeholder">
          {{ effectivePlaceholder }}
        </span>
        <span
          v-for="opt in selectedOptions"
          :key="String(opt.value)"
          class="f-select__tag"
        >
          <span class="f-select__tag-label">{{ opt.label }}</span>
          <span
            role="button"
            class="f-select__tag-close"
            aria-label="移除已选项"
            @click.stop="removeTag(opt.value)"
          >
            <FIcon name="close" :size="10" />
          </span>
        </span>
      </div>
      <span
        v-else
        class="f-select__value"
        :class="{ 'f-select__placeholder': !selectedOption }"
        :title="selectedOption?.label"
      >
        {{ selectedOption ? selectedOption.label : effectivePlaceholder }}
      </span>

      <span class="f-select__icons">
        <span
          v-if="canClear"
          role="button"
          class="f-select__clear"
          aria-label="清空选项"
          @click.stop="clearValue"
        >
          <FIcon name="close" :size="12" />
        </span>
        <FIcon class="f-select__arrow" name="chevronDown" :size="14" />
      </span>
    </button>

    <Teleport to="body" :disabled="!teleport">
      <div
        v-if="isOpen"
        ref="panelRef"
        class="f-select__menu"
        :class="{ 'f-floating': teleport }"
        :style="teleport ? floatingStyle : undefined"
        role="listbox"
        :aria-multiselectable="multiple || undefined"
        @keydown="handleKeydown"
      >
        <div v-if="filterable" class="f-select__search" @click.stop>
          <input
            v-model="query"
            type="text"
            class="f-input__control"
            style="height: 28px; border: 1px solid var(--fei-border); border-radius: 6px; padding: 0 8px"
            :placeholder="effectiveFilterPlaceholder"
          />
        </div>
        <ul style="list-style: none; margin: 0; padding: 0">
          <li v-if="filteredOptions.length === 0" class="f-select__empty">{{ locale.noMatch }}</li>
          <li
            v-for="(opt, idx) in filteredOptions"
            :key="String(opt.value)"
            role="option"
            class="f-select__option"
            :class="{
              'is-selected': isSelected(opt),
              'is-highlighted': idx === highlightedIndex,
              'is-disabled': opt.disabled,
            }"
            :title="opt.label"
            :aria-selected="isSelected(opt)"
            @mouseenter="highlightedIndex = idx"
            @click="selectOption(opt)"
          >
            <span class="f-select__option-label">{{ opt.label }}</span>
            <FIcon v-if="isSelected(opt)" name="check" :size="14" />
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>
