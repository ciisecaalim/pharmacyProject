// src/pages/OrderDetails.jsx
import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import { toast } from "react-toastify"; // ✅ Toast notifications
import Header from "../Components/Header";
import Footer from "../Components/Footer";

const API_BASE = import.meta.env.VITE_API_URL;

// ---- Helpers ----
function statusClass(status = "pending") {
  const base =
    "px-3 py-1 text-xs rounded-full font-semibold capitalize shadow-sm";
  switch (status) {
    case "paid":
      return `${base} bg-emerald-100 text-emerald-700`;
    case "shipped":
      return `${base} bg-blue-100 text-blue-700`;
    case "completed":
      return `${base} bg-green-100 text-green-700`;
    case "cancelled":
      return `${base} bg-red-100 text-red-700`;
    default:
      return `${base} bg-amber-100 text-amber-700`; // pending
  }
}
const fmtMoney = (n) => Number(n || 0).toFixed(2);
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString() : "-");

// Order No helpers
const onlyDigits = (v) => (v == null ? "" : String(v).replace(/\D/g, ""));
const pad6 = (n) => String(n).padStart(6, "0");
const numericOrderNo = (order) => {
  const direct = Number(order?.orderNumber);
  if (Number.isFinite(direct)) return direct;
  const fromON = onlyDigits(order?.orderNumber);
  if (fromON) return Number(fromON);
  const fromId = onlyDigits(order?._id || "");
  if (fromId) return Number(fromId.slice(-6));
  return null;
};

// ---- Timeline Steps ----
const steps = ["pending", "paid", "shipped", "completed"];

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const token = localStorage.getItem("token");

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setErr("");
      const res = await fetch(`${API_BASE}/api/orders/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error || `Failed to load order (${res.status})`);
      setOrder(data?.order || null);
    } catch (e) {
      setErr(e.message || "Failed to load order.");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // ---- Pay Now ----
  const handlePayNow = async () => {
    if (!order) return;
    try {
      setPaying(true);
      const res = await fetch(`${API_BASE}/api/orders/${order._id}/pay`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Failed to mark paid");
      setOrder(data.order);
      toast.success("Order marked as paid ✅");
    } catch (e) {
      toast.error(e.message || "Could not complete payment");
    } finally {
      setPaying(false);
    }
  };

  // ---- Cancel Order ----
  const handleCancel = async () => {
    if (!order) return;
    if (!confirm("Cancel this order?")) return;
    try {
      setCancelling(true);
      const res = await fetch(`${API_BASE}/api/orders/${order._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Failed to cancel");
      setOrder(data.order);
      toast.info("Order cancelled ❌");
    } catch (e) {
      toast.error(e.message || "Could not cancel order");
    } finally {
      setCancelling(false);
    }
  };

  // ---- Invoice PDF ----
  const handleDownloadInvoice = () => {
    if (!order) return;
    const doc = new jsPDF();
    const orderNo = numericOrderNo(order) || order._id?.slice(-6);

    // === Header / Branding ===
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Zain Pharmacy", 20, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("123 Main St, Mogadishu, Somalia", 20, 28);
    doc.text("Phone: (555) 123-4567 | Email: info@pharmacy.com", 20, 34);

    // Invoice Title
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 160, 20);

    // === Order Info ===
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Order ID: #${orderNo}`, 20, 50);
    doc.text(`Date: ${fmtDate(order.createdAt)}`, 20, 58);
    doc.text(`Status: ${order.status}`, 20, 66);

    // === Customer Info ===
    if (order.customerSnapshot) {
      doc.setFont("helvetica", "bold");
      doc.text("Bill To:", 20, 80);
      doc.setFont("helvetica", "normal");
      doc.text(`${order.customerSnapshot.name}`, 30, 88);
      doc.text(`${order.customerSnapshot.address}`, 30, 96);
      doc.text(`${order.customerSnapshot.phone}`, 30, 104);
      doc.text(`${order.customerSnapshot.email}`, 30, 112);
    }

    // === Items Table ===
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Item", 20, 130);
    doc.text("Qty", 120, 130);
    doc.text("Price", 145, 130);
    doc.text("Subtotal", 175, 130);
    doc.line(20, 134, 190, 134); // underline header

    // Table Rows
    doc.setFont("helvetica", "normal");
    let y = 144;
    order.items?.forEach((it, i) => {
      doc.text(`${i + 1}. ${it.name}`, 20, y);
      doc.text(`${it.quantity}`, 125, y, { align: "right" });
      doc.text(`$${fmtMoney(it.price)}`, 155, y, { align: "right" });
      doc.text(`$${fmtMoney(it.subtotal)}`, 185, y, { align: "right" });
      y += 8;
    });

    // === Totals ===
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.text("Summary", 20, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.text(
      `Items Total: $${fmtMoney(order?.totals?.itemsTotal)}`,
      185,
      y,
      { align: "right" }
    );
    y += 8;
    doc.text(`Tax: $${fmtMoney(order?.totals?.tax)}`, 185, y, {
      align: "right",
    });
    y += 8;
    doc.text(`Shipping: $${fmtMoney(order?.totals?.shipping)}`, 185, y, {
      align: "right",
    });
    y += 10;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(
      `Grand Total: $${fmtMoney(order?.totals?.grandTotal)}`,
      185,
      y,
      { align: "right" }
    );

    // === Footer Note ===
    y += 20;
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.text("Thank you for your order with Zain Pharmacy!", 20, y);

    doc.save(`invoice-${orderNo}.pdf`);
    toast.success("Invoice downloaded 📄");
  };

  const orderNo = order ? numericOrderNo(order) : null;

  return (
    <>
      <Header />
      <main className="max-w-5xl mx-auto mt-24 px-6 pb-16">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Order Details
          </h1>
          <Link
            to="/my-orders"
            className="text-green-600 font-medium hover:underline"
          >
            ← Back to My Orders
          </Link>
        </div>

        {/* Loading / Error */}
        {loading && (
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 text-center">
            <i className="fas fa-spinner fa-spin text-gray-500 text-xl"></i>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Loading order…
            </p>
          </div>
        )}
        {!loading && err && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg shadow">
            {err}
          </div>
        )}

        {/* Order Content */}
        {!loading && !err && order && (
          <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 py-5 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <i className="fas fa-receipt text-gray-500"></i>
                  Order{" "}
                  <span className="text-gray-500">
                    #{orderNo != null ? pad6(orderNo) : order._id?.slice(-8)}
                  </span>
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Placed: {fmtDate(order.createdAt)}
                </p>
              </div>
              <span className={statusClass(order.status)}>{order.status}</span>
            </div>

            {/* Timeline */}
            <div className="px-6 py-4 bg-gray-100 dark:bg-gray-800 flex justify-between items-center text-sm">
              {steps.map((step, i) => {
                const active =
                  step === order.status || steps.indexOf(order.status) >= i;
                return (
                  <div key={step} className="flex-1 flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        active
                          ? "bg-green-500 text-white"
                          : "bg-gray-300 dark:bg-gray-600 text-gray-700"
                      }`}
                    >
                      {i + 1}
                    </div>
                    {i < steps.length - 1 && (
                      <div
                        className={`flex-1 h-1 ${
                          steps.indexOf(order.status) > i
                            ? "bg-green-500"
                            : "bg-gray-300 dark:bg-gray-600"
                        }`}
                      ></div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Body */}
            <div className="px-6 py-8 grid md:grid-cols-3 gap-10">
              {/* Items */}
              <div className="md:col-span-2">
                <h3 className="font-semibold mb-3 text-gray-800 dark:text-gray-200 flex items-center gap-2">
                  <i className="fas fa-box-open"></i> Order Items
                </h3>
                <ul className="divide-y dark:divide-gray-700 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  {order.items?.map((it) => (
                    <li
                      key={it._id}
                      className="py-4 px-4 flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                    >
                      <div>
                        <p className="font-medium">{it.name}</p>
                        <p className="text-sm text-gray-500">
                          {it.quantity} × ${fmtMoney(it.price)}
                        </p>
                      </div>
                      <span className="font-semibold text-green-600">
                        ${fmtMoney(it.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Summary */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">
                  Order Summary
                </h3>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg border dark:border-gray-700 p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Items Total</span>
                    <span>${fmtMoney(order?.totals?.itemsTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>${fmtMoney(order?.totals?.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span className="text-green-500">Free</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg border-t pt-3">
                    <span>Total</span>
                    <span>${fmtMoney(order?.totals?.grandTotal)}</span>
                  </div>
                </div>

                {order.customerSnapshot && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <i className="fas fa-location-dot"></i> Shipping To
                    </h4>
                    <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <p>{order.customerSnapshot.name}</p>
                      <p>{order.customerSnapshot.address}</p>
                      <p>{order.customerSnapshot.phone}</p>
                      <p className="text-gray-500">
                        {order.customerSnapshot.email}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-6 border-t dark:border-gray-700 flex flex-wrap gap-4">
              {order.status === "pending" && (
                <>
                  <button
                    onClick={handlePayNow}
                    disabled={paying}
                    className={`px-5 py-2.5 rounded-lg text-white font-medium inline-flex items-center gap-2 shadow transition ${
                      paying
                        ? "bg-emerald-400 cursor-wait"
                        : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    <i className="fas fa-credit-card"></i>
                    {paying ? "Processing…" : "Pay Now"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className={`px-5 py-2.5 rounded-lg text-white font-medium inline-flex items-center gap-2 shadow transition ${
                      cancelling
                        ? "bg-red-400 cursor-wait"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    <i className="fas fa-ban"></i>
                    {cancelling ? "Cancelling…" : "Cancel Order"}
                  </button>
                </>
              )}

              <button
                onClick={handleDownloadInvoice}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium inline-flex items-center gap-2 shadow hover:bg-indigo-700 transition"
              >
                <i className="fas fa-file-pdf"></i> Download Invoice
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
