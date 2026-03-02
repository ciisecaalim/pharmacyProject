import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { toast } from "react-toastify";
import {
  getCustomer,
  saveAuth,
  clearAuth,
  getToken,
} from "../utils/auth"; // ✅ auth helpers

const API_BASE = import.meta.env.VITE_API_URL;

export default function Profile() {
  const [customer, setCustomer] = useState(null);

  // profile fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // image
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  const navigate = useNavigate();

  // load profile
  useEffect(() => {
    const obj = getCustomer();
    if (!obj || !getToken()) {
      navigate("/customer/login");
      return;
    }
    setCustomer(obj);
    setName(obj.name || "");
    setEmail(obj.email || "");
    setPhone(obj.phone || "");
    setAddress(obj.address || "");
    const src = obj.imageUrl || obj.image || obj.avatar || "";
    setPreview(
      src
        ? /^https?:\/\//i.test(src)
          ? src
          : `${API_BASE}/${src.replace(/^\/+/, "")}`
        : ""
    );
  }, [navigate]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required");
    if (!email.trim()) return toast.error("Email is required");
    if (!phone.trim()) return toast.error("Phone is required");

    try {
      setSaving(true);
      const form = new FormData();
      form.append("name", name.trim());
      form.append("email", email.trim());
      form.append("phone", phone.trim());
      form.append("address", address.trim());
      if (imageFile) form.append("image", imageFile);

      const res = await api.patch("/api/customers/me", form);

      // ✅ update auth storage
      saveAuth(getToken(), res.data.customer);

      const returned = res.data.customer?.image;
      if (returned && !/^https?:\/\//i.test(returned)) {
        setPreview(`${API_BASE}/${returned.replace(/^\/+/, "")}`);
      }

      toast.success("Profile updated!");
    } catch (err) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.error || "Update failed";
      if (status === 401) {
        clearAuth();
        navigate("/customer/login");
        return;
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newConfirm, setNewConfirm] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword)
      return toast.error("Please fill all password fields");
    if (newPassword.length < 6)
      return toast.error("New password must be at least 6 characters");
    if (newPassword !== newConfirm)
      return toast.error("New passwords do not match");

    try {
      setChangingPwd(true);
      await api.post("/api/customers/me/change-password", {
        currentPassword,
        newPassword,
      });

      // ✅ force re-login
      clearAuth();
      toast.success("Password updated. Please log in again.");
      setCurrentPassword("");
      setNewPassword("");
      setNewConfirm("");
      navigate("/customer/login");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Could not change password");
    } finally {
      setChangingPwd(false);
    }
  };

  if (!customer) return <div className="mt-24 text-center">Loading...</div>;

  return (
    <>
      <Header />
      <div className="max-w-2xl mx-auto mt-28 bg-white dark:bg-gray-900 shadow p-6 rounded-lg space-y-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Edit Profile
        </h2>

        {/* PROFILE FORM */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={
                preview ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  name || "User"
                )}&background=0D8ABC&color=fff`
              }
              alt="Avatar"
              className="w-16 h-16 rounded-full object-cover border"
            />
            <input type="file" accept="image/*" onChange={handleImage} />
          </div>

          <div>
            <label className="block text-sm mb-1">Name</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full border rounded px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Phone</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Address</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        {/* CHANGE PASSWORD */}
        <div className="border-t pt-6">
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Current Password</label>
              <input
                type="password"
                className="w-full border rounded px-3 py-2"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm mb-1">New Password</label>
              <input
                type="password"
                className="w-full border rounded px-3 py-2"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Confirm New Password</label>
              <input
                type="password"
                className="w-full border rounded px-3 py-2"
                value={newConfirm}
                onChange={(e) => setNewConfirm(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button
              type="submit"
              disabled={changingPwd}
              className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700"
            >
              {changingPwd ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}
