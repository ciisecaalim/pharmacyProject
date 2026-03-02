const path = require("path");
const jwt = require("jsonwebtoken");
const Customer = require("../models/CustomerModel");

// 🔑 Sign JWT with role
const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET , {
    expiresIn: "3hr",
  });

// Normalize uploaded image path
const normalizeImagePath = (file) =>
  file ? path.join("uploads/customers", file.filename).replace(/\\/g, "/") : undefined;

/* ==========================================================
   Register
   ========================================================== */
const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, password, role } = req.body;
    console.log("📥 Register attempt for:", email, "with role:", role);

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "All required fields must be provided" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const exists = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    const image = normalizeImagePath(req.file);

    // ✅ Only allow valid roles, default to "customer"
    const validRoles = ["customer", "user", "admin"];
    const finalRole = validRoles.includes(role) ? role : "customer";

    const customer = new Customer({
      name,
      email: email.toLowerCase().trim(),
      phone,
      address,
      password,
      image,
      role: finalRole,
    });

    const saved = await customer.save();
    const token = signToken(saved._id, saved.role);

    res.status(201).json({
      message: "Customer registered successfully",
      token,
      customer: {
        id: saved._id,
        name: saved.name,
        email: saved.email,
        phone: saved.phone,
        address: saved.address,
        image: saved.image,
        role: saved.role,
      },
    });
  } catch (err) {
    console.error("❌ Register error:", err.message);
    res.status(400).json({ error: err.message });
  }
};

/* ==========================================================
   Login
   ========================================================== */
const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("📥 Login attempt for:", email);

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!customer) {
      console.warn("❌ No account found with email:", email);
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const ok = await customer.comparePassword(password);
    if (!ok) {
      console.warn("❌ Wrong password for email:", email);
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = signToken(customer._id, customer.role);
    console.log("✅ Login success:", email, "role:", customer.role);

    res.json({
      message: "Login successful",
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        image: customer.image,
        role: customer.role,
      },
    });
  } catch (err) {
    console.error("🔥 Login error:", err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ==========================================================
   Update self
   ========================================================== */
const updateMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const current = await Customer.findById(userId).select("+password");
    if (!current) return res.status(404).json({ error: "Customer not found" });

    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.email) updates.email = req.body.email.toLowerCase();
    if (req.body.phone) updates.phone = req.body.phone;
    if (req.body.address) updates.address = req.body.address;

    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      updates.password = req.body.password;
    }

    const img = normalizeImagePath(req.file);
    if (img) updates.image = img;

    Object.assign(current, updates);
    await current.save();

    res.json({
      message: "Profile updated",
      customer: {
        id: current._id,
        name: current.name,
        email: current.email,
        phone: current.phone,
        address: current.address,
        image: current.image,
        role: current.role,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/* ==========================================================
   Change password
   ========================================================== */
const changeMyPassword = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Both currentPassword and newPassword are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters" });
    }

    const customer = await Customer.findById(userId).select("+password");
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const ok = await customer.comparePassword(currentPassword);
    if (!ok) return res.status(400).json({ error: "Current password is incorrect" });

    customer.password = newPassword;
    await customer.save();

    const token = signToken(customer._id, customer.role);
    res.json({
      message: "Password updated",
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        image: customer.image,
        role: customer.role,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/* ==========================================================
   List customers
   ========================================================== */
const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().select("-password");
    res.json({ customers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ==========================================================
   Get one
   ========================================================== */
const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).select("-password");
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ==========================================================
   Stats
   ========================================================== */
const getCustomerStats = async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments();
    res.json({ totalCustomers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ==========================================================
   Delete
   ========================================================== */
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json({ message: "Customer deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ==========================================================
   Admin: create staff/admin
   ========================================================== */
const createUserByAdmin = async (req, res) => {
  try {
    const { name, email, phone, address, password, role } = req.body;
    console.log("👑 Admin creating user:", email, "with role:", role);

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ error: "Role must be 'user' or 'admin'" });
    }

    const exists = await Customer.findOne({ email: (email || "").toLowerCase().trim() });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    const user = new Customer({
      name,
      email: email.toLowerCase().trim(),
      phone,
      address,
      password,
      role,
    });

    const saved = await user.save();

    res.status(201).json({
      message: "User created successfully",
      customer: {
        id: saved._id,
        name: saved.name,
        email: saved.email,
        phone: saved.phone,
        address: saved.address,
        role: saved.role,
      },
    });
  } catch (err) {
    console.error("❌ Admin create user error:", err.message);
    res.status(400).json({ error: err.message });
  }
};

/* ==========================================================
   Admin: update role
   ========================================================== */
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["customer", "user", "admin"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const updated = await Customer.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    if (!updated) return res.status(404).json({ error: "User not found" });

    res.json({ message: "Role updated", customer: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  registerCustomer,
  loginCustomer,
  updateMe,
  changeMyPassword,
  getCustomers,
  getCustomerById,
  getCustomerStats,
  deleteCustomer,
  createUserByAdmin,
  updateUserRole,
};
