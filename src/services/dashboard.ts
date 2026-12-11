
import { apiRequest } from "./api";
import { mapWithConcurrency } from "./request-pool";

export type UserProfile = {
  id: number;
  email: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
};

export type ProjectStatus =
  | "active"
  | "completed"
  | "archived";

export type ProjectRecord = {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  owner_id: number;
  created_at: string;
};

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "done";

export type TaskRecord = {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: "low" | "medium" | "high";
  due_date: string | null;
  created_at: string;
};

export type TaskStats = {
  project_id: number;
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  done_tasks: number;
  completion_rate: number;
};

export type ProjectSummary = {
  project: ProjectRecord;
  stats: TaskStats;
};

export type RecentTask = TaskRecord & {
  projectName: string;
};

export type DashboardData = {
  user: UserProfile;
  projects: ProjectSummary[];
  recentTasks: RecentTask[];
  totalTasks: number;
  completedTasks: number;
};

const PAGE_SIZE = 100;
const PROJECT_CONCURRENCY = 4;

async function getAllProjects(
  signal: AbortSignal,
): Promise<ProjectRecord[]> {
  const allProjects: ProjectRecord[] = [];

  while (true) {
    const page = await apiRequest<ProjectRecord[]>(
      `/projects?offset=${allProjects.length}&limit=${PAGE_SIZE}`,
      { signal },
    );

    allProjects.push(...page);

    if (page.length < PAGE_SIZE) {
      return allProjects;
    }
  }
}

export async function fetchDashboardData(
  signal: AbortSignal,
): Promise<DashboardData> {
  const [user, projects] = await Promise.all([
    apiRequest<UserProfile>("/users/me", { signal }),
    getAllProjects(signal),
  ]);

  const results = await mapWithConcurrency(
    projects,
    PROJECT_CONCURRENCY,
    async (project) => {
      const [stats, tasks] = await Promise.all([
        apiRequest<TaskStats>(
          `/projects/${project.id}/tasks/stats`,
          { signal },
        ),

        apiRequest<TaskRecord[]>(
          `/projects/${project.id}/tasks?limit=5&sort_by=created_at&sort_order=desc`,
          { signal },
        ),
      ]);

      return {
        project,
        stats,
        tasks,
      };
    },
  );

  const recentTasks: RecentTask[] = results
    .flatMap(({ project, tasks }) =>
      tasks.map((task) => ({
        ...task,
        projectName: project.name,
      })),
    )
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime(),
    )
    .slice(0, 5);

  const totalTasks = results.reduce(
    (total, item) => total + item.stats.total_tasks,
    0,
  );

  const completedTasks = results.reduce(
    (total, item) => total + item.stats.done_tasks,
    0,
  );

  return {
    user,
    projects: results.map(({ project, stats }) => ({
      project,
      stats,
    })),
    recentTasks,
    totalTasks,
    completedTasks,
  };
}
