<script setup lang="ts">
import { toast } from 'fei-ui';

interface TokenItem {
  name: string;
  desc: string;
}

const brandTokens: TokenItem[] = [
  { name: '--fei-accent', desc: '品牌主色（紫）' },
  { name: '--fei-accent-hover', desc: '主色悬停态' },
  { name: '--fei-accent-soft', desc: '主色浅底 / 选中底' },
  { name: '--fei-on-accent', desc: '主色上的文字' },
];

const surfaceTokens: TokenItem[] = [
  { name: '--fei-canvas', desc: '应用画布背景' },
  { name: '--fei-surface', desc: '卡片 / 弹窗表面' },
  { name: '--fei-soft', desc: '次级填充 / 悬停底' },
  { name: '--fei-stage', desc: '代码块 / 工作台舞台' },
  { name: '--fei-rail', desc: '最左侧图标栏底色' },
];

const textBorderTokens: TokenItem[] = [
  { name: '--fei-text', desc: '主文本' },
  { name: '--fei-secondary', desc: '次要正文' },
  { name: '--fei-muted', desc: '辅助说明' },
  { name: '--fei-tertiary', desc: '占位 / 表头弱文本' },
  { name: '--fei-border', desc: '标准分割线' },
  { name: '--fei-border-soft', desc: '表格行内细线' },
  { name: '--fei-border-strong', desc: '输入控件描边' },
];

const statusTokens: TokenItem[] = [
  { name: '--fei-info', desc: '进行中 / 信息' },
  { name: '--fei-success', desc: '成功 / 健康' },
  { name: '--fei-warn', desc: '待确认 / 告警' },
  { name: '--fei-error', desc: '失败 / 危险' },
  { name: '--fei-neutral', desc: '中性状态' },
];

async function copyVar(name: string): Promise<void> {
  const text = `var(${name})`;
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    toast.success(`已复制 ${text}`);
  } catch {
    toast.info(text);
  }
}
</script>

<template>
  <div>
    <FPageHeader
      title="设计令牌（Design Tokens）"
      subtitle="所有颜色、圆角、阴影、间距均定义在 tokens.css 中，点击任意色块可复制 CSS 变量。切换右上角深浅模式可实时预览。"
    />

    <h3 class="doc-section-title">品牌主色</h3>
    <div class="doc-swatch-grid">
      <button v-for="t in brandTokens" :key="t.name" type="button" class="doc-swatch" @click="copyVar(t.name)">
        <div class="doc-swatch__color" :style="{ background: `var(${t.name})` }" />
        <span class="doc-swatch__name">{{ t.name }}</span>
        <span class="doc-swatch__desc">{{ t.desc }}</span>
      </button>
    </div>

    <h3 class="doc-section-title">表面与层级</h3>
    <div class="doc-swatch-grid">
      <button v-for="t in surfaceTokens" :key="t.name" type="button" class="doc-swatch" @click="copyVar(t.name)">
        <div class="doc-swatch__color" :style="{ background: `var(${t.name})` }" />
        <span class="doc-swatch__name">{{ t.name }}</span>
        <span class="doc-swatch__desc">{{ t.desc }}</span>
      </button>
    </div>

    <h3 class="doc-section-title">文本与边框</h3>
    <div class="doc-swatch-grid">
      <button v-for="t in textBorderTokens" :key="t.name" type="button" class="doc-swatch" @click="copyVar(t.name)">
        <div class="doc-swatch__color" :style="{ background: `var(${t.name})` }" />
        <span class="doc-swatch__name">{{ t.name }}</span>
        <span class="doc-swatch__desc">{{ t.desc }}</span>
      </button>
    </div>

    <h3 class="doc-section-title">语义状态色</h3>
    <div class="doc-swatch-grid">
      <button v-for="t in statusTokens" :key="t.name" type="button" class="doc-swatch" @click="copyVar(t.name)">
        <div class="doc-swatch__color" :style="{ background: `var(${t.name})` }" />
        <span class="doc-swatch__name">{{ t.name }}</span>
        <span class="doc-swatch__desc">{{ t.desc }}</span>
      </button>
    </div>
  </div>
</template>
