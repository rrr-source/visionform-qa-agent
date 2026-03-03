export type FormTab = 'checkout' | 'signup' | 'contact';
export type Preset = 'quick_scan' | 'negative_tests' | 'happy_path';

export type ActionType =
  | { kind: 'click'; x: number; y: number }
  | { kind: 'type'; x: number; y: number; text: string }
  | { kind: 'scroll'; dx: number; dy: number }
  | { kind: 'press'; key: string }
  | { kind: 'wait'; ms: number }
  | { kind: 'assert'; mode: 'textVisible' | 'elementLikeVisible'; value: string }
  | { kind: 'done' }
  | { kind: 'need_user_clarification'; question: string };

export type RunStartBody = {
  goal: string;
  preset: Preset;
  activeTab: FormTab;
};

export type RunStartResponse = { runId: string };

export type Severity = 'Blocker' | 'Major' | 'Minor';

export type BugItem = {
  id: string;
  severity: Severity;
  title: string;
  expected: string;
  actual: string;
  evidence: {
    step: number;
    screenshot?: string; // base64 or url later
  };
  reproSteps: string[];
};

export type RunStepResponse = {
  step: number;
  action: ActionType;
  screenshotBefore?: string; // base64 later
  screenshotAfter?: string;  // base64 later
  groundedObservations: string[];
  assertions?: string[];
  bugs?: BugItem[];
  done?: boolean;
};