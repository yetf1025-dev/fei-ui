<script setup lang="ts">
const installCode = `{
  "dependencies": {
    "fei-ui": "file:../fei-ui"
  }
}`;

const globalCode = `import { createApp } from 'vue';
import FeiUI, { initTheme } from 'fei-ui';
import 'fei-ui/style.css';
import App from './App.vue';

initTheme();

createApp(App).use(FeiUI).mount('#app');`;

const onDemandCode = `<script setup lang="ts">
import { FButton, FTable, toast, useTheme } from 'fei-ui';
import 'fei-ui/style.css';

const { resolvedTheme, toggleTheme } = useTheme();
<\/script>`;

const pureCssCode = `<!-- 静态原型 / 非 Vue 项目仅引入纯 CSS 层 -->
<link rel="stylesheet" href="fei-ui/tokens.css">
<link rel="stylesheet" href="fei-ui/base.css">
<link rel="stylesheet" href="fei-ui/components.css">

<button class="f-btn f-btn--primary">新建任务</button>
<span class="f-badge f-badge--success">
  <span class="f-badge__dot"></span>运行正常
</span>`;

const compatCode = `/* 若原有项目使用 --ff-* 令牌（如 DevHub prototype/css），可追加兼容层 */
import 'fei-ui/tokens.css';
import 'fei-ui/compat-ff.css';`;
</script>

<template>
  <div>
    <FPageHeader
      title="快速上手"
      subtitle="Fei UI 同时支持 Vue 3 组件调用与纯原生 CSS 复用，可在同级项目间零成本接入。"
    />

    <FAlert tone="info" title="同级目录接入提示" style="margin-bottom: 20px">
      由于 <code class="doc-code-inline">fei-ui</code> 与 <code class="doc-code-inline">dev-hub</code> 位于同一父目录，构建产物后即可通过本地路径协议直接在 <code class="doc-code-inline">package.json</code> 中引用。
    </FAlert>

    <h3 class="doc-section-title">1. 添加本地依赖</h3>
    <p class="doc-paragraph">在业务项目（例如 <code class="doc-code-inline">dev-hub/frontend/package.json</code>）中加入依赖并安装：</p>
    <pre class="doc-pre"><code>{{ installCode }}</code></pre>

    <h3 class="doc-section-title">2. Vue 3 全量注册（推荐）</h3>
    <p class="doc-paragraph">在入口 <code class="doc-code-inline">main.ts</code> 中全局注册全部 <code class="doc-code-inline">F*</code> 组件并初始化主题：</p>
    <pre class="doc-pre"><code>{{ globalCode }}</code></pre>

    <h3 class="doc-section-title">3. 按需引入与组合式 API</h3>
    <p class="doc-paragraph">支持 ES Module Tree-Shaking，按需导出组件、命令式 <code class="doc-code-inline">toast</code> 与主题 Hook：</p>
    <pre class="doc-pre"><code>{{ onDemandCode }}</code></pre>

    <h3 class="doc-section-title">4. 纯 CSS 模式（静态原型 / 跨框架）</h3>
    <p class="doc-paragraph">无需打包 Vue 运行时，直接引用导出的 CSS 子路径即可复用完整的视觉规范：</p>
    <pre class="doc-pre"><code>{{ pureCssCode }}</code></pre>

    <h3 class="doc-section-title">5. DevHub --ff-* 变量兼容层</h3>
    <p class="doc-paragraph">接入 <code class="doc-code-inline">fei-ui/compat-ff.css</code> 后，所有旧版 <code class="doc-code-inline">--ff-*</code> CSS 变量会自动代理到 <code class="doc-code-inline">var(--fei-*)</code>：</p>
    <pre class="doc-pre"><code>{{ compatCode }}</code></pre>
  </div>
</template>
