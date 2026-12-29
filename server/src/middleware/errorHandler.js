function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises a function with 4 parameters as an error handler
function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body is not valid JSON." });
  }
  if (err.code === "ER_DUP_ENTRY") {
    const field = /student_id/.test(err.sqlMessage) ? "studentId" : /email/.test(err.sqlMessage) ? "email" : "value";
    return res.status(409).json({ success: false, message: `A student with this ${field} already exists.` });
  }
  if (["ECONNREFUSED", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR", "ER_NO_SUCH_TABLE"].includes(err.code)) {
    console.error("Database error:", err.code, err.message);
    return res.status(503).json({ success: false, message: "Database unavailable.", code: err.code });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error." });
}

module.exports = { notFound, errorHandler };
