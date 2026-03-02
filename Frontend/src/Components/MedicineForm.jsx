import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL;

export default function MedicineForm({ initialData, onSubmit, errors, submitLabel }) {
  const [formData, setFormData] = useState(initialData || {});
  const [preview, setPreview] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    setFormData(initialData || {});
    if (initialData?.image) {
      setPreview(`${API_BASE}/uploads/medicines/${initialData.image}`);
    }
  }, [initialData]);

  // ✅ fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/medicines/categories/all`);
        setCategories(res.data.map((c) => c.name)); // only names
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    if (e.target.type === "file") {
      const file = e.target.files[0];
      setFormData({ ...formData, file });
      setPreview(file ? URL.createObjectURL(file) : preview);
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-sm">
      {/* Name */}
      <div>
        <input
          type="text"
          name="name"
          placeholder="Medicine Name"
          value={formData.name || ""}
          onChange={handleChange}
          className={`w-full px-3 py-2 rounded border ${
            errors?.name ? "border-red-500" : "border-gray-300"
          } focus:ring-1 focus:ring-indigo-400`}
        />
        {errors?.name && <p className="text-xs text-red-500">{errors.name}</p>}
      </div>

      {/* Category */}
      <div>
        <select
          name="category"
          value={formData.category || ""}
          onChange={handleChange}
          className={`w-full px-3 py-2 rounded border ${
            errors?.category ? "border-red-500" : "border-gray-300"
          } focus:ring-1 focus:ring-indigo-400`}
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors?.category && (
          <p className="text-xs text-red-500">{errors.category}</p>
        )}
      </div>

      {/* Price + Qty */}
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          name="price"
          placeholder="Price ($)"
          value={formData.price || ""}
          onChange={handleChange}
          className={`w-full px-3 py-2 rounded border ${
            errors?.price ? "border-red-500" : "border-gray-300"
          } focus:ring-1 focus:ring-indigo-400`}
        />
        <input
          type="number"
          name="quantity"
          placeholder="Qty"
          value={formData.quantity || ""}
          onChange={handleChange}
          className={`w-full px-3 py-2 rounded border ${
            errors?.quantity ? "border-red-500" : "border-gray-300"
          } focus:ring-1 focus:ring-indigo-400`}
        />
      </div>
      {errors?.price && <p className="text-xs text-red-500">{errors.price}</p>}
      {errors?.quantity && (
        <p className="text-xs text-red-500">{errors.quantity}</p>
      )}

      {/* Expiry Date */}
      <div>
        <input
          type="date"
          name="expiryDate"
          value={formData.expiryDate || ""}
          onChange={handleChange}
          className={`w-full px-3 py-2 rounded border ${
            errors?.expiryDate ? "border-red-500" : "border-gray-300"
          } focus:ring-1 focus:ring-indigo-400`}
        />
        {errors?.expiryDate && (
          <p className="text-xs text-red-500">{errors.expiryDate}</p>
        )}
      </div>

      {/* File Upload */}
      <div>
        <input
          type="file"
          name="file"
          onChange={handleChange}
          className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-indigo-400"
        />
        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="mt-2 w-20 h-20 object-cover rounded border"
          />
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="w-full py-2 rounded bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
      >
        {submitLabel}
      </button>
    </form>
  );
}
