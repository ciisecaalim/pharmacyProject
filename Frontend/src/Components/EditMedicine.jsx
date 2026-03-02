import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
    expiryDate: "",
    file: null,
  });
  const [preview, setPreview] = useState(null);

  // Fetch existing medicine
  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/medicines/${id}`);
        const m = res.data;
        setFormData({
          name: m.name,
          category: m.category,
          price: m.price,
          quantity: m.quantity,
          expiryDate: m.expiryDate?.split("T")[0] || "", // ensure safe split
          file: null,
        });
        setPreview(m.image ? `${API_BASE}/uploads/medicines/${m.image}` : null);
      } catch {
        toast.error("❌ Failed to load medicine");
        navigate("/dashbord/ListMedicines");
      }
    };
    fetchMedicine();
  }, [id, navigate]);

  // Handle change
  const handleChange = (e) => {
    if (e.target.type === "file") {
      const file = e.target.files[0];
      setFormData({ ...formData, file });
      setPreview(file ? URL.createObjectURL(file) : preview);
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  // Submit update
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => v && data.append(k, v));

      await axios.put(`${API_BASE}/api/medicines/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("✅ Medicine updated");
      navigate("/dashbord/ListMedicines");
    } catch (err) {
      toast.error(err.response?.data?.error || "❌ Update failed");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow p-5">
        <h2 className="text-xl font-bold mb-4 text-center text-purple-600">
          ✏️ Edit Medicine
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          {/* Name */}
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Medicine Name"
            className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
          />

          {/* Category */}
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
          >
            <option value="">Select Category</option>
            <option value="Pain Relief">Pain Relief</option>
            <option value="Antibiotic">Antibiotic</option>
            <option value="Antihistamine">Antihistamine</option>
            <option value="Vitamin">Vitamin</option>
            <option value="Other">Other</option>
          </select>

          {/* Price + Quantity */}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Price ($)"
              className="px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
            />
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="Qty"
              className="px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
            />
          </div>

          {/* Expiry */}
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
          />

          {/* Image Upload */}
          <div>
            <input
              type="file"
              name="file"
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-purple-400"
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
            className="w-full py-2 rounded bg-purple-600 text-white font-semibold hover:bg-purple-700"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
