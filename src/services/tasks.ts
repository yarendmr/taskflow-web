
import { apiRequest } from "./api";
import { mapWithConcurrency } from "./request-pool";

import type {
  ProjectRecord,
  TaskRecord,
  TaskStatus,
} from "./dashboard";

export type TaskCreateInput = {
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high";
  due_date: string | null;
};

export type TaskUpdateInput = TaskCreateInput & {
  status: TaskStatus;
};

const PAGE_SIZE = 100;
const PROJECT_CONCURRENCY = 4;

export async function listAllTasks(
  projects: ProjectRecord[],
  signal?: AbortSignal,
): Promise<TaskRecord[]> {
  const results = await mapWithConcurrency(
    projects,
    PROJECT_CONCURRENCY,
    async (project) => {
      const tasks: TaskRecord[] = [];

      while (true) {
        const page = await apiRequest<TaskRecord[]>(
          `/projects/${project.id}/tasks?offset=${tasks.length}&limit=${PAGE_SIZE}&sort_by=created_at&sort_order=desc`,
          { signal },
        );

        tasks.push(...page);

        if (page.length < PAGE_SIZE) {
          return tasks;
        }
      }
    },
  );

  return results.flat();
}

export function createTask(
  projectId: number,
  input: TaskCreateInput,
): Promise<TaskRecord> {
  return apiRequest<TaskRecord>(
    `/projects/${projectId}/tasks`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    },
  );
}

export function updateTask(
  projectId: number,
  taskId: number,
  input: Partial<TaskUpdateInput>,
): Promise<TaskRecord> {
  return apiRequest<TaskRecord>(
    `/projects/${projectId}/tasks/${taskId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    },
  );
}

export function deleteTask(
  projectId: number,
  taskId: number,
): Promise<void> {
  return apiRequest<void>(
    `/projects/${projectId}/tasks/${taskId}`,
    {
      method: "DELETE",
    },
  );
}
