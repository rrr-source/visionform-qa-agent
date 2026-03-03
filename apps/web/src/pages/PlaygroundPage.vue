<template>
  <main class="page">
    <header class="top">
      <h1 class="title">Playground</h1>
      <RouterLink class="back" to="/">← Back</RouterLink>
    </header>

    <div class="layout">
      <section class="left">
        <FormPlayground v-model="activeTab" />
      </section>

      <aside class="right">
        <AgentPanel :activeTab="activeTab" />
      </aside>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FormTab } from '../../../shared/contract/run.types';
import FormPlayground from '@/widgets/FormPlayground/FormPlayground.vue';
import AgentPanel from '@/widgets/AgentPanel/AgentPanel.vue';

// ✅ по плану activeTab должен быть доступен AgentPanel и уходить в POST /api/run/start
const activeTab = ref<FormTab>('checkout');
</script>

<style scoped>
.page { max-width: 1200px; margin: 32px auto; padding: 0 24px; font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; }
.top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.title { margin: 0; font-size: 28px; }
.back { text-decoration: none; color: #111; opacity: 0.8; }
.layout { display: grid; grid-template-columns: 1fr 380px; gap: 16px; align-items: start; }
.left, .right { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; min-height: 520px; padding: 16px; }
.stub { opacity: 0.7; }
</style>