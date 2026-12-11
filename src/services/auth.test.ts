
import { describe, expect, it, vi } from "vitest";

import { loginUser, registerUser } from "./auth";

describe("Kimlik doğrulama servisi", () => {
  it("giriş bilgilerini doğru formatta gönderir", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: "test-token",
          token_type: "bearer",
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

    const token = await loginUser(
      "test@example.com",
      "TestPassword123",
    );

    expect(token).toBe("test-token");
    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe("/api/v1/auth/login");
    expect(options.method).toBe("POST");

    const body = new URLSearchParams(
      options.body as string,
    );

    expect(body.get("username")).toBe(
      "test@example.com",
    );

    expect(body.get("password")).toBe(
      "TestPassword123",
    );
  });

  it("kayıt sırasında JSON verisi gönderir", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: 1 }),
        { status: 201 },
      ),
    );

    vi.stubGlobal("fetch", fetchMock);

    await registerUser(
      "new@example.com",
      "SecurePassword123",
    );

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(url).toBe("/api/v1/auth/register");
    expect(options.method).toBe("POST");

    expect(JSON.parse(options.body as string)).toEqual({
      email: "new@example.com",
      password: "SecurePassword123",
    });
  });

  it("çok fazla giriş denemesinde hata gösterir", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(null, { status: 429 }),
      ),
    );

    await expect(
      loginUser("test@example.com", "wrong-password"),
    ).rejects.toThrow("Çok fazla giriş denemesi");
  });

  it("geçersiz token cevabını kabul etmez", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ token_type: "bearer" }),
          { status: 200 },
        ),
      ),
    );

    await expect(
      loginUser("test@example.com", "password"),
    ).rejects.toThrow("geçerli bir erişim anahtarı");
  });
});
