<script setup lang="ts">
import { ref } from 'vue';
import { toast, useLocale, useTheme, type CommandItem, type PermissionGroup } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const { themePreset, setPreset, setBrandColor } = useTheme();
const locale = useLocale();
const cmdOpen = ref(false);
const selectedPerms = ref<string[]>(['runs:read', 'runs:trigger', 'hosts:read']);

const sampleLogs = [
  '\x1b[90m15:01:02\x1b[0m \x1b[36m[INFO]\x1b[0m Connecting to worker-runner-02 (10.20.4.12)...',
  '\x1b[90m15:01:04\x1b[0m \x1b[32m[OK]\x1b[0m   Pulled image registry.internal/devhub:v2.4.0 in 1.8s',
  '\x1b[90m15:01:07\x1b[0m \x1b[33m[WARN]\x1b[0m Cache volume utilization at 82%, consider pruning old layers',
  '\x1b[90m15:01:10\x1b[0m \x1b[31m[ERR]\x1b[0m  Health probe timeout on port 8080, retrying (1/3)...',
  '\x1b[90m15:01:12\x1b[0m \x1b[32;1m[DONE]\x1b[0m Deployment finished cleanly.',
];

const oldCfg = `server:
  port: 8000
  workers: 2
  log_level: info`;

const newCfg = `server:
  port: 8080
  workers: 4
  log_level: warn
  metrics_enabled: true`;

const permGroups: PermissionGroup[] = [
  {
    key: 'runs',
    title: '运行与发布',
    description: '流水线触发与审批管理',
    actions: [
      { key: 'runs:read', label: '查看记录', code: 'runs.read' },
      { key: 'runs:trigger', label: '触发运行', code: 'runs.trigger' },
      { key: 'runs:approve', label: '审批放行', code: 'runs.approve' },
    ],
  },
  {
    key: 'hosts',
    title: '主机与堡垒机',
    description: '机器纳管与会话审计',
    actions: [
      { key: 'hosts:read', label: '查看列表', code: 'hosts.read' },
      { key: 'hosts:ssh', label: '发起 SSH', code: 'hosts.ssh' },
      { key: 'hosts:admin', label: '授权管理', code: 'hosts.admin' },
    ],
  },
];

const sampleMd = `# 发布说明 · v0.3.0

> 新增 **Teleport 防溢出定位** 与 DevHub 工作台专属 Pro 组件。

- 支持 \`FLogViewer\` ANSI 日志解析
- 支持 \`FDiffViewer\` 并排代码对比

| 模块 | 状态 | 负责人 |
| --- | --- | --- |
| fei-ui | 就绪 | clorious |`;

const cmdItems: CommandItem[] = [
  { id: '1', group: '快速导航', title: '前往部署中心', subtitle: '/deploys', icon: 'deploy', shortcut: 'G D' },
  { id: '2', group: '快速导航', title: '查看运行日志', subtitle: 'RUN-2841', icon: 'terminal', shortcut: 'G L' },
  { id: '3', group: '主题操作', title: '切换为企业蓝预设', icon: 'palette', action: () => setPreset('blue') },
];

const logCode = `<FLogViewer title="worker-runner-02" :logs="sampleLogs" height="220px" />`;
const diffCode = `<FDiffViewer old-title="prod.yaml (v1)" new-title="prod.yaml (v2)" :old-text="oldCfg" :new-text="newCfg" />`;
const permCode = `<FPermissionMatrix v-model="selectedPerms" :groups="permGroups" />`;
const mdCode = `<FMarkdown :content="sampleMd" />`;
const cmdCode = `<FButton icon="command" @click="cmdOpen = true">打开命令面板 (⌘K)</FButton>
<FCommandPalette v-model:open="cmdOpen" :items="cmdItems" @select="(i) => toast.info('执行：' + i.title)" />`;
const cfgCode = `<FConfigProvider locale="en-US" preset="blue">
  <FSelect :options="[{ label: 'Option A', value: 'a' }]" />
</FConfigProvider>`;

const logProps = [
  { name: 'logs', desc: '日志文本或行数组（自动解析 ANSI 颜色转义）', type: 'string | string[]', default: '必填' },
  { name: 'height / follow', desc: '最大滚动高度与新增行自动滚底', type: 'string / boolean', default: "'320px' / true" },
];

const diffProps = [
  { name: 'oldText / newText', desc: '修改前后文本', type: 'string', default: '必填' },
  { name: 'mode', desc: '对比视图模式', type: "'split' | 'unified'", default: "'split'" },
];

const permProps = [
  { name: 'groups', desc: '模块分组与动作定义', type: 'PermissionGroup[]', default: '必填' },
  { name: 'modelValue', desc: '已选动作 key 数组', type: 'string[]', default: '[]' },
];

const mdProps = [
  { name: 'content', desc: 'Markdown 原文（安全 AST VNode 渲染）', type: 'string', default: '必填' },
];

const cmdProps = [
  { name: 'open / items', desc: '打开状态与命令列表', type: 'boolean / CommandItem[]', default: '必填' },
  { name: 'shortcut', desc: '是否绑定全局 ⌘K / Ctrl+K 快捷键', type: 'boolean', default: 'true' },
];

const cfgProps = [
  { name: 'locale', desc: '语言环境', type: "'zh-CN' | 'en-US'", default: "'zh-CN'" },
  { name: 'theme / preset', desc: '浅/深模式与主题色预设', type: 'ThemeMode / ThemePreset', default: '—' },
];
</script>

<template>
  <div v-if="slug === 'log-viewer'">
    <FPageHeader title="FLogViewer 流式日志查看器" subtitle="安全解析 ANSI 颜色、关键词高亮过滤、自动滚底跟踪与一键下载。" />
    <DemoBox title="构建日志流" :code="logCode">
      <FLogViewer title="worker-runner-02" :logs="sampleLogs" height="220px" />
    </DemoBox>
    <ApiTable title="FLogViewer Props" :rows="logProps" />
  </div>

  <div v-else-if="slug === 'diff-viewer'">
    <FPageHeader title="FDiffViewer 代码差异对比器" subtitle="内置 LCS Diff 算法，支持 Split 并排与 Unified 单栏模式切换。" />
    <DemoBox title="YAML 配置对比" :code="diffCode">
      <FDiffViewer old-title="prod.yaml (v1)" new-title="prod.yaml (v2)" :old-text="oldCfg" :new-text="newCfg" />
    </DemoBox>
    <ApiTable title="FDiffViewer Props" :rows="diffProps" />
  </div>

  <div v-else-if="slug === 'permission-matrix'">
    <FPageHeader title="FPermissionMatrix RBAC 权限矩阵" subtitle="支持模块头全选/半选三态联动与动作权限码展示。" />
    <DemoBox title="角色权限分配" :code="permCode" canvas>
      <FPermissionMatrix v-model="selectedPerms" :groups="permGroups" />
      <p class="f-muted" style="margin: 12px 0 0">已授予 {{ selectedPerms.length }} 项：{{ selectedPerms.join(', ') }}</p>
    </DemoBox>
    <ApiTable title="FPermissionMatrix Props" :rows="permProps" />
  </div>

  <div v-else-if="slug === 'markdown'">
    <FPageHeader title="FMarkdown 渲染器" subtitle="零第三方依赖的 VNode Markdown 渲染器，内置链接协议过滤防 XSS。" />
    <DemoBox title="文档与表格渲染" :code="mdCode">
      <FMarkdown :content="sampleMd" />
    </DemoBox>
    <ApiTable title="FMarkdown Props" :rows="mdProps" />
  </div>

  <div v-else-if="slug === 'command-palette'">
    <FPageHeader title="FCommandPalette 全局命令面板" subtitle="按下 ⌘K / Ctrl+K 唤起，支持分组过滤与全键盘操作。" />
    <DemoBox title="命令面板演示" :code="cmdCode">
      <FButton variant="primary" icon="command" @click="cmdOpen = true">打开命令面板 (⌘K)</FButton>
      <FCommandPalette
        v-model:open="cmdOpen"
        :items="cmdItems"
        :shortcut="false"
        @select="(i) => toast.info(`触发：${i.title}`)"
      />
    </DemoBox>
    <ApiTable title="FCommandPalette Props" :rows="cmdProps" />
  </div>

  <div v-else-if="slug === 'config-provider'">
    <FPageHeader title="FConfigProvider 全局配置与主题预设" subtitle="统一管理多套品牌色预设、自定义任意主题色以及中/英文语言包。" />
    <DemoBox title="多主题预设与局部语言切换" :code="cfgCode">
      <div style="display: grid; gap: 16px">
        <div class="f-row" style="flex-wrap: wrap">
          <span class="f-muted">全局主题预设（当前 {{ themePreset }}）：</span>
          <FButton size="sm" @click="setBrandColor(null); setPreset('purple')">DevHub 紫</FButton>
          <FButton size="sm" @click="setBrandColor(null); setPreset('blue')">企业蓝</FButton>
          <FButton size="sm" @click="setBrandColor(null); setPreset('emerald')">极客绿</FButton>
          <FButton size="sm" @click="setBrandColor(null); setPreset('amber')">琥珀橙</FButton>
          <FButton size="sm" @click="setBrandColor(null); setPreset('rose')">玫瑰红</FButton>
        </div>

        <FConfigProvider locale="en-US">
          <FCard title="局部 en-US 语言包作用域" :hint="`全局当前语言：${locale.code}`">
            <FSpace wrap>
              <div style="width: 180px">
                <FSelect :options="[{ label: 'Production', value: 'prod' }]" />
              </div>
              <FPagination :page="1" :total="32" />
            </FSpace>
          </FCard>
        </FConfigProvider>
      </div>
    </DemoBox>
    <ApiTable title="FConfigProvider Props" :rows="cfgProps" />
  </div>
</template>
