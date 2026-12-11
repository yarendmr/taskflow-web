
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { apiRequest, AUTH_EXPIRED_EVENT } from "./api";
import { ACCESS_TOKEN_KEY } from "./auth";
import { listAllTasks } from "./tasks";
import { mapWithConcurrency } from "./request-pool";

import type { ProjectRecord } from "./dashboard";

beforeEach(() => {
  sessionStorage.setItem(
    ACCESS_TOKEN_KEY,
    "original-test-token",
  );
});

describe("Eşzamanlı istek yönetimi", () => {
  it("en fazla 3 işlem çalıştırır ve sırayı korur", async () => {
    let active = 0;
    let maximumActive = 0;

    const items = Array.from(
      { length: 12 },
      (_, index) => index + 1,
    );

    const results = await mapWithConcurrency(
      items,
      3,
      async (number) => {
        active += 1;
        maximumActive = Math.max(
          maximumActive,
          active,
        );

        await Promise.resolve();

        active -= 1;
        return number * 2;
      },
    );

    expect(maximumActive).toBe(3);

    expect(results).toEqual(
      items.map((number) => number * 2),
    );
  });

  it("geçersiz eşzamanlılık sınırını reddeder", async () => {
    await expect(
      mapWithConcurrency([1], 0, async (value) => value),
    ).rejects.toThrow(RangeError);
  });

  it("görev listesinde en fazla 4 proje isteği çalışır", async () => {
    const projects: ProjectRecord[] = Array.from(
      { length: 10 },
      (_, index) => ({
        id: index + 1,
        name: `Proje ${index + 1}`,
        description: null,
        status: "active",
        owner_id: 1,
        created_at: "2026-12-01T00:00:00Z",
      }),
    );

    let active = 0;
    let maximumActive = 0;

    const fetchMock = vi.fn(async () => {
      active += 1;
      maximumActive = Math.max(maximumActive, active);

      await Promise.resolve();

      active -= 1;

      return new Response("[]", {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const tasks = await listAllTasks(projects);

    expect(tasks).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(10);
    expect(maximumActive).toBe(4);
  });
});

describe("Oturum güvenilirliği", () => {
  it("eski oturumun 401 cevabı yeni oturumu kapatmaz", async () => {
    let respond!: (response: Response) => void;

    const pendingResponse = new Promise<Response>(
      (resolve) => {
        respond = resolve;
      },
    );

    vi.stubGlobal(
      "fetch",
      vi.fn().mockReturnValue(pendingResponse),
    );

    const listener = vi.fn();

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      listener,
    );

    try {
      const request = apiRequest("/users/me");

      // Bekleyen istek devam ederken yeni oturum açılıyor.
      sessionStorage.setItem(
        ACCESS_TOKEN_KEY,
        "new-session-token",
      );

      // Eski oturumun API cevabı geliyor.
      respond(
        new Response(null, {
          status: 401,
        }),
      );

      await expect(request).rejects.toThrow(
        "Oturum süresi doldu",
      );

      expect(
        sessionStorage.getItem(ACCESS_TOKEN_KEY),
      ).toBe("new-session-token");

      expect(listener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        listener,
      );
    }
  });
});
