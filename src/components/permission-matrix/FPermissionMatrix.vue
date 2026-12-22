<script setup lang="ts">
import { computed } from 'vue';
import type { PermissionGroup } from '../../types';

defineOptions({ name: 'FPermissionMatrix' });

const props = withDefaults(
  defineProps<{
    groups: PermissionGroup[];
    modelValue?: string[];
    disabled?: boolean;
  }>(),
  {
    modelValue: () => [],
    disabled: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [keys: string[]];
  change: [keys: string[]];
}>();

const selectedSet = computed(() => new Set(props.modelValue));

function isGroupChecked(group: PermissionGroup): boolean {
  const enabled = group.actions.filter((a) => !a.disabled);
  return enabled.length > 0 && enabled.every((a) => selectedSet.value.has(a.key));
}

function isGroupIndeterminate(group: PermissionGroup): boolean {
  const enabled = group.actions.filter((a) => !a.disabled);
  const count = enabled.filter((a) => selectedSet.value.has(a.key)).length;
  return count > 0 && count < enabled.length;
}

function groupSelectedCount(group: PermissionGroup): number {
  return group.actions.filter((a) => selectedSet.value.has(a.key)).length;
}

function toggleGroup(group: PermissionGroup): void {
  if (props.disabled) return;
  const allChecked = isGroupChecked(group);
  const next = new Set(props.modelValue);
  for (const act of group.actions) {
    if (act.disabled) continue;
    if (allChecked) next.delete(act.key);
    else next.add(act.key);
  }
  const arr = Array.from(next);
  emit('update:modelValue', arr);
  emit('change', arr);
}

function toggleAction(key: string): void {
  if (props.disabled) return;
  const next = new Set(props.modelValue);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  const arr = Array.from(next);
  emit('update:modelValue', arr);
  emit('change', arr);
}
</script>

<template>
  <div class="f-perm-grid">
    <div v-for="group in groups" :key="group.key" class="f-perm-card">
      <div class="f-perm-card__head">
        <label class="f-checkbox" :class="{ 'is-disabled': disabled }">
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled"
            :checked="isGroupChecked(group)"
            :indeterminate="isGroupIndeterminate(group)"
            @change="toggleGroup(group)"
          />
          <span>
            <b>{{ group.title }}</b>
            <small v-if="group.description" class="f-checkbox__desc">{{ group.description }}</small>
          </span>
        </label>
        <span class="f-tertiary" style="font-size: 12px">
          {{ groupSelectedCount(group) }}/{{ group.actions.length }}
        </span>
      </div>

      <div class="f-perm-card__acts">
        <label
          v-for="act in group.actions"
          :key="act.key"
          class="f-checkbox"
          :class="{ 'is-disabled': disabled || act.disabled }"
        >
          <input
            type="checkbox"
            class="f-checkbox__input"
            :disabled="disabled || act.disabled"
            :checked="selectedSet.has(act.key)"
            @change="toggleAction(act.key)"
          />
          <span>
            <span>{{ act.label }}</span>
            <span v-if="act.code" class="f-mono f-tertiary" style="margin-left: 4px; font-size: 11.5px">
              {{ act.code }}
            </span>
          </span>
        </label>
      </div>
    </div>
  </div>
</template>
