const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const studentRoutes = require("./routes/students");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// CLIENT_URL = the deployed frontend address (comma-separated for several). Empty = allow all (local dev).
const origins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json());  // parses JSON request bodies

app.get("/", (req, res) => {
  res.json({ name: "Student Management API", version: "1.0.0", health: "/api/health", students: "/api/students" });
});

// Verifies the database connection
app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ success: true, status: "ok", database: "connected" });
  } catch (err) {
    next(err);
  }
});

app.use("/api/students", studentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
