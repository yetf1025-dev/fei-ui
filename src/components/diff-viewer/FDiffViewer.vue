<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { computeLineDiff, type DiffLine } from '../../utils/diff';
import FBadge from '../badge/FBadge.vue';
import FRadioGroup from '../radio/FRadioGroup.vue';

defineOptions({ name: 'FDiffViewer' });

const props = withDefaults(
  defineProps<{
    oldText: string;
    newText: string;
    oldTitle?: string;
    newTitle?: string;
    mode?: 'split' | 'unified';
    maxHeight?: string;
  }>(),
  {
    oldTitle: '修改前',
    newTitle: '修改后',
    mode: 'split',
    maxHeight: '420px',
  }
);

const currentMode = ref<'split' | 'unified'>(props.mode);

watch(
  () => props.mode,
  (val) => {
    currentMode.value = val;
  }
);

const diff = computed(() => computeLineDiff(props.oldText, props.newText));

interface SplitRow {
  left?: DiffLine;
  right?: DiffLine;
}

const splitRows = computed<SplitRow[]>(() => {
  const rows: SplitRow[] = [];
  const lines = diff.value.lines;
  let i = 0;
  while (i < lines.length) {
    const cur = lines[i];
    if (cur.type === 'same') {
      rows.push({ left: cur, right: cur });
      i++;
    } else if (cur.type === 'del') {
      const next = lines[i + 1];
      if (next && next.type === 'add') {
        rows.push({ left: cur, right: next });
        i += 2;
      } else {
        rows.push({ left: cur });
        i++;
      }
    } else {
      rows.push({ right: cur });
      i++;
    }
  }
  return rows;
});
</script>

<template>
  <div class="f-diff-viewer">
    <div class="f-diff-viewer__head">
      <div class="f-row">
        <strong style="font-size: 13px">{{ oldTitle }} → {{ newTitle }}</strong>
        <FBadge tone="success" size="sm">+{{ diff.added }}</FBadge>
        <FBadge tone="error" size="sm">-{{ diff.removed }}</FBadge>
      </div>
      <FRadioGroup
        :model-value="currentMode"
        variant="segmented"
        :options="[
          { label: '并排对比', value: 'split' },
          { label: 'Unified', value: 'unified' },
        ]"
        @update:model-value="(v) => (currentMode = v as 'split' | 'unified')"
      />
    </div>

    <div style="overflow: auto" :style="{ maxHeight }">
      <table v-if="currentMode === 'unified'" class="f-diff-viewer__table">
        <tbody>
          <tr
            v-for="(line, idx) in diff.lines"
            :key="idx"
            :class="`f-diff-viewer__row--${line.type}`"
          >
            <td class="f-diff-viewer__ln">{{ line.oldLine ?? '' }}</td>
            <td class="f-diff-viewer__ln">{{ line.newLine ?? '' }}</td>
            <td style="width: 20px; text-align: center; user-select: none">
              {{ line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' ' }}
            </td>
            <td>{{ line.text || ' ' }}</td>
          </tr>
        </tbody>
      </table>

      <table v-else class="f-diff-viewer__table">
        <tbody>
          <tr v-for="(row, idx) in splitRows" :key="idx">
            <td
              class="f-diff-viewer__ln"
              :class="row.left?.type === 'del' ? 'f-diff-viewer__row--del' : ''"
            >
              {{ row.left?.oldLine ?? '' }}
            </td>
            <td
              style="width: 50%; border-right: 1px solid var(--fei-border)"
              :class="row.left?.type === 'del' ? 'f-diff-viewer__row--del' : ''"
              :style="
                row.left?.type === 'del'
                  ? { background: 'color-mix(in srgb, var(--fei-error) 12%, transparent)' }
                  : undefined
              "
            >
              {{ row.left?.text ?? '' }}
            </td>
            <td
              class="f-diff-viewer__ln"
              :class="row.right?.type === 'add' ? 'f-diff-viewer__row--add' : ''"
            >
              {{ row.right?.newLine ?? '' }}
            </td>
            <td
              style="width: 50%"
              :class="row.right?.type === 'add' ? 'f-diff-viewer__row--add' : ''"
              :style="
                row.right?.type === 'add'
                  ? { background: 'color-mix(in srgb, var(--fei-success) 12%, transparent)' }
                  : undefined
              "
            >
              {{ row.right?.text ?? '' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
