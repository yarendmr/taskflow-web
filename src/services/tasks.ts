
import { apiRequest } from "./api";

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

// Backend her projenin görevlerini ayrı endpoint'te sunar.
// Bu fonksiyon bütün projelerin görevlerini birleştirir.
export async function listAllTasks(
  projects: ProjectRecord[],
  signal?: AbortSignal,
): Promise<TaskRecord[]> {
  const results = await Promise.all(
    projects.map(async (project) => {
      const tasks: TaskRecord[] = [];
      const pageSize = 100;

      while (true) {
        const page = await apiRequest<TaskRecord[]>(
          `/projects/${project.id}/tasks?offset=${tasks.length}&limit=${pageSize}&sort_by=created_at&sort_order=desc`,
          { signal },
        );

        tasks.push(...page);

        if (page.length < pageSize) {
          return tasks;
        }
      }
    }),
  );

  return results.flat();
}

// Yeni görev oluşturur.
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

// Görevin alanlarını günceller.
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

// Görevi kalıcı olarak siler.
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
