<script setup lang="ts">
import { computed, ref } from 'vue';
import { DOC_ENTRIES, type DocCategory } from '../catalog';

const emit = defineEmits<{
  navigate: [hash: string];
}>();

const query = ref('');

const categories: DocCategory[] = [
  '基础',
  '布局与排版',
  '导航与菜单',
  '表单输入',
  '数据展示',
  '反馈与加载',
  '研发工作台 Pro',
  '全局配置',
];

const totalCount = computed(() =>
  DOC_ENTRIES.filter((e) => e.group === 'components' && e.slug !== 'overview').length
);

const grouped = computed(() => {
  const q = query.value.trim().toLowerCase();
  return categories
    .map((cat) => {
      const items = DOC_ENTRIES.filter((e) => {
        if (e.group !== 'components' || e.slug === 'overview' || e.category !== cat) return false;
        if (!q) return true;
        return (
          e.name.toLowerCase().includes(q) ||
          e.label.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
        );
      });
      return { category: cat, items };
    })
    .filter((g) => g.items.length > 0);
});
</script>

<template>
  <div>
    <FPageHeader
      title="组件总览"
      :subtitle="`Fei UI 共提供 ${totalCount} 个分类组件模块（85 个导出 Vue 组件），覆盖标准中后台交互与 DevHub 研发工作台 Pro 场景。`"
    />

    <FToolbar>
      <FInput
        v-model="query"
        type="search"
        clearable
        placeholder="过滤组件名称或用途（如 date / tree / upload）..."
        style="width: 340px"
      />
      <template #right>
        <FBadge tone="accent">{{ totalCount }} 个组件模块</FBadge>
      </template>
    </FToolbar>

    <FEmpty v-if="grouped.length === 0" title="未找到匹配的组件" description="尝试更换关键词或清空筛选">
      <FButton size="sm" @click="query = ''">清空筛选</FButton>
    </FEmpty>

    <section v-for="group in grouped" :key="group.category" style="margin-bottom: 28px">
      <div class="f-row" style="margin-bottom: 12px">
        <h3 class="doc-section-title" style="margin: 0">{{ group.category }}</h3>
        <FBadge tone="muted" size="sm">{{ group.items.length }}</FBadge>
      </div>

      <div class="doc-overview-grid">
        <button
          v-for="item in group.items"
          :key="item.slug"
          type="button"
          class="doc-overview-card"
          @click="emit('navigate', `#/components/${item.slug}`)"
        >
          <div class="doc-overview-card__head">
            <span class="doc-overview-card__icon">
              <FIcon :name="item.icon" :size="16" />
            </span>
            <span class="doc-overview-card__label">{{ item.label }}</span>
          </div>
          <div class="doc-overview-card__name">{{ item.name }}</div>
          <div class="doc-overview-card__desc">{{ item.description }}</div>
        </button>
      </div>
    </section>
  </div>
</template>
