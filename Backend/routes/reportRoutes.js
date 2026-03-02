// routes/reportRoutes.js
const express = require("express");
const router = express.Router();

const ctrl = require("../controllers/reportController");

// Sales
router.get("/sales/summary", ctrl.salesSummary);   // totals
router.get("/sales/daily", ctrl.salesDaily);       // per-day

// Orders
router.get("/orders/status", ctrl.ordersByStatus); // counts by status

// Products & Customers
router.get("/products/top", ctrl.productsTop);     // top selling products
router.get("/customers/top", ctrl.customersTop);   // top spenders

// Inventory
router.get("/inventory/low-stock", ctrl.inventoryLowStock);

module.exports = router;
