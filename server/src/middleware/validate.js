// Same rules as the React form, so frontend and backend agree
function validateStudent(body) {
  const errors = {};
  const b = body || {};
  const str = (v) => (typeof v === "string" ? v.trim() : "");

  const name = str(b.name);
  if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (!/^[A-Za-z\s.'-]+$/.test(name)) errors.name = "Name can only contain letters.";

  if (!str(b.studentId)) errors.studentId = "studentId is required.";
  else if (str(b.studentId).length > 20) errors.studentId = "studentId must be 20 characters or fewer.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(b.email))) errors.email = "Enter a valid email address.";

  if (!/^\+?[0-9]{9,12}$/.test(str(b.phone).replace(/[\s-]/g, "")))
    errors.phone = "Phone must have 9 to 12 digits.";

  if (!str(b.course)) errors.course = "course is required.";

  const year = Number(b.year);
  if (!Number.isInteger(year) || year < 1 || year > 4) errors.year = "year must be a whole number from 1 to 4.";

  return errors;
}

function checkStudent(req, res, next) {
  const errors = validateStudent(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  const b = req.body;
  // Keep only the fields we expect, cleaned up
  req.student = {
    studentId: b.studentId.trim(),
    name: b.name.trim(),
    email: b.email.trim().toLowerCase(),
    phone: b.phone.trim(),
    course: b.course.trim(),
    year: Number(b.year),
  };
  next();
}

function checkId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ success: false, message: "id must be a positive whole number." });
  }
  req.id = id;
  next();
}

module.exports = { checkStudent, checkId };
