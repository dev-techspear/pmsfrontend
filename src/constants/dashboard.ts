// Home dashboard chart colours, keyed by the seeded lookup values the API returns.
export const TASK_STATUS_COLORS: Record<string, string> = {
  'Open': '#94A3B8',
  'In Progress': '#3B82F6',
  'In Review': '#8B5CF6',
  'Completed': '#10B981',
  'On Hold': '#F59E0B',
  'Cancelled': '#F43F5E',
};

export const PROJECT_STATUS_COLORS = ['#04436E', '#2F833A', '#068799', '#84B424', '#5B6B7C', '#E6EFF6', '#B45309'];

export const ISSUE_SEVERITY_COLORS: Record<string, string> = {
  'Show Stopper': '#7F1D1D',
  'Blocker': '#991B1B',
  'Critical': '#C62828',
  'High': '#B45309',
  'Medium': '#04436E',
  'Low': '#2F833A',
};

export const DASHBOARD_FALLBACK_COLOR = '#5B6B7C';
