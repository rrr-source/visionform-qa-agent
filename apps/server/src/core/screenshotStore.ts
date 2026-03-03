type Which = 'before' | 'after';

type ShotKey = `${number}:${Which}`;

const store = new Map<string, Map<ShotKey, string>>();
const makeKey = (step: number, which: Which): ShotKey => `${step}:${which}` as ShotKey;

export function saveShot(runId: string, step: number, which: Which, base64: string) {
  let runMap = store.get(runId);
  if (!runMap) {
    runMap = new Map();
    store.set(runId, runMap);
  }
  runMap.set(makeKey(step, which), base64);
}

export function getShot(runId: string, step: number, which: Which): string | null {
  const runMap = store.get(runId);
  if (!runMap) return null;
  return runMap.get(makeKey(step, which)) ?? null;
}

export function clearShots(runId: string) {
  store.delete(runId);
}