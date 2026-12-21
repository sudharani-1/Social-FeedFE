const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, body) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { localStorage.clear(); location.reload(); }
    throw new Error(data.message || 'Request failed');
  }
  return data;
}
