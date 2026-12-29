const pool = require("../config/db");

// Database uses snake_case; the API returns camelCase (matches the React app)
const COLUMNS =
  "id, student_id AS studentId, name, email, phone, course, year, created_at AS createdAt, updated_at AS updatedAt";

// Only these columns may be used for sorting (prevents SQL injection)
const SORTABLE = { name: "name", studentId: "student_id", course: "course", year: "year", createdAt: "created_at" };

async function findById(id) {
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM students WHERE id = ?`, [id]);
  return rows[0];
}

// POST /api/students
exports.createStudent = async (req, res, next) => {
  try {
    const s = req.student;
    const [result] = await pool.query(
      "INSERT INTO students (student_id, name, email, phone, course, year) VALUES (?, ?, ?, ?, ?, ?)",
      [s.studentId, s.name, s.email, s.phone, s.course, s.year]
    );
    const created = await findById(result.insertId);
    res.status(201).json({ success: true, message: "Student registered.", data: created });
  } catch (err) {
    next(err);
  }
};

// GET /api/students?search=&course=&year=&sortBy=&order=&page=&limit=
exports.getStudents = async (req, res, next) => {
  try {
    const { search = "", course = "", year = "", sortBy = "createdAt", order = "desc" } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

    const where = [];
    const params = [];
    if (search.trim()) {
      where.push("(name LIKE ? OR student_id LIKE ? OR email LIKE ? OR course LIKE ?)");
      const like = `%${search.trim()}%`;
      params.push(like, like, like, like);
    }
    if (course.trim()) {
      where.push("course = ?");
      params.push(course.trim());
    }
    if (year) {
      where.push("year = ?");
      params.push(Number(year));
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const sortColumn = SORTABLE[sortBy] || SORTABLE.createdAt;
    const direction = String(order).toLowerCase() === "asc" ? "ASC" : "DESC";

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM students ${whereSql}`, params);
    const [rows] = await pool.query(
      `SELECT ${COLUMNS} FROM students ${whereSql} ORDER BY ${sortColumn} ${direction} LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit]
    );

    res.json({
      success: true,
      data: rows,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/students/:id
exports.getStudent = async (req, res, next) => {
  try {
    const student = await findById(req.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

// PUT /api/students/:id
exports.updateStudent = async (req, res, next) => {
  try {
    if (!(await findById(req.id))) {
      return res.status(404).json({ success: false, message: "Student not found." });
    }
    const s = req.student;
    await pool.query(
      "UPDATE students SET student_id = ?, name = ?, email = ?, phone = ?, course = ?, year = ? WHERE id = ?",
      [s.studentId, s.name, s.email, s.phone, s.course, s.year, req.id]
    );
    res.json({ success: true, message: "Student updated.", data: await findById(req.id) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/students/:id
exports.deleteStudent = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM students WHERE id = ?", [req.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, message: "Student deleted." });
  } catch (err) {
    next(err);
  }
};

// GET /api/students/stats
exports.getStats = async (req, res, next) => {
  try {
    const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM students");
    const [byCourse] = await pool.query(
      "SELECT course, COUNT(*) AS count FROM students GROUP BY course ORDER BY count DESC"
    );
    const [byYear] = await pool.query("SELECT year, COUNT(*) AS count FROM students GROUP BY year ORDER BY year");
    res.json({ success: true, data: { total, byCourse, byYear } });
  } catch (err) {
    next(err);
  }
};
