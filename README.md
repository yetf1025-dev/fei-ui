# Fei UI (v0.3.0)

延续 DevHub / LoopForge 紫灰极简风（浅色 / 深色双主题 + 5 套品牌色预设）的 **Vue 3 + TypeScript** 中后台与研发工作台组件库，同时提供零依赖的独立 CSS Token 与语义样式层。

## 核心能力

- **85 个导出 Vue 组件（69 个组件模块）**：覆盖标准中后台交互与 DevHub 研发工作台 Pro 套件。
- **Teleport 视口防溢出浮层**：`FSelect`、`FDatePicker`、`FDropdown`、`FPopover`、`FPopconfirm`、`FCascader`、`FTimePicker`、`FTreeSelect`、`FAutoComplete`、`FColorPicker`、`FTooltip` 统一使用 `<Teleport to="body">` + `useFloating` 视口边缘翻转与防裁切定位；`FTooltip` 另支持 `multiline` / `maxWidth` 多行长文本。
- **表单校验与高级表格**：`FForm` 内置 `rules` 同步/异步校验、`validate()` / `resetFields()`；`FTable` 支持固定表头/列（`fixed`）、表头筛选（`filters`）、展开行（`#expand`）与树形表格（`childrenKey`）。
- **研发工作台 Pro 套件**：`FLogViewer`（ANSI 日志流）、`FDiffViewer`（LCS 并排/Unified 对比）、`FPermissionMatrix`（三态 RBAC 矩阵）、`FMarkdown`（XSS-safe VNode 渲染）、`FCommandPalette`（`⌘K` 命令面板）。
- **多主题预设 + 国际化 + Unplugin Resolver**：内置 `purple` / `blue` / `emerald` / `amber` / `rose` 预设与 `setBrandColor()`、中/英文 `FConfigProvider` / `setLocale()`，以及 `fei-ui/resolver`。

## 安装与按需自动导入

```json
{
  "dependencies": {
    "fei-ui": "file:../fei-ui"
  }
}
```

### 配合 `unplugin-vue-components` 自动按需引入

```ts
import Components from 'unplugin-vue-components/vite';
import { FeiUIResolver } from 'fei-ui/resolver';

export default {
  plugins: [
    Components({
      resolvers: [FeiUIResolver()],
    }),
  ],
};
```

### 多主题与国际化

```ts
import { initTheme, setPreset, setBrandColor, setLocale } from 'fei-ui';

initTheme();
setPreset('blue');          // 'purple' | 'blue' | 'emerald' | 'amber' | 'rose'
setBrandColor('#6366f1');   // 或自定义任意品牌色（传 null 恢复预设）
setLocale('en-US');         // 'zh-CN' | 'en-US'
```

## 本地开发与验证

```bash
pnpm install
pnpm run dev        # 启动交互文档站 http://127.0.0.1:4180
pnpm run typecheck  # TypeScript 类型检查
pnpm run test       # 运行 Vitest 组件单测
pnpm run build:lib  # 构建库产物、Resolver 与类型声明到 dist/
pnpm run build:docs # 构建文档站到 dist-docs/
```
