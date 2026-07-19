export const API_BASE = "http://localhost:8000/api";

export async function fetchPosts() {
  const res = await fetch(`${API_BASE}/posts`, { credentials: "include" });
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  return res.json();
}

export async function createPost(content, scheduledAt) {
  const res = await fetch(`${API_BASE}/posts`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, scheduled_at: scheduledAt }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `오류: ${res.status}`);
  }
  return res.json();
}

export async function cancelPost(id) {
  const res = await fetch(`${API_BASE}/posts/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `오류: ${res.status}`);
  }
}

export async function fetchPost(id) {
  const res = await fetch(`${API_BASE}/posts/${id}`, { credentials: "include" });
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  return res.json();
}

export async function updatePost(id, { content, scheduled_at }) {
  const res = await fetch(`${API_BASE}/posts/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, scheduled_at }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `오류: ${res.status}`);
  }
  return res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${API_BASE}/settings`, { credentials: "include" });
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  return res.json();
}

export async function updateSettings({ access_token, org_urn }) {
  const res = await fetch(`${API_BASE}/settings`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ access_token, org_urn }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `오류: ${res.status}`);
  }
  return res.json();
}

export async function fetchMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { credentials: "include" });
  if (!res.ok) return null;
  return res.json();
}

export async function logout() {
  await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" });
}
