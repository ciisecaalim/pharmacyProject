import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import MedicineForm from "../Components/MedicineForm";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function AddMedicine() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  const handleAdd = async (formData) => {
    setErrors({});
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => v && data.append(k, v));

      await axios.post(`${API_BASE}/api/medicines`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("✅ Medicine added");
      navigate("/dashbord/ListMedicines");
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      toast.error(msg);
      setErrors({ general: msg });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow p-5">
        <h2 className="text-xl font-bold mb-4 text-center text-indigo-600">
          ➕ Add Medicine
        </h2>
        <MedicineForm
          initialData={{}}
          onSubmit={handleAdd}
          errors={errors}
          submitLabel="Save"
        />
      </div>
    </div>
  );
}
