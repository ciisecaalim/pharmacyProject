const Medicine = require("../models/MedicineModel");

// ✅ Create
const createMedicine = async (req, res) => {
  try {
    const { name, category, price, quantity, expiryDate } = req.body;

    const existing = await Medicine.findOne({ name, category });
    if (existing) {
      return res.status(400).json({ error: "Medicine already exists" });
    }

    const newMedicine = new Medicine({
      name,
      category,
      price,
      quantity,
      expiryDate,
      image: req.file ? req.file.filename : undefined,
    });

    const saved = await newMedicine.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ✅ Read (with filters + pagination)
const getMedicines = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      category = "",
      status = "",
      startDate = "",
      endDate = "",
    } = req.query;

    const query = {};

    if (search) query.name = { $regex: search, $options: "i" };
    if (category) query.category = { $regex: `^${category}$`, $options: "i" }; // case-insensitive
    if (status) query.status = status;
    if (startDate && endDate) {
      query.expiryDate = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const total = await Medicine.countDocuments(query);

    const medicines = await Medicine.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      medicines,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Single
const getMedicine = async (req, res) => {
  try {
    const med = await Medicine.findById(req.params.id);
    if (!med) return res.status(404).json({ error: "Not found" });
    res.json(med);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Update
const updateMedicine = async (req, res) => {
  try {
    const updateData = req.body;
    if (req.file) updateData.image = req.file.filename;

    const updated = await Medicine.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
      context: "query",
    });

    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ✅ Delete
const deleteMedicine = async (req, res) => {
  try {
    const deleted = await Medicine.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Dashboard Stats
const getStats = async (req, res) => {
  try {
    const totalMedicines = await Medicine.countDocuments();
    const outOfStock = await Medicine.countDocuments({ quantity: 0 });

    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    const expiringSoonList = await Medicine.find({
      expiryDate: { $gte: today, $lte: next30Days },
    }).select("name expiryDate category quantity");

    const inventory = await Medicine.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name category quantity");

    res.json({
      totalMedicines,
      outOfStock,
      inventory,
      expiringSoonList,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get all unique categories (with fallback + count)
const getCategories = async (req, res) => {
  try {
    // Distinct categories from DB
    const raw = await Medicine.distinct("category");

    // Normalize helper (Title Case)
    const normalize = (str = "") =>
      str
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());

    // Normalize DB categories
    const dynamic = [...new Set(raw.map(normalize).filter(Boolean))];

    // ✅ Fallback static categories (always included)
    const staticCats = [
      "Pain Relief",
      "Antibiotic",
      "Antihistamine",
      "Vitamin",
      "Other",
    ];

    // Merge static + dynamic
    const merged = [...new Set([...staticCats, ...dynamic])].sort();

    // ✅ Also return count of medicines in each category
    const counts = await Medicine.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = {};
    counts.forEach((c) => {
      countMap[normalize(c._id)] = c.count;
    });

    // Final list: array of objects { name, count }
    const categories = merged.map((c) => ({
      name: c,
      count: countMap[c] || 0,
    }));

    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get one sample medicine per category
const getSampleByCategory = async (req, res) => {
  try {
    const samples = await Medicine.aggregate([
      {
        $group: {
          _id: "$category",
          medicine: { $first: "$$ROOT" }, // pick one item per category
        },
      },
    ]);
    res.json(samples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createMedicine,
  getMedicines,
  getMedicine,
  updateMedicine,
  deleteMedicine,
  getStats,
  getCategories,
  getSampleByCategory,
};
