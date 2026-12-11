
import type { Page } from "@playwright/test";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: "active" | "completed" | "archived";
  owner_id: number;
  created_at: string;
};

type Task = {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  due_date: string | null;
  created_at: string;
};

const createdAt = "2026-12-01T12:00:00Z";

export async function mockApi(page: Page) {
  let nextProjectId = 2;
  let nextTaskId = 2;

  let user = {
    id: 1,
    email: "demo@example.com",
    full_name: "Demo Kullanıcı" as string | null,
    role: "user",
    is_active: true,
    created_at: createdAt,
  };

  const projects: Project[] = [
    {
      id: 1,
      name: "Başlangıç Projesi",
      description: "Playwright test projesi",
      status: "active",
      owner_id: 1,
      created_at: createdAt,
    },
  ];

  const tasks: Task[] = [
    {
      id: 1,
      project_id: 1,
      title: "Planlama Görevi",
      description: null,
      status: "todo",
      priority: "medium",
      due_date: null,
      created_at: createdAt,
    },
  ];

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/v1/, "");
    const method = request.method();

    const reply = (data: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(data),
      });

    if (path === "/auth/login" && method === "POST") {
      return reply({
        access_token: "playwright-test-token",
        token_type: "bearer",
      });
    }

    if (path === "/auth/register" && method === "POST") {
      return reply(user, 201);
    }

    if (path === "/users/me") {
      if (method === "GET") return reply(user);

      if (method === "PATCH") {
        const input = request.postDataJSON() as {
          full_name: string | null;
        };

        user = { ...user, full_name: input.full_name };
        return reply(user);
      }
    }

    if (path === "/projects") {
      if (method === "GET") {
        const offset = Number(url.searchParams.get("offset") ?? 0);
        const limit = Number(url.searchParams.get("limit") ?? 100);

        return reply(projects.slice(offset, offset + limit));
      }

      if (method === "POST") {
        const input = request.postDataJSON() as {
          name: string;
          description: string | null;
        };

        const project: Project = {
          id: nextProjectId++,
          name: input.name,
          description: input.description,
          status: "active",
          owner_id: 1,
          created_at: createdAt,
        };

        projects.push(project);
        return reply(project, 201);
      }
    }

    const statsMatch = path.match(
      /^\/projects\/(\d+)\/tasks\/stats$/,
    );

    if (statsMatch && method === "GET") {
      const projectId = Number(statsMatch[1]);
      const ownTasks = tasks.filter(
        (task) => task.project_id === projectId,
      );

      const done = ownTasks.filter(
        (task) => task.status === "done",
      ).length;

      return reply({
        project_id: projectId,
        total_tasks: ownTasks.length,
        todo_tasks: ownTasks.filter(
          (task) => task.status === "todo",
        ).length,
        in_progress_tasks: ownTasks.filter(
          (task) => task.status === "in_progress",
        ).length,
        done_tasks: done,
        completion_rate: ownTasks.length
          ? Math.round((done / ownTasks.length) * 100)
          : 0,
      });
    }

    const taskMatch = path.match(
      /^\/projects\/(\d+)\/tasks\/(\d+)$/,
    );

    if (taskMatch) {
      const projectId = Number(taskMatch[1]);
      const taskId = Number(taskMatch[2]);
      const index = tasks.findIndex(
        (task) =>
          task.id === taskId &&
          task.project_id === projectId,
      );

      if (index < 0) {
        return reply({ detail: "Görev bulunamadı." }, 404);
      }

      if (method === "PATCH") {
        const input = request.postDataJSON() as Partial<Task>;

        tasks[index] = { ...tasks[index], ...input };
        return reply(tasks[index]);
      }

      if (method === "DELETE") {
        tasks.splice(index, 1);
        return route.fulfill({ status: 204 });
      }
    }

    const taskListMatch = path.match(
      /^\/projects\/(\d+)\/tasks$/,
    );

    if (taskListMatch) {
      const projectId = Number(taskListMatch[1]);

      if (method === "GET") {
        const offset = Number(url.searchParams.get("offset") ?? 0);
        const limit = Number(url.searchParams.get("limit") ?? 100);

        const ownTasks = tasks.filter(
          (task) => task.project_id === projectId,
        );

        return reply(ownTasks.slice(offset, offset + limit));
      }

      if (method === "POST") {
        const input = request.postDataJSON() as {
          title: string;
          description: string | null;
          priority: Task["priority"];
          due_date: string | null;
        };

        const task: Task = {
          ...input,
          id: nextTaskId++,
          project_id: projectId,
          status: "todo",
          created_at: createdAt,
        };

        tasks.push(task);
        return reply(task, 201);
      }
    }

    const projectMatch = path.match(/^\/projects\/(\d+)$/);

    if (projectMatch) {
      const projectId = Number(projectMatch[1]);
      const index = projects.findIndex(
        (project) => project.id === projectId,
      );

      if (index < 0) {
        return reply({ detail: "Proje bulunamadı." }, 404);
      }

      if (method === "PATCH") {
        const input = request.postDataJSON() as Partial<Project>;

        projects[index] = { ...projects[index], ...input };
        return reply(projects[index]);
      }

      if (method === "DELETE") {
        projects.splice(index, 1);

        for (let i = tasks.length - 1; i >= 0; i--) {
          if (tasks[i].project_id === projectId) {
            tasks.splice(i, 1);
          }
        }

        return route.fulfill({ status: 204 });
      }
    }

    return reply({ detail: "Mock endpoint bulunamadı." }, 404);
  });
}

export async function mockLoggedIn(page: Page) {
  await mockApi(page);

  await page.addInitScript(() => {
    sessionStorage.setItem(
      "taskflow_access_token",
      "playwright-test-token",
    );
  });
}
