export default function Toolbar({ sort, onSort, course, onCourse, courses, onExport, exporting }) {
  return (
    <div className="toolbar">
      <label>
        Sort
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name (A to Z)</option>
          <option value="id">Student ID</option>
        </select>
      </label>
      <label>
        Course
        <select value={course} onChange={(e) => onCourse(e.target.value)}>
          <option value="all">All courses</option>
          {courses.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button className="btn" onClick={onExport} disabled={exporting}>
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>
    </div>
  );
}