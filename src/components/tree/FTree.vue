<script setup lang="ts">
import { computed, provide, ref, watch, type ComputedRef } from 'vue';
import type { TreeNode } from '../../types';
import FTreeNode from './FTreeNode.vue';

defineOptions({ name: 'FTree' });

export interface TreeContext {
  expandedSet: ComputedRef<Set<string | number>>;
  selectedKey: ComputedRef<string | number | null>;
  checkable: ComputedRef<boolean>;
  checkedSet: ComputedRef<Set<string | number>>;
  toggleExpand: (key: string | number) => void;
  selectNode: (node: TreeNode) => void;
  toggleCheck: (node: TreeNode, checked: boolean) => void;
}

const props = withDefaults(
  defineProps<{
    data: TreeNode[];
    expandedKeys?: (string | number)[];
    selectedKey?: string | number | null;
    checkable?: boolean;
    checkedKeys?: (string | number)[];
    defaultExpandAll?: boolean;
  }>(),
  {
    expandedKeys: undefined,
    selectedKey: null,
    checkable: false,
    checkedKeys: () => [],
    defaultExpandAll: false,
  }
);

const emit = defineEmits<{
  'update:expandedKeys': [keys: (string | number)[]];
  'update:selectedKey': [key: string | number | null];
  'update:checkedKeys': [keys: (string | number)[]];
  select: [node: TreeNode];
}>();

function collectAllParentKeys(nodes: TreeNode[]): (string | number)[] {
  const keys: (string | number)[] = [];
  for (const n of nodes) {
    if (n.children && n.children.length > 0) {
      keys.push(n.key, ...collectAllParentKeys(n.children));
    }
  }
  return keys;
}

const innerExpanded = ref<(string | number)[]>(
  props.expandedKeys
    ? [...props.expandedKeys]
    : props.defaultExpandAll
      ? collectAllParentKeys(props.data)
      : []
);

watch(
  () => props.expandedKeys,
  (next) => {
    if (next) innerExpanded.value = [...next];
  }
);

function toggleExpand(key: string | number): void {
  const next = new Set(innerExpanded.value);
  if (next.has(key)) {
    next.delete(key);
  } else {
    next.add(key);
  }
  const arr = Array.from(next);
  innerExpanded.value = arr;
  emit('update:expandedKeys', arr);
}

function selectNode(node: TreeNode): void {
  if (node.disabled) return;
  emit('update:selectedKey', node.key);
  emit('select', node);
}

function collectSubtreeKeys(node: TreeNode): (string | number)[] {
  const keys: (string | number)[] = node.disabled ? [] : [node.key];
  if (node.children) {
    for (const child of node.children) {
      keys.push(...collectSubtreeKeys(child));
    }
  }
  return keys;
}

function toggleCheck(node: TreeNode, checked: boolean): void {
  if (node.disabled) return;
  const next = new Set(props.checkedKeys);
  const subKeys = collectSubtreeKeys(node);
  for (const k of subKeys) {
    if (checked) next.add(k);
    else next.delete(k);
  }
  emit('update:checkedKeys', Array.from(next));
}

provide<TreeContext>('feiTreeContext', {
  expandedSet: computed(() => new Set(innerExpanded.value)),
  selectedKey: computed(() => props.selectedKey),
  checkable: computed(() => props.checkable),
  checkedSet: computed(() => new Set(props.checkedKeys)),
  toggleExpand,
  selectNode,
  toggleCheck,
});
</script>

<template>
  <div class="f-tree" role="tree">
    <FTreeNode v-for="node in data" :key="String(node.key)" :node="node" :depth="0">
      <template v-if="$slots.node" #node="slotProps">
        <slot name="node" v-bind="slotProps" />
      </template>
    </FTreeNode>
  </div>
</template>
