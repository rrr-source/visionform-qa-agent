<template>
  <div class="panel" :data-testid="TEST_IDS.agentPanel">
    <div class="controls">
      <label class="field">
        <span class="label">Goal</span>
        <input v-model="state.goal" class="input" placeholder="Find validation bugs in checkout flow..." />
      </label>

      <label class="field">
        <span class="label">Preset</span>
        <select v-model="state.preset" class="input">
          <option value="quick_scan">Quick Scan</option>
          <option value="negative_tests">Negative Tests</option>
          <option value="happy_path">Happy Path</option>
        </select>
      </label>

      <div class="btnRow">
        <button
          class="btn primary"
          type="button"
          :disabled="state.isRunning"
          :data-testid="TEST_IDS.runButton"
          @click="run"
        >
          Run
        </button>

        <button
          class="btn"
          type="button"
          :disabled="!state.isRunning"
          :data-testid="TEST_IDS.stopButton"
          @click="stop"
        >
          Stop / Interrupt
        </button>
      </div>

      <div class="btnRow">
        <button class="btn" type="button" :disabled="!state.runId" :data-testid="TEST_IDS.exportPwButton" @click="onExportPlaywright">
          Export Playwright
        </button>
        <button class="btn" type="button" :disabled="!state.runId" :data-testid="TEST_IDS.exportReportButton" @click="onExportReport">
          Export QA Report
        </button>
      </div>

      <div class="meta">
        <div><b>Active tab:</b> {{ activeTab }}</div>
        <div v-if="state.runId"><b>RunId:</b> {{ state.runId }}</div>
      </div>
    </div>

    <RunTimeline :items="state.timeline" @selectStep="selectedStep = $event" />

    <ReplayViewer
      :step="selectedStep"
      :marker="marker"
      :canPrev="canPrev"
      :canNext="canNext"
      :beforeSrc="replayBeforeSrc"
      :afterSrc="replayAfterSrc"
      @prev="selectedStep = Math.max(1, (selectedStep ?? 2) - 1)"
      @next="selectedStep = Math.min(state.timeline.length, (selectedStep ?? 0) + 1)"
      @play="/* later: autoplay */ null"
    />

    <BugList :bugs="state.bugs" />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { TEST_IDS } from '../../../../shared/contract/selectors';
import type { FormTab } from '../../../../shared/contract/run.types';
import type { AgentPanelState, TimelineItem } from './agentPanel.types';
import type { ActionType } from '../../../../shared/contract/run.types';

import RunTimeline from './RunTimeline.vue';
import ReplayViewer from './ReplayViewer.vue';
import BugList from './BugList.vue';

import { startRun, stepRun, stopRun } from '@/features/runAgent/api';
import { exportPlaywright, exportReport } from '@/features/exportArtifacts/api';

const props = defineProps<{ activeTab: FormTab }>();

const state = reactive<AgentPanelState>({
  goal: 'Scan the form, find validation/UX issues, provide repro steps.',
  preset: 'quick_scan',
  activeTab: props.activeTab,
  isRunning: false,
  runId: undefined,
  timeline: [],
  bugs: []
});

watch(
  () => props.activeTab,
  (v) => { state.activeTab = v; }
);

const selectedStep = ref<number | null>(null);

const selectedItem = computed<TimelineItem | null>(() =>
  state.timeline.find(t => t.step === selectedStep.value) ?? null
);

const marker = computed(() => {
  const a = selectedItem.value?.action;
  if (!a) return null;

  if (a.kind === 'click') return { x: a.x, y: a.y };
  if (a.kind === 'type') return { x: a.x, y: a.y };

  return null;
});

const canPrev = computed(() => selectedStep.value !== null && selectedStep.value > 1);
const canNext = computed(() => selectedStep.value !== null && selectedStep.value < state.timeline.length);

const replayBeforeSrc = computed(() => {
  const s = selectedItem.value?.screenshotBefore;
  return s ? `data:image/png;base64,${s}` : null;
});

const replayAfterSrc = computed(() => {
  const s = selectedItem.value?.screenshotAfter;
  return s ? `data:image/png;base64,${s}` : null;
});

let pollTimer: number | null = null;
let isPolling = false;

async function run() {
  state.isRunning = true;
  state.timeline = [];
  state.bugs = [];
  selectedStep.value = null;

  try {
    const { runId } = await startRun({
      goal: state.goal,
      preset: state.preset,
      activeTab: state.activeTab
    });

    state.runId = runId;

    // polling loop (streaming feel)
    pollTimer = window.setInterval(async () => {
      if (!state.runId) return;

      if (isPolling) return;
      isPolling = true;

      try {
        const res = await stepRun(state.runId);

        const hasBugs = (res.bugs?.length ?? 0) > 0;
        const status: 'ok' | 'bug' = hasBugs ? 'bug' : 'ok';

        state.timeline.push({
          step: res.step,
          status,
          action: res.action,
          label: renderActionLabel(res.action),
          ts: Date.now(),
          screenshotBefore: res.screenshotBefore,
          screenshotAfter: res.screenshotAfter
        });

        if (selectedStep.value === null) selectedStep.value = res.step;

        if (res.bugs?.length) {
          state.bugs.push(...res.bugs);
        }

        if (res.done) {
          stopInternal(false);
        }
      } catch (e) {
        stopInternal(false);
      } finally {
        isPolling = false;
      }
    }, 2200);
  } catch (e) {
    state.isRunning = false;
    alert('Backend is not ready yet (startRun failed). Next step: we will implement Fastify API.');
  }
}

async function stop() {
  try {
    if (state.runId) await stopRun(state.runId);
  } catch {}
  stopInternal(true);
}

function stopInternal(byUser: boolean) {
  if (pollTimer) window.clearInterval(pollTimer);
  pollTimer = null;

  state.isRunning = false;

  if (byUser) {
    const item: TimelineItem = {
      step: state.timeline.length + 1,
      status: 'stopped',
      action: { kind: 'done' },
      label: 'Stopped by user',
      ts: Date.now()
    };

    state.timeline.push(item);
  }
}

async function onExportPlaywright() {
  if (!state.runId) return;
  try {
    const blob = await exportPlaywright(state.runId);
    downloadBlob(blob, `playwright-${state.runId}.zip`);
  } catch {
    alert('Backend is not ready yet (exportPlaywright failed).');
  }
}

async function onExportReport() {
  if (!state.runId) return;
  try {
    const blob = await exportReport(state.runId);
    downloadBlob(blob, `qa-report-${state.runId}.md`);
  } catch {
    alert('Backend is not ready yet (exportReport failed).');
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function renderActionLabel(a: ActionType) {
  if (a.kind === 'click') return `click(x=${a.x},y=${a.y})`;
  if (a.kind === 'type') return `type(x=${a.x},y=${a.y})`;
  if (a.kind === 'scroll') return `scroll(dx=${a.dx},dy=${a.dy})`;
  if (a.kind === 'press') return `press(${a.key})`;
  if (a.kind === 'wait') return `wait(${a.ms}ms)`;
  if (a.kind === 'assert') return `assert(${a.mode}: ${a.value})`;
  if (a.kind === 'done') return 'done';
  if (a.kind === 'need_user_clarification') return `need_clarification`;
  return a.kind;
}
</script>

<style scoped>
.panel { display: flex; flex-direction: column; gap: 12px; }
.controls { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; padding: 12px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
.label { font-size: 12px; opacity: .75; }
.input { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.16); }
.btnRow { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
.btn { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.14); background: #fff; cursor: pointer; }
.btn.primary { background: #111; color: #fff; border-color: #111; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.meta { margin-top: 10px; font-size: 12px; opacity: .8; display: flex; flex-direction: column; gap: 4px; }
</style>