require("dotenv").config();
const app = require("./app");
const initDb = require("./initDb");

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  try {
    await initDb();
    console.log("MySQL connected, students table ready");
  } catch (err) {
    console.error("MySQL connection FAILED:", err.code, "-", err.message);
    console.error("Check your environment variables and make sure the database is running.");
  }
});
