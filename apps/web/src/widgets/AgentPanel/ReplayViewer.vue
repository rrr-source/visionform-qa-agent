<template>
  <div class="card">
    <div class="head">
      <h3 class="h3">Replay</h3>
      <span class="pill">Step {{ step ?? '—' }}</span>
    </div>

    <div class="stage">
      <div class="toggle">
        <button class="tbtn" :class="{ on: mode === 'before' }" type="button" @click="mode = 'before'">Before</button>
        <button class="tbtn" :class="{ on: mode === 'after' }" type="button" @click="mode = 'after'">After</button>
      </div>

      <div class="frame">
        <img
          v-if="mode === 'after' ? props.afterSrc : props.beforeSrc"
          class="img"
          :src="mode === 'after' ? props.afterSrc : props.beforeSrc"
          alt="step screenshot"
        />
        <div v-else class="hint">No screenshot</div>

        <!-- overlay click marker -->
        <div
          v-if="marker"
          class="marker"
          :style="{ left: marker.x + 'px', top: marker.y + 'px' }"
        />
      </div>
    </div>

    <div class="controls">
      <button class="btn" type="button" :disabled="!canPrev" @click="$emit('prev')">Prev</button>
      <button class="btn" type="button" :disabled="!canNext" @click="$emit('next')">Next</button>
      <button class="btn primary" type="button" :disabled="!step" @click="$emit('play')">Play</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const mode = ref<'after' | 'before'>('after');

type Marker = { x: number; y: number };

const props = defineProps<{
  step: number | null;
  marker: Marker | null;
  canPrev: boolean;
  canNext: boolean;
  beforeSrc: string | null;
  afterSrc: string | null;
}>();

defineEmits<{
  (e: 'prev'): void;
  (e: 'next'): void;
  (e: 'play'): void;
}>();

watch(
  () => [props.beforeSrc, props.afterSrc],
  () => { mode.value = 'after'; }
);
</script>

<style scoped>
.card { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; padding: 12px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.h3 { margin: 0; font-size: 14px; }
.pill { font-size: 12px; padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); opacity: .85; }

.stage { display: flex; flex-direction: column; gap: 10px; }
.frame {
  position: relative;
  height: 180px;
  border-radius: 12px;
  border: 1px dashed rgba(0,0,0,0.18);
  background: rgba(0,0,0,0.02);
  overflow: hidden;
}
.hint { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; opacity: .7; padding: 0 12px; text-align: center; }

.marker {
  position: absolute;
  width: 14px;
  height: 14px;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  border: 2px solid #111;
  background: rgba(255,255,255,0.8);
  box-shadow: 0 0 0 10px rgba(0,0,0,0.08);
}

.controls { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 10px; }
.btn { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.14); background: #fff; cursor: pointer; }
.btn.primary { background: #111; color: #fff; border-color: #111; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.toggle { display: flex; gap: 8px; margin-bottom: 10px; }
.tbtn { padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.14); background: #fff; cursor: pointer; font-size: 12px; }
.tbtn.on { background: #111; color: #fff; border-color: #111; }
</style>