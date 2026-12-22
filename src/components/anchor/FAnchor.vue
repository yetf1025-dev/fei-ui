<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { AnchorItem } from '../../types';

defineOptions({ name: 'FAnchor' });

const props = withDefaults(
  defineProps<{
    items: AnchorItem[];
    offsetTop?: number;
  }>(),
  {
    offsetTop: 80,
  }
);

const emit = defineEmits<{
  change: [href: string];
}>();

const activeHref = ref<string>(props.items[0]?.href ?? '');

function flattenHrefs(list: AnchorItem[]): string[] {
  const res: string[] = [];
  for (const item of list) {
    res.push(item.href);
    if (item.children) res.push(...flattenHrefs(item.children));
  }
  return res;
}

function updateActiveOnScroll(): void {
  if (typeof document === 'undefined') return;
  const hrefs = flattenHrefs(props.items);
  let current = activeHref.value;
  for (const href of hrefs) {
    if (!href.startsWith('#')) continue;
    const el = document.getElementById(href.slice(1));
    if (!el) continue;
    const top = el.getBoundingClientRect().top;
    if (top <= props.offsetTop + 12) {
      current = href;
    }
  }
  if (current !== activeHref.value) {
    activeHref.value = current;
    emit('change', current);
  }
}

function jumpTo(href: string): void {
  activeHref.value = href;
  emit('change', href);
  if (typeof document !== 'undefined' && href.startsWith('#')) {
    const el = document.getElementById(href.slice(1));
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
  }
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateActiveOnScroll);
  }
});
</script>

<template>
  <nav class="f-anchor" aria-label="页面目录锚点">
    <template v-for="item in items" :key="item.href">
      <a
        :href="item.href"
        class="f-anchor__link"
        :class="{ 'is-active': activeHref === item.href }"
        @click.prevent="jumpTo(item.href)"
      >
        {{ item.title }}
      </a>
      <a
        v-for="sub in item.children ?? []"
        :key="sub.href"
        :href="sub.href"
        class="f-anchor__link"
        style="padding-left: 20px"
        :class="{ 'is-active': activeHref === sub.href }"
        @click.prevent="jumpTo(sub.href)"
      >
        {{ sub.title }}
      </a>
    </template>
  </nav>
</template>
