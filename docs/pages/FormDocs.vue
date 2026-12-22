<script setup lang="ts">
import { reactive, ref } from 'vue';
import { toast, type FormRule } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const textVal = ref('devhub-worker-01');
const passVal = ref('secret-token-2026');
const searchVal = ref('');
const textareaVal = ref('');
const selectVal = ref<string | number | null>('prod');
const multiSelectVal = ref<(string | number)[]>(['prod', 'staging']);
const switchVal = ref(true);
const checkSingle = ref(true);
const checkList = ref<(string | number)[]>(['ssh', 'audit']);
const radioMode = ref<string | number>('rolling');
const radioSeg = ref<string | number>('cn-east');

const formRef = ref<{ validate: () => Promise<boolean>; resetFields: () => void } | null>(null);
const formModel = reactive({
  name: '',
  region: 'cn-east' as string | number | null,
});

const formRules: Record<string, FormRule[]> = {
  name: [
    { required: true, message: '请输入集群名称', trigger: 'blur' },
    { pattern: /^[a-z0-9-]+$/, message: '仅支持小写字母、数字与连字符', trigger: 'blur' },
  ],
  region: [{ required: true, message: '请选择目标区域', trigger: 'change' }],
};

async function submitForm(): Promise<void> {
  const ok = await formRef.value?.validate();
  if (!ok) {
    toast.warn('请先修正表单校验错误');
    return;
  }
  toast.success(`校验通过，已保存：${formModel.name}`);
}

function resetRuleForm(): void {
  formRef.value?.resetFields();
  toast.info('已重置表单');
}

const inputCode = `<FInput v-model="textVal" clearable placeholder="输入节点名称" />
<FInput v-model="searchVal" type="search" clearable placeholder="搜索服务..." />
<FInput v-model="passVal" type="password" placeholder="输入访问密钥" />
<FInput v-model="textareaVal" type="textarea" :maxlength="120" show-count placeholder="填写发布备注..." />`;

const selectCode = `<FSelect
  v-model="selectVal"
  clearable
  :options="[
    { label: '生产环境 (prod)', value: 'prod' },
    { label: '预发布环境 (staging)', value: 'staging' },
    { label: '开发环境 (dev)', value: 'dev' },
    { label: '已下线环境', value: 'off', disabled: true },
  ]"
/>

<FSelect
  v-model="multiSelectVal"
  multiple
  filterable
  clearable
  placeholder="搜索并多选环境..."
  :options="[
    { label: '生产环境 (prod)', value: 'prod' },
    { label: '预发布环境 (staging)', value: 'staging' },
    { label: '开发环境 (dev)', value: 'dev' },
    { label: '灰度环境 (canary)', value: 'canary' },
  ]"
/>`;

const switchCode = `<FSwitch v-model="switchVal" checked-text="已启用" unchecked-text="已停用" />
<FSwitch size="sm" :model-value="true" />
<FSwitch loading :model-value="true" />`;

const checkboxCode = `<FCheckbox v-model="checkSingle" label="部署前自动备份" description="保留最近 3 次历史包" />

<FCheckboxGroup v-model="checkList">
  <FCheckbox value="ssh" label="SSH 通道" />
  <FCheckbox value="audit" label="审计日志" />
  <FCheckbox value="notify" label="Webhook 通知" />
</FCheckboxGroup>`;

const radioCode = `<FRadioGroup
  v-model="radioSeg"
  variant="segmented"
  :options="[
    { label: '华东', value: 'cn-east' },
    { label: '华北', value: 'cn-north' },
    { label: '华南', value: 'cn-south' },
  ]"
/>

<FRadioGroup
  v-model="radioMode"
  variant="card"
  :options="[
    { label: '滚动更新', value: 'rolling', description: '逐批替换实例，零中断' },
    { label: '蓝绿发布', value: 'blue-green', description: '全量切流，可瞬时回滚' },
    { label: '金丝雀灰度', value: 'canary', description: '先导流 10% 观察指标' },
  ]"
/>`;

const formCode = `<FForm ref="formRef" :model="formModel" :rules="formRules" :columns="2" @submit="submitForm">
  <FFormItem label="集群名称" prop="name" help="仅支持小写字母、数字与连字符">
    <FInput v-model="formModel.name" placeholder="例如：prod-k8s-01" />
  </FFormItem>
  <FFormItem label="所在区域" prop="region">
    <FSelect v-model="formModel.region" :options="[...]" />
  </FFormItem>
  <FFormItem :span="2">
    <FSpace>
      <FButton variant="primary" native-type="submit">校验并保存</FButton>
      <FButton @click="resetRuleForm">重置</FButton>
    </FSpace>
  </FFormItem>
</FForm>`;

const inputProps = [
  { name: 'modelValue', desc: '绑定值（支持 v-model）', type: 'string | number', default: "''" },
  { name: 'type', desc: '输入类型', type: "'text' | 'password' | 'textarea' | 'search' | 'number'", default: "'text'" },
  { name: 'size', desc: '尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { name: 'clearable', desc: '是否显示清空按钮', type: 'boolean', default: 'false' },
  { name: 'error', desc: '错误校验态描边', type: 'boolean', default: 'false' },
  { name: 'showCount', desc: '配合 maxlength 显示字符计数', type: 'boolean', default: 'false' },
];

const selectProps = [
  { name: 'modelValue', desc: '选中项值（多选时为数组）', type: 'string | number | (string | number)[] | null', default: 'null' },
  { name: 'options', desc: '选项列表', type: 'SelectOption[]', default: '必填' },
  { name: 'multiple', desc: '是否开启多选标签模式', type: 'boolean', default: 'false' },
  { name: 'filterable', desc: '是否在下拉框内支持关键词搜索', type: 'boolean', default: 'false' },
  { name: 'placeholder', desc: '占位文本', type: 'string', default: "'请选择'" },
  { name: 'clearable', desc: '是否支持清空', type: 'boolean', default: 'false' },
  { name: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
];

const switchProps = [
  { name: 'modelValue', desc: '开关状态', type: 'boolean', default: 'false' },
  { name: 'size', desc: '尺寸', type: "'sm' | 'md'", default: "'md'" },
  { name: 'loading', desc: '加载态', type: 'boolean', default: 'false' },
  { name: 'checkedText', desc: '开启时文字', type: 'string', default: '—' },
  { name: 'uncheckedText', desc: '关闭时文字', type: 'string', default: '—' },
];

const checkboxProps = [
  { name: 'modelValue', desc: '单独使用时的布尔值', type: 'boolean', default: 'false' },
  { name: 'value', desc: '在 FCheckboxGroup 中使用的选项值', type: 'string | number', default: '—' },
  { name: 'label', desc: '标签文本', type: 'string', default: '—' },
  { name: 'description', desc: '次级描述说明', type: 'string', default: '—' },
  { name: 'indeterminate', desc: '半选状态', type: 'boolean', default: 'false' },
];

const radioProps = [
  { name: 'modelValue', desc: '选中值', type: 'string | number', default: '—' },
  { name: 'options', desc: '选项数组', type: 'RadioOption[]', default: '必填' },
  { name: 'variant', desc: '外观模式', type: "'default' | 'segmented' | 'card'", default: "'default'" },
  { name: 'disabled', desc: '整组禁用', type: 'boolean', default: 'false' },
];

const formProps = [
  { name: 'layout (FForm)', desc: '布局方式', type: "'vertical' | 'inline'", default: "'vertical'" },
  { name: 'columns (FForm)', desc: '网格列数（小屏自动折为单列）', type: '1 | 2 | 3', default: '1' },
  { name: 'disabled (FForm)', desc: '整表单禁用', type: 'boolean', default: 'false' },
  { name: 'label / required / help / error', desc: '字段标签、必填星号、帮助与错误文本', type: 'string / boolean', default: '—' },
  { name: 'span (FFormItem)', desc: '跨越的网格列数', type: 'number', default: '1' },
];
</script>

<template>
  <div v-if="slug === 'input'">
    <FPageHeader title="FInput 输入框" subtitle="覆盖单行文本、搜索框、密码显隐切换与多行文本域。" />
    <DemoBox title="基础输入与文本域" :code="inputCode">
      <div style="display: grid; gap: 12px; max-width: 440px">
        <FInput v-model="textVal" clearable placeholder="输入节点名称" />
        <FInput v-model="searchVal" type="search" clearable placeholder="搜索服务..." />
        <FInput v-model="passVal" type="password" placeholder="输入访问密钥" />
        <FInput v-model="textareaVal" type="textarea" :maxlength="120" show-count placeholder="填写发布备注..." />
      </div>
    </DemoBox>
    <ApiTable title="FInput Props" :rows="inputProps" />
  </div>

  <div v-else-if="slug === 'select'">
    <FPageHeader title="FSelect 选择器" subtitle="统一风格的自定义下拉菜单，支持单选、多选标签（multiple）、关键词过滤（filterable）与键盘选择。" />
    <DemoBox title="单选、多选与关键词过滤" :code="selectCode">
      <div style="display: grid; gap: 12px; max-width: 340px">
        <FSelect
          v-model="selectVal"
          clearable
          :options="[
            { label: '生产环境 (prod)', value: 'prod' },
            { label: '预发布环境 (staging)', value: 'staging' },
            { label: '开发环境 (dev)', value: 'dev' },
            { label: '已下线环境', value: 'off', disabled: true },
          ]"
        />
        <FSelect
          v-model="multiSelectVal"
          multiple
          filterable
          clearable
          placeholder="搜索并多选环境..."
          :options="[
            { label: '生产环境 (prod)', value: 'prod' },
            { label: '预发布环境 (staging)', value: 'staging' },
            { label: '开发环境 (dev)', value: 'dev' },
            { label: '灰度环境 (canary)', value: 'canary' },
          ]"
        />
      </div>
    </DemoBox>
    <ApiTable title="FSelect Props" :rows="selectProps" />
  </div>

  <div v-else-if="slug === 'switch'">
    <FPageHeader title="FSwitch 开关" subtitle="用于即时切换启用/停用状态的开关控件。" />
    <DemoBox title="开关尺寸与状态" :code="switchCode">
      <div class="f-row" style="gap: 20px; flex-wrap: wrap">
        <FSwitch v-model="switchVal" checked-text="已启用" unchecked-text="已停用" />
        <FSwitch size="sm" :model-value="true">小尺寸</FSwitch>
        <FSwitch loading :model-value="true">加载中</FSwitch>
        <FSwitch disabled :model-value="false">禁用</FSwitch>
      </div>
    </DemoBox>
    <ApiTable title="FSwitch Props" :rows="switchProps" />
  </div>

  <div v-else-if="slug === 'checkbox'">
    <FPageHeader title="FCheckbox 复选框" subtitle="支持单个布尔绑定、辅助描述与 FCheckboxGroup 多选数组。" />
    <DemoBox title="单项与多选组" :code="checkboxCode">
      <div style="display: grid; gap: 16px">
        <FCheckbox v-model="checkSingle" label="部署前自动备份" description="保留最近 3 次历史包，支持一键回退" />
        <div>
          <FCheckboxGroup v-model="checkList">
            <FCheckbox value="ssh" label="SSH 通道" />
            <FCheckbox value="audit" label="审计日志" />
            <FCheckbox value="notify" label="Webhook 通知" />
          </FCheckboxGroup>
          <p class="f-muted" style="margin: 8px 0 0">当前选中：{{ checkList.join(', ') || '无' }}</p>
        </div>
      </div>
    </DemoBox>
    <ApiTable title="FCheckbox Props" :rows="checkboxProps" />
  </div>

  <div v-else-if="slug === 'radio'">
    <FPageHeader title="FRadioGroup 单选组" subtitle="支持标准单选、分段控制器和 DevHub 风格的卡片式单选。" />
    <DemoBox title="分段与卡片单选" :code="radioCode">
      <div style="display: grid; gap: 18px">
        <FRadioGroup
          v-model="radioSeg"
          variant="segmented"
          :options="[
            { label: '华东', value: 'cn-east' },
            { label: '华北', value: 'cn-north' },
            { label: '华南', value: 'cn-south' },
          ]"
        />
        <FRadioGroup
          v-model="radioMode"
          variant="card"
          :options="[
            { label: '滚动更新', value: 'rolling', description: '逐批替换实例，零中断' },
            { label: '蓝绿发布', value: 'blue-green', description: '全量切流，可瞬时回滚' },
            { label: '金丝雀灰度', value: 'canary', description: '先导流 10% 观察指标' },
          ]"
        />
      </div>
    </DemoBox>
    <ApiTable title="FRadioGroup Props" :rows="radioProps" />
  </div>

  <div v-else-if="slug === 'form'">
    <FPageHeader title="FForm 表单校验与布局" subtitle="内置声明式 rules 校验引擎（支持正则与异步校验）、validate()/resetFields() 及多列网格排版。" />
    <DemoBox title="两列网格 + 声明式 Rules 校验" :code="formCode">
      <FForm ref="formRef" :model="formModel" :rules="formRules" :columns="2" @submit="submitForm">
        <FFormItem label="集群名称" prop="name" help="仅支持小写字母、数字与连字符">
          <FInput v-model="formModel.name" placeholder="例如：prod-k8s-01" />
        </FFormItem>
        <FFormItem label="所在区域" prop="region">
          <FSelect
            v-model="formModel.region"
            clearable
            :options="[
              { label: '华东 (cn-east)', value: 'cn-east' },
              { label: '华北 (cn-north)', value: 'cn-north' },
            ]"
          />
        </FFormItem>
        <FFormItem :span="2">
          <FSpace>
            <FButton variant="primary" native-type="submit">校验并保存</FButton>
            <FButton @click="resetRuleForm">重置</FButton>
          </FSpace>
        </FFormItem>
      </FForm>
    </DemoBox>
    <ApiTable title="FForm / FFormItem Props" :rows="formProps" />
  </div>
</template>
