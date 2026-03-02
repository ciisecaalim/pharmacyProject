import { toast } from "react-toastify";

// Get cart
export function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

// Save cart
export function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  window.dispatchEvent(new Event("cartUpdated"));
}

// Add to cart
export function addToCart(item, qty = 1) {
  const cart = getCart();
  const key = item._id || item.id || item.name || item.title;
  const existing = cart.find(
    (c) => (c._id || c.id || c.name || c.title) === key
  );

  if (existing) {
    existing.quantity = (existing.quantity || 1) + qty;
    // toast.info(`${item.name || item.title} quantity updated ✅`);
  } else {
    cart.push({ ...item, quantity: qty });
    // toast.success(`${item.name || item.title} added to cart 🛒`);
  }

  saveCart(cart);
}

// Remove from cart
export function removeFromCart(key) {
  const cart = getCart().filter(
    (c) => (c._id || c.id || c.name || c.title) !== key
  );
  saveCart(cart);
  toast.error("Item removed from cart ❌");
}

// Update quantity
export function updateQuantity(key, qty) {
  const cart = getCart();
  const item = cart.find(
    (c) => (c._id || c.id || c.name || c.title) === key
  );
  if (item) {
    item.quantity = qty > 0 ? qty : 1;
    toast.info(`${item.name || item.title} quantity updated ⚡`);
  }
  saveCart(cart);
}
