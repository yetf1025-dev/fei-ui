<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { setLocale, useLocale, useTheme, type CommandItem, type ThemePreset } from 'fei-ui';
import { DOC_ENTRIES, type DocCategory } from './catalog';
import HomePage from './pages/HomePage.vue';
import GuidePage from './pages/GuidePage.vue';
import TokensPage from './pages/TokensPage.vue';
import OverviewPage from './pages/OverviewPage.vue';
import IconsPage from './pages/IconsPage.vue';
import BasicDocs from './pages/BasicDocs.vue';
import LayoutDocs from './pages/LayoutDocs.vue';
import GridLayoutDocs from './pages/GridLayoutDocs.vue';
import NavigationDocs from './pages/NavigationDocs.vue';
import FormDocs from './pages/FormDocs.vue';
import AdvancedFormDocs from './pages/AdvancedFormDocs.vue';
import ProFormDocs from './pages/ProFormDocs.vue';
import DataDocs from './pages/DataDocs.vue';
import RichDataDocs from './pages/RichDataDocs.vue';
import ProDataDocs from './pages/ProDataDocs.vue';
import FeedbackDocs from './pages/FeedbackDocs.vue';
import RichFeedbackDocs from './pages/RichFeedbackDocs.vue';
import WorkbenchDocs from './pages/WorkbenchDocs.vue';

const { resolvedTheme, themePreset, toggleTheme, setPreset, setBrandColor } = useTheme();
const locale = useLocale();
const hash = ref<string>(typeof window !== 'undefined' && window.location.hash ? window.location.hash : '#/');
const search = ref('');
const mobileMenuOpen = ref(false);
const cmdOpen = ref(false);

function syncHash(): void {
  hash.value = window.location.hash || '#/';
}

function navigate(target: string): void {
  if (typeof window !== 'undefined') {
    window.location.hash = target;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  hash.value = target;
  mobileMenuOpen.value = false;
}

onMounted(() => {
  window.addEventListener('hashchange', syncHash);
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncHash);
});

const routeInfo = computed(() => {
  const clean = hash.value.replace(/^#/, '');
  if (!clean || clean === '/') {
    return { section: 'home' as const, slug: '' };
  }
  if (clean.startsWith('/guide/')) {
    return { section: 'guide' as const, slug: clean.slice('/guide/'.length) };
  }
  if (clean.startsWith('/components/')) {
    return { section: 'components' as const, slug: clean.slice('/components/'.length) };
  }
  return { section: 'home' as const, slug: '' };
});

const sidebarCategories: DocCategory[] = [
  '指南',
  '总览',
  '基础',
  '布局与排版',
  '导航与菜单',
  '表单输入',
  '数据展示',
  '反馈与加载',
  '研发工作台 Pro',
  '全局配置',
];

const filteredSidebar = computed(() => {
  const q = search.value.trim().toLowerCase();
  const groupFilter = routeInfo.value.section === 'guide' && !q ? 'guide' : q ? null : 'components';

  return sidebarCategories
    .map((cat) => {
      const items = DOC_ENTRIES.filter((entry) => {
        if (entry.category !== cat) return false;
        if (groupFilter && entry.group !== groupFilter) return false;
        if (!q) return true;
        return (
          entry.name.toLowerCase().includes(q) ||
          entry.label.toLowerCase().includes(q) ||
          entry.slug.toLowerCase().includes(q)
        );
      });
      return { category: cat, items };
    })
    .filter((g) => g.items.length > 0);
});

const layoutSlugs = new Set(['app-shell', 'page-header', 'toolbar', 'card', 'tabs', 'steps']);
const gridLayoutSlugs = new Set(['grid', 'space', 'divider', 'split']);
const navSlugs = new Set(['breadcrumb', 'menu', 'dropdown', 'back-top']);
const formSlugs = new Set(['input', 'select', 'switch', 'checkbox', 'radio', 'form']);
const advFormSlugs = new Set(['input-number', 'slider', 'date-picker', 'upload']);
const proFormSlugs = new Set(['cascader', 'time-picker', 'tree-select', 'transfer', 'auto-complete', 'rate', 'color-picker']);
const dataSlugs = new Set(['badge', 'tag', 'stat-card', 'descriptions', 'table', 'pagination', 'empty']);
const richDataSlugs = new Set(['avatar', 'tree', 'collapse', 'timeline', 'list', 'code-block']);
const proDataSlugs = new Set(['image', 'carousel', 'watermark', 'anchor', 'statistic', 'calendar']);
const feedbackSlugs = new Set(['alert', 'toast', 'modal', 'drawer', 'tooltip']);
const richFeedbackSlugs = new Set(['popover', 'popconfirm', 'progress', 'spin', 'skeleton', 'notification', 'result']);
const workbenchSlugs = new Set(['log-viewer', 'diff-viewer', 'permission-matrix', 'markdown', 'command-palette', 'config-provider']);

const presetList: { value: ThemePreset; label: string; color: string }[] = [
  { value: 'purple', label: 'DevHub 紫', color: '#7b61ff' },
  { value: 'blue', label: '企业蓝', color: '#2d8cf0' },
  { value: 'emerald', label: '极客绿', color: '#10b981' },
  { value: 'amber', label: '琥珀橙', color: '#d97706' },
  { value: 'rose', label: '玫瑰红', color: '#e11d48' },
];

const commandItems = computed<CommandItem[]>(() => [
  ...DOC_ENTRIES.map((e) => ({
    id: `doc-${e.slug}`,
    group: e.category,
    title: e.name,
    subtitle: e.label,
    icon: e.icon,
    keywords: [e.slug, e.description],
    action: () => navigate(`#/${e.group}/${e.slug}`),
  })),
  {
    id: 'act-theme',
    group: '主题与语言',
    title: '切换浅色 / 深色模式',
    icon: resolvedTheme.value === 'dark' ? 'sun' : 'moon',
    action: () => toggleTheme(),
  },
  {
    id: 'act-locale',
    group: '主题与语言',
    title: locale.value.code === 'zh-CN' ? 'Switch to English (en-US)' : '切换为中文 (zh-CN)',
    icon: 'globe',
    action: () => setLocale(locale.value.code === 'zh-CN' ? 'en-US' : 'zh-CN'),
  },
]);

function openEntry(entry: (typeof DOC_ENTRIES)[number]): void {
  navigate(`#/${entry.group}/${entry.slug}`);
}

function jumpFirstSearch(): void {
  const first = filteredSidebar.value[0]?.items[0];
  if (first) {
    openEntry(first);
  }
}

function choosePreset(cmd: string | number): void {
  setBrandColor(null);
  setPreset(cmd as ThemePreset);
}
</script>

<template>
  <div class="doc-shell">
    <header class="doc-header">
      <div class="f-row" style="gap: 10px">
        <FButton
          v-if="routeInfo.section !== 'home'"
          class="doc-mobile-menu-btn"
          variant="ghost"
          size="sm"
          icon="menu"
          icon-only
          aria-label="打开组件目录"
          @click="mobileMenuOpen = true"
        />
        <button type="button" class="doc-brand" @click="navigate('#/')">
          <span class="doc-brand__logo">F</span>
          <span>Fei UI</span>
        </button>
        <FBadge tone="accent" size="sm">v0.3.0</FBadge>
      </div>

      <div class="doc-header__search">
        <FInput
          v-model="search"
          type="search"
          size="sm"
          clearable
          placeholder="搜索组件（回车跳转）..."
          @enter="jumpFirstSearch"
        />
      </div>

      <div class="f-row" style="gap: 6px">
        <nav class="doc-nav" aria-label="文档导航">
          <button
            type="button"
            class="doc-nav__btn"
            :class="{ 'is-active': routeInfo.section === 'home' }"
            @click="navigate('#/')"
          >
            首页
          </button>
          <button
            type="button"
            class="doc-nav__btn"
            :class="{ 'is-active': routeInfo.section === 'guide' }"
            @click="navigate('#/guide/getting-started')"
          >
            指南
          </button>
          <button
            type="button"
            class="doc-nav__btn"
            :class="{ 'is-active': routeInfo.section === 'components' }"
            @click="navigate('#/components/overview')"
          >
            组件
          </button>
        </nav>

        <FTooltip content="全局命令面板 (⌘K)" placement="bottom">
          <FButton
            variant="ghost"
            size="sm"
            icon="command"
            icon-only
            aria-label="全局命令面板"
            @click="cmdOpen = true"
          />
        </FTooltip>

        <FDropdown placement="bottom-end" @select="choosePreset">
          <FButton
            variant="ghost"
            size="sm"
            icon="palette"
            icon-only
            aria-label="切换主题预设"
          />
          <template #menu>
            <FDropdownItem v-for="p in presetList" :key="p.value" :command="p.value">
              <span
                style="width: 10px; height: 10px; border-radius: 50%; display: inline-block"
                :style="{ background: p.color }"
              />
              <span>{{ p.label }}</span>
              <FIcon v-if="themePreset === p.value" name="check" :size="13" style="margin-left: auto" />
            </FDropdownItem>
          </template>
        </FDropdown>

        <FButton
          variant="ghost"
          size="sm"
          aria-label="切换语言"
          @click="setLocale(locale.code === 'zh-CN' ? 'en-US' : 'zh-CN')"
        >
          {{ locale.code === 'zh-CN' ? '中文' : 'EN' }}
        </FButton>

        <FTooltip :content="resolvedTheme === 'dark' ? '切换浅色主题' : '切换深色主题'" placement="bottom">
          <FButton
            variant="ghost"
            size="sm"
            icon-only
            :icon="resolvedTheme === 'dark' ? 'sun' : 'moon'"
            aria-label="切换主题"
            @click="toggleTheme()"
          />
        </FTooltip>
      </div>
    </header>

    <HomePage v-if="routeInfo.section === 'home'" @navigate="navigate" />

    <div v-else class="doc-body">
      <aside class="doc-sidebar">
        <div v-for="group in filteredSidebar" :key="group.category" class="doc-sidebar__group">
          <div class="doc-sidebar__title">{{ group.category }}</div>
          <button
            v-for="item in group.items"
            :key="item.slug"
            type="button"
            class="doc-sidebar__item"
            :class="{ 'is-active': routeInfo.slug === item.slug }"
            @click="openEntry(item)"
          >
            <span>{{ item.name }}</span>
            <small>{{ item.label }}</small>
          </button>
        </div>
      </aside>

      <main class="doc-main">
        <article class="doc-article">
          <GuidePage v-if="routeInfo.section === 'guide' && routeInfo.slug === 'getting-started'" />
          <TokensPage v-else-if="routeInfo.section === 'guide' && routeInfo.slug === 'tokens'" />
          <OverviewPage v-else-if="routeInfo.slug === 'overview'" @navigate="navigate" />

          <BasicDocs v-else-if="routeInfo.slug === 'button'" />
          <IconsPage v-else-if="routeInfo.slug === 'icon'" />
          <LayoutDocs v-else-if="layoutSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <GridLayoutDocs v-else-if="gridLayoutSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <NavigationDocs v-else-if="navSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <FormDocs v-else-if="formSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <AdvancedFormDocs v-else-if="advFormSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <ProFormDocs v-else-if="proFormSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <DataDocs v-else-if="dataSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <RichDataDocs v-else-if="richDataSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <ProDataDocs v-else-if="proDataSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <FeedbackDocs v-else-if="feedbackSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <RichFeedbackDocs v-else-if="richFeedbackSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />
          <WorkbenchDocs v-else-if="workbenchSlugs.has(routeInfo.slug)" :slug="routeInfo.slug" />

          <FEmpty v-else title="未找到该文档页" description="请从左侧目录选择需要查看的组件">
            <FButton variant="primary" size="sm" @click="navigate('#/components/overview')">回到组件总览</FButton>
          </FEmpty>
        </article>
      </main>
    </div>

    <FDrawer v-model:open="mobileMenuOpen" placement="left" width="280px" title="组件目录">
      <div style="margin-bottom: 12px">
        <FInput v-model="search" type="search" size="sm" clearable placeholder="筛选组件..." />
      </div>
      <div v-for="group in filteredSidebar" :key="group.category" class="doc-sidebar__group">
        <div class="doc-sidebar__title">{{ group.category }}</div>
        <button
          v-for="item in group.items"
          :key="item.slug"
          type="button"
          class="doc-sidebar__item"
          :class="{ 'is-active': routeInfo.slug === item.slug }"
          @click="openEntry(item)"
        >
          <span>{{ item.name }}</span>
          <small>{{ item.label }}</small>
        </button>
      </div>
    </FDrawer>

    <FCommandPalette v-model:open="cmdOpen" :items="commandItems" />
    <FBackTop />
  </div>
</template>
