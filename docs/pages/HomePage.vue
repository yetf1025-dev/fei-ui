<script setup lang="ts">
import { computed, ref } from 'vue';
import { toast, type TableColumn } from 'fei-ui';

const emit = defineEmits<{
  navigate: [hash: string];
}>();

const search = ref('');
const statusFilter = ref<string | number | null>('all');
const selectedKeys = ref<(string | number)[]>([]);
const drawerOpen = ref(false);
const modalOpen = ref(false);
const activeRow = ref<Record<string, any> | null>(null);
const newEnvName = ref('');
const newEnvRegion = ref<string | number | null>('cn-east');

const columns: TableColumn[] = [
  { key: 'id', title: '运行编号', width: '110px', mono: true },
  { key: 'service', title: '服务 / 流水线', sortable: true },
  { key: 'env', title: '环境', width: '110px' },
  { key: 'status', title: '状态', width: '120px' },
  { key: 'duration', title: '耗时', width: '90px', mono: true, align: 'right' },
  { key: 'ops', title: '操作', width: '120px', align: 'right' },
];

const rows = ref([
  { id: 'RUN-2841', service: 'devhub-api · 生产发布', env: 'prod', status: 'success', duration: '42s', owner: 'clorious' },
  { id: 'RUN-2840', service: 'worker-agent · 镜像构建', env: 'staging', status: 'info', duration: '18s', owner: 'bot-ci' },
  { id: 'RUN-2839', service: 'bastion-gateway · 审批等待', env: 'prod', status: 'warn', duration: '1m 12s', owner: 'ops-lead' },
  { id: 'RUN-2838', service: 'frontend-cdn · 静态资源同步', env: 'staging', status: 'error', duration: '9s', owner: 'clorious' },
]);

const filteredRows = computed(() => {
  return rows.value.filter((r) => {
    const matchText = !search.value.trim() || r.service.toLowerCase().includes(search.value.toLowerCase()) || r.id.toLowerCase().includes(search.value.toLowerCase());
    const matchStatus = !statusFilter.value || statusFilter.value === 'all' || r.status === statusFilter.value;
    return matchText && matchStatus;
  });
});

const statusMeta: Record<string, { label: string; tone: 'success' | 'info' | 'warn' | 'error' }> = {
  success: { label: '已完成', tone: 'success' },
  info: { label: '执行中', tone: 'info' },
  warn: { label: '待审批', tone: 'warn' },
  error: { label: '失败', tone: 'error' },
};

function openDetail(row: Record<string, any>): void {
  activeRow.value = row;
  drawerOpen.value = true;
}

function handleCreateRun(): void {
  if (!newEnvName.value.trim()) {
    toast.warn('请输入流水线名称');
    return;
  }
  const id = `RUN-${2842 + rows.value.length}`;
  rows.value.unshift({
    id,
    service: `${newEnvName.value.trim()} · ${newEnvRegion.value ?? 'cn-east'}`,
    env: 'staging',
    status: 'info',
    duration: '1s',
    owner: 'clorious',
  });
  newEnvName.value = '';
  modalOpen.value = false;
  toast.success(`已触发 ${id}`);
}

async function copyInstall(): Promise<void> {
  const cmd = '"fei-ui": "file:../fei-ui"';
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(cmd);
    toast.success('已复制本地依赖配置');
  } catch {
    toast.info(cmd);
  }
}
</script>

<template>
  <div class="doc-home">
    <section class="doc-hero">
      <FBadge tone="accent" icon="sparkles">DevHub / LoopForge 同源设计系统 · v0.3.0</FBadge>
      <h1 class="doc-hero__title">Fei UI · 统一研发工作台组件库</h1>
      <p class="doc-hero__sub">
        为 DevHub 及同系列工程效率工具打造的 Vue 3 + TypeScript 组件库与独立 CSS Token 体系。
        提供 69 个组件模块（85 个导出 Vue 组件），包含 Teleport 防溢出定位、声明式表单校验、研发工作台 Pro 套件、多主题预设与中/英文国际化。
      </p>
      <div class="f-row" style="flex-wrap: wrap">
        <FButton variant="primary" icon="components" @click="emit('navigate', '#/components/overview')">
          浏览全部 85 个组件
        </FButton>
        <FButton icon="doc" @click="emit('navigate', '#/guide/getting-started')">
          快速上手指南
        </FButton>
        <FButton variant="soft" icon="palette" @click="emit('navigate', '#/guide/tokens')">
          查看设计令牌
        </FButton>
        <FButton variant="ghost" icon="copy" @click="copyInstall">
          "fei-ui": "file:../fei-ui"
        </FButton>
      </div>
    </section>

    <div class="doc-grid-3">
      <FCard title="Token 唯一来源" hint="--fei-* 变量">
        浅色（:root）与深色（html[data-theme="dark"]）全部视觉变量收口在 tokens.css，零硬编码色彩，支持平滑切换。
      </FCard>
      <FCard title="双层交付能力" hint="Vue + 纯 CSS">
        既可以作为完整的 Vue 3 组件库全局或按需导入，也能直接引入独立 CSS 层服务于静态原型与轻量页面。
      </FCard>
      <FCard title="DevHub 平滑兼容" hint="compat-ff.css">
        针对已有 --ff-* 样式变量提供零成本映射文件，未来将 DevHub 各页面逐步迁移至 Fei UI 时无需一次性推倒重来。
      </FCard>
    </div>

    <FCard title="实时微工作台示例" hint="以下全部使用 Fei UI 组件构建，支持点击行操作与切换右上角主题">
      <template #extra>
        <FButton size="sm" variant="primary" icon="plus" @click="modalOpen = true">触发运行</FButton>
      </template>

      <div class="doc-grid-4" style="margin-bottom: 14px">
        <FStatCard label="今日运行" value="128" unit="次" icon="runs" />
        <FStatCard label="执行中" value="6" tone="info" icon="clock" />
        <FStatCard label="待人工审批" value="2" tone="warn" icon="approvals" />
        <FStatCard label="发布成功率" value="98.4%" tone="success" icon="check" />
      </div>

      <FToolbar>
        <FInput
          v-model="search"
          type="search"
          clearable
          placeholder="搜索编号或服务名..."
          style="width: 240px"
        />
        <FSelect
          v-model="statusFilter"
          style="width: 140px"
          :options="[
            { label: '全部状态', value: 'all' },
            { label: '已完成', value: 'success' },
            { label: '执行中', value: 'info' },
            { label: '待审批', value: 'warn' },
            { label: '失败', value: 'error' },
          ]"
        />
        <template #right>
          <span v-if="selectedKeys.length" class="f-muted">已选 {{ selectedKeys.length }} 项</span>
          <FButton
            v-if="selectedKeys.length"
            size="sm"
            variant="danger"
            @click="selectedKeys = []; toast.info('已清空选中项')"
          >
            取消选择
          </FButton>
        </template>
      </FToolbar>

      <FTable
        selectable
        v-model:selected-keys="selectedKeys"
        :columns="columns"
        :data="filteredRows"
      >
        <template #cell-status="{ value }">
          <FBadge
            :tone="statusMeta[value]?.tone ?? 'neutral'"
            dot
            :pulse="value === 'info'"
          >
            {{ statusMeta[value]?.label ?? value }}
          </FBadge>
        </template>
        <template #cell-ops="{ row }">
          <FButton size="sm" variant="ghost" @click.stop="openDetail(row)">详情</FButton>
        </template>
      </FTable>
    </FCard>

    <FDrawer v-model:open="drawerOpen" :title="activeRow?.service" :subtitle="activeRow?.id">
      <FDescriptions v-if="activeRow" bordered :columns="1">
        <FDescriptionItem label="运行编号">{{ activeRow.id }}</FDescriptionItem>
        <FDescriptionItem label="目标环境">{{ activeRow.env }}</FDescriptionItem>
        <FDescriptionItem label="触发人">{{ activeRow.owner }}</FDescriptionItem>
        <FDescriptionItem label="耗时">{{ activeRow.duration }}</FDescriptionItem>
      </FDescriptions>
      <template #footer>
        <FButton @click="drawerOpen = false">关闭</FButton>
      </template>
    </FDrawer>

    <FModal
      v-model:open="modalOpen"
      title="新建流水线运行"
      subtitle="在本地演示列表中追加一条新记录"
      confirm-text="立即触发"
      @confirm="handleCreateRun"
    >
      <FForm>
        <FFormItem label="服务 / 流水线名称" required>
          <FInput v-model="newEnvName" placeholder="例如：auth-gateway" />
        </FFormItem>
        <FFormItem label="目标区域">
          <FSelect
            v-model="newEnvRegion"
            :options="[
              { label: '华东机房 (cn-east)', value: 'cn-east' },
              { label: '华北机房 (cn-north)', value: 'cn-north' },
            ]"
          />
        </FFormItem>
      </FForm>
    </FModal>
  </div>
</template>
