
import { ACCESS_TOKEN_KEY } from "./auth";

const API_PREFIX = `${import.meta.env.VITE_API_ORIGIN ?? ""}/api/v1`;

export const AUTH_EXPIRED_EVENT = "taskflow:auth-expired";

function invalidateSession() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);

  window.dispatchEvent(
    new Event(AUTH_EXPIRED_EVENT),
  );
}

function getValidationMessages(detail: unknown): string[] {
  if (!Array.isArray(detail)) {
    return [];
  }

  return detail.flatMap((item: unknown) => {
    if (
      item !== null &&
      typeof item === "object" &&
      "msg" in item &&
      typeof item.msg === "string"
    ) {
      return [item.msg];
    }

    return [];
  });
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);

  if (!token) {
    invalidateSession();

    throw new Error(
      "Oturum bulunamadı. Yeniden giriş yapmalısın.",
    );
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
    // Eski oturumun yanıtı yeni oturumu kapatmasın.
    if (
      sessionStorage.getItem(ACCESS_TOKEN_KEY) === token
    ) {
      invalidateSession();
    }

    throw new Error(
      "Oturum süresi doldu. Yeniden giriş yapmalısın.",
    );
  }

  if (!response.ok) {
    const payload: unknown = await response
      .json()
      .catch(() => null);

    if (
      payload !== null &&
      typeof payload === "object" &&
      "detail" in payload
    ) {
      const detail = payload.detail;

      if (typeof detail === "string") {
        throw new Error(detail);
      }

      const messages = getValidationMessages(detail);

      if (messages.length > 0) {
        throw new Error(messages.join(", "));
      }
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
