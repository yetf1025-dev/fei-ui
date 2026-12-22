<script setup lang="ts">
defineOptions({ name: 'FToolbar' });
</script>

<template>
  <div class="f-toolbar">
    <div class="f-toolbar__left">
      <slot />
    </div>
    <div v-if="$slots.right" class="f-toolbar__right">
      <slot name="right" />
    </div>
  </div>
</template>
