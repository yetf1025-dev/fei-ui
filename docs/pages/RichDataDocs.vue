<script setup lang="ts">
import { ref } from 'vue';
import { toast, type TreeNode } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const selectedTreeKey = ref<string | number | null>('api');
const checkedTreeKeys = ref<(string | number)[]>(['api', 'worker']);
const activeCollapse = ref<string | string[]>(['1']);

const treeData: TreeNode[] = [
  {
    key: 'root',
    label: 'dev-hub',
    icon: 'folder',
    children: [
      { key: 'api', label: 'backend/httpapi', icon: 'server' },
      { key: 'worker', label: 'worker/runner.py', icon: 'file' },
      {
        key: 'frontend',
        label: 'frontend',
        icon: 'folder',
        children: [
          { key: 'app', label: 'App.vue', icon: 'code' },
          { key: 'views', label: 'views/ (只读)', icon: 'file', disabled: true },
        ],
      },
    ],
  },
];

const diffSample = `@@ -1,4 +1,4 @@
 export function resolveTheme(mode: string) {
-  return mode === 'dark' ? 'dark' : 'light';
+  return mode === 'dark' ? 'dark' : 'light';
 }`;

const avatarCode = `<FAvatar text="CL" tone="accent" status="online" />
<FAvatar icon="robot" shape="square" tone="info" />
<FAvatarGroup>
  <FAvatar text="AL" tone="accent" />
  <FAvatar text="BK" tone="success" />
  <FAvatar text="CM" tone="warn" />
</FAvatarGroup>`;

const treeCode = `<FTree
  v-model:selected-key="selectedTreeKey"
  v-model:checked-keys="checkedTreeKeys"
  :data="treeData"
  checkable
  default-expand-all
/>`;

const collapseCode = `<FCollapse v-model="activeCollapse" accordion>
  <FCollapseItem name="1" title="前置检查阶段" extra="3 项通过">...</FCollapseItem>
  <FCollapseItem name="2" title="镜像构建阶段" extra="耗时 18s">...</FCollapseItem>
</FCollapse>`;

const timelineCode = `<FTimeline pending>
  <FTimelineItem title="触发构建任务" time="14:02:10" tone="success">由 clorious 手动发起</FTimelineItem>
  <FTimelineItem title="完成包体分发" time="14:03:05" tone="info">同步至 4 台节点</FTimelineItem>
  <FTimelineItem title="等待灰度验证" time="14:03:20" tone="warn" />
</FTimeline>`;

const listCode = `<FList hoverable>
  <FListItem title="devhub-backend" description="Python 3.11 FastAPI 主服务">
    <template #prefix><FAvatar icon="server" tone="accent" /></template>
    <template #actions><FButton size="sm" variant="ghost">重启</FButton></template>
  </FListItem>
</FList>`;

const codeBlockCode = `<FCodeBlock title="theme.ts" language="diff" :code="diffSample" />`;

const avatarProps = [
  { name: 'src / text / icon', desc: '头像图片、文字缩写或内置图标', type: 'string', default: '—' },
  { name: 'size / shape', desc: '尺寸与圆角形状', type: "'sm' | 'md' | 'lg' | number / 'circle' | 'square'", default: "'md' / 'circle'" },
  { name: 'status', desc: '右下角在线状态指示点', type: "'online' | 'busy' | 'offline'", default: '—' },
];

const treeProps = [
  { name: 'data', desc: '树形节点数据', type: 'TreeNode[]', default: '必填' },
  { name: 'selectedKey', desc: '当前选中节点 key（v-model:selectedKey）', type: 'string | number | null', default: 'null' },
  { name: 'checkable', desc: '是否显示复选框（支持级联勾选）', type: 'boolean', default: 'false' },
  { name: 'defaultExpandAll', desc: '是否默认展开全部节点', type: 'boolean', default: 'false' },
];

const collapseProps = [
  { name: 'modelValue', desc: '展开项 name（手风琴为 string，普通为 string[]）', type: 'string | string[]', default: '[]' },
  { name: 'accordion', desc: '是否开启手风琴互斥模式', type: 'boolean', default: 'false' },
  { name: 'bordered', desc: '是否显示外边框', type: 'boolean', default: 'true' },
];

const timelineProps = [
  { name: 'pending (FTimeline)', desc: '是否在末尾追加等待态占位节点', type: 'boolean', default: 'false' },
  { name: 'title / time / tone / icon', desc: '时间轴节点标题、时间、状态色与图标', type: 'string', default: "tone: 'accent'" },
];

const listProps = [
  { name: 'bordered / hoverable / split', desc: '边框、悬停高亮与行分割线', type: 'boolean', default: 'true / false / true' },
  { name: 'size', desc: '行内边距密度', type: "'sm' | 'md'", default: "'md'" },
];

const codeProps = [
  { name: 'code', desc: '要展示的源码或 Diff 文本', type: 'string', default: '必填' },
  { name: 'language', desc: '语言标识（传 diff 时启用 +/- 行着色）', type: 'string', default: "'text'" },
  { name: 'showLineNumbers', desc: '是否显示左侧行号', type: 'boolean', default: 'true' },
  { name: 'copyable', desc: '是否显示右上角复制按钮', type: 'boolean', default: 'true' },
];
</script>

<template>
  <div v-if="slug === 'avatar'">
    <FPageHeader title="FAvatar 头像" subtitle="支持图片自动降级、文字缩写、状态徽点与头像组叠放。" />
    <DemoBox title="基础头像与头像组" :code="avatarCode">
      <FSpace size="lg" wrap>
        <FAvatar text="CL" tone="accent" status="online" />
        <FAvatar icon="robot" shape="square" tone="info" />
        <FAvatar src="/non-existent.png" text="FB" tone="warn" />
        <FAvatarGroup>
          <FAvatar text="AL" tone="accent" />
          <FAvatar text="BK" tone="success" />
          <FAvatar text="CM" tone="warn" />
        </FAvatarGroup>
      </FSpace>
    </DemoBox>
    <ApiTable title="FAvatar Props" :rows="avatarProps" />
  </div>

  <div v-else-if="slug === 'tree'">
    <FPageHeader title="FTree 树形控件" subtitle="清晰展示仓库目录、集群拓扑或权限节点，支持复选级联。" />
    <DemoBox title="可勾选目录树" :code="treeCode">
      <FTree
        v-model:selected-key="selectedTreeKey"
        v-model:checked-keys="checkedTreeKeys"
        :data="treeData"
        checkable
        default-expand-all
      />
      <p class="f-muted" style="margin: 12px 0 0">
        当前选中：{{ selectedTreeKey ?? '无' }} ｜ 已勾选：{{ checkedTreeKeys.join(', ') || '无' }}
      </p>
    </DemoBox>
    <ApiTable title="FTree Props" :rows="treeProps" />
  </div>

  <div v-else-if="slug === 'collapse'">
    <FPageHeader title="FCollapse 折叠面板" subtitle="将复杂配置或日志分节收纳，支持手风琴互斥模式。" />
    <DemoBox title="手风琴面板" :code="collapseCode">
      <FCollapse v-model="activeCollapse" accordion>
        <FCollapseItem name="1" title="前置检查阶段" extra="3 项通过">
          已完成环境变量校验、端口冲突扫描以及 SSH 连通性测试。
        </FCollapseItem>
        <FCollapseItem name="2" title="镜像构建阶段" extra="耗时 18s">
          通过 BuildKit 缓存层加速构建，产物已推送至内网镜像仓库。
        </FCollapseItem>
        <FCollapseItem name="3" title="已归档阶段" disabled>
          禁用项无法展开。
        </FCollapseItem>
      </FCollapse>
    </DemoBox>
    <ApiTable title="FCollapse Props" :rows="collapseProps" />
  </div>

  <div v-else-if="slug === 'timeline'">
    <FPageHeader title="FTimeline 时间轴" subtitle="按时间顺序串联事件节点与流水线轨迹。" />
    <DemoBox title="流水线时间轴" :code="timelineCode">
      <FTimeline pending>
        <FTimelineItem title="触发构建任务" time="14:02:10" tone="success" icon="check">
          由 clorious 手动发起
        </FTimelineItem>
        <FTimelineItem title="完成包体分发" time="14:03:05" tone="info">
          同步至 4 台工作节点
        </FTimelineItem>
        <FTimelineItem title="等待灰度验证" time="14:03:20" tone="warn" />
      </FTimeline>
    </DemoBox>
    <ApiTable title="FTimeline / FTimelineItem Props" :rows="timelineProps" />
  </div>

  <div v-else-if="slug === 'list'">
    <FPageHeader title="FList 列表" subtitle="轻量垂直列表，搭配前缀头像、描述与行内操作按钮。" />
    <DemoBox title="服务列表" :code="listCode">
      <FList hoverable>
        <FListItem title="devhub-backend" description="Python 3.11 FastAPI 主服务 · 2 副本健康">
          <template #prefix><FAvatar icon="server" tone="accent" /></template>
          <template #actions>
            <FButton size="sm" variant="ghost" @click="toast.info('正在重启 devhub-backend')">重启</FButton>
          </template>
        </FListItem>
        <FListItem title="worker-agent" description="异步任务执行器 · 队列空闲">
          <template #prefix><FAvatar icon="robot" tone="success" /></template>
          <template #actions>
            <FButton size="sm" variant="ghost" @click="toast.info('查看 worker 日志')">日志</FButton>
          </template>
        </FListItem>
      </FList>
    </DemoBox>
    <ApiTable title="FList Props" :rows="listProps" />
  </div>

  <div v-else-if="slug === 'code-block'">
    <FPageHeader title="FCodeBlock 代码块" subtitle="内置行号、一键复制以及 Unified Diff 增删着色。" />
    <DemoBox title="Unified Diff 高亮展示" :code="codeBlockCode">
      <FCodeBlock title="theme.ts" language="diff" :code="diffSample" />
    </DemoBox>
    <ApiTable title="FCodeBlock Props" :rows="codeProps" />
  </div>
</template>
