import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("customer");
      window.dispatchEvent(new CustomEvent("auth:logout"));
      // window.location.assign("/customer/login"); // optional hard redirect
    }
    return Promise.reject(err);
  }
);

export default api;

export const authApi = {
  login: (email, password) =>
    api.post("/api/customers/login", { email: email.trim().toLowerCase(), password }),
  register: (data) => api.post("/api/customers/register", data),
  meUpdate: (formData) => api.patch("/api/customers/me", formData),
  changePassword: (currentPassword, newPassword) =>
    api.post("/api/customers/me/change-password", { currentPassword, newPassword }),
};
