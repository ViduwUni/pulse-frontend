const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export function setToken(token) {
  if (token) localStorage.setItem("pulse_token", token);
  else localStorage.removeItem("pulse_token");
}

export function getToken() {
  return localStorage.getItem("pulse_token");
}

export async function apiFetch(path, options = {}) {
  const token = getToken();

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    const msg = await res.json().catch(() => ({}));
    throw new Error(msg.message || `Request failed: ${res.status}`);
  }
  return res.json();
}
