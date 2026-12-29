import { useEffect, useState } from "react";
import * as api from "./api.js";
import StudentForm from "./components/StudentForm.jsx";
import StudentList from "./components/StudentList.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Toolbar from "./components/Toolbar.jsx";
import Stats from "./components/Stats.jsx";
import Pager from "./components/Pager.jsx";
import Toast from "./components/Toast.jsx";

const LIMIT = 6; // students per page
const THEME_KEY = "theme";
const SORTS = {
  newest: { sortBy: "createdAt", order: "desc" },
  oldest: { sortBy: "createdAt", order: "asc" },
  name: { sortBy: "name", order: "asc" },
  id: { sortBy: "studentId", order: "asc" },
};

// Build CSV text. A leading = + - @ is neutralised so Excel never runs it as a formula.
function toCSV(students) {
  const head = ["Name", "Student ID", "Email", "Phone", "Course", "Year"];
  const cell = (v) => {
    let t = String(v ?? "");
    if (/^[=+\-@]/.test(t)) t = "'" + t;
    return `"${t.replace(/"/g, '""')}"`;
  };
  const rows = students.map((s) => [s.name, s.studentId, s.email, s.phone, s.course, s.year].map(cell).join(","));
  return [head.join(","), ...rows].join("\n");
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [stats, setStats] = useState({ total: 0, byCourse: [] });
  const [query, setQuery] = useState("");   // what the user is typing
  const [search, setSearch] = useState(""); // delayed copy sent to the server
  const [sort, setSort] = useState("newest");
  const [course, setCourse] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [reload, setReload] = useState(0);  // bump to refetch after a change
  const [exporting, setExporting] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === "dark");

  const refresh = () => setReload((n) => n + 1);

  // Wait 300 ms after typing stops, so we do not call the API on every keystroke
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // Load the current page of students whenever a filter, sort or page changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = { search, page, limit: LIMIT, ...SORTS[sort] };
    if (course !== "all") params.course = course;
    api
      .listStudents(params)
      .then((res) => {
        if (cancelled) return;
        setStudents(res.data);
        setPagination(res.pagination);
        setError("");
        // After deleting the last item on a page, step back one page
        if (res.pagination.totalPages > 0 && res.pagination.page > res.pagination.totalPages) {
          setPage(res.pagination.totalPages);
        }
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [search, sort, course, page, reload]);

  // Load the statistics cards
  useEffect(() => {
    api.getStats().then((res) => setStats(res.data)).catch(() => {});
  }, [reload]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // Returns null on success, or an object of field errors for the form to show
  const saveStudent = async (data) => {
    try {
      if (editing) {
        await api.updateStudent(editing.id, data);
        setEditing(null);
        setToast("Changes saved");
      } else {
        await api.createStudent(data);
        setSort("newest");
        setPage(1);
        setToast("Student registered");
      }
      refresh();
      return null;
    } catch (e) {
      if (e.errors) return e.errors; // 400: validation errors per field
      if (e.status === 409) return /studentId/.test(e.message) ? { studentId: e.message } : { email: e.message };
      setToast(e.message);
      return {};
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await api.deleteStudent(id);
      if (editing && editing.id === id) setEditing(null);
      setToast("Student deleted");
      refresh();
    } catch (e) {
      setToast(e.message);
    }
  };

  // Download ALL students (not just the current page) as a CSV file
  const exportCSV = async () => {
    setExporting(true);
    try {
      const all = await api.listAllStudents();
      if (all.length === 0) {
        setToast("Nothing to export yet");
        return;
      }
      const blob = new Blob(["\uFEFF" + toCSV(all)], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "students.csv";
      a.click();
      URL.revokeObjectURL(url);
      setToast("CSV downloaded");
    } catch (e) {
      setToast(e.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Student Management System</h1>
        <button className="btn" onClick={() => setDark(!dark)} aria-pressed={dark}>
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </header>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button className="btn" onClick={refresh}>Retry</button>
        </div>
      )}

      <Stats stats={stats} />

      <main className="layout">
        <section className="panel">
          <h2>{editing ? "Edit student" : "Register a student"}</h2>
          <StudentForm
            key={editing ? editing.id : "new"}
            initial={editing}
            onSave={saveStudent}
            onCancel={() => setEditing(null)}
          />
        </section>

        <section className="panel">
          <h2>Students ({pagination.total})</h2>
          <SearchBar value={query} onChange={setQuery} />
          <Toolbar
            sort={sort}
            onSort={(v) => { setSort(v); setPage(1); }}
            course={course}
            onCourse={(v) => { setCourse(v); setPage(1); }}
            courses={stats.byCourse.map((c) => c.course)}
            onExport={exportCSV}
            exporting={exporting}
          />
          {loading && <p className="loading">Loading...</p>}
          <StudentList
            students={students}
            hasAny={stats.total > 0}
            onEdit={setEditing}
            onDelete={deleteStudent}
          />
          <Pager pagination={pagination} onPage={setPage} />
        </section>
      </main>

      <Toast message={toast} />
    </div>
  );
}