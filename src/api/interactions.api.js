import { apiFetch } from "./client";

export function toggleLove(pulseId) {
  return apiFetch(`/api/pulses/${pulseId}/love`, { method: "POST" });
}

export function listLoves(pulseId, { limit = 30, cursor = null } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return apiFetch(`/api/pulses/${pulseId}/loves?${params.toString()}`);
}

export function listComments(pulseId, { limit = 30, cursor = null } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return apiFetch(`/api/pulses/${pulseId}/comments?${params.toString()}`);
}

export function addComment(pulseId, text) {
  return apiFetch(`/api/pulses/${pulseId}/comments`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}
