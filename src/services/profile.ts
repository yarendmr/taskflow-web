
import { apiRequest } from "./api";
import type { UserProfile } from "./dashboard";

export function getProfile(
  signal?: AbortSignal,
): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", {
    signal,
  });
}

export function updateProfile(
  fullName: string | null,
): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      full_name: fullName,
    }),
  });
}
