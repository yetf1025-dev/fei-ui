<script setup lang="ts">
import { ref } from 'vue';
import type { AppShellNavItem } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FAppShell' });

const props = withDefaults(
  defineProps<{
    navItems: AppShellNavItem[];
    bottomItems?: AppShellNavItem[];
    activeKey?: string;
    railExpanded?: boolean;
    hoverExpand?: boolean;
    showSidebar?: boolean;
    sidebarTitle?: string;
    title?: string;
    narrow?: boolean;
  }>(),
  {
    bottomItems: () => [],
    activeKey: '',
    railExpanded: false,
    hoverExpand: false,
    showSidebar: false,
    sidebarTitle: '',
    title: '',
    narrow: true,
  }
);

const emit = defineEmits<{
  select: [key: string];
  'update:railExpanded': [value: boolean];
}>();

const isHoverOpen = ref(false);

function onMouseEnter(): void {
  if (props.hoverExpand && !props.railExpanded) {
    isHoverOpen.value = true;
  }
}

function onMouseLeave(): void {
  isHoverOpen.value = false;
}

function selectItem(item: AppShellNavItem): void {
  if (item.disabled) return;
  emit('select', item.key);
}
</script>

<template>
  <div
    class="f-shell"
    :class="{
      'is-rail-wide': railExpanded,
      'has-sidebar': showSidebar,
    }"
  >
    <aside
      class="f-shell__rail"
      :class="{ 'is-hover-open': isHoverOpen }"
      aria-label="主导航"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <slot name="rail-top" />
      <nav class="f-shell__rail-nav">
        <button
          v-for="item in navItems"
          :key="item.key"
          type="button"
          class="f-shell__rail-btn"
          :class="{ 'is-active': activeKey === item.key }"
          :disabled="item.disabled"
          :title="!railExpanded && !isHoverOpen ? item.label : undefined"
          :aria-label="item.label"
          @click="selectItem(item)"
        >
          <FIcon :name="item.icon" :size="18" />
          <span class="f-shell__rail-label">{{ item.label }}</span>
          <span v-if="item.badge" class="f-shell__rail-badge" />
        </button>
      </nav>

      <div v-if="bottomItems.length || $slots['rail-bottom']" class="f-shell__rail-bottom">
        <slot name="rail-bottom" />
        <button
          v-for="item in bottomItems"
          :key="item.key"
          type="button"
          class="f-shell__rail-btn"
          :class="{ 'is-active': activeKey === item.key }"
          :disabled="item.disabled"
          :title="!railExpanded && !isHoverOpen ? item.label : undefined"
          :aria-label="item.label"
          @click="selectItem(item)"
        >
          <FIcon :name="item.icon" :size="18" />
          <span class="f-shell__rail-label">{{ item.label }}</span>
          <span v-if="item.badge" class="f-shell__rail-badge" />
        </button>
      </div>
    </aside>

    <aside class="f-shell__sidebar">
      <div class="f-shell__sidebar-head">
        <slot name="sidebar-head">
          <span>{{ sidebarTitle }}</span>
        </slot>
      </div>
      <div class="f-shell__sidebar-body">
        <slot name="sidebar" />
      </div>
      <div v-if="$slots['sidebar-foot']" class="f-shell__sidebar-foot">
        <slot name="sidebar-foot" />
      </div>
    </aside>

    <div class="f-shell__main">
      <header class="f-shell__topbar">
        <slot name="topbar-left">
          <h2 v-if="title" class="f-shell__topbar-title">{{ title }}</h2>
        </slot>
        <div class="f-spacer" />
        <slot name="topbar-right" />
      </header>
      <main class="f-shell__content" :class="{ 'is-narrow': narrow }">
        <slot />
      </main>
    </div>
  </div>
</template>
