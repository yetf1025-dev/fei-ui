<script setup lang="ts">
import { ref } from 'vue';
import { toast, type AppShellNavItem } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const activeKey = ref('runs');
const railExpanded = ref(false);
const showSidebar = ref(true);
const activeTab = ref('overview');
const activeLineTab = ref('logs');
const currentStep = ref(1);
const searchVal = ref('');

const navItems: AppShellNavItem[] = [
  { key: 'home', label: 'AI 工作台', icon: 'home' },
  { key: 'issues', label: '需求列表', icon: 'issues' },
  { key: 'runs', label: '运行记录', icon: 'runs' },
  { key: 'approvals', label: '待我确认', icon: 'approvals', badge: true },
  { key: 'flows', label: '流程模板', icon: 'flows' },
];

const bottomItems: AppShellNavItem[] = [
  { key: 'settings', label: '系统设置', icon: 'settings' },
];

const shellCode = `<FAppShell
  v-model:rail-expanded="railExpanded"
  :nav-items="navItems"
  :bottom-items="bottomItems"
  :active-key="activeKey"
  :show-sidebar="showSidebar"
  hover-expand
  sidebar-title="流水线目录"
  title="运行记录"
  @select="(k) => activeKey = k"
>
  <template #sidebar>...</template>
  <template #topbar-right>
    <FButton size="sm" @click="railExpanded = !railExpanded">切换宽栏</FButton>
  </template>
  <FCard title="工作区内容">...</FCard>
</FAppShell>`;

const pageHeaderCode = `<FPageHeader title="产品发布中心" subtitle="管理版本构建、环境部署与审批记录" back @back="toast.info('返回上一页')">
  <template #meta>
    <FBadge tone="success" dot>prod 环境健康</FBadge>
  </template>
  <template #extra>
    <FButton icon="refresh">刷新</FButton>
    <FButton variant="primary" icon="plus">新建发布</FButton>
  </template>
</FPageHeader>`;

const toolbarCode = `<FToolbar>
  <FInput v-model="searchVal" type="search" clearable placeholder="搜索..." style="width: 220px" />
  <FButton>筛选</FButton>
  <template #right>
    <FButton variant="primary" icon="plus">新增</FButton>
  </template>
</FToolbar>`;

const cardCode = `<FCard title="发布配置" hint="最近更新于 5 分钟前" hoverable>
  <template #extra>
    <FButton size="sm" variant="ghost">编辑</FButton>
  </template>
  卡片正文内容区域，支持默认、none、sm、lg 四种内边距。
  <template #footer>
    <div class="f-row">
      <span class="f-muted">共 3 项检查通过</span>
      <span class="f-spacer" />
      <FButton size="sm" variant="primary">确认</FButton>
    </div>
  </template>
</FCard>`;

const tabsCode = `<FTabs v-model="activeTab">
  <FTabPane name="overview" label="概览" />
  <FTabPane name="changes" label="变更清单" :count="12" />
  <FTabPane name="settings" label="高级设置" />
</FTabs>

<FTabs v-model="activeLineTab" variant="line" :items="[
  { name: 'logs', label: '实时日志' },
  { name: 'artifacts', label: '构建产物', count: 4 },
]" />`;

const stepsCode = `<FSteps
  :current="currentStep"
  clickable
  :items="[
    { title: '环境预检', description: '校验主机连通性' },
    { title: '包体分发', description: '同步至目标节点' },
    { title: '服务重启', description: '滚动健康检查' },
  ]"
  @change="(idx) => currentStep = idx"
/>`;

const shellProps = [
  { name: 'navItems', desc: '顶部主导航项数组', type: 'AppShellNavItem[]', default: '必填' },
  { name: 'bottomItems', desc: '底部导航项数组', type: 'AppShellNavItem[]', default: '[]' },
  { name: 'activeKey', desc: '当前选中项 key', type: 'string', default: "''" },
  { name: 'railExpanded', desc: '是否固定展开图标栏（支持 v-model）', type: 'boolean', default: 'false' },
  { name: 'hoverExpand', desc: '鼠标悬停图标栏时临时展开', type: 'boolean', default: 'false' },
  { name: 'showSidebar', desc: '是否显示二级侧栏', type: 'boolean', default: 'false' },
  { name: 'narrow', desc: '内容区是否限制最大宽度 1200px 居中', type: 'boolean', default: 'true' },
];

const pageHeaderProps = [
  { name: 'title', desc: '页面主标题', type: 'string', default: '必填' },
  { name: 'subtitle', desc: '副标题描述', type: 'string', default: '—' },
  { name: 'back', desc: '是否显示左侧返回按钮', type: 'boolean', default: 'false' },
];

const toolbarSlots = [
  { name: 'default', desc: '左侧工具区（搜索、筛选项）', type: '—' },
  { name: 'right', desc: '右侧主操作按钮区', type: '—' },
];

const cardProps = [
  { name: 'title', desc: '卡片标题', type: 'string', default: '—' },
  { name: 'hint', desc: '标题右侧灰字提示', type: 'string', default: '—' },
  { name: 'padding', desc: '内容区内边距', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'" },
  { name: 'hoverable', desc: '悬停时是否加深阴影和边框', type: 'boolean', default: 'false' },
];

const tabsProps = [
  { name: 'modelValue', desc: '当前激活标签的 name（支持 v-model）', type: 'string', default: '必填' },
  { name: 'variant', desc: '视觉风格', type: "'segmented' | 'line'", default: "'segmented'" },
  { name: 'items', desc: '声明式标签项（也可使用 FTabPane 子组件）', type: 'TabItem[]', default: '—' },
];

const stepsProps = [
  { name: 'current', desc: '当前所在步骤（从 0 开始）', type: 'number', default: '0' },
  { name: 'items', desc: '步骤配置数组', type: 'StepItem[]', default: '必填' },
  { name: 'clickable', desc: '是否允许点击步骤切换', type: 'boolean', default: 'false' },
];
</script>

<template>
  <div v-if="slug === 'app-shell'">
    <FPageHeader title="FAppShell 工作台壳层" subtitle="三栏式企业工作台骨架：图标导航栏 + 可折叠二级侧栏 + 顶栏与滚动内容区。" />
    <DemoBox title="三栏交互骨架" description="支持悬停自动展开图标栏（hoverExpand）与固定宽栏模式。" :code="shellCode" canvas>
      <div style="margin-bottom: 10px" class="f-row">
        <FButton size="sm" @click="railExpanded = !railExpanded">{{ railExpanded ? '收起为窄栏' : '固定展开宽栏' }}</FButton>
        <FButton size="sm" @click="showSidebar = !showSidebar">{{ showSidebar ? '隐藏二级侧栏' : '显示二级侧栏' }}</FButton>
      </div>
      <div style="height: 320px; border: 1px solid var(--fei-border); border-radius: 12px; overflow: hidden">
        <FAppShell
          v-model:rail-expanded="railExpanded"
          :nav-items="navItems"
          :bottom-items="bottomItems"
          :active-key="activeKey"
          :show-sidebar="showSidebar"
          hover-expand
          sidebar-title="流水线分组"
          :title="`当前视图：${activeKey}`"
          style="height: 100%"
          @select="(k) => (activeKey = k)"
        >
          <template #sidebar>
            <div style="display: grid; gap: 6px; padding: 6px">
              <FButton variant="soft" size="sm" block @click="activeKey = 'runs'">核心服务发布</FButton>
              <FButton variant="ghost" size="sm" block @click="activeKey = 'approvals'">生产审批队列</FButton>
            </div>
          </template>
          <template #topbar-right>
            <FBadge tone="success" dot pulse>实时连接</FBadge>
          </template>
          <FCard title="主区内容">
            当前激活导航：<code class="doc-code-inline">{{ activeKey }}</code>
          </FCard>
        </FAppShell>
      </div>
    </DemoBox>
    <ApiTable title="FAppShell Props" :rows="shellProps" />
  </div>

  <div v-else-if="slug === 'page-header'">
    <FPageHeader title="FPageHeader 页头" subtitle="位于页面顶部的标题栏，统一主标题排版与右侧操作位。" />
    <DemoBox title="标准页头" :code="pageHeaderCode">
      <FPageHeader title="产品发布中心" subtitle="管理版本构建、环境部署与审批记录" back @back="toast.info('返回上一页')">
        <template #meta>
          <FBadge tone="success" dot>prod 环境健康</FBadge>
        </template>
        <template #extra>
          <FButton icon="refresh">刷新</FButton>
          <FButton variant="primary" icon="plus">新建发布</FButton>
        </template>
      </FPageHeader>
    </DemoBox>
    <ApiTable title="FPageHeader Props" :rows="pageHeaderProps" />
  </div>

  <div v-else-if="slug === 'toolbar'">
    <FPageHeader title="FToolbar 工具栏" subtitle="表格与列表上方的筛选、搜索和操作栏容器，自动响应式换行。" />
    <DemoBox title="左右分区工具栏" :code="toolbarCode">
      <FToolbar>
        <FInput v-model="searchVal" type="search" clearable placeholder="搜索名称..." style="width: 220px" />
        <FButton icon="layers">筛选</FButton>
        <template #right>
          <FButton variant="primary" icon="plus">新增资源</FButton>
        </template>
      </FToolbar>
    </DemoBox>
    <ApiTable title="FToolbar Slots" kind="slots" :rows="toolbarSlots" />
  </div>

  <div v-else-if="slug === 'card'">
    <FPageHeader title="FCard 卡片面板" subtitle="标准化的 14px 圆角白底容器，提供标题、提示、操作插槽与底栏。" />
    <DemoBox title="基础卡片与底栏" :code="cardCode" canvas>
      <FCard title="发布配置" hint="最近更新于 5 分钟前" hoverable>
        <template #extra>
          <FButton size="sm" variant="ghost">编辑</FButton>
        </template>
        卡片正文内容区域，支持 <code class="doc-code-inline">padding="none | sm | md | lg"</code> 四种内边距规格。
        <template #footer>
          <div class="f-row">
            <span class="f-muted">共 3 项检查通过</span>
            <span class="f-spacer" />
            <FButton size="sm" variant="primary">确认</FButton>
          </div>
        </template>
      </FCard>
    </DemoBox>
    <ApiTable title="FCard Props" :rows="cardProps" />
  </div>

  <div v-else-if="slug === 'tabs'">
    <FPageHeader title="FTabs 标签页" subtitle="提供分段胶囊与下划线两种形态，支持 FTabPane 子组件或 items 数组。" />
    <DemoBox title="分段胶囊 & 下划线" :code="tabsCode">
      <div style="display: grid; gap: 20px">
        <FTabs v-model="activeTab">
          <FTabPane name="overview" label="概览">当前展示：概览面板内容</FTabPane>
          <FTabPane name="changes" label="变更清单" :count="12">当前展示：12 条待确认变更</FTabPane>
          <FTabPane name="settings" label="高级设置">当前展示：高级配置面板</FTabPane>
        </FTabs>

        <FTabs
          v-model="activeLineTab"
          variant="line"
          :items="[
            { name: 'logs', label: '实时日志' },
            { name: 'artifacts', label: '构建产物', count: 4 },
            { name: 'disabled', label: '已归档', disabled: true },
          ]"
        />
      </div>
    </DemoBox>
    <ApiTable title="FTabs Props" :rows="tabsProps" />
  </div>

  <div v-else-if="slug === 'steps'">
    <FPageHeader title="FSteps 步骤条" subtitle="展示向导流程或任务阶段进度，支持点击跳转。" />
    <DemoBox title="可点击步骤条" :code="stepsCode">
      <FSteps
        :current="currentStep"
        clickable
        :items="[
          { title: '环境预检', description: '校验主机连通性' },
          { title: '包体分发', description: '同步至目标节点' },
          { title: '服务重启', description: '滚动健康检查' },
        ]"
        @change="(idx) => (currentStep = idx)"
      />
      <div class="f-row" style="margin-top: 16px">
        <FButton size="sm" :disabled="currentStep <= 0" @click="currentStep--">上一步</FButton>
        <FButton size="sm" variant="primary" :disabled="currentStep >= 2" @click="currentStep++">下一步</FButton>
      </div>
    </DemoBox>
    <ApiTable title="FSteps Props" :rows="stepsProps" />
  </div>
</template>
