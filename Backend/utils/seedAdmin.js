const Customer = require("../models/CustomerModel");

async function seedAdmin() {
  try {
    // Check if an admin already exists
    const adminExists = await Customer.findOne({ role: "admin" });
    if (adminExists) {
      console.log("✅ Admin already exists:", adminExists.email);
      return;
    }

    // Always pass plain password (not hashed)
    const admin = new Customer({
      name: process.env.ADMIN_NAME || "Super Admin",
      email: (process.env.ADMIN_EMAIL || "admin@pharmacy.com").toLowerCase(),
      phone: process.env.ADMIN_PHONE || "1234567890",
      address: process.env.ADMIN_ADDRESS || "HQ",
      password: process.env.ADMIN_PASSWORD || "admin123", // 👈 plain password only
      role: "admin",
    });

    await admin.save(); // pre-save hook will hash it
    console.log("🎉 Default admin created:", admin.email);
  } catch (err) {
    console.error("❌ Error seeding admin:", err.message);
  }
}

module.exports = seedAdmin;
