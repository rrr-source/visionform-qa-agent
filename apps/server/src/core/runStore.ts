export type TimelineStatus = 'ok' | 'bug' | 'retry' | 'stopped';

export type ActionType =
  | { kind: 'click'; x: number; y: number }
  | { kind: 'type'; x: number; y: number; text: string }
  | { kind: 'scroll'; dx: number; dy: number }
  | { kind: 'press'; key: string }
  | { kind: 'wait'; ms: number }
  | { kind: 'assert'; mode: 'textVisible' | 'elementLikeVisible'; value: string }
  | { kind: 'done' }
  | { kind: 'need_user_clarification'; question: string };

export type Severity = 'Blocker' | 'Major' | 'Minor';

export type BugItem = {
  id: string;
  severity: Severity;
  title: string;
  expected: string;
  actual: string;
  evidence: { step: number; screenshot?: string };
  reproSteps: string[];
};

export type StepLog = {
  step: number;
  status: TimelineStatus;
  action: ActionType;
  groundedObservations: string[];
  bugs: BugItem[];
  done?: boolean;
};

export type RunState = {
  id: string;
  activeTab: 'checkout' | 'signup' | 'contact';
  preset: 'quick_scan' | 'negative_tests' | 'happy_path';
  goal: string;
  stopped: boolean;
  logs: StepLog[];
};

const runs = new Map<string, RunState>();

export function createRun(run: RunState) {
  runs.set(run.id, run);
  return run;
}

export function getRun(id: string) {
  return runs.get(id);
}

export function stopRun(id: string) {
  const r = runs.get(id);
  if (r) r.stopped = true;
  return r;
}

export function pushLog(id: string, log: StepLog) {
  const r = runs.get(id);
  if (!r) return null;
  r.logs.push(log);
  return log;
}