
import { ACCESS_TOKEN_KEY } from "./auth";

const API_PREFIX = "/api/v1";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);

  if (!token) {
    window.location.replace("/login");

    throw new Error("Oturum bulunamadı.");
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  let response: Response;

  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw error;
    }

    throw new Error(
      "API sunucusuna bağlanılamadı. Backend'in çalıştığını kontrol et.",
      { cause: error },
    );
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);

    window.location.replace("/login");

    throw new Error(
      "Oturum süresi doldu. Yeniden giriş yapmalısın.",
    );
  }

  if (!response.ok) {
    const payload: unknown = await response
      .json()
      .catch(() => null);

    if (
      payload &&
      typeof payload === "object" &&
      "detail" in payload &&
      typeof payload.detail === "string"
    ) {
      throw new Error(payload.detail);
    }

    throw new Error(
      `API isteği başarısız oldu. HTTP: ${response.status}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
