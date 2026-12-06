import type { QueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/constants';
import { issueKeys } from '@/features/issues/hooks/useIssues';
import { projectKeys } from '@/features/projects/hooks/useProjects';
import { taskListKeys } from '@/features/tasklists/hooks/useTaskLists';
import { taskKeys } from '@/features/tasks/hooks/useTasks';

/** Refresh list caches after a confirmed assistant create. */
export function invalidateAfterCreate(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: projectKeys.all });
  void queryClient.invalidateQueries({ queryKey: taskKeys.all });
  void queryClient.invalidateQueries({ queryKey: taskListKeys.all });
  void queryClient.invalidateQueries({ queryKey: issueKeys.all });
  void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MILESTONES] });
  void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
  void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
  void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ISSUES] });
}
