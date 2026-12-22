<script setup lang="ts">
import { computed, ref, type CSSProperties } from 'vue';
import { useFloating } from '../../utils/floating';

defineOptions({ name: 'FTooltip' });

const props = withDefaults(
  defineProps<{
    content: string;
    placement?: 'top' | 'bottom' | 'left' | 'right';
    disabled?: boolean;
    // 多行模式:长文本在 maxWidth 内自动换行并保留换行符,适合简介、说明等长内容
    multiline?: boolean;
    // 多行模式的最大宽度,数字按 px 计
    maxWidth?: number | string;
    // 传送到 body 并固定定位(默认),不被 overflow 容器裁切;关闭后退回就地绝对定位
    teleport?: boolean;
  }>(),
  {
    placement: 'top',
    disabled: false,
    multiline: false,
    maxWidth: 320,
    teleport: true,
  }
);

const wrapRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const visible = ref(false);

const { floatingStyle } = useFloating(wrapRef, panelRef, visible, {
  placement: computed(() => props.placement),
  offset: 7,
});

// useFloating 内联的是通用浮层层级;提示须高于弹窗与轻提示,改回令牌
const panelStyle = computed<CSSProperties>(() => ({
  ...floatingStyle.value,
  zIndex: 'var(--fei-z-tooltip)',
}));

const multilineStyle = computed<CSSProperties | undefined>(() =>
  props.multiline
    ? { maxWidth: typeof props.maxWidth === 'number' ? `${props.maxWidth}px` : props.maxWidth }
    : undefined
);

function show(): void {
  if (!props.disabled && props.content) {
    visible.value = true;
  }
}

function hide(): void {
  visible.value = false;
}
</script>

<template>
  <span
    ref="wrapRef"
    class="f-tooltip-wrap"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
    <Teleport to="body" :disabled="!teleport">
      <span
        v-if="visible && content && !disabled"
        ref="panelRef"
        role="tooltip"
        class="f-tooltip"
        :class="[teleport ? 'is-floating' : `f-tooltip--${placement}`, { 'is-multiline': multiline }]"
        :style="[teleport ? panelStyle : undefined, multilineStyle]"
      >
        {{ content }}
      </span>
    </Teleport>
  </span>
</template>
