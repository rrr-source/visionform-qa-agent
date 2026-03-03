<template>
  <div class="tabs" :data-testid="TEST_IDS.tabsRoot">
    <button
      v-for="t in tabs"
      :key="t"
      class="tab"
      :class="{ active: modelValue === t }"
      type="button"
      :data-testid="TEST_IDS.tabButton(t)"
      @click="$emit('update:modelValue', t)"
    >
      {{ labels[t] }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { TEST_IDS } from '../../../../shared/contract/selectors';
import type { FormTab } from '../../../../shared/contract/run.types';

defineProps<{ modelValue: FormTab }>();
defineEmits<{ (e: 'update:modelValue', v: FormTab): void }>();

const tabs: FormTab[] = ['checkout', 'signup', 'contact'];

const labels: Record<FormTab, string> = {
  checkout: 'Checkout',
  signup: 'Signup',
  contact: 'Contact Us'
};
</script>

<style scoped>
.tabs { display: flex; gap: 10px; padding: 12px; border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; }
.tab { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.14); background: #fff; cursor: pointer; }
.tab.active { background: #111; color: #fff; border-color: #111; }
</style>