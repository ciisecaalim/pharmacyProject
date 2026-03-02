const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Pain Relief", "Antibiotic", "Antihistamine", "Vitamin", "Other"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    expiryDate: {
      type: Date,
      required: [true, "Expiry date is required"],
      validate: {
        validator: (v) => v > new Date(),
        message: "Expiry date must be a future date",
      },
    },
    image: { type: String },
    status: {
      type: String,
      enum: ["Available", "Out of Stock", "Expired"],
      default: "Available",
    },
  },
  { timestamps: true }
);

// ✅ Prevent duplicate name+category
medicineSchema.index({ name: 1, category: 1 }, { unique: true });

// ✅ Pre-save hook
medicineSchema.pre("save", function (next) {
  if (this.expiryDate < new Date()) {
    this.status = "Expired";
  } else if (this.quantity <= 0) {
    this.status = "Out of Stock";
  } else {
    this.status = "Available";
  }
  next();
});

// ✅ Pre-update hook
medicineSchema.pre(["findOneAndUpdate", "updateOne"], function (next) {
  const update = this.getUpdate();
  if (!update) return next();

  if (!update.$set) update.$set = {};

  const qty = update.$set.quantity ?? update.quantity;
  const expiry = update.$set.expiryDate ?? update.expiryDate;

  // Priority: Expired > Out of Stock > Available
  if (expiry && new Date(expiry) < new Date()) {
    update.$set.status = "Expired";
  } else if (qty !== undefined && qty <= 0) {
    update.$set.status = "Out of Stock";
  } else if (qty !== undefined && qty > 0) {
    update.$set.status = "Available";
  }

  next();
});

module.exports = mongoose.model("Medicine", medicineSchema);
