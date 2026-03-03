<template>
  <div class="card">
    <div class="head">
      <h3 class="h3">Live Run Timeline</h3>
      <span class="pill">{{ items.length }} steps</span>
    </div>

    <div class="list">
      <div v-if="items.length === 0" class="empty">No steps yet. Click Run.</div>

      <div
        v-for="it in items"
        :key="it.step"
        class="row"
        :class="it.status"
        role="button"
        tabindex="0"
        @click="$emit('selectStep', it.step)"
      >
        <div class="left">
          <div class="step">Step {{ it.step }}</div>
          <div class="label">{{ it.label }}</div>
        </div>

        <div class="right">
          <span class="status">{{ it.status }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TimelineItem } from './agentPanel.types';

defineProps<{ items: TimelineItem[] }>();
defineEmits<{ (e: 'selectStep', step: number): void }>();
</script>

<style scoped>
.card { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; padding: 12px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.h3 { margin: 0; font-size: 14px; }
.pill { font-size: 12px; padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); opacity: .85; }
.list { display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow: auto; padding-right: 4px; }
.empty { font-size: 13px; opacity: .7; padding: 10px 0; }

.row { display: flex; align-items: center; justify-content: space-between; border: 1px solid rgba(0,0,0,0.10); border-radius: 10px; padding: 10px; }
.left { display: flex; flex-direction: column; gap: 2px; }
.step { font-size: 12px; opacity: .75; }
.label { font-size: 13px; }
.status { font-size: 12px; padding: 3px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); }

.row.ok { background: rgba(0,0,0,0.02); }
.row.bug { background: rgba(176, 0, 32, 0.06); }
.row.retry { background: rgba(255, 165, 0, 0.10); }
.row.stopped { background: rgba(0,0,0,0.06); }
</style>