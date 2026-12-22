<script setup lang="ts">
import { computed, provide, ref, watch, type ComputedRef } from 'vue';

defineOptions({ name: 'FMenu' });

export interface MenuContext {
  activeKey: ComputedRef<string>;
  openKeys: ComputedRef<string[]>;
  mode: ComputedRef<'vertical' | 'horizontal'>;
  collapsed: ComputedRef<boolean>;
  selectItem: (key: string) => void;
  toggleSub: (key: string) => void;
}

const props = withDefaults(
  defineProps<{
    activeKey?: string;
    openKeys?: string[];
    mode?: 'vertical' | 'horizontal';
    collapsed?: boolean;
  }>(),
  {
    activeKey: '',
    openKeys: () => [],
    mode: 'vertical',
    collapsed: false,
  }
);

const emit = defineEmits<{
  'update:activeKey': [key: string];
  'update:openKeys': [keys: string[]];
  select: [key: string];
}>();

const innerOpenKeys = ref<string[]>([...props.openKeys]);

watch(
  () => props.openKeys,
  (next) => {
    innerOpenKeys.value = [...next];
  }
);

function selectItem(key: string): void {
  emit('update:activeKey', key);
  emit('select', key);
}

function toggleSub(key: string): void {
  const set = new Set(innerOpenKeys.value);
  if (set.has(key)) {
    set.delete(key);
  } else {
    set.add(key);
  }
  const next = Array.from(set);
  innerOpenKeys.value = next;
  emit('update:openKeys', next);
}

provide<MenuContext>('feiMenuContext', {
  activeKey: computed(() => props.activeKey),
  openKeys: computed(() => innerOpenKeys.value),
  mode: computed(() => props.mode),
  collapsed: computed(() => props.collapsed),
  selectItem,
  toggleSub,
});
</script>

<template>
  <ul
    class="f-menu"
    :class="[
      `f-menu--${mode}`,
      { 'f-menu--collapsed': collapsed && mode === 'vertical' },
    ]"
    role="menu"
  >
    <slot />
  </ul>
</template>
