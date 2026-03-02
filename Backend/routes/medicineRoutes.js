const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload"); // multer config
const {
  createMedicine,
  getMedicines,
  getMedicine,
  updateMedicine,
  deleteMedicine,
  getStats,
  getCategories,
  getSampleByCategory,
} = require("../controllers/medicineController");

// ✅ CRUD routes
router.post("/", upload.single("file"), createMedicine);
router.get("/", getMedicines);

// ✅ Category + stats routes (must come BEFORE :id)
router.get("/stats", getStats);
router.get("/categories/all", getCategories);
// router.get("/categories/sample", getSampleByCategory);

router.get("/:id", getMedicine);
router.put("/:id", upload.single("file"), updateMedicine);
router.delete("/:id", deleteMedicine);

module.exports = router;
