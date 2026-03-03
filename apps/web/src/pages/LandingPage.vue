<template>
  <main class="page">
    <h1 class="title">VisionForm QA Agent</h1>
    <p class="subtitle">
      Visual UI QA agent that observes forms, acts like a human, finds bugs, and exports Playwright tests.
    </p>

    <ul class="bullets">
      <li>No DOM required for decision-making</li>
      <li>Live timeline + replay with click overlay</li>
      <li>Export Playwright + QA report</li>
    </ul>

    <RouterLink class="cta" to="/playground">Try it out</RouterLink>
  </main>
</template>

<script setup lang="ts"></script>

<style scoped>
.page { max-width: 960px; margin: 64px auto; padding: 0 24px; font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; }
.title { font-size: 44px; margin: 0 0 12px; }
.subtitle { font-size: 18px; opacity: 0.8; margin: 0 0 24px; }
.bullets { margin: 0 0 32px; padding-left: 18px; }
.bullets li { margin: 8px 0; }
.cta { display: inline-block; padding: 12px 18px; border-radius: 10px; background: #111; color: #fff; text-decoration: none; }
</style>