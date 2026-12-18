
const API_BASE = `${import.meta.env.VITE_API_ORIGIN ?? ""}/api/v1/auth`;

export const ACCESS_TOKEN_KEY = "taskflow_access_token";

type LoginResponse = {
  access_token: string;
  token_type: string;
};

async function getErrorMessage(response: Response): Promise<string> {
  if (response.status === 429) {
    return "Çok fazla giriş denemesi yapıldı. Lütfen biraz sonra tekrar dene.";
  }

  if (response.status === 502 || response.status === 503) {
    return "Backend sunucusuna ulaşılamıyor. TaskFlow API'nin çalıştığını kontrol et.";
  }

  const data: unknown = await response.json().catch(() => null);

  if (data && typeof data === "object" && "detail" in data) {
    const detail = data.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item: { msg?: string }) => item.msg ?? "Geçersiz bilgi")
        .join(", ");
    }
  }

  return `İşlem başarısız oldu. HTTP durum kodu: ${response.status}`;
}

export async function registerUser(
  email: string,
  password: string,
): Promise<void> {
  const response = await fetch(`${API_BASE}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }
}

export async function loginUser(
  email: string,
  password: string,
): Promise<string> {
  const formData = new URLSearchParams({
    username: email,
    password,
  });

  const response = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data: LoginResponse = await response.json();

  if (!data.access_token) {
    throw new Error("Sunucudan geçerli bir erişim anahtarı alınamadı.");
  }

  return data.access_token;
}
