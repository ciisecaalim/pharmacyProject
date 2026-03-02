import React, { useEffect, useState } from "react";
import { getCart, removeFromCart, updateQuantity } from "../utils/cart";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../Components/Footer";
import Header from "../Components/Header";

const API_BASE = import.meta.env.VITE_API_URL; // ✅ use env

function CartPage() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  const loadCart = () => setCart(getCart());

  useEffect(() => {
    loadCart();
    window.addEventListener("cartUpdated", loadCart);
    return () => window.removeEventListener("cartUpdated", loadCart);
  }, []);

  const handleRemove = (id) => {
    removeFromCart(id);
    loadCart();
  };

  const handleQtyChange = (id, qty) => {
    if (qty < 1) return;
    updateQuantity(id, qty);
    loadCart();
  };

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <>
      <Header />
      <section className="pt-24 pb-16 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <i className="fas fa-shopping-cart text-green-500"></i> Shopping Cart
            </h2>

            {cart.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-300 text-lg">
                Your cart is empty.{" "}
                <Link to="/products" className="text-green-500 hover:underline">
                  Shop now
                </Link>.
              </p>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => {
                  const key = item._id || item.id || item.name;
                  return (
                    <div
                      key={key}
                      className="flex flex-col sm:flex-row items-center justify-between border-b pb-4"
                    >
                      {/* Product Info */}
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                          {item.image ? (
                            <img
                              src={`${API_BASE}/uploads/medicines/${item.image}`} // ✅ dynamic base URL
                              alt={item.name}
                              className="object-cover h-full w-full"
                            />
                          ) : (
                            <i className="fas fa-pills text-3xl text-gray-400"></i>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {item.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            ${item.price.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Quantity + Actions */}
                      <div className="flex items-center gap-4 mt-4 sm:mt-0">
                        <div className="flex items-center gap-2 border rounded-lg px-2 py-1 bg-gray-50 dark:bg-gray-700">
                          <button
                            onClick={() => handleQtyChange(key, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="px-2 text-lg text-gray-600 dark:text-gray-300 hover:text-green-500 disabled:opacity-40"
                          >
                            <i className="fas fa-minus"></i>
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleQtyChange(key, Number(e.target.value))}
                            className="w-12 text-center border-none bg-transparent text-gray-900 dark:text-white focus:ring-0"
                          />
                          <button
                            onClick={() => handleQtyChange(key, item.quantity + 1)}
                            className="px-2 text-lg text-gray-600 dark:text-gray-300 hover:text-green-500"
                          >
                            <i className="fas fa-plus"></i>
                          </button>
                        </div>
                        <p className="font-semibold text-green-600 w-20 text-right">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <button
                          onClick={() => handleRemove(key)}
                          className="text-red-500 hover:text-red-600"
                          title="Remove item"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 h-fit sticky top-24">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h3>
            <div className="flex justify-between text-gray-700 dark:text-gray-300 mb-2">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300 mb-4">
              <span>Shipping</span>
              <span className="text-green-500">Free</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-gray-900 dark:text-white border-t pt-4">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              onClick={() => navigate("/checkout")}
              disabled={cart.length === 0}
              className={`w-full mt-6 py-3 rounded-lg text-white font-medium transition ${
                cart.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-500 hover:bg-green-600 shadow-md"
              }`}
            >
              Proceed to Checkout
            </button>
            <Link
              to="/products"
              className="block text-center mt-4 text-sm text-green-500 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export default CartPage;
