const pool = require("./config/db");

// Creates the table if it does not exist, so a brand-new cloud database
// works without importing schema.sql by hand.
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      student_id  VARCHAR(20)  NOT NULL UNIQUE,
      name        VARCHAR(100) NOT NULL,
      email       VARCHAR(120) NOT NULL UNIQUE,
      phone       VARCHAR(20)  NOT NULL,
      course      VARCHAR(100) NOT NULL,
      year        TINYINT      NOT NULL,
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

module.exports = initDb;
