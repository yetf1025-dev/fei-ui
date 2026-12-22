<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, type ComputedRef } from 'vue';
import { useLocale } from '../../locale/index';
import type { CascaderOption, ControlSize } from '../../types';
import { useFloating } from '../../utils/floating';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FCascader' });

const props = withDefaults(
  defineProps<{
    modelValue?: (string | number)[];
    options: CascaderOption[];
    placeholder?: string;
    separator?: string;
    size?: ControlSize;
    clearable?: boolean;
    disabled?: boolean;
    changeOnSelect?: boolean;
    teleport?: boolean;
  }>(),
  {
    modelValue: () => [],
    placeholder: undefined,
    separator: ' / ',
    size: 'md',
    clearable: false,
    disabled: false,
    changeOnSelect: false,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[]];
  change: [value: (string | number)[]];
  clear: [];
}>();

const locale = useLocale();
const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const activePath = ref<(string | number)[]>([]);

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
});

const columns = computed<CascaderOption[][]>(() => {
  const cols: CascaderOption[][] = [props.options];
  let currentList = props.options;
  for (const val of activePath.value) {
    const found = currentList.find((o) => o.value === val);
    if (found && found.children && found.children.length > 0) {
      cols.push(found.children);
      currentList = found.children;
    } else {
      break;
    }
  }
  return cols;
});

const displayLabels = computed(() => {
  const labels: string[] = [];
  let list = props.options;
  for (const val of props.modelValue) {
    const found = list.find((o) => o.value === val);
    if (!found) break;
    labels.push(found.label);
    list = found.children ?? [];
  }
  return labels.join(props.separator);
});

const canClear = computed(() => props.clearable && !isDisabled.value && props.modelValue.length > 0);

function toggleOpen(): void {
  if (isDisabled.value) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    activePath.value = [...props.modelValue];
  }
}

function selectOption(opt: CascaderOption, level: number): void {
  if (opt.disabled) return;
  const nextPath = [...activePath.value.slice(0, level), opt.value];
  activePath.value = nextPath;

  const hasChildren = Boolean(opt.children && opt.children.length > 0);
  if (!hasChildren || props.changeOnSelect) {
    emit('update:modelValue', nextPath);
    emit('change', nextPath);
  }
  if (!hasChildren) {
    isOpen.value = false;
  }
}

function clearValue(): void {
  activePath.value = [];
  emit('update:modelValue', []);
  emit('change', []);
  emit('clear');
  isOpen.value = false;
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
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
  <div ref="rootRef" class="f-select" :class="[`f-select--${size}`, { 'is-open': isOpen }]">
    <button
      ref="triggerRef"
      type="button"
      class="f-select__trigger"
      :disabled="isDisabled"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      @click="toggleOpen"
    >
      <span class="f-select__value" :class="{ 'f-select__placeholder': !displayLabels }">
        {{ displayLabels || placeholder || locale.selectPlaceholder }}
      </span>
      <span class="f-select__icons">
        <span
          v-if="canClear"
          role="button"
          class="f-select__clear"
          aria-label="清空"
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
        class="f-cascader__menus"
        :class="teleport ? 'f-floating' : 'f-select__menu'"
        :style="teleport ? floatingStyle : undefined"
      >
        <ul v-for="(col, level) in columns" :key="level" class="f-cascader__col" role="listbox">
          <li
            v-for="opt in col"
            :key="String(opt.value)"
            class="f-select__option"
            :class="{
              'is-selected': activePath[level] === opt.value || modelValue[level] === opt.value,
              'is-disabled': opt.disabled,
            }"
            role="option"
            @click="selectOption(opt, level)"
          >
            <span>{{ opt.label }}</span>
            <FIcon v-if="opt.children?.length" name="chevronRight" :size="13" class="f-muted" />
            <FIcon v-else-if="modelValue[level] === opt.value" name="check" :size="13" />
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>
