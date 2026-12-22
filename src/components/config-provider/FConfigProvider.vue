<script setup lang="ts">
import { computed, provide, watch } from 'vue';
import { currentLocale, type LocaleCode } from '../../locale/index';
import { setPreset, setTheme, type ThemeMode, type ThemePreset } from '../../theme/index';

defineOptions({ name: 'FConfigProvider' });

const props = withDefaults(
  defineProps<{
    locale?: LocaleCode;
    theme?: ThemeMode;
    preset?: ThemePreset;
  }>(),
  {
    locale: undefined,
    theme: undefined,
    preset: undefined,
  }
);

provide(
  'feiLocaleCode',
  computed(() => props.locale ?? currentLocale.value)
);

watch(
  () => props.theme,
  (mode) => {
    if (mode) setTheme(mode);
  },
  { immediate: true }
);

watch(
  () => props.preset,
  (preset) => {
    if (preset) setPreset(preset);
  },
  { immediate: true }
);
</script>

<template>
  <slot />
</template>
