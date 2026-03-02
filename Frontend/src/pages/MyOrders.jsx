import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Components/Header";
import Footer from "../Components/Footer";

const API_BASE = import.meta.env.VITE_API_URL;

function statusClass(status = "pending") {
  const base =
    "px-3 py-1 text-xs rounded-full font-medium shadow-md transition";
  switch (status) {
    case "paid":
      return `${base} bg-emerald-100 text-emerald-700 border border-emerald-300`;
    case "shipped":
      return `${base} bg-blue-100 text-blue-700 border border-blue-300`;
    case "completed":
      return `${base} bg-green-100 text-green-700 border border-green-300`;
    case "cancelled":
      return `${base} bg-red-100 text-red-700 border border-red-300`;
    default:
      return `${base} bg-amber-100 text-amber-700 border border-amber-300`; // pending
  }
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 6;

  const customer = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("customer") || "null");
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setErr("");
      try {
        const id = customer?._id || customer?.id;
        const email = customer?.email;
        if (!id && !email) {
          setErr("Please log in to view your orders.");
          setOrders([]);
          setPages(1);
          setTotal(0);
          return;
        }
        const who = id
          ? `customerId=${encodeURIComponent(id)}`
          : `email=${encodeURIComponent(email)}`;
        const token = localStorage.getItem("token");
        const res = await fetch(
          `${API_BASE}/api/orders/my?${who}&page=${page}&limit=${pageSize}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(data?.error || `Failed to load orders (${res.status})`);
        const list = Array.isArray(data?.orders) ? data.orders : [];
        setOrders(list);
        setTotal(
          Number(data?.total || list.length || 0)
        );
        setPages(
          Math.max(
            1,
            Number(
              data?.pages ||
                Math.ceil((data?.total || list.length || 1) / pageSize)
            )
          )
        );
      } catch (e) {
        setErr(e.message || "Failed to load orders.");
        setOrders([]);
        setPages(1);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [customer, page]);

  const fmt = (n) => Number(n || 0).toFixed(2);
  const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : "-");

  const pageButtons = useMemo(() => {
    const max = pages;
    const curr = page;
    const show = new Set([1, max, curr, curr - 1, curr + 1]);
    const ordered = [...show].filter((n) => n >= 1 && n <= max).sort((a, b) => a - b);

    const out = [];
    for (let i = 0; i < ordered.length; i++) {
      const n = ordered[i];
      out.push(n);
      const next = ordered[i + 1];
      if (next && next - n > 1) out.push("ellipsis-" + n);
    }
    return out;
  }, [page, pages]);

  return (
    <>
      <Header />

      <main className="max-w-7xl mx-auto mt-24 px-4 sm:px-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            My Orders
          </h1>
          {!loading && !err && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {(page - 1) * pageSize + 1}–
              {(page - 1) * pageSize + orders.length} of {total}
            </p>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-10 text-center">
            <i className="fas fa-spinner fa-spin text-green-500 text-3xl"></i>
            <p className="mt-3 text-gray-600 dark:text-gray-400 text-lg">
              Fetching your orders…
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && err && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-5 rounded-lg shadow">
            {err}
          </div>
        )}

        {/* Empty */}
        {!loading && !err && total === 0 && (
          <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-12 text-center">
            <i className="fas fa-box-open text-gray-400 text-5xl"></i>
            <p className="text-gray-600 dark:text-gray-400 mt-4 text-lg">
              You have no orders yet.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block px-6 py-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* Orders */}
        {!loading && !err && total > 0 && (
          <div className="grid gap-8">
            {orders.map((o) => (
              <div
                key={o._id}
                className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-2xl transition rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700"
              >
                {/* Header */}
                <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between bg-gray-50 dark:bg-gray-900">
                  <div>
                    <Link
                      to={`/orders/${o._id}`}
                      className="font-semibold text-indigo-600 hover:underline text-lg"
                    >
                      Order #{o._id.slice(-8)}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">
                      Placed: {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <span className={statusClass(o.status)}>{o.status}</span>
                </div>

                {/* Body */}
                <div className="p-6">
                  <div className="space-y-4">
                    {o.items?.slice(0, 3).map((it, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {it.image ? (
                            <img
                              src={`${API_BASE}/uploads/medicines/${it.image}`}
                              alt={it.name}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <i className="fas fa-pills text-gray-400 text-2xl flex items-center justify-center h-full w-full"></i>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {it.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {it.quantity} × ${fmt(it.price)}
                          </p>
                        </div>
                        <span className="font-semibold text-green-600">
                          ${fmt(it.subtotal)}
                        </span>
                      </div>
                    ))}
                    {o.items?.length > 3 && (
                      <p className="text-sm text-gray-500">
                        + {o.items.length - 3} more items
                      </p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6 pt-4 border-t dark:border-gray-700 gap-3">
                    <p className="font-semibold text-lg text-gray-900 dark:text-white">
                      Total: ${fmt(o?.totals?.grandTotal)}
                    </p>
                    <Link
                      to={`/orders/${o._id}`}
                      className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
                    >
                      <i className="fas fa-eye"></i> View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className={`px-4 py-2 rounded-lg ${
                  page === 1 || loading
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-white border border-gray-300 hover:bg-gray-100"
                }`}
              >
                Prev
              </button>

              {pageButtons.map((key) =>
                typeof key === "string" ? (
                  <span key={key} className="px-2 text-gray-500">
                    …
                  </span>
                ) : (
                  <button
                    key={key}
                    onClick={() => setPage(key)}
                    disabled={loading}
                    className={`px-4 py-2 rounded-lg ${
                      key === page
                        ? "bg-green-600 text-white shadow"
                        : "bg-white border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {key}
                  </button>
                )
              )}

              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages || loading}
                className={`px-4 py-2 rounded-lg ${
                  page === pages || loading
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-white border border-gray-300 hover:bg-gray-100"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
