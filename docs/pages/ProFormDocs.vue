<script setup lang="ts">
import { ref } from 'vue';
import { toast, type CascaderOption, type TransferItem, type TreeNode } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const cascaderVal = ref<(string | number)[]>(['devhub', 'backend', 'prod']);
const timeVal = ref<string | null>('14:30:00');
const treeSelectSingle = ref<string | number | null>('api');
const treeSelectMulti = ref<(string | number)[]>(['api', 'worker']);
const transferVal = ref<(string | number)[]>(['node-2']);
const autoVal = ref('');
const mentionVal = ref('请协助审查 ');
const rateVal = ref(4.5);
const colorVal = ref('#7b61ff');

const cascaderOptions: CascaderOption[] = [
  {
    label: 'DevHub 研发中台',
    value: 'devhub',
    children: [
      {
        label: 'backend 核心服务',
        value: 'backend',
        children: [
          { label: 'prod 生产环境', value: 'prod' },
          { label: 'staging 预发布', value: 'staging' },
        ],
      },
      {
        label: 'worker 执行节点',
        value: 'worker',
        children: [{ label: 'bastion 堡垒机', value: 'bastion' }],
      },
    ],
  },
  {
    label: 'Fei UI 组件库',
    value: 'fei-ui',
    children: [{ label: 'docs 文档站', value: 'docs' }],
  },
];

const treeData: TreeNode[] = [
  {
    key: 'root',
    label: 'dev-hub',
    icon: 'folder',
    children: [
      { key: 'api', label: 'httpapi 服务', icon: 'server' },
      { key: 'worker', label: 'worker 执行器', icon: 'robot' },
    ],
  },
];

const transferData: TransferItem[] = [
  { key: 'node-1', label: '10.20.4.11 (master)' },
  { key: 'node-2', label: '10.20.4.12 (worker-a)' },
  { key: 'node-3', label: '10.20.4.13 (worker-b)' },
  { key: 'node-4', label: '10.20.4.14 (维护中)', disabled: true },
];

const cascaderCode = `<FCascader v-model="cascaderVal" :options="cascaderOptions" clearable />`;
const timeCode = `<FTimePicker v-model="timeVal" show-seconds clearable />`;
const treeSelectCode = `<FTreeSelect v-model="treeSelectSingle" :data="treeData" filterable clearable />
<FTreeSelect v-model="treeSelectMulti" :data="treeData" multiple filterable clearable />`;
const transferCode = `<FTransfer v-model="transferVal" :data="transferData" filterable :titles="['可用主机', '目标集群']" />`;
const autoCode = `<FAutoComplete v-model="autoVal" :options="['devhub-api', 'devhub-worker', 'fei-ui']" placeholder="输入服务前缀..." />
<FAutoComplete v-model="mentionVal" trigger="@" :options="[
  { label: 'Deploy Agent', value: 'deploy', description: '负责环境发布' },
  { label: 'Audit Bot', value: 'audit', description: '安全合规检查' },
]" placeholder="输入 @ 提及智能体..." />`;
const rateCode = `<FRate v-model="rateVal" allow-half show-text />`;
const colorCode = `<FColorPicker v-model="colorVal" />`;

const cascaderProps = [
  { name: 'modelValue', desc: '选中路径数组', type: '(string | number)[]', default: '[]' },
  { name: 'options', desc: '级联数据源', type: 'CascaderOption[]', default: '必填' },
  { name: 'changeOnSelect', desc: '点击任意一级父节点即触发更新', type: 'boolean', default: 'false' },
  { name: 'clearable', desc: '是否支持清空', type: 'boolean', default: 'false' },
];

const timeProps = [
  { name: 'modelValue', desc: 'HH:mm 或 HH:mm:ss 字符串', type: 'string | null', default: 'null' },
  { name: 'showSeconds', desc: '是否展示秒列', type: 'boolean', default: 'false' },
  { name: 'hourStep / minuteStep', desc: '小时与分钟步长', type: 'number', default: '1 / 1' },
];

const treeSelectProps = [
  { name: 'modelValue', desc: '选中 key 或 key 数组', type: 'string | number | (string | number)[] | null', default: 'null' },
  { name: 'data', desc: '树形数据', type: 'TreeNode[]', default: '必填' },
  { name: 'multiple / filterable', desc: '多选复选框与关键词过滤', type: 'boolean', default: 'false' },
];

const transferProps = [
  { name: 'data', desc: '所有待选数据项', type: 'TransferItem[]', default: '必填' },
  { name: 'modelValue', desc: '右侧已选 key 列表', type: '(string | number)[]', default: '[]' },
  { name: 'titles', desc: '左右面板标题', type: '[string, string]', default: "['待选列表', '已选列表']" },
  { name: 'filterable', desc: '是否开启双方搜索框', type: 'boolean', default: 'false' },
];

const autoProps = [
  { name: 'modelValue', desc: '输入文本', type: 'string', default: "''" },
  { name: 'options', desc: '建议项列表', type: '(string | AutoCompleteOption)[]', default: '必填' },
  { name: 'trigger', desc: '提及触发字符（如 "@"）', type: 'string', default: '—' },
];

const rateProps = [
  { name: 'modelValue', desc: '当前分值', type: 'number', default: '0' },
  { name: 'count / allowHalf', desc: '星星总数与是否允许半星', type: 'number / boolean', default: '5 / false' },
  { name: 'showText', desc: '是否在右侧显示文字提示', type: 'boolean', default: 'false' },
];

const colorProps = [
  { name: 'modelValue', desc: 'Hex 颜色值', type: 'string', default: "'#7b61ff'" },
  { name: 'presets', desc: '快捷预设色板', type: 'string[]', default: '内置 7 色' },
];
</script>

<template>
  <div v-if="slug === 'cascader'">
    <FPageHeader title="FCascader 级联选择" subtitle="通过 Teleport 防溢出面板展示多层级联路径。" />
    <DemoBox title="产品 / 模块 / 环境级联" :code="cascaderCode">
      <div style="max-width: 340px">
        <FCascader v-model="cascaderVal" :options="cascaderOptions" clearable />
      </div>
    </DemoBox>
    <ApiTable title="FCascader Props" :rows="cascaderProps" />
  </div>

  <div v-else-if="slug === 'time-picker'">
    <FPageHeader title="FTimePicker 时间选择" subtitle="支持时/分/秒滚动列与步长配置。" />
    <DemoBox title="时分秒选择" :code="timeCode">
      <div style="max-width: 220px">
        <FTimePicker v-model="timeVal" show-seconds clearable />
      </div>
    </DemoBox>
    <ApiTable title="FTimePicker Props" :rows="timeProps" />
  </div>

  <div v-else-if="slug === 'tree-select'">
    <FPageHeader title="FTreeSelect 树形选择" subtitle="树形目录与下拉表单的结合体，支持过滤与多选。" />
    <DemoBox title="单选与多选树形下拉" :code="treeSelectCode">
      <div style="display: grid; gap: 12px; max-width: 340px">
        <FTreeSelect v-model="treeSelectSingle" :data="treeData" filterable clearable />
        <FTreeSelect v-model="treeSelectMulti" :data="treeData" multiple filterable clearable />
      </div>
    </DemoBox>
    <ApiTable title="FTreeSelect Props" :rows="treeSelectProps" />
  </div>

  <div v-else-if="slug === 'transfer'">
    <FPageHeader title="FTransfer 穿梭框" subtitle="常用于主机分组、成员授权等双向列表分配。" />
    <DemoBox title="可搜索穿梭框" :code="transferCode">
      <FTransfer
        v-model="transferVal"
        :data="transferData"
        filterable
        :titles="['可用主机', '目标集群']"
      />
    </DemoBox>
    <ApiTable title="FTransfer Props" :rows="transferProps" />
  </div>

  <div v-else-if="slug === 'auto-complete'">
    <FPageHeader title="FAutoComplete 自动补全" subtitle="既支持标准输入前缀匹配，也支持 @ 触发成员/Agent 提及。" />
    <DemoBox title="前缀匹配与 @ 提及模式" :code="autoCode">
      <div style="display: grid; gap: 12px; max-width: 380px">
        <FAutoComplete
          v-model="autoVal"
          :options="['devhub-api', 'devhub-worker', 'fei-ui']"
          placeholder="输入服务前缀..."
          @select="(o) => toast.info(`选中 ${o.value}`)"
        />
        <FAutoComplete
          v-model="mentionVal"
          trigger="@"
          :options="[
            { label: 'Deploy Agent', value: 'deploy', description: '负责环境发布' },
            { label: 'Audit Bot', value: 'audit', description: '安全合规检查' },
          ]"
          placeholder="输入 @ 提及智能体..."
        />
      </div>
    </DemoBox>
    <ApiTable title="FAutoComplete Props" :rows="autoProps" />
  </div>

  <div v-else-if="slug === 'rate'">
    <FPageHeader title="FRate 评分" subtitle="支持半星与评价文案展示的评分控件。" />
    <DemoBox title="半星评分" :code="rateCode">
      <FRate v-model="rateVal" allow-half show-text />
    </DemoBox>
    <ApiTable title="FRate Props" :rows="rateProps" />
  </div>

  <div v-else-if="slug === 'color-picker'">
    <FPageHeader title="FColorPicker 颜色选择" subtitle="集成预设色块、系统拾色器与 Hex 校验输入。" />
    <DemoBox title="选择主题强调色" :code="colorCode">
      <FColorPicker v-model="colorVal" />
    </DemoBox>
    <ApiTable title="FColorPicker Props" :rows="colorProps" />
  </div>
</template>
