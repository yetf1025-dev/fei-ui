<script setup lang="ts">
import type { TableColumn } from 'fei-ui';

export interface ApiRow {
  name: string;
  desc: string;
  type: string;
  default?: string;
}

defineProps<{
  title: string;
  rows: ApiRow[];
  kind?: 'props' | 'events' | 'slots';
}>();

const propsColumns: TableColumn[] = [
  { key: 'name', title: '名称', width: '160px', mono: true },
  { key: 'desc', title: '说明' },
  { key: 'type', title: '类型 / 参数', width: '240px', mono: true },
  { key: 'default', title: '默认值', width: '120px', mono: true },
];

const simpleColumns: TableColumn[] = [
  { key: 'name', title: '名称', width: '180px', mono: true },
  { key: 'desc', title: '说明' },
  { key: 'type', title: '回调参数 / 作用域', width: '260px', mono: true },
];
</script>

<template>
  <div style="margin-top: 22px">
    <h3 class="doc-section-title">{{ title }}</h3>
    <FTable
      slim
      :columns="kind === 'events' || kind === 'slots' ? simpleColumns : propsColumns"
      :data="rows"
      row-key="name"
    />
  </div>
</template>
