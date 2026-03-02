import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart } from "../utils/cart";
import { toast } from "react-toastify";
import { getCustomer, getToken, clearAuth } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_URL;

// --- normalize cart
function normalizeAndGroup(raw = []) {
  const map = {};
  for (const it of raw) {
    const key = it.id ?? it._id ?? it.name ?? it.title;
    const qty = Number(it.quantity ?? it.qty ?? 1);
    const price = Number(it.price ?? 0);
    if (!map[key]) {
      map[key] = { ...it, id: key, name: it.name ?? it.title ?? "Unnamed", quantity: 0, price };
    }
    map[key].quantity += qty;
    map[key].price = price;
  }
  return Object.values(map);
}

// --- avatar resolver
function resolveAvatar(customer) {
  const src = customer?.imageUrl ?? customer?.image ?? customer?.avatar ?? "";
  if (!src) {
    const name = encodeURIComponent(customer?.name || "User");
    return `https://ui-avatars.com/api/?name=${name}&background=0D8ABC&color=fff`;
  }
  if (/^https?:\/\//i.test(src)) return src;
  return `${API_BASE}/${src.replace(/^\/+/, "")}`;
}

export default function Header() {
  const [cartCount, setCartCount] = useState(0);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [customer, setCustomer] = useState(null);
  const navigate = useNavigate();

  // cart
  useEffect(() => {
    const updateCart = () => {
      const normalized = normalizeAndGroup(getCart() || []);
      setCart(normalized);
      setCartCount(normalized.reduce((s, it) => s + it.quantity, 0));
    };
    updateCart();
    window.addEventListener("storage", updateCart);
    window.addEventListener("cartUpdated", updateCart);
    return () => {
      window.removeEventListener("storage", updateCart);
      window.removeEventListener("cartUpdated", updateCart);
    };
  }, []);

  // auth
  useEffect(() => {
    const loadCustomer = () => {
      const token = getToken();
      const c = getCustomer();
      if (token && c) {
        setIsLoggedIn(true);
        setCustomer(c);
      } else {
        setIsLoggedIn(false);
        setCustomer(null);
      }
    };
    loadCustomer();
    window.addEventListener("profileUpdated", loadCustomer);
    return () => window.removeEventListener("profileUpdated", loadCustomer);
  }, []);

  // dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const avatarUrl = useMemo(() => resolveAvatar(customer), [customer]);

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    setCustomer(null);
    setProfileMenu(false);
    navigate("/customer/login");
  };

  const handleCheckout = () => {
    if (cart.length === 0) return toast.warn("Your cart is empty 🛒");
    setCartOpen(false);
    navigate("/checkout");
  };

  return (
    <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md fixed top-0 left-0 w-full z-50 shadow-md transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-green-500 p-2 rounded-full text-white shadow-md transform group-hover:rotate-12 transition">
            <i className="fas fa-pills text-xl"></i>
          </div>
          <span className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Zain <span className="text-green-500">Pharmacy</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-8 font-medium">
          {[
            { to: "/", label: "Home" },
            { to: "/services", label: "Services" },
            { to: "/products", label: "Medicine" },
            { to: "/about", label: "About" },
            { to: "/contact", label: "Contact" },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative text-gray-700 dark:text-gray-200 hover:text-green-500 transition group"
            >
              {item.label}
              <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-green-500 transition-all group-hover:w-full"></span>
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center space-x-5">
          {/* Dark mode */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-gray-700 dark:text-gray-200 hover:text-green-500 transition"
          >
            {darkMode ? (
              <i className="fas fa-sun text-xl animate-spin-slow"></i>
            ) : (
              <i className="fas fa-moon text-xl"></i>
            )}
          </button>

          {/* Cart */}
          <div className="relative">
            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative text-gray-700 dark:text-gray-200 hover:text-green-500 transition"
            >
              <i className="fas fa-shopping-cart text-xl"></i>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {cartOpen && (
              <div className="absolute -right-28 mt-10 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-4 animate-fade-in">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3">Shopping Cart</h4>
                {cart.length === 0 ? (
                  <p className="text-sm text-gray-600 dark:text-gray-300">Your cart is empty.</p>
                ) : (
                  <>
                    <div className="space-y-3 max-h-56 overflow-y-auto pr-2">
                      {cart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                            <p className="text-gray-600 dark:text-gray-300">
                              {item.quantity} × ${item.price.toFixed(2)}
                            </p>
                          </div>
                          <p className="font-bold text-green-600">
                            ${(item.quantity * item.price).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 border-t pt-3">
                      <div className="flex justify-between font-semibold text-gray-900 dark:text-white">
                        <span>Total:</span>
                        <span>
                          ${cart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Link
                          to="/cart"
                          onClick={() => setCartOpen(false)}
                          className="flex-1 text-center py-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                        >
                          View Cart
                        </Link>
                        <button
                          onClick={handleCheckout}
                          disabled={cart.length === 0}
                          className={`flex-1 text-center py-2 rounded-lg text-white transition ${
                            cart.length === 0
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-green-500 hover:bg-green-600"
                          }`}
                        >
                          Checkout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Auth (Desktop) */}
          {!isLoggedIn ? (
            <div className="hidden md:flex items-center space-x-3">
              <Link
                to="/customer/login"
                className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition"
              >
                Login
              </Link>
              <Link
                to="/customer/register"
                className="px-4 py-2 rounded-lg border border-green-500 text-green-500 hover:bg-green-50 dark:hover:bg-gray-800 transition"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="flex items-center space-x-2 text-gray-700 dark:text-gray-200 hover:text-green-500"
              >
                <img
                  src={avatarUrl}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                />
                <span className="hidden md:inline">{customer?.name || "Profile"}</span>
                <i className="fas fa-chevron-down text-sm"></i>
              </button>

              {profileMenu && (
                <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl shadow-xl py-3 animate-fade-in">
                  <div className="px-4 pb-3 flex items-center gap-3 border-b dark:border-gray-700">
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{customer?.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {customer?.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/my-orders"
                    className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    My Orders
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden text-gray-700 dark:text-gray-200 hover:text-green-500 transition"
          >
            <i className="fas fa-bars text-2xl"></i>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden bg-white dark:bg-gray-900 shadow-lg py-4 px-6 animate-fade-in">
          <nav className="flex flex-col space-y-4">
            <Link to="/" onClick={() => setMobileMenu(false)}>Home</Link>
            <Link to="/services" onClick={() => setMobileMenu(false)}>Services</Link>
            <Link to="/products" onClick={() => setMobileMenu(false)}>Medicine</Link>
            <Link to="/about" onClick={() => setMobileMenu(false)}>About</Link>
            <Link to="/contact" onClick={() => setMobileMenu(false)}>Contact</Link>

            {/* ✅ Auth in Mobile */}
            {!isLoggedIn ? (
              <>
                <Link
                  to="/customer/login"
                  onClick={() => setMobileMenu(false)}
                  className="px-4 py-2 rounded-lg bg-green-500 text-white text-center hover:bg-green-600 transition"
                >
                  Login
                </Link>
                <Link
                  to="/customer/register"
                  onClick={() => setMobileMenu(false)}
                  className="px-4 py-2 rounded-lg border border-green-500 text-green-500 text-center hover:bg-green-50 dark:hover:bg-gray-800 transition"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenu(false)}
                  className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-center hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  Profile
                </Link>
                <Link
                  to="/my-orders"
                  onClick={() => setMobileMenu(false)}
                  className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-center hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  My Orders
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenu(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-red-500 text-white text-center hover:bg-red-600 transition"
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
