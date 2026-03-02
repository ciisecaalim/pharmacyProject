// controllers/orderController.js
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Medicine = require("../models/MedicineModel");

// POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { cartItems = [], customer, customerId, tax = 0, shipping = 0, notes } = req.body;
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const items = [];
    let itemsTotal = 0;

    for (const it of cartItems) {
      const productId = it._id || it.id || it.product;
      const qty = Math.max(1, Number(it.quantity || 1));
      if (!productId) return res.status(400).json({ error: "Invalid cart item: missing product id" });

      const product = await Medicine.findById(productId);
      if (!product) return res.status(404).json({ error: "Product not found" });

      const stock = Number(product.quantity || 0);
      if (stock < qty) {
        return res
          .status(400)
          .json({ error: `Not enough stock for ${product.name || product.title}` });
      }

      const price = Number(product.price ?? it.price ?? 0) || 0;
      const name = product.name || product.title || it.name || "Unnamed";
      const subtotal = price * qty;

      items.push({ product: product._id, name, price, quantity: qty, subtotal });
      itemsTotal += subtotal;
    }

    const totals = {
      itemsTotal,
      tax: Number(tax || 0) || 0,
      shipping: Number(shipping || 0) || 0,
      grandTotal: itemsTotal + (Number(tax || 0) || 0) + (Number(shipping || 0) || 0),
    };

    const order = await Order.create({
      customer: customerId || undefined,
      customerSnapshot: customer || undefined,
      items,
      totals,
      status: "pending",
      notes,
    });

    // decrement stock (and mark out of stock when 0)
    for (const it of items) {
      const doc = await Medicine.findById(it.product);
      if (!doc) continue;
      const newQty = Math.max(0, (Number(doc.quantity) || 0) - it.quantity);
      const update = { $set: { quantity: newQty, status: newQty > 0 ? "Available" : "Out of stock" } };
      await Medicine.findByIdAndUpdate(it.product, update);
    }

    return res.status(201).json({ message: "Order created", order });
  } catch (err) {
    console.error("createOrder error:", err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/orders (admin)  supports ?status=&search=&page=&limit=
exports.listOrders = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page ?? "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit ?? "10", 10), 1), 100);
    const status = (req.query.status || "").trim().toLowerCase();
    const search = (req.query.search || "").trim();

    const q = {};
    if (status && status !== "all") q.status = status;

    if (search) {
      const or = [
        { "customerSnapshot.name": new RegExp(search, "i") },
        { "customerSnapshot.email": new RegExp(search, "i") },
      ];
      if (mongoose.Types.ObjectId.isValid(search)) {
        or.push({ _id: new mongoose.Types.ObjectId(search) });
      }
      q.$or = or;
    }

    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(q),
    ]);

    return res.json({
      orders,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/orders/my?customerId=... OR ?email=...&page=&limit=
exports.getMyOrders = async (req, res) => {
  try {
    const { customerId, email, page = 1, limit = 10 } = req.query;

    const q = {};
    if (customerId) q.customer = customerId;
    if (email) q["customerSnapshot.email"] = email;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(q).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Order.countDocuments(q),
    ]);

    return res.json({
      orders,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/orders/:id/pay
exports.markOrderPaid = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status: "paid" } },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json({ order });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// PATCH /api/orders/:id/status  (body: { status })
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "paid", "shipped", "completed", "cancelled"];
    if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.status = status;
    await order.save();
    res.json({ order });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
