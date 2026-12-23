<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { copyTextToClipboard } from '../../utils/clipboard';
import FButton from '../button/FButton.vue';
import { toast } from '../toast/toast';
import FInput from '../input/FInput.vue';

defineOptions({ name: 'FLogViewer' });

const props = withDefaults(
  defineProps<{
    logs: string | string[];
    title?: string;
    height?: string;
    searchable?: boolean;
    follow?: boolean;
    downloadName?: string;
  }>(),
  {
    title: '实时日志',
    height: '320px',
    searchable: true,
    follow: true,
    downloadName: 'build.log',
  }
);

interface AnsiSpan {
  text: string;
  cls: string;
}

const ANSI_CLASS_MAP: Record<string, string> = {
  '31': 'f-ansi-red',
  '91': 'f-ansi-red',
  '32': 'f-ansi-green',
  '92': 'f-ansi-green',
  '33': 'f-ansi-yellow',
  '93': 'f-ansi-yellow',
  '34': 'f-ansi-blue',
  '94': 'f-ansi-blue',
  '35': 'f-ansi-magenta',
  '95': 'f-ansi-magenta',
  '36': 'f-ansi-cyan',
  '96': 'f-ansi-cyan',
  '90': 'f-ansi-gray',
};

function parseAnsiLine(raw: string): AnsiSpan[] {
  const spans: AnsiSpan[] = [];
  const regex = /\x1b\[([0-9;]*)m/g;
  let lastIdx = 0;
  let colorCls = '';
  let bold = false;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      spans.push({
        text: raw.slice(lastIdx, match.index),
        cls: [colorCls, bold ? 'f-ansi-bold' : ''].filter(Boolean).join(' '),
      });
    }
    const codes = match[1].split(';').filter(Boolean);
    if (codes.length === 0 || codes.includes('0')) {
      colorCls = '';
      bold = false;
    } else {
      for (const code of codes) {
        if (code === '1') bold = true;
        else if (code === '22') bold = false;
        else if (code === '39') colorCls = '';
        else if (ANSI_CLASS_MAP[code]) colorCls = ANSI_CLASS_MAP[code];
      }
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < raw.length) {
    spans.push({
      text: raw.slice(lastIdx),
      cls: [colorCls, bold ? 'f-ansi-bold' : ''].filter(Boolean).join(' '),
    });
  }
  if (spans.length === 0) {
    spans.push({ text: ' ', cls: '' });
  }
  return spans;
}

const query = ref('');
const autoFollow = ref(props.follow);
const copied = ref(false);
const bodyRef = ref<HTMLElement | null>(null);

const rawLines = computed(() =>
  Array.isArray(props.logs) ? props.logs : props.logs.replace(/\r\n/g, '\n').split('\n')
);

const parsedLines = computed(() => {
  const q = query.value.trim().toLowerCase();
  return rawLines.value.map((line, index) => {
    const spans = parseAnsiLine(line);
    const plain = spans.map((s) => s.text).join('');
    return {
      num: index + 1,
      spans,
      plain,
      isMatch: Boolean(q) && plain.toLowerCase().includes(q),
    };
  });
});

const visibleLines = computed(() => {
  if (!query.value.trim()) return parsedLines.value;
  return parsedLines.value.filter((l) => l.isMatch);
});

watch(
  () => rawLines.value.length,
  async () => {
    if (!autoFollow.value) return;
    await nextTick();
    if (bodyRef.value) {
      bodyRef.value.scrollTop = bodyRef.value.scrollHeight;
    }
  }
);

async function copyLogs(): Promise<void> {
  const plainText = parsedLines.value.map((l) => l.plain).join('\n');
  const ok = await copyTextToClipboard(plainText);
  copied.value = ok;
  if (!ok) {
    toast.error('复制失败，请手动选中复制');
    return;
  }
  setTimeout(() => {
    copied.value = false;
  }, 1600);
}

function downloadLogs(): void {
  if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') return;
  const plainText = parsedLines.value.map((l) => l.plain).join('\n');
  const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = props.downloadName;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="f-log-viewer">
    <div class="f-log-viewer__head">
      <div class="f-row">
        <strong style="font-size: 13px">{{ title }}</strong>
        <span class="f-tertiary" style="font-size: 12px">{{ visibleLines.length }} 行</span>
      </div>
      <div class="f-row" style="flex-wrap: wrap">
        <FInput
          v-if="searchable"
          v-model="query"
          type="search"
          size="sm"
          clearable
          placeholder="过滤日志关键词..."
          style="width: 190px"
        />
        <FButton
          size="sm"
          :variant="autoFollow ? 'soft' : 'ghost'"
          @click="autoFollow = !autoFollow"
        >
          {{ autoFollow ? '自动滚底' : '暂停跟随' }}
        </FButton>
        <FButton size="sm" variant="ghost" :icon="copied ? 'check' : 'copy'" @click="copyLogs">
          {{ copied ? '已复制' : '复制' }}
        </FButton>
        <FButton size="sm" variant="ghost" icon="download" icon-only aria-label="下载日志" @click="downloadLogs" />
      </div>
    </div>

    <div ref="bodyRef" class="f-log-viewer__body" :style="{ maxHeight: height }">
      <div v-if="visibleLines.length === 0" class="f-muted" style="padding: 16px; text-align: center">
        无匹配日志行
      </div>
      <div
        v-for="line in visibleLines"
        :key="line.num"
        class="f-log-viewer__line"
        :class="{ 'is-match': line.isMatch }"
      >
        <span class="f-log-viewer__ln">{{ line.num }}</span>
        <span>
          <span v-for="(sp, si) in line.spans" :key="si" :class="sp.cls">{{ sp.text }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
