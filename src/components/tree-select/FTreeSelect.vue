<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, type ComputedRef } from 'vue';
import { useLocale } from '../../locale/index';
import type { ControlSize, TreeNode } from '../../types';
import { useFloating } from '../../utils/floating';
import FIcon from '../icon/FIcon.vue';
import FTree from '../tree/FTree.vue';

defineOptions({ name: 'FTreeSelect' });

type TreeSelectValue = string | number | (string | number)[] | null;

const props = withDefaults(
  defineProps<{
    modelValue?: TreeSelectValue;
    data: TreeNode[];
    multiple?: boolean;
    filterable?: boolean;
    clearable?: boolean;
    disabled?: boolean;
    placeholder?: string;
    size?: ControlSize;
    defaultExpandAll?: boolean;
    teleport?: boolean;
  }>(),
  {
    modelValue: null,
    multiple: false,
    filterable: false,
    clearable: false,
    disabled: false,
    placeholder: undefined,
    size: 'md',
    defaultExpandAll: true,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: TreeSelectValue];
  change: [value: TreeSelectValue];
  clear: [];
}>();

const locale = useLocale();
const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const query = ref('');

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
  matchWidth: true,
});

const flatLabelMap = computed(() => {
  const map = new Map<string | number, string>();
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      map.set(n.key, n.label);
      if (n.children) walk(n.children);
    }
  };
  walk(props.data);
  return map;
});

function filterTree(nodes: TreeNode[], q: string): TreeNode[] {
  if (!q) return nodes;
  const out: TreeNode[] = [];
  for (const n of nodes) {
    const childMatches = n.children ? filterTree(n.children, q) : [];
    if (n.label.toLowerCase().includes(q) || childMatches.length > 0) {
      out.push({
        ...n,
        children: childMatches.length > 0 ? childMatches : n.children,
      });
    }
  }
  return out;
}

const filteredData = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!props.filterable || !q) return props.data;
  return filterTree(props.data, q);
});

const selectedArray = computed<(string | number)[]>(() =>
  props.multiple && Array.isArray(props.modelValue) ? props.modelValue : []
);

const displayLabel = computed(() => {
  if (props.multiple) return '';
  if (props.modelValue === null || props.modelValue === undefined || Array.isArray(props.modelValue)) return '';
  return flatLabelMap.value.get(props.modelValue) ?? String(props.modelValue);
});

const canClear = computed(
  () =>
    props.clearable &&
    !isDisabled.value &&
    (props.multiple ? selectedArray.value.length > 0 : Boolean(displayLabel.value))
);

function onSelectNode(node: TreeNode): void {
  if (props.multiple || node.disabled) return;
  emit('update:modelValue', node.key);
  emit('change', node.key);
  isOpen.value = false;
}

function onCheckedKeys(keys: (string | number)[]): void {
  if (!props.multiple) return;
  emit('update:modelValue', keys);
  emit('change', keys);
}

function removeTag(key: string | number): void {
  const next = selectedArray.value.filter((k) => k !== key);
  emit('update:modelValue', next);
  emit('change', next);
}

function clearValue(): void {
  const empty: TreeSelectValue = props.multiple ? [] : null;
  emit('update:modelValue', empty);
  emit('change', empty);
  emit('clear');
  isOpen.value = false;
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
  <div ref="rootRef" class="f-select" :class="[`f-select--${size}`, { 'is-open': isOpen }]">
    <button
      ref="triggerRef"
      type="button"
      class="f-select__trigger"
      :class="{ 'is-multiple': multiple }"
      :disabled="isDisabled"
      aria-haspopup="tree"
      :aria-expanded="isOpen"
      @click="!isDisabled && (isOpen = !isOpen)"
    >
      <div v-if="multiple" class="f-select__tags">
        <span v-if="selectedArray.length === 0" class="f-select__placeholder">
          {{ placeholder ?? locale.selectPlaceholder }}
        </span>
        <span v-for="k in selectedArray" :key="String(k)" class="f-select__tag">
          <span class="f-select__tag-label">{{ flatLabelMap.get(k) ?? k }}</span>
          <span role="button" class="f-select__tag-close" @click.stop="removeTag(k)">
            <FIcon name="close" :size="10" />
          </span>
        </span>
      </div>
      <span v-else class="f-select__value" :class="{ 'f-select__placeholder': !displayLabel }">
        {{ displayLabel || placeholder || locale.selectPlaceholder }}
      </span>
      <span class="f-select__icons">
        <span v-if="canClear" role="button" class="f-select__clear" aria-label="清空" @click.stop="clearValue">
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
        :style="[teleport ? floatingStyle : undefined, { padding: '8px', maxHeight: '280px' }]"
      >
        <div v-if="filterable" class="f-select__search" @click.stop>
          <input
            v-model="query"
            type="text"
            class="f-input__control"
            style="height: 28px; border: 1px solid var(--fei-border); border-radius: 6px; padding: 0 8px"
            :placeholder="locale.filterPlaceholder"
          />
        </div>
        <FTree
          :data="filteredData"
          :checkable="multiple"
          :checked-keys="selectedArray"
          :selected-key="multiple || Array.isArray(modelValue) ? null : modelValue"
          :default-expand-all="defaultExpandAll"
          @select="onSelectNode"
          @update:checked-keys="onCheckedKeys"
        />
      </div>
    </Teleport>
  </div>
</template>
