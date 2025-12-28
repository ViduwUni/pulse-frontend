import { apiFetch } from "./client";

export function fetchFeed({
  sort = "fresh",
  limit = 20,
  cursor = null,
  signal,
}) {
  const params = new URLSearchParams({ sort, limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return apiFetch(`/api/pulses/feed?${params.toString()}`, { signal });
}

export function createPulse(payload) {
  return apiFetch("/api/pulses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
