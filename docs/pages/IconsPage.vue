<script setup lang="ts">
import { computed, ref } from 'vue';
import { FEI_ICONS, toast } from 'fei-ui';
import ApiTable from '../components/ApiTable.vue';

const iconProps = [
  { name: 'name', desc: '图标名称，对应 FEI_ICONS 键名', type: 'string', default: '—' },
  { name: 'size', desc: '图标尺寸（像素或 CSS 长度）', type: 'number | string', default: '16' },
  { name: 'spin', desc: '是否开启连续旋转动画', type: 'boolean', default: 'false' },
];

const query = ref('');

const iconNames = computed(() => {
  const q = query.value.trim().toLowerCase();
  const keys = Object.keys(FEI_ICONS);
  if (!q) return keys;
  return keys.filter((k) => k.toLowerCase().includes(q));
});

async function copyIcon(name: string): Promise<void> {
  const code = `<FIcon name="${name}" />`;
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(code);
    toast.success(`已复制 ${code}`);
  } catch {
    toast.info(code);
  }
}
</script>

<template>
  <div>
    <FPageHeader
      title="FIcon 图标"
      subtitle="内置 DevHub 研发工作台全套线性矢量图标（24x24 viewBox，1.7px 描边），点击卡片即可复制组件调用代码。"
    />

    <FToolbar>
      <FInput v-model="query" type="search" clearable placeholder="筛选图标名称（如 deploy / shield / user）..." style="width: 300px" />
      <template #right>
        <span class="f-muted">共 {{ iconNames.length }} 个图标</span>
      </template>
    </FToolbar>

    <div class="doc-icon-grid">
      <button
        v-for="name in iconNames"
        :key="name"
        type="button"
        class="doc-icon-cell"
        @click="copyIcon(name)"
      >
        <FIcon :name="name" :size="20" :spin="name === 'spinner'" />
        <span>{{ name }}</span>
      </button>
    </div>

    <ApiTable title="FIcon Props" :rows="iconProps" />
  </div>
</template>
