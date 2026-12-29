const express = require("express");
const c = require("../controllers/studentController");
const { checkStudent, checkId } = require("../middleware/validate");

const router = express.Router();

router.get("/stats", c.getStats); // must come BEFORE "/:id", or "stats" is read as an id
router.get("/", c.getStudents);
router.post("/", checkStudent, c.createStudent);
router.get("/:id", checkId, c.getStudent);
router.put("/:id", checkId, checkStudent, c.updateStudent);
router.delete("/:id", checkId, c.deleteStudent);

module.exports = router;
