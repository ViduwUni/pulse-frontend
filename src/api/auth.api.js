import { apiFetch, setToken } from "./client";

export async function register({ username, email, password }) {
  const data = await apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function login({ email, password }) {
  const data = await apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function me() {
  const data = await apiFetch("/api/auth/me");
  return data.user;
}

export function logout() {
  setToken(null);
}
