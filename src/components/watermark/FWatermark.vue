<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'FWatermark' });

const props = withDefaults(
  defineProps<{
    content: string | string[];
    rotate?: number;
    opacity?: number;
    gap?: [number, number];
    fontSize?: number;
    color?: string;
  }>(),
  {
    rotate: -22,
    opacity: 0.16,
    gap: () => [96, 72],
    fontSize: 13,
    color: '#888894',
  }
);

const lines = computed(() => (Array.isArray(props.content) ? props.content : [props.content]));

function toBase64Utf8(input: string): string {
  if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(input);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }
  return '';
}

const bgStyle = computed(() => {
  const w = 180 + props.gap[0];
  const h = 80 + props.gap[1];
  const tspans = lines.value
    .map((line, i) => {
      const escaped = line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<tspan x="${w / 2}" dy="${i === 0 ? 0 : props.fontSize + 6}">${escaped}</tspan>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="${props.color}" fill-opacity="${props.opacity}" font-size="${props.fontSize}" font-family="sans-serif" transform="rotate(${props.rotate} ${w / 2} ${h / 2})">${tspans}</text></svg>`;
  const b64 = toBase64Utf8(svg);

  return {
    backgroundImage: b64
      ? `url("data:image/svg+xml;base64,${b64}")`
      : `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`,
  };
});
</script>

<template>
  <div class="f-watermark">
    <slot />
    <div class="f-watermark__layer" :style="bgStyle" aria-hidden="true" />
  </div>
</template>
