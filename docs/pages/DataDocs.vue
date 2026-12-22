<script setup lang="ts">
import { ref } from 'vue';
import { toast, type TableColumn } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const tagChecked = ref(true);
const showCustomTag = ref(true);
const selectedKeys = ref<(string | number)[]>(['srv-1']);
const page = ref(1);
const pageSize = ref(10);

const tableCols: TableColumn[] = [
  { key: 'id', title: 'ID', width: '90px', mono: true, fixed: 'left' },
  { key: 'name', title: '主机名', sortable: true },
  { key: 'ip', title: '内网 IP', width: '150px', mono: true },
  {
    key: 'status',
    title: '状态',
    width: '120px',
    filters: [
      { label: '在线', value: 'online' },
      { label: '高负载', value: 'warn' },
    ],
  },
];

const tableRows = [
  { id: 'srv-1', name: 'k8s-master-01', ip: '10.20.4.11', status: 'online', region: 'cn-east', kernel: '6.8.0' },
  { id: 'srv-2', name: 'worker-runner-02', ip: '10.20.4.12', status: 'online', region: 'cn-east', kernel: '6.8.0' },
  { id: 'srv-3', name: 'bastion-edge-03', ip: '10.20.4.19', status: 'warn', region: 'cn-north', kernel: '6.6.12' },
];

const treeTableCols: TableColumn[] = [
  { key: 'name', title: '模块 / 文件' },
  { key: 'owner', title: '负责人', width: '120px' },
  { key: 'status', title: '状态', width: '110px' },
];

const treeTableData = [
  {
    id: 'm-1',
    name: 'devhub-core',
    owner: 'clorious',
    status: 'ready',
    children: [
      { id: 'm-1-1', name: 'httpapi/runs.py', owner: 'clorious', status: 'ready' },
      { id: 'm-1-2', name: 'engine/runner.py', owner: 'bot-ci', status: 'ready' },
    ],
  },
];

const badgeCode = `<FBadge tone="neutral">待排队</FBadge>
<FBadge tone="info" dot pulse>运行中</FBadge>
<FBadge tone="success" dot>健康</FBadge>
<FBadge tone="warn" icon="clock">待确认</FBadge>
<FBadge tone="error" icon="alert">异常</FBadge>
<FBadge tone="accent" size="sm">v0.1.0</FBadge>`;

const tagCode = `<FTag>默认标签</FTag>
<FTag tone="accent">TypeScript</FTag>
<FTag checkable v-model:checked="tagChecked">仅看生产</FTag>
<FTag v-if="showCustomTag" tone="info" closable @close="showCustomTag = false">可移除</FTag>`;

const statCode = `<div class="doc-grid-4">
  <FStatCard label="节点总数" value="24" unit="台" icon="server" />
  <FStatCard label="运行中" value="18" tone="success" hint="CPU 平均 34%" />
  <FStatCard label="告警" value="2" tone="warn" />
  <FStatCard label="离线" value="1" tone="error" />
</div>`;

const descCode = `<FDescriptions bordered :columns="2">
  <FDescriptionItem label="集群编号">cls-prod-01</FDescriptionItem>
  <FDescriptionItem label="负责人">clorious</FDescriptionItem>
  <FDescriptionItem label="调度模式">Kubernetes 1.30</FDescriptionItem>
  <FDescriptionItem label="状态"><FBadge tone="success" dot>运行中</FBadge></FDescriptionItem>
</FDescriptions>`;

const tableCode = `<FTable selectable v-model:selected-keys="selectedKeys" :columns="tableCols" :data="tableRows">
  <template #cell-status="{ value }">
    <FBadge :tone="value === 'online' ? 'success' : 'warn'" dot>
      {{ value === 'online' ? '在线' : '高负载' }}
    </FBadge>
  </template>
</FTable>`;

const paginationCode = `<FPagination v-model:page="page" v-model:page-size="pageSize" :total="128" show-sizer />`;

const emptyCode = `<FEmpty title="暂未发现异常日志" description="当前筛选条件下所有节点运行正常" icon="check">
  <FButton size="sm" @click="toast.info('已重置筛选条件')">重置筛选</FButton>
</FEmpty>`;

const badgeProps = [
  { name: 'tone', desc: '状态色调', type: "'neutral' | 'info' | 'success' | 'warn' | 'error' | 'accent' | 'muted'", default: "'neutral'" },
  { name: 'size', desc: '尺寸', type: "'sm' | 'md'", default: "'md'" },
  { name: 'dot', desc: '是否显示前缀圆点', type: 'boolean', default: 'false' },
  { name: 'pulse', desc: '圆点是否开启呼吸动画', type: 'boolean', default: 'false' },
  { name: 'icon', desc: '前置图标名称', type: 'string', default: '—' },
];

const tagProps = [
  { name: 'tone', desc: '颜色风格', type: "'default' | 'accent' | 'info' | 'success' | 'warn' | 'error'", default: "'default'" },
  { name: 'closable', desc: '是否可关闭', type: 'boolean', default: 'false' },
  { name: 'checkable', desc: '是否可点击选中切换', type: 'boolean', default: 'false' },
  { name: 'checked', desc: '选中态（支持 v-model:checked）', type: 'boolean', default: 'false' },
];

const statProps = [
  { name: 'label', desc: '指标标题', type: 'string', default: '必填' },
  { name: 'value', desc: '数值内容', type: 'string | number', default: '必填' },
  { name: 'unit', desc: '后缀单位', type: 'string', default: '—' },
  { name: 'tone', desc: '数值语义色', type: "'default' | 'info' | 'success' | 'warn' | 'error' | 'accent'", default: "'default'" },
  { name: 'hint', desc: '底部辅助说明', type: 'string', default: '—' },
];

const descProps = [
  { name: 'columns', desc: '列数', type: '1 | 2 | 3', default: '1' },
  { name: 'labelWidth', desc: '键名列宽度', type: 'string', default: "'96px'" },
  { name: 'bordered', desc: '是否显示边框与分割线', type: 'boolean', default: 'false' },
];

const tableProps = [
  { name: 'columns', desc: '列配置数组', type: 'TableColumn[]', default: '必填' },
  { name: 'data', desc: '行数据数组', type: 'Record<string, any>[]', default: '必填' },
  { name: 'rowKey', desc: '行主键字段', type: 'string', default: "'id'" },
  { name: 'selectable', desc: '是否开启多选框列', type: 'boolean', default: 'false' },
  { name: 'slim', desc: '紧凑行高（弹窗/抽屉适用）', type: 'boolean', default: 'false' },
];

const paginationProps = [
  { name: 'page', desc: '当前页码（v-model:page）', type: 'number', default: '必填' },
  { name: 'pageSize', desc: '每页条数（v-model:pageSize）', type: 'number', default: '10' },
  { name: 'total', desc: '总数据量', type: 'number', default: '必填' },
  { name: 'showSizer', desc: '是否显示每页条数下拉', type: 'boolean', default: 'false' },
];

const emptyProps = [
  { name: 'icon', desc: '图标名称', type: 'string', default: "'box'" },
  { name: 'title', desc: '主文案', type: 'string', default: "'暂无数据'" },
  { name: 'description', desc: '补充说明', type: 'string', default: '—' },
  { name: 'compact', desc: '紧凑横排模式', type: 'boolean', default: 'false' },
];
</script>

<template>
  <div v-if="slug === 'badge'">
    <FPageHeader title="FBadge 状态徽标" subtitle="采用 8% 状态色底 + 23% 描边的胶囊徽标，支持脉冲呼吸圆点。" />
    <DemoBox title="状态语义与脉冲点" :code="badgeCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FBadge tone="neutral">待排队</FBadge>
        <FBadge tone="info" dot pulse>运行中</FBadge>
        <FBadge tone="success" dot>健康</FBadge>
        <FBadge tone="warn" icon="clock">待确认</FBadge>
        <FBadge tone="error" icon="alert">异常</FBadge>
        <FBadge tone="accent" size="sm">v0.1.0</FBadge>
      </div>
    </DemoBox>
    <ApiTable title="FBadge Props" :rows="badgeProps" />
  </div>

  <div v-else-if="slug === 'tag'">
    <FPageHeader title="FTag 标签" subtitle="用于快速筛选、属性归类与可移除标记。" />
    <DemoBox title="可选中与可关闭标签" :code="tagCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FTag>默认标签</FTag>
        <FTag tone="accent">TypeScript</FTag>
        <FTag checkable v-model:checked="tagChecked">仅看生产（可点击切换）</FTag>
        <FTag v-if="showCustomTag" tone="info" closable @close="showCustomTag = false">可移除</FTag>
        <FButton v-else size="sm" variant="ghost" @click="showCustomTag = true">恢复标签</FButton>
      </div>
    </DemoBox>
    <ApiTable title="FTag Props" :rows="tagProps" />
  </div>

  <div v-else-if="slug === 'stat-card'">
    <FPageHeader title="FStatCard 统计卡片" subtitle="统一指标数字字重与 tabular-nums 等宽对齐。" />
    <DemoBox title="指标卡组" :code="statCode" canvas>
      <div class="doc-grid-4">
        <FStatCard label="节点总数" value="24" unit="台" icon="server" />
        <FStatCard label="运行中" value="18" tone="success" hint="CPU 平均 34%" />
        <FStatCard label="告警" value="2" tone="warn" />
        <FStatCard label="离线" value="1" tone="error" />
      </div>
    </DemoBox>
    <ApiTable title="FStatCard Props" :rows="statProps" />
  </div>

  <div v-else-if="slug === 'descriptions'">
    <FPageHeader title="FDescriptions 描述列表" subtitle="常用于详情抽屉、工单摘要的多列键值信息展示。" />
    <DemoBox title="带边框两列描述" :code="descCode">
      <FDescriptions bordered :columns="2">
        <FDescriptionItem label="集群编号">cls-prod-01</FDescriptionItem>
        <FDescriptionItem label="负责人">clorious</FDescriptionItem>
        <FDescriptionItem label="调度模式">Kubernetes 1.30</FDescriptionItem>
        <FDescriptionItem label="状态"><FBadge tone="success" dot>运行中</FBadge></FDescriptionItem>
      </FDescriptions>
    </DemoBox>
    <ApiTable title="FDescriptions Props" :rows="descProps" />
  </div>

  <div v-else-if="slug === 'table'">
    <FPageHeader title="FTable 高级数据表格" subtitle="支持固定列（fixed）、表头筛选器（filters）、展开行（#expand）、树形子行（childrenKey）、多选与排序。" />
    <DemoBox title="筛选 + 多选 + 可展开详情行" :code="tableCode" canvas>
      <FTable selectable expandable v-model:selected-keys="selectedKeys" :columns="tableCols" :data="tableRows">
        <template #cell-status="{ value }">
          <FBadge :tone="value === 'online' ? 'success' : 'warn'" dot>
            {{ value === 'online' ? '在线' : '高负载' }}
          </FBadge>
        </template>
        <template #expand="{ row }">
          <FDescriptions :columns="2" label-width="80px">
            <FDescriptionItem label="所在区域">{{ row.region }}</FDescriptionItem>
            <FDescriptionItem label="内核版本">{{ row.kernel }}</FDescriptionItem>
          </FDescriptions>
        </template>
      </FTable>
    </DemoBox>

    <DemoBox title="树形表格（childrenKey）" :code="tableCode" canvas>
      <FTable slim children-key="children" :columns="treeTableCols" :data="treeTableData" />
    </DemoBox>
    <ApiTable title="FTable Props" :rows="tableProps" />
  </div>

  <div v-else-if="slug === 'pagination'">
    <FPageHeader title="FPagination 分页" subtitle="标准分页控件，支持页码省略、总条数与每页条数切换。" />
    <DemoBox title="完整分页器" :code="paginationCode">
      <FPagination v-model:page="page" v-model:page-size="pageSize" :total="128" show-sizer />
    </DemoBox>
    <ApiTable title="FPagination Props" :rows="paginationProps" />
  </div>

  <div v-else-if="slug === 'empty'">
    <FPageHeader title="FEmpty 空状态" subtitle="空数据、空搜索结果或初始化引导占位。" />
    <DemoBox title="带操作按钮空状态" :code="emptyCode">
      <FEmpty title="暂未发现异常日志" description="当前筛选条件下所有节点运行正常" icon="check">
        <FButton size="sm" @click="toast.info('已重置筛选条件')">重置筛选</FButton>
      </FEmpty>
    </DemoBox>
    <ApiTable title="FEmpty Props" :rows="emptyProps" />
  </div>
</template>
