export const TEST_IDS = {
  tabsRoot: 'forms-tabs',
  tabButton: (tab: 'checkout' | 'signup' | 'contact') => `tab-${tab}`,
  formRoot: (tab: 'checkout' | 'signup' | 'contact') => `form-${tab}`,

  agentPanel: 'agent-panel',
  runButton: 'run-btn',
  stopButton: 'stop-btn',
  exportPwButton: 'export-playwright-btn',
  exportReportButton: 'export-report-btn'
} as const;