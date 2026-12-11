
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { apiRequest, AUTH_EXPIRED_EVENT } from "./api";
import { ACCESS_TOKEN_KEY } from "./auth";

import type { ProjectRecord } from "./dashboard";

import {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} from "./projects";

import {
  listAllTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./tasks";

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function makeProject(id: number): ProjectRecord {
  return {
    id,
    name: `Proje ${id}`,
    description: null,
    status: "active",
    owner_id: 1,
    created_at: "2026-12-01T12:00:00Z",
  };
}

beforeEach(() => {
  sessionStorage.setItem(
    ACCESS_TOKEN_KEY,
    "test-jwt-token",
  );
});

describe("Proje API işlemleri", () => {
  it("sayfalandırılmış bütün projeleri getirir", async () => {
    const firstPage = Array.from(
      { length: 100 },
      (_, index) => makeProject(index + 1),
    );

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(firstPage))
      .mockResolvedValueOnce(
        jsonResponse([makeProject(101)]),
      );

    vi.stubGlobal("fetch", fetchMock);

    const result = await listProjects();

    expect(result).toHaveLength(101);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    expect(fetchMock.mock.calls[0][0]).toBe(
      "/api/v1/projects?offset=0&limit=100",
    );

    expect(fetchMock.mock.calls[1][0]).toBe(
      "/api/v1/projects?offset=100&limit=100",
    );
  });

  it("yeni proje oluşturmak için POST gönderir", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(makeProject(1)));

    vi.stubGlobal("fetch", fetchMock);

    await createProject({
      name: "Yeni Proje",
      description: "Deneme açıklaması",
    });

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe("/api/v1/projects");
    expect(options.method).toBe("POST");

    expect(JSON.parse(options.body as string)).toEqual({
      name: "Yeni Proje",
      description: "Deneme açıklaması",
    });
  });

  it("proje bilgilerini PATCH ile günceller", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(makeProject(5)));

    vi.stubGlobal("fetch", fetchMock);

    await updateProject(5, {
      name: "Güncel Proje",
      description: null,
      status: "completed",
    });

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe("/api/v1/projects/5");
    expect(options.method).toBe("PATCH");

    expect(JSON.parse(options.body as string)).toEqual({
      name: "Güncel Proje",
      description: null,
      status: "completed",
    });
  });

  it("proje silerken DELETE gönderir", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(null, { status: 204 }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await deleteProject(5);

    expect(fetchMock.mock.calls[0][0]).toBe(
      "/api/v1/projects/5",
    );

    expect(fetchMock.mock.calls[0][1].method).toBe(
      "DELETE",
    );
  });
});

describe("Görev API işlemleri", () => {
  it("farklı projelerdeki görevleri birleştirir", async () => {
    const fetchMock = vi.fn(
      async (url: string) => {
        const projectId = url.includes("/projects/1/")
          ? 1
          : 2;

        return jsonResponse([
          {
            id: projectId * 10,
            project_id: projectId,
            title: `Görev ${projectId}`,
            status: "todo",
            priority: "medium",
          },
        ]);
      },
    );

    vi.stubGlobal("fetch", fetchMock);

    const tasks = await listAllTasks([
      makeProject(1),
      makeProject(2),
    ]);

    expect(tasks).toHaveLength(2);

    expect(
      tasks.map((task) => task.project_id).sort(),
    ).toEqual([1, 2]);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("yeni görev oluşturmak için POST gönderir", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: 10 }));

    vi.stubGlobal("fetch", fetchMock);

    await createTask(3, {
      title: "Test görevi",
      description: null,
      priority: "high",
      due_date: null,
    });

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe(
      "/api/v1/projects/3/tasks",
    );

    expect(options.method).toBe("POST");

    expect(JSON.parse(options.body as string)).toEqual({
      title: "Test görevi",
      description: null,
      priority: "high",
      due_date: null,
    });
  });

  it("görev durumunu PATCH ile günceller", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: 10 }));

    vi.stubGlobal("fetch", fetchMock);

    await updateTask(3, 10, {
      status: "done",
    });

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe(
      "/api/v1/projects/3/tasks/10",
    );

    expect(options.method).toBe("PATCH");

    expect(JSON.parse(options.body as string)).toEqual({
      status: "done",
    });
  });

  it("görev silerken DELETE gönderir", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(null, { status: 204 }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await deleteTask(3, 10);

    expect(fetchMock.mock.calls[0][0]).toBe(
      "/api/v1/projects/3/tasks/10",
    );

    expect(fetchMock.mock.calls[0][1].method).toBe(
      "DELETE",
    );
  });
});

describe("API hata ve oturum senaryoları", () => {
  it("401 yanıtında oturumu sonlandırır", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          { detail: "Unauthorized" },
          401,
        ),
      ),
    );

    const listener = vi.fn();

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      listener,
    );

    try {
      await expect(
        apiRequest("/users/me"),
      ).rejects.toThrow("Oturum süresi doldu");

      expect(
        sessionStorage.getItem(ACCESS_TOKEN_KEY),
      ).toBeNull();

      expect(listener).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        listener,
      );
    }
  });

  it("422 doğrulama hatalarını anlaşılır gösterir", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          {
            detail: [
              {
                loc: ["body", "name"],
                msg: "Proje adı zorunludur.",
                type: "missing",
              },
            ],
          },
          422,
        ),
      ),
    );

    await expect(
      apiRequest("/projects", {
        method: "POST",
      }),
    ).rejects.toThrow(
      "Proje adı zorunludur.",
    );
  });
});
