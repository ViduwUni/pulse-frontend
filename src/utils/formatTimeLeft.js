export function formatTimeLeft(expiresAt) {
  const end = new Date(expiresAt).getTime();
  const ms = end - Date.now();
  if (ms <= 0) return "expired";

  const mins = Math.floor(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;

  if (h >= 24) {
    const d = Math.floor(h / 24);
    return `${d}d ${h % 24}h`;
  }
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
