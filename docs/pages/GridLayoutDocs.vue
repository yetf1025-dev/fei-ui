<script setup lang="ts">
import { ref } from 'vue';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const splitRatio = ref(0.4);
const spaceSize = ref<'sm' | 'md' | 'lg'>('md');

const gridCode = `<FRow :gutter="[12, 12]">
  <FCol :span="8"><div class="demo-grid-cell">col-8</div></FCol>
  <FCol :span="8"><div class="demo-grid-cell">col-8</div></FCol>
  <FCol :span="8"><div class="demo-grid-cell">col-8</div></FCol>
  <FCol :span="6"><div class="demo-grid-cell">col-6</div></FCol>
  <FCol :span="12" :offset="6"><div class="demo-grid-cell">col-12 offset-6</div></FCol>
</FRow>`;

const spaceCode = `<FSpace :size="spaceSize" wrap>
  <FButton variant="primary">按钮 A</FButton>
  <FButton>按钮 B</FButton>
  <FButton variant="soft">按钮 C</FButton>
</FSpace>`;

const dividerCode = `<p>上方内容区块</p>
<FDivider>基础配置</FDivider>
<p>中间内容区块</p>
<FDivider dashed align="left">高级参数（虚线左对齐）</FDivider>
<div>
  <a href="javascript:void(0)">编辑</a>
  <FDivider direction="vertical" />
  <a href="javascript:void(0)">复制</a>
  <FDivider direction="vertical" />
  <a href="javascript:void(0)">删除</a>
</div>`;

const splitCode = `<div style="height: 220px">
  <FSplit v-model="splitRatio" :min="0.2" :max="0.8">
    <template #first>
      <div style="padding: 14px">左侧目录区（比例：{{ Math.round(splitRatio * 100) }}%）</div>
    </template>
    <template #second>
      <div style="padding: 14px">右侧详情区（拖动中间分隔条可实时调整）</div>
    </template>
  </FSplit>
</div>`;

const gridProps = [
  { name: 'gutter (FRow)', desc: '栅格间隔（像素或 [水平, 垂直]）', type: 'number | [number, number]', default: '0' },
  { name: 'align / justify (FRow)', desc: '交叉轴与主轴对齐方式', type: 'string', default: "'start'" },
  { name: 'span (FCol)', desc: '栅格占位列数（0~24）', type: 'number', default: '24' },
  { name: 'offset (FCol)', desc: '左侧间隔列数', type: 'number', default: '0' },
];

const spaceProps = [
  { name: 'direction', desc: '排列方向', type: "'horizontal' | 'vertical'", default: "'horizontal'" },
  { name: 'size', desc: '间距大小', type: "'sm' | 'md' | 'lg' | number", default: "'md'" },
  { name: 'wrap', desc: '水平布局是否自动换行', type: 'boolean', default: 'true' },
  { name: 'fill', desc: '是否占满整行宽度', type: 'boolean', default: 'false' },
];

const dividerProps = [
  { name: 'direction', desc: '分割线方向', type: "'horizontal' | 'vertical'", default: "'horizontal'" },
  { name: 'dashed', desc: '是否虚线', type: 'boolean', default: 'false' },
  { name: 'align', desc: '嵌入文字位置（仅水平有效）', type: "'left' | 'center' | 'right'", default: "'center'" },
];

const splitProps = [
  { name: 'modelValue', desc: '首面板占比（0~1，支持 v-model）', type: 'number', default: '0.5' },
  { name: 'direction', desc: '分割方向', type: "'horizontal' | 'vertical'", default: "'horizontal'" },
  { name: 'min / max', desc: '最小 / 最大允许比例', type: 'number', default: '0.15 / 0.85' },
];
</script>

<template>
  <div v-if="slug === 'grid'">
    <FPageHeader title="FRow / FCol 24 栏栅格" subtitle="基于 Flexbox 的 24 列栅格体系，支持水平与垂直 gutter 及偏移量。" />
    <DemoBox title="基础栅格与偏移" :code="gridCode">
      <FRow :gutter="[12, 12]">
        <FCol :span="8"><div style="padding: 10px; border-radius: 8px; background: var(--fei-accent-soft); color: var(--fei-accent); text-align: center">col-8</div></FCol>
        <FCol :span="8"><div style="padding: 10px; border-radius: 8px; background: var(--fei-soft); text-align: center">col-8</div></FCol>
        <FCol :span="8"><div style="padding: 10px; border-radius: 8px; background: var(--fei-accent-soft); color: var(--fei-accent); text-align: center">col-8</div></FCol>
        <FCol :span="6"><div style="padding: 10px; border-radius: 8px; background: var(--fei-soft); text-align: center">col-6</div></FCol>
        <FCol :span="12" :offset="6"><div style="padding: 10px; border-radius: 8px; background: var(--fei-accent-soft); color: var(--fei-accent); text-align: center">col-12 offset-6</div></FCol>
      </FRow>
    </DemoBox>
    <ApiTable title="FRow / FCol Props" :rows="gridProps" />
  </div>

  <div v-else-if="slug === 'space'">
    <FPageHeader title="FSpace 间距" subtitle="统一管理多个相邻组件的水平或垂直间距，避免手动写外边距。" />
    <DemoBox title="切换间距档位" :code="spaceCode">
      <div style="display: grid; gap: 14px">
        <FRadioGroup
          v-model="spaceSize"
          variant="segmented"
          :options="[
            { label: '紧凑 sm', value: 'sm' },
            { label: '标准 md', value: 'md' },
            { label: '宽松 lg', value: 'lg' },
          ]"
        />
        <FSpace :size="spaceSize" wrap>
          <FButton variant="primary">按钮 A</FButton>
          <FButton>按钮 B</FButton>
          <FButton variant="soft">按钮 C</FButton>
          <FBadge tone="info">标签 D</FBadge>
        </FSpace>
      </div>
    </DemoBox>
    <ApiTable title="FSpace Props" :rows="spaceProps" />
  </div>

  <div v-else-if="slug === 'divider'">
    <FPageHeader title="FDivider 分割线" subtitle="区隔内容区块或行内操作链接的轻量分割线。" />
    <DemoBox title="水平、文字与垂直分割" :code="dividerCode">
      <p style="margin: 0">上方内容区块</p>
      <FDivider>基础配置</FDivider>
      <p style="margin: 0">中间内容区块</p>
      <FDivider dashed align="left">高级参数（虚线左对齐）</FDivider>
      <div>
        <a href="javascript:void(0)">编辑</a>
        <FDivider direction="vertical" />
        <a href="javascript:void(0)">复制</a>
        <FDivider direction="vertical" />
        <a href="javascript:void(0)">删除</a>
      </div>
    </DemoBox>
    <ApiTable title="FDivider Props" :rows="dividerProps" />
  </div>

  <div v-else-if="slug === 'split'">
    <FPageHeader title="FSplit 面板分割" subtitle="支持鼠标/触控拖拽调节左右或上下面板比例，契合主从工作台布局。" />
    <DemoBox title="可拖拽左右分栏" :code="splitCode" canvas>
      <div style="height: 220px">
        <FSplit v-model="splitRatio" :min="0.2" :max="0.8">
          <template #first>
            <div style="padding: 16px">
              <strong>左侧面板</strong>
              <p class="f-muted">当前占比：{{ Math.round(splitRatio * 100) }}%</p>
            </div>
          </template>
          <template #second>
            <div style="padding: 16px">
              <strong>右侧面板</strong>
              <p class="f-muted">拖动中间分割手柄可实时调节宽度。</p>
            </div>
          </template>
        </FSplit>
      </div>
    </DemoBox>
    <ApiTable title="FSplit Props" :rows="splitProps" />
  </div>
</template>
