import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { saveAuth } from "../utils/auth"; // ✅ use helper

const API_BASE = import.meta.env.VITE_API_URL;

export default function LoginCustomer() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      email: (form.email || "").trim().toLowerCase(),
      password: form.password || "",
    };

    if (!payload.email || !payload.password) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    try {
   

      const res = await axios.post(`${API_BASE}/api/customers/login`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      // ✅ Save using helper
      saveAuth(res.data.token, res.data.customer);

      toast.success(`Welcome back, ${res.data.customer.name}`);

      // redirect
      const role = res.data.customer.role;
      if (role === "admin" || role === "user") {
        navigate("/dashbord");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("❌ Login error:", err.response?.data || err.message);
      const msg =
        err?.response?.data?.error ||
        (err?.response?.status === 400
          ? "Invalid email or password"
          : "Login failed, please try again");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="max-w-md mx-auto mt-28 bg-white shadow p-6 rounded-lg mb-16">
        <h2 className="text-2xl font-bold mb-6">Login</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
}
