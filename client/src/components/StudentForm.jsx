import { useState } from "react";

const EMPTY = { name: "", studentId: "", email: "", phone: "", course: "", year: "" };

// Quick checks in the browser. The server repeats them (and also checks duplicates).
function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Enter the full name (at least 2 characters).";
  else if (!/^[A-Za-z\s.'-]+$/.test(v.name.trim())) e.name = "Name can only contain letters.";
  if (!v.studentId.trim()) e.studentId = "Student ID is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter a valid email, like name@example.com.";
  if (!/^\+?[0-9]{9,12}$/.test(v.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a phone number with 9 to 12 digits.";
  if (!v.course.trim()) e.course = "Choose or type a course.";
  if (!v.year) e.year = "Select the year of study.";
  return e;
}

export default function StudentForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(
    initial
      ? {
          name: initial.name,
          studentId: initial.studentId,
          email: initial.email,
          phone: initial.phone,
          course: initial.course,
          year: String(initial.year),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    // onSave returns null on success, or an object of server-side errors
    const serverErrors = await onSave({
      name: values.name.trim(),
      studentId: values.studentId.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      course: values.course.trim(),
      year: Number(values.year),
    });
    setSaving(false);
    if (serverErrors) return setErrors(serverErrors);
    if (!initial) setValues(EMPTY);
  };

  const field = (name, label, type = "text", extra = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={values[name]}
        onChange={handleChange}
        aria-invalid={!!errors[name]}
        className={errors[name] ? "invalid" : ""}
        {...extra}
      />
      {errors[name] && <span className="error">{errors[name]}</span>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      {field("name", "Full name")}
      {field("studentId", "Student ID")}
      {field("email", "Email", "email")}
      {field("phone", "Phone", "tel")}
      {field("course", "Course", "text", { list: "courses" })}
      <datalist id="courses">
        <option value="Computer Engineering" />
        <option value="Electrical Engineering" />
        <option value="Civil Engineering" />
        <option value="Mechanical Engineering" />
      </datalist>

      <div className="field">
        <label htmlFor="year">Year of study</label>
        <select
          id="year"
          name="year"
          value={values.year}
          onChange={handleChange}
          aria-invalid={!!errors.year}
          className={errors.year ? "invalid" : ""}
        >
          <option value="">Select year</option>
          <option value="1">Year 1</option>
          <option value="2">Year 2</option>
          <option value="3">Year 3</option>
          <option value="4">Year 4</option>
        </select>
        {errors.year && <span className="error">{errors.year}</span>}
      </div>

      <div className="actions">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? "Saving..." : initial ? "Save changes" : "Register student"}
        </button>
        {initial && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
