import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const API_BASE = import.meta.env.VITE_API_URL;


/* ---------------- helpers ---------------- */
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const itemsCountOf = (o) =>
  Array.isArray(o?.items) ? o.items.reduce((s, it) => s + num(it?.quantity), 0) : 0;
const totalOf = (o) => {
  const gt = Number(o?.totals?.grandTotal);
  if (Number.isFinite(gt)) return gt;
  const itemsSum = (o?.items || []).reduce((s, it) => {
    const sub = Number(it?.subtotal);
    return s + (Number.isFinite(sub) ? sub : num(it?.price) * num(it?.quantity));
  }, 0);
  const tax = num(o?.totals?.tax);
  const shipping = num(o?.totals?.shipping);
  return itemsSum + tax + shipping;
};
const money = (n) =>
  Number(n || 0).toLocaleString(undefined, { style: "currency", currency: "USD" });
const dt = (v) => (v ? new Date(v).toLocaleString() : "—");
const getAuthHeaders = () => {
  const raw =
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("customer") ||
    localStorage.getItem("costumer");
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw);
    const token = obj?.token || obj?.accessToken || raw;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return { Authorization: `Bearer ${raw}` };
  }
};
const digits = (v) => (v == null ? "" : String(v).replace(/\D/g, ""));
const pad6 = (n) => String(n).padStart(6, "0");
const orderNoOf = (o, rowIndex, page, limit) => {
  const n = Number(o?.orderNumber);
  if (Number.isFinite(n)) return n;
  const d = digits(o?.orderNumber);
  if (d) return Number(d);
  return (page - 1) * limit + rowIndex + 1;
};

/* ---------------- styles ---------------- */
const STATUS_COLORS = {
  pending:
    "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/25 dark:text-amber-300 dark:ring-amber-800",
  paid:
    "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/25 dark:text-emerald-300 dark:ring-emerald-800",
  shipped:
    "bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-900/25 dark:text-sky-300 dark:ring-sky-800",
  completed:
    "bg-teal-50 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-900/25 dark:text-teal-300 dark:ring-teal-800",
  cancelled:
    "bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-900/25 dark:text-rose-300 dark:ring-rose-800",
};

/* ---------------- small UI bits ---------------- */
function Badge({ status }) {
  const cls =
    STATUS_COLORS[status] ||
    "bg-gray-100 text-gray-700 ring-1 ring-gray-200 dark:bg-white/10 dark:text-gray-300 dark:ring-white/10";
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current/70" />
      {status}
    </span>
  );
}

function StatusSelect({ value, onChange, disabled }) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60
                 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
    >
      <option value="pending">pending</option>
      <option value="paid">paid</option>
      <option value="shipped">shipped</option>
      <option value="completed">completed</option>
      <option value="cancelled">cancelled</option>
    </select>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-4">
          <span className="inline-block h-4 w-full max-w-[10rem] rounded bg-gray-200 dark:bg-gray-700" />
        </td>
      ))}
    </tr>
  );
}

/* ---------------- CSV export ---------------- */
const csvEscape = (v) => {
  if (v == null) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCSV = (rows, cols) => {
  const header = cols.map((c) => csvEscape(c.label)).join(",");
  const body = rows
    .map((r) => cols.map((c) => csvEscape(typeof c.value === "function" ? c.value(r) : r[c.key])).join(","))
    .join("\n");
  return `${header}\n${body}`;
};
const download = (name, content) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/* ===================================================== */

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  // debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // fetch
  useEffect(() => {
    let cancel;
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit, status, search };
        const { data } = await axios.get(`${API_BASE}/api/orders`, {
          params,
          headers: getAuthHeaders(),
          cancelToken: new axios.CancelToken((c) => (cancel = c)),
        });

        const list = Array.isArray(data?.orders) ? data.orders : Array.isArray(data) ? data : [];
        setOrders(list);

        const nextTotal = Number(data?.total);
        const nextPages = Number(data?.pages);
        setTotal(Number.isFinite(nextTotal) ? nextTotal : list.length);
        setPages(
          Number.isFinite(nextPages)
            ? Math.max(1, nextPages)
            : Math.max(1, Math.ceil((Number.isFinite(nextTotal) ? nextTotal : list.length) / limit))
        );
      } catch (e) {
        if (!axios.isCancel(e)) setError(e?.response?.data?.error || e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => cancel?.();
  }, [page, limit, status, search, refreshTick]);

  const from = useMemo(() => (total === 0 ? 0 : (page - 1) * limit + 1), [page, limit, total]);
  const to = useMemo(() => Math.min(page * limit, total), [page, limit, total]);

  // actions
  const patchRow = (id, patch) =>
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, ...patch } : o)));

  const handleMarkPaid = async (order) => {
    try {
      patchRow(order._id, { __busy: true });
      const { data } = await axios.post(
        `${API_BASE}/api/orders/${order._id}/pay`,
        {},
        { headers: getAuthHeaders() }
      );
      patchRow(order._id, { ...data.order, __busy: false });
      toast.success("Order marked as paid");
    } catch (e) {
      patchRow(order._id, { __busy: false });
      toast.error(e?.response?.data?.error || e.message || "Failed to mark as paid");
    }
  };

  const handleChangeStatus = async (order, next) => {
    if (order.status === next) return;
    try {
      patchRow(order._id, { status: next, __busy: true }); // optimistic
      const { data } = await axios.patch(
        `${API_BASE}/api/orders/${order._id}/status`,
        { status: next },
        { headers: getAuthHeaders() }
      );
      patchRow(order._id, { ...data.order, __busy: false });
      toast.success(`Status updated to ${next}`);
    } catch (e) {
      patchRow(order._id, { __busy: false });
      toast.error(e?.response?.data?.error || e.message || "Failed to update status");
    }
  };

  const exportCSV = () => {
    if (!orders.length) return toast.info("Nothing to export");
    const cols = [
      { key: "orderNumber", label: "Order #", value: (o, i) => pad6(orderNoOf(o, i, page, limit)) },
      { key: "customer", label: "Customer", value: (o) => o?.customerSnapshot?.name || o?.customer?.name || "" },
      { key: "email", label: "Email", value: (o) => o?.customerSnapshot?.email || o?.customer?.email || "" },
      { key: "items", label: "Items", value: (o) => itemsCountOf(o) },
      { key: "total", label: "Total", value: (o) => totalOf(o) },
      { key: "status", label: "Status", value: (o) => o?.status || "" },
      { key: "createdAt", label: "Placed", value: (o) => (o?.createdAt ? new Date(o.createdAt).toISOString() : "") },
    ];
    download(`orders_page_${page}.csv`, toCSV(orders, cols));
  };

  const pageButtons = useMemo(() => {
    const arr = [];
    const cur = page;
    const max = pages;
    const start = Math.max(1, cur - 1);
    const end = Math.min(max, cur + 1);
    if (start > 1) arr.push(1);
    if (start > 2) arr.push("…");
    for (let p = start; p <= end; p++) arr.push(p);
    if (end < max - 1) arr.push("…");
    if (end < max) arr.push(max);
    return arr;
  }, [page, pages]);

  /* ---------------- render ---------------- */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 sm:ml-10 mt-16 sm:mt-0 -ml-2">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <i className="fas fa-clipboard-list" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Orders
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {from}-{to} of {total} orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRefreshTick((t) => t + 1)}
              disabled={loading}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-white ${
                loading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
              } shadow`}
              title="Refresh"
            >
              <i className={`fas ${loading ? "fa-spinner fa-spin" : "fa-rotate"}`} />
              Refresh
            </button>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-gray-700 dark:text-gray-200"
              title="Export CSV"
            >
              <i className="fas fa-download" />
              Export
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl p-4">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            {/* left: search + status chips */}
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <div className="relative w-full md:w-80">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by order #, name, email…"
                  className="w-full rounded-xl bg-white/90 dark:bg-white/5 pl-9 pr-10 py-2 ring-1 ring-gray-200/60 dark:ring-white/10 outline-none"
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    title="Clear"
                  >
                    <i className="fas fa-times" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {["all", "pending", "paid", "shipped", "completed", "cancelled"].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStatus(s);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm transition ${
                      status === s
                        ? "bg-indigo-600 text-white shadow"
                        : "ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/70 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10"
                    }`}
                  >
                    {s[0].toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* right: limit */}
            <div className="flex items-center gap-2">
              <i className="fas fa-list-ol text-gray-400" />
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-gray-200 dark:border-white/10 bg-white/90 dark:bg-white/5 px-3 py-2 outline-none"
              >
                {[10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} / page
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-gray-50/90 dark:bg-white/10 backdrop-blur-sm text-left text-gray-600 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-hashtag" /> Order #
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-user" /> Customer
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-cubes" /> Items
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-dollar-sign" /> Total
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-flag" /> Status
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-clock" /> Placed
                  </span>
                </th>
                <th className="px-4 py-3 font-medium text-right">
                  <span className="inline-flex items-center gap-2">
                    <i className="fas fa-tools" /> Actions
                  </span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100/70 dark:divide-white/10 text-gray-900 dark:text-gray-100">
              {loading && [...Array(5)].map((_, i) => <SkeletonRow key={i} />)}

              {!loading && error && (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-rose-600 dark:text-rose-400">
                    <i className="fas fa-triangle-exclamation mr-2" />
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && orders.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    <i className="fas fa-inbox mr-2" />
                    No orders found.
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                orders.map((o, i) => {
                  const busy = o.__busy;
                  const customer = o.customerSnapshot || o.customer || {};
                  const orderNo = orderNoOf(o, i, page, limit);

                  return (
                    <tr key={o._id} className="hover:bg-gray-50/70 dark:hover:bg-white/5 transition">
                      <td className="px-4 py-3 font-semibold">{pad6(orderNo)}</td>

                      <td className="px-4 py-3">
                        <div className="leading-tight">
                          <div className="font-medium">{customer.name || "—"}</div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs">
                            {customer.email || customer.phone || ""}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">{itemsCountOf(o)}</td>
                      <td className="px-4 py-3 font-semibold">{money(totalOf(o))}</td>

                      <td className="px-4 py-3">
                        <Badge status={o.status} />
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">{dt(o.createdAt)}</td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/orders/${o._id}`}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg ring-1 ring-gray-200/70 dark:ring-white/10 hover:bg-white/70 dark:hover:bg-white/10 inline-flex items-center gap-1.5"
                          >
                            <i className="fas fa-eye" />
                            View
                          </Link>

                          {o.status !== "paid" &&
                            o.status !== "completed" &&
                            o.status !== "cancelled" && (
                              <button
                                onClick={() => handleMarkPaid(o)}
                                disabled={busy}
                                className="px-3 py-1.5 text-xs font-medium rounded-lg ring-1 ring-emerald-300/70 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 inline-flex items-center gap-1.5
                                           dark:ring-emerald-800 dark:text-emerald-300 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30"
                              >
                                <i className="fas fa-credit-card" />
                                Mark Paid
                              </button>
                            )}

                          <StatusSelect value={o.status} disabled={busy} onChange={(next) => handleChangeStatus(o, next)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Showing <strong>{from || 0}</strong>–<strong>{to || 0}</strong> of <strong>{total}</strong>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1 || loading}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="First"
            >
              <i className="fas fa-angles-left" />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="Prev"
            >
              <i className="fas fa-chevron-left" />
            </button>

            {pageButtons.map((p, idx) =>
              p === "…" ? (
                <span key={`gap-${idx}`} className="px-2 text-gray-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  disabled={loading}
                  className={`px-3 py-1.5 rounded-lg text-sm ${
                    page === p
                      ? "bg-indigo-600 text-white shadow"
                      : "ring-1 ring-gray-200/60 dark:ring-white/10 hover:bg-white/70 dark:hover:bg-white/10"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages || loading}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="Next"
            >
              <i className="fas fa-chevron-right" />
            </button>
            <button
              onClick={() => setPage(pages)}
              disabled={page === pages || loading}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="Last"
            >
              <i className="fas fa-angles-right" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
