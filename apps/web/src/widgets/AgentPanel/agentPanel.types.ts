import type { ActionType, BugItem, FormTab, Preset } from '../../../../shared/contract/run.types';

export type TimelineStatus = 'ok' | 'bug' | 'retry' | 'stopped';

export type TimelineItem = {
  step: number;
  status: TimelineStatus;
  action: ActionType;
  label: string;
  ts: number;
  screenshotBefore?: string; // base64
  screenshotAfter?: string;  // base64
};

export type AgentPanelState = {
  goal: string;
  preset: Preset;
  activeTab: FormTab;
  isRunning: boolean;
  runId?: string;
  timeline: TimelineItem[];
  bugs: BugItem[];
};