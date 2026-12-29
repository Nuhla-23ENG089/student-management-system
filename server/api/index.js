// Entry point for Vercel (serverless). Locally you still use `npm start`.
const app = require("../src/app");
const initDb = require("../src/initDb");

let ready; // make sure the students table exists, once per server instance

module.exports = async (req, res) => {
  if (!ready) {
    ready = initDb().catch((err) => {
      ready = null; // try again on the next request
      console.error("initDb failed:", err.code, err.message);
    });
  }
  await ready;
  return app(req, res);
};