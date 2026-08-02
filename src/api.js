// The Flask API is expected to run on port 5000 (see backend/README).
const API_BASE = "http://localhost:5000/api";

// A per-browser fake "user id" so cart/orders persist without a login system.
export function getUserId() {
  let id = localStorage.getItem("shop_user_id");
  if (!id) {
    id = "user-" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem("shop_user_id", id);
  }
  return id;
}

export async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-User-Id": getUserId(),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

export function money(n) {
  return `$${Number(n).toFixed(2)}`;
}
