const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const multer = require("multer");

dotenv.config();

const app = express();

/* -------------------------- Middleware -------------------------- */
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: false,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

/* ---------------------------- Static ---------------------------- */
app.use("/uploads/medicines", express.static(path.join(__dirname, "uploads/medicines")));
app.use("/uploads/customers", express.static(path.join(__dirname, "uploads/customers")));

/* ---------------------------- Routes ---------------------------- */
const customerRoutes = require("./routes/customerRoutes");
const medicineRoutes = require("./routes/medicineRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reportRoutes = require("./routes/reportRoutes");

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/customers", customerRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reports", reportRoutes);

/* ---------------------- Global Error Handler -------------------- */
app.use((err, req, res, next) => {
  console.error("🔥 Error:", err.message);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err.message === "Only image files are allowed!") {
    return res.status(400).json({ error: err.message });
  }

  res
    .status(err.status || 500)
    .json({ error: err.message || "Something went wrong on the server" });
});

/* ---------------------- DB Connection + Start ------------------- */
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ Missing MONGO_URI in environment");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, { })
  .then(async () => {
    console.log("✅ MongoDB connected");

    // 👇 Run seed admin after DB connection
    // const seedAdmin = require("./utils/seedAdmin");
    // await seedAdmin();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB Error:", err.message);
    process.exit(1);
  });
