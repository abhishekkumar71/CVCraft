const express = require("express");
const {
  createResume,
  getAll,
  getResume,
  editResume,
  deleteResume,
  getPublicTemplates,
  enhanceResumeTemp
} = require("../controllers/resumeController");
const { verifyUser } = require("../middlewares/Authentication");

const router = express.Router();


// --- Protected Routes (User's own resumes) ---
router.post("/", verifyUser, createResume); // Create
router.get("/", verifyUser, getAll); // Get all resumes for logged-in user
router.get("/:id", verifyUser, getResume); // Get single resume (ownership checked)
router.put("/:id", verifyUser, editResume); // Update with versioning
router.delete("/:id", verifyUser, deleteResume); // Delete
router.get("/public/templates", getPublicTemplates); //explore page
router.post("/enhance-temp", verifyUser, enhanceResumeTemp);

module.exports = router;
