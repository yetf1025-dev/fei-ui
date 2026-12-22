<script setup lang="ts">
import { ref } from 'vue';
import { toast } from 'fei-ui';

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    code: string;
    canvas?: boolean;
  }>(),
  {
    description: undefined,
    canvas: false,
  }
);

const showCode = ref(false);

async function copyCode(): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.code.trim());
    }
    toast.success('已复制示例代码');
  } catch {
    toast.info('请手动选择代码块复制');
  }
}
</script>

<template>
  <div class="demo-box">
    <div class="demo-box__stage" :class="{ 'is-canvas': canvas }">
      <slot />
    </div>
    <div class="demo-box__meta">
      <div>
        <h4 class="demo-box__title">{{ title }}</h4>
        <p v-if="description" class="demo-box__desc">{{ description }}</p>
      </div>
      <div class="demo-box__actions">
        <FButton size="sm" variant="ghost" icon="copy" @click="copyCode">复制</FButton>
        <FButton size="sm" variant="ghost" icon="code" @click="showCode = !showCode">
          {{ showCode ? '收起代码' : '查看代码' }}
        </FButton>
      </div>
    </div>
    <div v-if="showCode" class="demo-box__code">
      <pre><code>{{ code.trim() }}</code></pre>
    </div>
  </div>
</template>
