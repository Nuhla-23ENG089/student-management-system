require("dotenv").config();
const mysql = require("mysql2/promise");

// Cloud databases (TiDB Cloud, etc.) require an encrypted (TLS) connection.
// Set DB_SSL=true in the cloud environment; leave it off for local XAMPP.
const useSSL = process.env.DB_SSL === "true";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "student_management",
  waitForConnections: true,
  connectionLimit: 10,
  ssl: useSSL ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});

module.exports = pool;
