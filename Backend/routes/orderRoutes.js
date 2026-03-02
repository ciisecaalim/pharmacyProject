// routes/orderRoutes.js
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

// --- Load controllers (supports CJS and ESM default export) ---
const ctrlModule = require("../controllers/orderController");
const ctrl = ctrlModule && ctrlModule.default ? ctrlModule.default : ctrlModule;

const {
  createOrder,
  getMyOrders,
  listOrders,        // paginated admin list: ?status=&search=&page=&limit=
  getOrderById,
  markOrderPaid,
  updateOrderStatus,
  // Optional debug handler; may not exist in your controller:
  getAllOrders,
} = ctrl || {};

// --- Ensure required handlers exist (do NOT include optional ones here) ---
for (const [name, fn] of Object.entries({
  createOrder,
  getMyOrders,
  listOrders,
  getOrderById,
  markOrderPaid,
  updateOrderStatus,
})) {
  if (typeof fn !== "function") {
    throw new Error(
      `orderRoutes: controller '${name}' is ${typeof fn}. ` +
        `Check controllers/orderController.js exports/imports.`
    );
  }
}

// --- Async wrapper so thrown errors hit your global error middleware ---
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// --- Validate ':id' params are valid Mongo ObjectIds ---
router.param("id", (req, res, next, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid order id" });
  }
  next();
});

// --- Health check ---
router.get("/health", (_req, res) => res.json({ ok: true }));

// --- Create ---
router.post("/", asyncHandler(createOrder));

// --- Lists ---
// Current user's orders (supports ?page=&limit= and/or ?customerId=&email=)
router.get("/my", asyncHandler(getMyOrders));

// Main admin list (paginated + filters)
router.get("/", asyncHandler(listOrders)); // ?status=&search=&page=&limit=

// Optional non-paginated debug list at /all (only if exported)
if (typeof getAllOrders === "function") {
  router.get("/all", asyncHandler(getAllOrders));
}

// --- Read single ---
router.get("/:id", asyncHandler(getOrderById));

// --- Actions ---
router.post("/:id/pay", asyncHandler(markOrderPaid));
router.patch("/:id/status", asyncHandler(updateOrderStatus));

module.exports = router;
