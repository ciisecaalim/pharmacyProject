// utils/auth.js

/** Save token + customer object to localStorage */
export function saveAuth(token, customer) {
  if (token) localStorage.setItem("token", token);
  if (customer) localStorage.setItem("customer", JSON.stringify(customer));

  // let Header/Profile react immediately
  window.dispatchEvent(new CustomEvent("profileUpdated"));
}

/** Get token */
export function getToken() {
  return localStorage.getItem("token");
}

/** Get customer object */
export function getCustomer() {
  const raw = localStorage.getItem("customer");
  return raw ? JSON.parse(raw) : null;
}

/** Remove auth info */
export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("customer");

  // notify app
  window.dispatchEvent(new CustomEvent("profileUpdated"));
}
