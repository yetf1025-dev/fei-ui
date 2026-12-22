<script setup lang="ts">
import { ref } from 'vue';
import { toast, type DateShortcut, type UploadFileItem } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const countVal = ref<number | null>(3);
const precisionVal = ref<number | null>(1.5);
const sliderVal = ref(40);
const dateVal = ref<string | [string, string] | null>('2026-12-10');
const dateTimeVal = ref<string | [string, string] | null>('2026-12-10 15:30');
const rangeVal = ref<string | [string, string] | null>(['2026-12-10', '2026-12-15']);

const dateShortcuts: DateShortcut[] = [
  {
    label: '最近 7 天',
    value: () => ['2026-12-04', '2026-12-10'],
  },
  {
    label: '最近 30 天',
    value: () => ['2026-11-11', '2026-12-10'],
  },
];
const files = ref<UploadFileItem[]>([
  { uid: 'demo-1', name: 'cluster-config.yaml', size: 4280, status: 'done' },
]);

const numCode = `<FInputNumber v-model="countVal" :min="1" :max="20" />
<FInputNumber v-model="precisionVal" :step="0.25" :precision="2" :min="0" :max="10" />`;

const sliderCode = `<FSlider v-model="sliderVal" show-value :marks="{ 0: '0%', 50: '50%', 100: '100%' }" />`;

const dateCode = `<FDatePicker v-model="dateVal" clearable />
<FDatePicker v-model="rangeVal" mode="range" clearable />`;

const uploadCode = `<FUpload v-model="files" multiple :max-size-mb="10" @exceed="(f) => toast.error(f.name + ' 超出限制')" />`;

const numProps = [
  { name: 'modelValue', desc: '当前数值', type: 'number | null', default: '0' },
  { name: 'min / max', desc: '允许的最小/最大值', type: 'number', default: '-Infinity / Infinity' },
  { name: 'step', desc: '每次增减步长', type: 'number', default: '1' },
  { name: 'precision', desc: '保留小数位数', type: 'number', default: '—' },
];

const sliderProps = [
  { name: 'modelValue', desc: '当前滑块值', type: 'number', default: '0' },
  { name: 'min / max / step', desc: '取值范围与步长', type: 'number', default: '0 / 100 / 1' },
  { name: 'showValue', desc: '是否在右侧显示当前数值', type: 'boolean', default: 'false' },
  { name: 'marks', desc: '刻度标注映射', type: 'Record<number, string>', default: '—' },
];

const dateProps = [
  { name: 'modelValue', desc: 'YYYY-MM-DD 或 [start, end] 数组', type: 'string | [string, string] | null', default: 'null' },
  { name: 'mode', desc: '单选日期或区间选择', type: "'date' | 'range'", default: "'date'" },
  { name: 'minDate / maxDate', desc: '可选日期边界（YYYY-MM-DD）', type: 'string', default: '—' },
  { name: 'clearable', desc: '是否显示清空按钮', type: 'boolean', default: 'false' },
];

const uploadProps = [
  { name: 'modelValue', desc: '已选文件列表', type: 'UploadFileItem[]', default: '[]' },
  { name: 'drag', desc: '是否启用拖拽上传框', type: 'boolean', default: 'true' },
  { name: 'multiple', desc: '是否允许一次选择多个文件', type: 'boolean', default: 'false' },
  { name: 'maxSizeMb', desc: '单文件大小上限（MB）', type: 'number', default: '—' },
];
</script>

<template>
  <div v-if="slug === 'input-number'">
    <FPageHeader title="FInputNumber 数字输入框" subtitle="精确控制副本数、超时秒数、权重比例等数值输入。" />
    <DemoBox title="整数步进与小数精度" :code="numCode">
      <FSpace size="lg" wrap>
        <FInputNumber v-model="countVal" :min="1" :max="20" />
        <FInputNumber v-model="precisionVal" :step="0.25" :precision="2" :min="0" :max="10" />
        <FInputNumber :model-value="5" disabled />
      </FSpace>
    </DemoBox>
    <ApiTable title="FInputNumber Props" :rows="numProps" />
  </div>

  <div v-else-if="slug === 'slider'">
    <FPageHeader title="FSlider 滑块" subtitle="可视化拖拽调节百分比、并发度或配额阈值。" />
    <DemoBox title="带刻度滑块" :code="sliderCode">
      <div style="max-width: 440px; padding-bottom: 10px">
        <FSlider v-model="sliderVal" show-value :marks="{ 0: '0%', 50: '50%', 100: '100%' }" />
      </div>
    </DemoBox>
    <ApiTable title="FSlider Props" :rows="sliderProps" />
  </div>

  <div v-else-if="slug === 'date-picker'">
    <FPageHeader title="FDatePicker 日期选择器" subtitle="Teleport 防溢出纯本地日历选择器（严格按本地年月日格式化），支持单日、日期时间（showTime）与快捷预设区间。" />
    <DemoBox title="单日、日期时间与带预设区间" :code="dateCode">
      <FSpace size="lg" wrap>
        <div style="width: 200px">
          <FDatePicker v-model="dateVal" clearable />
        </div>
        <div style="width: 220px">
          <FDatePicker v-model="dateTimeVal" show-time clearable />
        </div>
        <div style="width: 260px">
          <FDatePicker v-model="rangeVal" mode="range" :shortcuts="dateShortcuts" clearable />
        </div>
      </FSpace>
    </DemoBox>
    <ApiTable title="FDatePicker Props" :rows="dateProps" />
  </div>

  <div v-else-if="slug === 'upload'">
    <FPageHeader title="FUpload 文件上传" subtitle="支持点击选择与拖拽放入文件，内置大小限制校验与文件队列管理。" />
    <DemoBox title="拖拽上传区域" :code="uploadCode">
      <div style="max-width: 480px">
        <FUpload
          v-model="files"
          multiple
          :max-size-mb="10"
          @exceed="(f) => toast.error(`${f.name} 超出 10MB 限制`)"
        />
      </div>
    </DemoBox>
    <ApiTable title="FUpload Props" :rows="uploadProps" />
  </div>
</template>
