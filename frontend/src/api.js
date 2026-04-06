const API_BASE = "http://localhost:8000";

export async function fetchSchema() {
  const res = await fetch(`${API_BASE}/schema`);
  return res.json();
}

export async function predict(features) {
  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ features })
  });
  return res.json();
}