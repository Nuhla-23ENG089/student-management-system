// All communication with the backend lives in this one file.
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the API is running.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || "Request failed");
    err.status = res.status;
    err.errors = body.errors; // field-level validation messages from the server
    throw err;
  }
  return body;
}

export const listStudents = (params) => request(`/api/students?${new URLSearchParams(params)}`);
export const getStats = () => request("/api/students/stats");
export const createStudent = (data) => request("/api/students", { method: "POST", body: JSON.stringify(data) });
export const updateStudent = (id, data) => request(`/api/students/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteStudent = (id) => request(`/api/students/${id}`, { method: "DELETE" });

// Fetch EVERY student for export (the server returns at most 100 per request)
export async function listAllStudents() {
  const all = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await listStudents({ page, limit: 100, sortBy: "studentId", order: "asc" });
    all.push(...res.data);
    totalPages = res.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);
  return all;
}