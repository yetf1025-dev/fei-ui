<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { CommandItem } from '../../types';
import { useBodyScrollLock } from '../../utils/floating';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FCommandPalette' });

const props = withDefaults(
  defineProps<{
    open: boolean;
    items: CommandItem[];
    placeholder?: string;
    shortcut?: boolean;
  }>(),
  {
    placeholder: '输入命令、页面或组件名快速跳转...',
    shortcut: true,
  }
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  select: [item: CommandItem];
}>();

const query = ref('');
const activeIdx = ref(0);
const inputRef = ref<HTMLInputElement | null>(null);

useBodyScrollLock(computed(() => props.open));

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.items;
  return props.items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
      (item.group && item.group.toLowerCase().includes(q)) ||
      (item.keywords && item.keywords.some((k) => k.toLowerCase().includes(q)))
  );
});

const groupedItems = computed(() => {
  const groups = new Map<string, CommandItem[]>();
  for (const item of filteredItems.value) {
    const g = item.group ?? '命令';
    const arr = groups.get(g) ?? [];
    arr.push(item);
    groups.set(g, arr);
  }
  return Array.from(groups.entries()).map(([group, list]) => ({ group, list }));
});

watch(
  () => props.open,
  async (open) => {
    if (open) {
      query.value = '';
      activeIdx.value = 0;
      await nextTick();
      inputRef.value?.focus();
    }
  }
);

watch(filteredItems, () => {
  activeIdx.value = 0;
});

function close(): void {
  emit('update:open', false);
}

function runItem(item: CommandItem): void {
  item.action?.();
  emit('select', item);
  close();
}

function flatIndexOf(item: CommandItem): number {
  return filteredItems.value.findIndex((i) => i.id === item.id);
}

function onInputKeydown(event: KeyboardEvent): void {
  const len = filteredItems.value.length;
  if (event.key === 'Escape') {
    close();
    return;
  }
  if (!len) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    activeIdx.value = (activeIdx.value + 1) % len;
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    activeIdx.value = (activeIdx.value - 1 + len) % len;
  } else if (event.key === 'Enter') {
    event.preventDefault();
    const target = filteredItems.value[activeIdx.value];
    if (target) runItem(target);
  }
}

function onGlobalKeydown(event: KeyboardEvent): void {
  if (!props.shortcut) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    emit('update:open', !props.open);
  } else if (props.open && event.key === 'Escape') {
    close();
  }
}

onMounted(() => {
  document.addEventListener('keydown', onGlobalKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onGlobalKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="f-scrim" role="dialog" aria-modal="true" aria-label="命令面板" @click.self="close">
      <div class="f-cmd-modal">
        <div class="f-cmd__search">
          <FIcon name="search" :size="16" class="f-muted" />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            class="f-cmd__input"
            :placeholder="placeholder"
            @keydown="onInputKeydown"
          />
          <span class="f-cmd__kbd">ESC</span>
        </div>

        <div class="f-cmd__list" role="listbox">
          <div v-if="filteredItems.length === 0" class="f-muted" style="padding: 24px; text-align: center">
            未找到匹配命令
          </div>

          <div v-for="grp in groupedItems" :key="grp.group">
            <div class="f-cmd__group">{{ grp.group }}</div>
            <button
              v-for="item in grp.list"
              :key="item.id"
              type="button"
              role="option"
              class="f-cmd__item"
              :class="{ 'is-active': flatIndexOf(item) === activeIdx }"
              @mouseenter="activeIdx = flatIndexOf(item)"
              @click="runItem(item)"
            >
              <span class="f-row" style="gap: 10px; min-width: 0">
                <FIcon v-if="item.icon" :name="item.icon" :size="15" />
                <span>
                  <span style="font-weight: 500">{{ item.title }}</span>
                  <span v-if="item.subtitle" class="f-tertiary" style="margin-left: 8px; font-size: 12px">
                    {{ item.subtitle }}
                  </span>
                </span>
              </span>
              <span v-if="item.shortcut" class="f-cmd__kbd">{{ item.shortcut }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
