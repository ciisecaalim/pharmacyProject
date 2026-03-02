import React from "react";
import { Navigate } from "react-router-dom";

/**
 * Protect routes with role-based access.
 * - Reads token + customer from localStorage
 * - Redirects to login if not logged in
 * - Redirects to home if role not allowed
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem("token");

  let customer = null;
  try {
    customer = JSON.parse(localStorage.getItem("customer")); // ✅ contains role
  } catch (e) {
    customer = null;
  }

  // Not logged in
  if (!token || !customer) {
    return <Navigate to="/customer/login" replace />;
  }

  // Role check
  const role = customer.role || "customer"; // fallback
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
