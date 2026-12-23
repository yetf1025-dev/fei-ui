<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLocale } from '../../locale/index';
import { copyTextToClipboard } from '../../utils/clipboard';
import FButton from '../button/FButton.vue';
import { toast } from '../toast/toast';

defineOptions({ name: 'FCodeBlock' });

const props = withDefaults(
  defineProps<{
    code: string;
    language?: string;
    title?: string;
    showLineNumbers?: boolean;
    copyable?: boolean;
    maxHeight?: string;
  }>(),
  {
    language: 'text',
    title: undefined,
    showLineNumbers: true,
    copyable: true,
    maxHeight: undefined,
  }
);

const locale = useLocale();
const copied = ref(false);

const lines = computed(() => props.code.replace(/\n$/, '').split('\n'));

function lineClass(line: string): string {
  if (props.language !== 'diff') return '';
  if (line.startsWith('@@')) return 'is-diff-hunk';
  if (line.startsWith('+') && !line.startsWith('+++')) return 'is-diff-add';
  if (line.startsWith('-') && !line.startsWith('---')) return 'is-diff-del';
  return '';
}

async function copy(): Promise<void> {
  const ok = await copyTextToClipboard(props.code);
  copied.value = ok;
  if (!ok) {
    toast.error(locale.value.copyFailed);
    return;
  }
  setTimeout(() => {
    copied.value = false;
  }, 1800);
}
</script>

<template>
  <div class="f-code-block">
    <div v-if="title || language || copyable" class="f-code-block__head">
      <div class="f-row" style="gap: 8px">
        <span v-if="title" style="font-weight: 600; color: var(--fei-text)">{{ title }}</span>
        <span v-if="language" class="f-mono">{{ language }}</span>
      </div>
      <FButton
        v-if="copyable"
        size="sm"
        variant="ghost"
        :icon="copied ? 'check' : 'copy'"
        @click="copy"
      >
        {{ copied ? locale.copied : locale.copy }}
      </FButton>
    </div>

    <div class="f-code-block__body" :style="maxHeight ? { maxHeight } : undefined">
      <div
        v-for="(line, idx) in lines"
        :key="idx"
        class="f-code-block__line"
        :class="lineClass(line)"
      >
        <span v-if="showLineNumbers" class="f-code-block__ln">{{ idx + 1 }}</span>
        <span>{{ line || ' ' }}</span>
      </div>
    </div>
  </div>
</template>
