const express = require("express");
const router = express.Router();
const uploadCustomerImage = require("../middleware/uploadCustomerImage");
const { auth, allowRoles } = require("../middleware/auth");

const {
  registerCustomer,
  loginCustomer,
  getCustomers,
  getCustomerById,
  getCustomerStats,
  deleteCustomer,
  updateMe,
  changeMyPassword,
  createUserByAdmin,
  updateUserRole,
} = require("../controllers/customerAuthController");

/* ==========================================================
   PUBLIC ROUTES
   ========================================================== */
// ➕ Register (always role = "customer")
router.post("/register", uploadCustomerImage.single("image"), registerCustomer);

// 🔑 Login (customer, user, admin)
router.post("/login", loginCustomer);

/* ==========================================================
   SELF SERVICE ROUTES (any logged-in user)
   ========================================================== */
// 👤 Update own profile
router.patch("/me", auth, uploadCustomerImage.single("image"), updateMe);

// 🔐 Change own password
router.post("/me/change-password", auth, changeMyPassword);

/* ==========================================================
   ADMIN ONLY ROUTES
   ========================================================== */
// 📊 Stats
router.get("/stats/total", auth, allowRoles("admin"), getCustomerStats);

// 🗑️ Delete a customer
router.delete("/:id", auth, allowRoles("admin"), deleteCustomer);

// 🛠️ Create new staff or admin
router.post("/create-user", auth, allowRoles("admin"), createUserByAdmin);

// 🛠️ Update user role (promote/demote)
router.put("/:id/role", auth, allowRoles("admin"), updateUserRole);

/* ==========================================================
   STAFF + ADMIN ROUTES
   ========================================================== */
// 📋 List all customers
router.get("/", auth, allowRoles("user", "admin"), getCustomers);

// 📖 Get one customer by id
router.get("/:id", auth, allowRoles("user", "admin"), getCustomerById);

module.exports = router;
