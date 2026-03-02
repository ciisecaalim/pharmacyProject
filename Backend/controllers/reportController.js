// controllers/reportController.js
const Order = require("../models/Order");
const Medicine = require("../models/MedicineModel"); // adjust if your filename differs

// ---------- helpers ----------
function parseRange(q) {
  // from/to as ISO: 2025-08-01, 2025-08-31
  const now = new Date();
  const startDefault = new Date(now.getFullYear(), now.getMonth(), 1);
  const from = q.from ? new Date(q.from) : startDefault;
  const to = q.to ? new Date(q.to) : now;
  const toEnd = new Date(to);
  toEnd.setHours(23, 59, 59, 999);
  return { from, to: toEnd };
}
const toInt = (v, d = 10) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

// ---------- 1) Sales summary ----------
/**
 * GET /api/reports/sales/summary?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns: { from, to, totalOrders, totalItems, itemsTotal, tax, shipping, grandTotal }
 */
exports.salesSummary = async (req, res) => {
  try {
    const { from, to } = parseRange(req.query);

    const [row] = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                itemsTotal: { $sum: "$totals.itemsTotal" },
                tax: { $sum: "$totals.tax" },
                shipping: { $sum: "$totals.shipping" },
                grandTotal: { $sum: "$totals.grandTotal" },
              },
            },
          ],
          items: [
            { $unwind: "$items" },
            { $group: { _id: null, totalItems: { $sum: "$items.quantity" } } },
          ],
        },
      },
    ]);

    const t = (row?.totals?.[0]) || {};
    const i = (row?.items?.[0]) || {};

    res.json({
      from, to,
      totalOrders: t.totalOrders || 0,
      totalItems: i.totalItems || 0,
      itemsTotal: t.itemsTotal || 0,
      tax: t.tax || 0,
      shipping: t.shipping || 0,
      grandTotal: t.grandTotal || 0,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ---------- 2) Sales by day ----------
/**
 * GET /api/reports/sales/daily?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns: [{ date: '2025-08-01', orders: 5, revenue: 120.5 }]
 */
exports.salesDaily = async (req, res) => {
  try {
    const { from, to } = parseRange(req.query);
    const rows = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: {
            y: { $year: "$createdAt" },
            m: { $month: "$createdAt" },
            d: { $dayOfMonth: "$createdAt" },
          },
          orders: { $sum: 1 },
          revenue: { $sum: "$totals.grandTotal" },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1, "_id.d": 1 } },
      {
        $project: {
          _id: 0,
          date: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: {
                $dateFromParts: { year: "$_id.y", month: "$_id.m", day: "$_id.d" },
              },
            },
          },
          orders: 1,
          revenue: 1,
        },
      },
    ]);

    res.json({ from, to, days: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ---------- 3) Orders by status ----------
/**
 * GET /api/reports/orders/status?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns: [{ status: 'pending', count: 12 }, ...]
 */
exports.ordersByStatus = async (req, res) => {
  try {
    const { from, to } = parseRange(req.query);
    const rows = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, status: "$_id", count: 1 } },
    ]);

    res.json({ from, to, statuses: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ---------- 4) Top products ----------
/**
 * GET /api/reports/products/top?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=10
 * Returns: [{ product, name, qty, revenue }]
 */
exports.productsTop = async (req, res) => {
  try {
    const { from, to } = parseRange(req.query);
    const limit = Math.min(Math.max(toInt(req.query.limit, 10), 1), 100);

    const rows = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: { product: "$items.product", name: "$items.name" },
          qty: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.subtotal" },
        },
      },
      { $sort: { qty: -1, revenue: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          product: "$_id.product",
          name: "$_id.name",
          qty: 1,
          revenue: 1,
        },
      },
    ]);

    res.json({ from, to, limit, products: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ---------- 5) Top customers ----------
/**
 * GET /api/reports/customers/top?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=10
 * Groups by customerSnapshot.email
 * Returns: [{ email, name, orders, spent }]
 */
exports.customersTop = async (req, res) => {
  try {
    const { from, to } = parseRange(req.query);
    const limit = Math.min(Math.max(toInt(req.query.limit, 10), 1), 100);

    const rows = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: { email: "$customerSnapshot.email", name: "$customerSnapshot.name" },
          orders: { $sum: 1 },
          spent: { $sum: "$totals.grandTotal" },
        },
      },
      { $sort: { spent: -1 } },
      { $limit: limit },
      { $project: { _id: 0, email: "$_id.email", name: "$_id.name", orders: 1, spent: 1 } },
    ]);

    res.json({ from, to, limit, customers: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ---------- 6) Low-stock inventory ----------
/**
 * GET /api/reports/inventory/low-stock?threshold=5&limit=100
 * Returns: [{ _id, name, quantity, status, price }]
 */
exports.inventoryLowStock = async (req, res) => {
  try {
    const threshold = toInt(req.query.threshold, 5);
    const limit = Math.min(Math.max(toInt(req.query.limit, 100), 1), 1000);

    const meds = await Medicine.find({ quantity: { $lte: threshold } })
      .sort({ quantity: 1, name: 1 })
      .limit(limit)
      .select("_id name quantity status price");

    res.json({ threshold, count: meds.length, items: meds });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
