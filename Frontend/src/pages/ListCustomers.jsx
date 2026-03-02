import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE = import.meta.env.VITE_API_URL;

/* ---------- auth headers ---------- */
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

/* ---------- tiny utils ---------- */
// Normalizes any image value to a fetchable URL
const fileUrl = (p, folder = "customers") => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;                   // already absolute
  const norm = String(p).replace(/^\/?/, "");              // trim leading slash
  if (norm.startsWith("uploads/")) return `${API_BASE}/${norm}`; // stored as 'uploads/...'
  return `${API_BASE}/uploads/${folder}/${norm}`;          // stored as filename only
};

const avatarOf = (c) => {
  const u = fileUrl(c?.image, "customers");
  if (u) return u;
  const name = encodeURIComponent(c?.name || "User");
  return `https://ui-avatars.com/api/?name=${name}&background=6366f1&color=fff`;
};

const csvEscape = (v) => {
  if (v == null) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCSV = (rows, cols) => {
  const header = cols.map((c) => csvEscape(c.label)).join(",");
  const body = rows
    .map((r, i) =>
      cols
        .map((c) =>
          csvEscape(typeof c.value === "function" ? c.value(r, i) : r[c.key])
        )
        .join(",")
    )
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

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <span className="inline-block h-4 w-full max-w-[12rem] rounded bg-gray-200 dark:bg-gray-700" />
        </td>
      ))}
    </tr>
  );
}

/* ====================================================== */

export default function ListCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Pagination + Sorting
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  // Mobile filters toggle
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchCustomers();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE}/api/customers`, {
        params: { page, limit, search, sortBy, order },
        headers: getAuthHeaders(),
      });
      setCustomers(data.customers || []);
      setTotalPages(Number(data.totalPages || 1));
    } catch (err) {
      console.error("Error fetching customers:", err);
      toast.error(err?.response?.data?.error || "Failed to load customers ❌");
    } finally {
      setLoading(false);
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, sortBy, order, refreshTick]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this customer? This cannot be undone.")) return;
    try {
      setDeletingId(id);
      await axios.delete(`${API_BASE}/api/customers/${id}`, {
        headers: getAuthHeaders(),
      });
      toast.success("Customer deleted ✅");
      const nextPage = customers.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      setTimeout(fetchCustomers, 0);
    } catch (err) {
      console.error("Error deleting customer:", err);
      toast.error(err?.response?.data?.error || "Failed to delete ❌");
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    if (!customers.length) return toast.info("Nothing to export.");
    const cols = [
      { key: "idx", label: "#", value: (_, i) => (page - 1) * limit + i + 1 },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "address", label: "Address" },
      { key: "status", label: "Status" },
    ];
    download(`customers_page_${page}.csv`, toCSV(customers, cols));
  };

  const pageButtons = useMemo(() => {
    const arr = [];
    const cur = page;
    const max = totalPages;
    const start = Math.max(1, cur - 1);
    const end = Math.min(max, cur + 1);
    if (start > 1) arr.push(1);
    if (start > 2) arr.push("…");
    for (let p = start; p <= end; p++) arr.push(p);
    if (end < max - 1) arr.push("…");
    if (end < max) arr.push(max);
    return arr;
  }, [page, totalPages]);

  const activeBadge =
    "px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:ring-emerald-800";
  const inactiveBadge =
    "px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:ring-rose-800";

  /* ---------------- render ---------------- */
  return (
    <div className="sm:ml-12 mt-24 sm:mt-8 -ml-3">
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/40 to-gray-100 dark:from-slate-950 dark:via-slate-900 dark:to-black p-4 sm:p-6">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-4 sm:mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/25">
              <i className="fas fa-users" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Customers
              </h1>
              <p className="hidden sm:block text-sm text-gray-500 dark:text-gray-400">
                Manage customer records and status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile filters toggle */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="sm:hidden inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/90 dark:bg-white/10"
              aria-expanded={showFilters}
              aria-controls="filters"
              title="Filters"
            >
              <i className="fas fa-sliders" /> Filters
            </button>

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

        {/* Controls */}
        <div
          id="filters"
          className={`max-w-7xl mx-auto mb-5 sm:mb-6 rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl p-4
                     ${showFilters ? "block" : "hidden"} sm:block`}
        >
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:flex-1">
              {/* Search */}
              <div className="relative w-full md:w-96">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-10 py-2 rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 outline-none text-gray-800 dark:text-gray-100"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    title="Clear"
                  >
                    <i className="fas fa-times" />
                  </button>
                )}
              </div>

              {/* Sorters */}
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10"
                >
                  <option value="createdAt">Created Date</option>
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="status">Status</option>
                </select>
                <button
                  onClick={() => {
                    setOrder((o) => (o === "asc" ? "desc" : "asc"));
                    setPage(1);
                  }}
                  className="px-3 py-2 rounded-xl ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/90 dark:bg-white/5"
                  title="Toggle sort order"
                >
                  {order === "asc" ? (
                    <span className="inline-flex items-center gap-1">
                      <i className="fas fa-arrow-up-wide-short" /> Asc
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <i className="fas fa-arrow-down-short-wide" /> Desc
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* page size */}
            <div className="flex items-center gap-2">
              <i className="fas fa-list-ol text-gray-400" />
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} / page
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* === Desktop TABLE === */}
        <div className="hidden md:block max-w-7xl mx-auto overflow-x-auto rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-gray-50/90 dark:bg-white/10 backdrop-blur-sm text-left text-gray-700 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Image</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Address</th>
                <th className="px-4 py-3 font-medium text-center">Status</th>
                <th className="px-4 py-3 font-medium text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100/70 dark:divide-white/10 text-gray-900 dark:text-gray-100">
              {loading && [...Array(6)].map((_, i) => <SkeletonRow key={i} />)}

              {!loading &&
                customers.map((customer, index) => {
                  const idx = (page - 1) * limit + index + 1;
                  const isActive =
                    String(customer.status || "").toLowerCase() === "active";
                  const avatar = avatarOf(customer);

                  return (
                    <tr
                      key={customer._id}
                      className="hover:bg-gray-50/70 dark:hover:bg-white/5 transition"
                    >
                      <td className="px-4 py-3 font-medium text-gray-600 dark:text-gray-300">
                        {idx}
                      </td>
                      <td className="px-4 py-3">
                        <img
                          src={avatar}
                          alt={customer.name}
                          className="w-12 h-12 rounded-full object-cover ring-1 ring-gray-200 dark:ring-white/10"
                          onError={(e) => {
                            const name = encodeURIComponent(customer?.name || "User");
                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${name}&background=6366f1&color=fff`;
                          }}
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold">{customer.name}</td>
                      <td className="px-4 py-3">{customer.email}</td>
                      <td className="px-4 py-3">{customer.phone}</td>
                      <td className="px-4 py-3">{customer.address}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={isActive ? activeBadge : inactiveBadge}>
                          {customer.status || (isActive ? "Active" : "Inactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleDelete(customer._id)}
                          disabled={deletingId === customer._id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                            deletingId === customer._id
                              ? "text-gray-400 ring-1 ring-gray-200 dark:text-gray-500 dark:ring-white/10 cursor-not-allowed"
                              : "text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50 dark:text-rose-300 dark:ring-rose-800 dark:hover:bg-rose-900/20"
                          }`}
                          title="Delete customer"
                        >
                          {deletingId === customer._id ? (
                            <>
                              <i className="fas fa-spinner fa-spin" />
                              Deleting…
                            </>
                          ) : (
                            <>
                              <i className="fas fa-trash" />
                              Delete
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}

              {!loading && customers.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-10 text-center text-gray-500 dark:text-gray-400"
                  >
                    <i className="fas fa-inbox mr-2" />
                    No customers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* === Mobile CARD LIST === */}
        <div className="md:hidden max-w-7xl mx-auto space-y-3">
          {loading &&
            [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl p-4 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5 animate-pulse"
              >
                <div className="flex gap-3">
                  <div className="h-14 w-14 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>
              </div>
            ))}

          {!loading && customers.length === 0 && (
            <div className="rounded-2xl p-6 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5 text-center text-gray-500 dark:text-gray-400">
              <i className="fas fa-inbox mr-2" />
              No customers found
            </div>
          )}

          {!loading &&
            customers.map((c, i) => {
              const idx = (page - 1) * limit + i + 1;
              const isActive = String(c.status || "").toLowerCase() === "active";
              return (
                <div
                  key={c._id}
                  className="rounded-2xl p-4 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={avatarOf(c)}
                      alt={c.name}
                      className="h-14 w-14 rounded-full object-cover ring-1 ring-gray-200 dark:ring-white/10 flex-shrink-0"
                      onError={(e) => {
                        const name = encodeURIComponent(c?.name || "User");
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${name}&background=6366f1&color=fff`;
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                          {c.name}
                        </h3>
                        <span className="text-xs text-gray-500">#{idx}</span>
                      </div>
                      <div className="mt-1 text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-envelope w-4" /> {c.email || "—"}
                        </div>
                        <div className="flex items-center gap-2">
                          <i className="fas fa-phone w-4" /> {c.phone || "—"}
                        </div>
                        <div className="flex items-center gap-2">
                          <i className="fas fa-location-dot w-4" /> {c.address || "—"}
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className={isActive ? activeBadge : inactiveBadge}>
                          {c.status || (isActive ? "Active" : "Inactive")}
                        </span>

                        <button
                          onClick={() => handleDelete(c._id)}
                          disabled={deletingId === c._id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                            deletingId === c._id
                              ? "text-gray-400 ring-1 ring-gray-200 dark:text-gray-500 dark:ring-white/10 cursor-not-allowed"
                              : "text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50 dark:text-rose-300 dark:ring-rose-800 dark:hover:bg-rose-900/20"
                          }`}
                          title="Delete"
                        >
                          {deletingId === c._id ? (
                            <>
                              <i className="fas fa-spinner fa-spin" /> Deleting…
                            </>
                          ) : (
                            <>
                              <i className="fas fa-trash" /> Delete
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Pagination (shared) */}
        <div className="max-w-7xl mx-auto mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="First"
            >
              <i className="fas fa-angles-left" />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="Prev"
            >
              <i className="fas fa-chevron-left" />
            </button>

            {pageButtons.map((p, i) =>
              p === "…" ? (
                <span key={`gap-${i}`} className="px-2 text-gray-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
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
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
              title="Next"
            >
              <i className="fas fa-chevron-right" />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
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
