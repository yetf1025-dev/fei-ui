<script setup lang="ts">
import { computed, inject } from 'vue';
import type { TreeNode } from '../../types';
import FIcon from '../icon/FIcon.vue';
import type { TreeContext } from './FTree.vue';

defineOptions({ name: 'FTreeNode' });

const props = defineProps<{
  node: TreeNode;
  depth: number;
}>();

defineSlots<{
  node?: (props: { node: TreeNode }) => unknown;
}>();

const ctx = inject<TreeContext | null>('feiTreeContext', null);

const hasChildren = computed(() => Boolean(props.node.children && props.node.children.length > 0));
const isExpanded = computed(() => Boolean(ctx?.expandedSet.value.has(props.node.key)));
const isSelected = computed(() => ctx?.selectedKey.value === props.node.key);
const isChecked = computed(() => Boolean(ctx?.checkedSet.value.has(props.node.key)));

function onToggleExpand(): void {
  if (!hasChildren.value) return;
  ctx?.toggleExpand(props.node.key);
}

function onSelect(): void {
  ctx?.selectNode(props.node);
}

function onCheck(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  ctx?.toggleCheck(props.node, checked);
}
</script>

<template>
  <div role="treeitem" :aria-expanded="hasChildren ? isExpanded : undefined">
    <div
      class="f-tree__row"
      :class="{
        'is-selected': isSelected,
        'is-disabled': node.disabled,
      }"
      :style="{ paddingLeft: `${depth * 18 + 6}px` }"
      @click="onSelect"
    >
      <button
        v-if="hasChildren"
        type="button"
        class="f-tree__toggle"
        aria-label="展开或折叠"
        @click.stop="onToggleExpand"
      >
        <FIcon
          class="f-tree__toggle-icon"
          :class="{ 'is-open': isExpanded }"
          name="chevronRight"
          :size="13"
        />
      </button>
      <span v-else class="f-tree__spacer" />

      <input
        v-if="ctx?.checkable.value"
        type="checkbox"
        class="f-tree__check"
        :checked="isChecked"
        :disabled="node.disabled"
        @click.stop
        @change="onCheck"
      />

      <FIcon
        v-if="node.icon"
        :name="hasChildren && isExpanded && node.icon === 'folder' ? 'folderOpen' : node.icon"
        :size="14"
        class="f-muted"
      />

      <span class="f-tree__label">
        <slot name="node" :node="node">{{ node.label }}</slot>
      </span>
    </div>

    <div v-if="hasChildren && isExpanded" role="group">
      <FTreeNode
        v-for="child in node.children"
        :key="String(child.key)"
        :node="child"
        :depth="depth + 1"
      >
        <template v-if="$slots.node" #node="slotProps">
          <slot name="node" v-bind="slotProps" />
        </template>
      </FTreeNode>
    </div>
  </div>
</template>
