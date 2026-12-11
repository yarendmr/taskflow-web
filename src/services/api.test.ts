
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { apiRequest } from "./api";
import { ACCESS_TOKEN_KEY } from "./auth";

describe("TaskFlow API istemcisi", () => {
  beforeEach(() => {
    sessionStorage.setItem(
      ACCESS_TOKEN_KEY,
      "test-jwt-token",
    );
  });

  it("API isteklerine JWT Authorization başlığı ekler", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 1,
          email: "test@example.com",
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/users/me");

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe("/api/v1/users/me");

    const headers = new Headers(options.headers);

    expect(headers.get("Authorization")).toBe(
      "Bearer test-jwt-token",
    );
  });

  it("backend hata mesajını kullanıcıya iletir", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            detail: "Bu işlem için yetkiniz yok.",
          }),
          {
            status: 403,
            headers: {
              "Content-Type": "application/json",
            },
          },
        ),
      ),
    );

    await expect(
      apiRequest("/admin/stats"),
    ).rejects.toThrow("Bu işlem için yetkiniz yok.");
  });

  it("ağ hatasında orijinal hata nedenini korur", async () => {
    const networkError = new TypeError(
      "Network connection failed",
    );

    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(networkError),
    );

    await expect(
      apiRequest("/projects"),
    ).rejects.toMatchObject({
      message: expect.stringContaining(
        "API sunucusuna bağlanılamadı",
      ),
      cause: networkError,
    });
  });

  it("204 No Content yanıtını doğru işler", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(null, {
          status: 204,
        }),
      ),
    );

    const result = await apiRequest<void>(
      "/projects/1",
      {
        method: "DELETE",
      },
    );

    expect(result).toBeUndefined();
  });
});
