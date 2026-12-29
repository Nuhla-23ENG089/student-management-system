export default function Stats({ stats }) {
  const top = stats.byCourse[0];
  return (
    <div className="stats">
      <div className="stat">
        <span className="num">{stats.total}</span>
        <span>Total students</span>
      </div>
      <div className="stat">
        <span className="num">{stats.byCourse.length}</span>
        <span>Courses</span>
      </div>
      <div className="stat wide">
        <span className="num small">{top ? top.course : "None yet"}</span>
        <span>{top ? `Largest course (${top.count})` : "Largest course"}</span>
      </div>
    </div>
  );
}
