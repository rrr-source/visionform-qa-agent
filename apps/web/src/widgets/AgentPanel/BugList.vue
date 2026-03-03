<template>
  <div class="card">
    <div class="head">
      <h3 class="h3">Bug List</h3>
      <span class="pill">{{ bugs.length }} bugs</span>
    </div>

    <div v-if="bugs.length === 0" class="empty">No bugs yet.</div>

    <div v-else class="list">
      <div v-for="b in bugs" :key="b.id" class="bug">
        <div class="top">
          <span class="sev" :class="b.severity">{{ b.severity }}</span>
          <span class="title">{{ b.title }}</span>
        </div>

        <div class="kv">
          <div class="k">Expected</div>
          <div class="v">{{ b.expected }}</div>
        </div>

        <div class="kv">
          <div class="k">Actual</div>
          <div class="v">{{ b.actual }}</div>
        </div>

        <div class="meta">
          <span>Step: {{ b.evidence.step }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BugItem } from '../../../../shared/contract/run.types';
defineProps<{ bugs: BugItem[] }>();
</script>

<style scoped>
.card { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; padding: 12px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.h3 { margin: 0; font-size: 14px; }
.pill { font-size: 12px; padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); opacity: .85; }
.empty { font-size: 13px; opacity: .7; padding: 10px 0; }

.list { display: flex; flex-direction: column; gap: 10px; max-height: 260px; overflow: auto; padding-right: 4px; }
.bug { border: 1px solid rgba(0,0,0,0.10); border-radius: 10px; padding: 10px; }
.top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.title { font-size: 13px; font-weight: 600; }
.sev { font-size: 11px; padding: 3px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); }
.sev.Blocker { background: rgba(176, 0, 32, 0.10); }
.sev.Major { background: rgba(255, 165, 0, 0.14); }
.sev.Minor { background: rgba(0, 128, 0, 0.10); }

.kv { display: grid; grid-template-columns: 74px 1fr; gap: 8px; margin: 6px 0; }
.k { font-size: 12px; opacity: .7; }
.v { font-size: 12px; }
.meta { margin-top: 8px; font-size: 12px; opacity: .7; }
</style>