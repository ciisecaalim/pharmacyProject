import React, { useEffect, useState } from "react";
import { getCart } from "../utils/cart";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Header from "../Components/Header";
import Footer from "../Components/Footer";

const API_BASE = import.meta.env.VITE_API_URL;

function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setCart(getCart() || []);
    const cust = localStorage.getItem("customer");
    if (cust) setCustomer(JSON.parse(cust));
  }, []);

  const total = cart.reduce(
    (s, i) => s + Number(i.price || 0) * Number(i.quantity || 1),
    0
  );

  const handlePlaceOrder = async () => {
    if (!customer) {
      toast.warn("Please log in to checkout.");
      return navigate("/customer/login");
    }
    if (cart.length === 0) return toast.warn("Your cart is empty 🛒");

    try {
      setPlacing(true);

      const cartItems = cart.map((i) => ({
        id: i._id || i.id,
        quantity: Number(i.quantity || 1),
      }));

      const payload = {
        cartItems,
        customer: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
        },
        customerId: customer._id || customer.id,
        tax: 0,
        shipping: 0,
        notes: "",
      };

      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error || `Failed (HTTP ${res.status})`);

      const newId = data?.order?._id || "";
      if (newId) localStorage.setItem("lastOrderId", newId);

      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success("Order placed successfully!");

      navigate("/order-success");
    } catch (err) {
      toast.error(err.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div>
      <Header />

      {/* Progress Header */}
      <div className="bg-gray-100 dark:bg-gray-800 py-4 mt-16 shadow-sm sm:mt-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 text-sm font-medium text-gray-600 dark:text-gray-300">
          <span className="flex items-center gap-2">
            <i className="fas fa-shopping-cart text-green-500"></i> Cart
          </span>
          <span className="flex-1 h-0.5 bg-green-500 mx-3"></span>
          <span className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <i className="fas fa-credit-card"></i> Checkout
          </span>
          <span className="flex-1 h-0.5 bg-gray-300 dark:bg-gray-600 mx-3"></span>
          <span className="flex items-center gap-2">
            <i className="fas fa-check-circle"></i> Success
          </span>
        </div>
      </div>

      {/* Checkout Section */}
      <section className="pt-12 pb-16 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 px-6">
          {/* Left: Customer Info & Summary */}
          <div className="lg:col-span-2 space-y-8">
            {/* Customer Info */}
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <i className="fas fa-user text-green-500"></i> Customer Info
              </h2>
              {customer ? (
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Name:</strong> {customer.name}</li>
                  <li><strong>Email:</strong> {customer.email}</li>
                  <li><strong>Phone:</strong> {customer.phone}</li>
                  <li><strong>Address:</strong> {customer.address}</li>
                </ul>
              ) : (
                <p className="text-red-600">Please log in to checkout.</p>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <i className="fas fa-box text-green-500"></i> Order Items
              </h2>
              {cart.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400">
                  Your cart is empty.
                </p>
              ) : (
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {cart.map((item) => (
                    <li
                      key={item._id || item.id || item.name}
                      className="flex justify-between py-3"
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        $
                        {(
                          Number(item.price || 0) * Number(item.quantity || 1)
                        ).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right: Summary & Place Order */}
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 h-fit sticky top-24">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Order Summary
            </h3>

            <div className="flex justify-between mb-2 text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2 text-gray-600 dark:text-gray-300">
              <span>Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <div className="flex justify-between mb-6 text-lg font-bold text-gray-900 dark:text-white border-t pt-4">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placing || !customer || cart.length === 0}
              className={`w-full py-3 rounded-lg text-white font-semibold transition-all ${
                !customer || cart.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg"
              }`}
            >
              {placing ? (
                <i className="fas fa-spinner fa-spin mr-2"></i>
              ) : (
                <i className="fas fa-check mr-2"></i>
              )}
              {placing ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default CheckoutPage;
