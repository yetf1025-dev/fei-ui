<script setup lang="ts">
import { ref } from 'vue';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

const isLoading = ref(false);

function triggerLoading(): void {
  isLoading.value = true;
  setTimeout(() => {
    isLoading.value = false;
  }, 1500);
}

const variantCode = `<FButton>默认按钮</FButton>
<FButton variant="primary">主按钮</FButton>
<FButton variant="soft">柔和强调</FButton>
<FButton variant="danger">危险操作</FButton>
<FButton variant="ghost">幽灵按钮</FButton>`;

const sizeIconCode = `<FButton size="sm" variant="primary" icon="plus">小号新建</FButton>
<FButton size="md" icon="refresh">中号刷新</FButton>
<FButton size="lg" variant="soft" icon="play">大号执行</FButton>
<FButton icon="settings" icon-only aria-label="设置" />
<FButton variant="primary" :loading="isLoading" @click="triggerLoading">提交发布</FButton>
<FButton disabled>禁用状态</FButton>`;

const buttonProps = [
  { name: 'variant', desc: '按钮视觉变体', type: "'default' | 'primary' | 'soft' | 'danger' | 'ghost'", default: "'default'" },
  { name: 'size', desc: '按钮尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { name: 'icon', desc: '前置图标名称（来自 FIcon）', type: 'string', default: '—' },
  { name: 'iconOnly', desc: '是否为等宽纯图标按钮', type: 'boolean', default: 'false' },
  { name: 'loading', desc: '加载中状态，自动禁用点击', type: 'boolean', default: 'false' },
  { name: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { name: 'block', desc: '是否撑满父容器宽度', type: 'boolean', default: 'false' },
  { name: 'nativeType', desc: '原生 button type 属性', type: "'button' | 'submit' | 'reset'", default: "'button'" },
];

const buttonEvents = [
  { name: 'click', desc: '点击按钮时触发（disabled / loading 时不会触发）', type: '(event: MouseEvent) => void' },
];
</script>

<template>
  <div>
    <FPageHeader title="FButton 按钮" subtitle="触发操作指令的基础交互控件，支持五种变体、三种尺寸与加载状态。" />

    <DemoBox title="按钮变体" description="覆盖默认、主操作、柔和辅助、危险告警与透明幽灵五种语义。" :code="variantCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FButton>默认按钮</FButton>
        <FButton variant="primary">主按钮</FButton>
        <FButton variant="soft">柔和强调</FButton>
        <FButton variant="danger">危险操作</FButton>
        <FButton variant="ghost">幽灵按钮</FButton>
      </div>
    </DemoBox>

    <DemoBox title="尺寸、图标与状态" description="支持 sm / md / lg 尺寸、纯图标按钮、加载状态与禁用态。" :code="sizeIconCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FButton size="sm" variant="primary" icon="plus">小号新建</FButton>
        <FButton size="md" icon="refresh">中号刷新</FButton>
        <FButton size="lg" variant="soft" icon="play">大号执行</FButton>
        <FButton icon="settings" icon-only aria-label="设置" />
        <FButton variant="primary" :loading="isLoading" @click="triggerLoading">
          {{ isLoading ? '发布中...' : '点击加载' }}
        </FButton>
        <FButton disabled>禁用状态</FButton>
      </div>
    </DemoBox>

    <ApiTable title="FButton Props" :rows="buttonProps" />
    <ApiTable title="FButton Events" :rows="buttonEvents" kind="events" />
  </div>
</template>
