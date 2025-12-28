import { apiFetch } from "./client";

export function getPublicProfile(username) {
  return apiFetch(`/api/users/${encodeURIComponent(username)}`);
}

export function getUserPulses(username, { limit = 20, cursor = null } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return apiFetch(
    `/api/users/${encodeURIComponent(username)}/pulses?${params.toString()}`
  );
}

export function getMeProfile() {
  return apiFetch("/api/users/me");
}

export function updateMeProfile(payload) {
  return apiFetch("/api/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function uploadMyAvatar(file) {
  const token = localStorage.getItem("pulse_token");

  const form = new FormData();
  form.append("avatar", file);

  const res = await fetch(
    `${import.meta.env.VITE_API_BASE}/api/users/me/avatar`,
    {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }
  );

  if (!res.ok) {
    const msg = await res.json().catch(() => ({}));
    throw new Error(msg.message || `Upload failed: ${res.status}`);
  }

  const data = await res.json();
  return data.user;
}
