// src/pages/OrderSuccess.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Components/Header";
import Footer from "../Components/Footer";


const API_BASE = import.meta.env.VITE_API_URL;

export default function OrderSuccess() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const id = localStorage.getItem("lastOrderId") || "";
    setOrderId(id);
    if (id) {
      const token = localStorage.getItem("token");
      fetch(`${API_BASE}/api/orders/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => setOrder(d?.order ?? null))
        .catch(() => setOrder(null));
    }
  }, []);

  const fmt = (n) => Number(n || 0).toFixed(2);

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto mt-28 mb-8 px-6">
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-bounce">
              <i className="fas fa-check-circle text-green-500 text-5xl"></i>
            </div>
          </div>

          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Thank you for your purchase! 🎉
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Your order has been placed successfully. We’ll send you updates
            shortly.
          </p>

          {orderId && (
            <p className="mt-3 text-sm text-gray-500">
              Order ID: <span className="font-semibold">{orderId}</span>
            </p>
          )}

          {/* Order Summary */}
          {order && (
            <div className="mt-8 text-left bg-gray-50 dark:bg-gray-900 rounded-xl p-6 shadow-inner">
              <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 mb-4">
                Order Summary
              </h3>
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {order.items?.map((it) => (
                  <li
                    key={it._id}
                    className="flex justify-between py-2 text-gray-700 dark:text-gray-300"
                  >
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span className="font-medium">${fmt(it.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between text-lg font-bold text-gray-900 dark:text-white border-t pt-4">
                <span>Total:</span>
                <span>${fmt(order?.totals?.grandTotal)}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/my-orders"
              className="px-6 py-3 rounded-lg bg-green-500 text-white font-semibold shadow-md hover:bg-green-600 transition"
            >
              View My Orders
            </Link>
            <Link
              to="/"
              className="px-6 py-3 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
