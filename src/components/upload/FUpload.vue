<script setup lang="ts">
import { computed, inject, ref, type ComputedRef } from 'vue';
import type { UploadFileItem } from '../../types';
import FButton from '../button/FButton.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FUpload' });

const props = withDefaults(
  defineProps<{
    modelValue?: UploadFileItem[];
    accept?: string;
    multiple?: boolean;
    drag?: boolean;
    disabled?: boolean;
    maxSizeMb?: number;
    hint?: string;
  }>(),
  {
    modelValue: () => [],
    accept: undefined,
    multiple: false,
    drag: true,
    disabled: false,
    maxSizeMb: undefined,
    hint: undefined,
  }
);

const emit = defineEmits<{
  'update:modelValue': [files: UploadFileItem[]];
  change: [files: UploadFileItem[]];
  remove: [file: UploadFileItem];
  exceed: [file: File];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const inputRef = ref<HTMLInputElement | null>(null);
const dragOver = ref(false);

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function openPicker(): void {
  if (isDisabled.value) return;
  inputRef.value?.click();
}

function ingestFiles(fileList: FileList | File[]): void {
  const incoming = Array.from(fileList);
  const added: UploadFileItem[] = [];
  for (const file of incoming) {
    if (props.maxSizeMb !== undefined && file.size > props.maxSizeMb * 1024 * 1024) {
      emit('exceed', file);
      continue;
    }
    added.push({
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      size: file.size,
      status: 'ready',
      raw: file,
    });
  }
  if (added.length === 0) return;
  const next = props.multiple ? [...props.modelValue, ...added] : [added[0]];
  emit('update:modelValue', next);
  emit('change', next);
}

function onInputChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  if (target.files?.length) {
    ingestFiles(target.files);
  }
  target.value = '';
}

function onDrop(event: DragEvent): void {
  dragOver.value = false;
  if (isDisabled.value) return;
  if (event.dataTransfer?.files?.length) {
    ingestFiles(event.dataTransfer.files);
  }
}

function removeFile(item: UploadFileItem): void {
  const next = props.modelValue.filter((f) => f.uid !== item.uid);
  emit('update:modelValue', next);
  emit('change', next);
  emit('remove', item);
}
</script>

<template>
  <div class="f-upload">
    <input
      ref="inputRef"
      type="file"
      class="f-upload__input"
      :accept="accept"
      :multiple="multiple"
      :disabled="isDisabled"
      @change="onInputChange"
    />

    <div
      v-if="drag"
      class="f-upload__dropzone"
      :class="{ 'is-dragover': dragOver, 'is-disabled': isDisabled }"
      role="button"
      tabindex="0"
      @click="openPicker"
      @keydown.enter.prevent="openPicker"
      @dragover.prevent="dragOver = !isDisabled"
      @dragleave="dragOver = false"
      @drop.prevent="onDrop"
    >
      <div class="f-upload__ico">
        <FIcon name="upload" :size="18" />
      </div>
      <div>点击或拖拽文件到此区域上传</div>
      <div v-if="hint || maxSizeMb" class="f-upload__hint">
        {{ hint ?? `单个文件不超过 ${maxSizeMb} MB` }}
      </div>
    </div>

    <FButton v-else icon="upload" :disabled="isDisabled" @click="openPicker">
      <slot>选择文件</slot>
    </FButton>

    <div v-if="modelValue.length > 0" class="f-upload__list">
      <div v-for="file in modelValue" :key="file.uid" class="f-upload__file">
        <FIcon name="file" :size="15" class="f-muted" />
        <span class="f-upload__file-name">{{ file.name }}</span>
        <span class="f-upload__file-size">{{ formatSize(file.size) }}</span>
        <FButton
          size="sm"
          variant="ghost"
          icon="close"
          icon-only
          aria-label="移除文件"
          @click="removeFile(file)"
        />
      </div>
    </div>
  </div>
</template>
