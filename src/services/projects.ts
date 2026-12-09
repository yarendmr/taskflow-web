
import { apiRequest } from "./api";

import type {
  ProjectRecord,
  ProjectStatus,
} from "./dashboard";

export type ProjectInput = {
  name: string;
  description: string | null;
};

export type ProjectUpdateInput = ProjectInput & {
  status: ProjectStatus;
};

// Kullanıcının bütün projelerini getirir.
export async function listProjects(
  signal?: AbortSignal,
): Promise<ProjectRecord[]> {
  const projects: ProjectRecord[] = [];
  const pageSize = 100;

  while (true) {
    const page = await apiRequest<ProjectRecord[]>(
      `/projects?offset=${projects.length}&limit=${pageSize}`,
      { signal },
    );

    projects.push(...page);

    if (page.length < pageSize) {
      return projects;
    }
  }
}

// Yeni proje oluşturur.
export function createProject(
  data: ProjectInput,
): Promise<ProjectRecord> {
  return apiRequest<ProjectRecord>("/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

// Mevcut projeyi günceller.
export function updateProject(
  id: number,
  data: ProjectUpdateInput,
): Promise<ProjectRecord> {
  return apiRequest<ProjectRecord>(`/projects/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

// Projeyi siler.
export function deleteProject(
  id: number,
): Promise<void> {
  return apiRequest<void>(`/projects/${id}`, {
    method: "DELETE",
  });
}
