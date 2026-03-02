import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_URL;
const ITEMS_PER_PAGE = 5;

const money = (n) =>
  Number(n || 0).toLocaleString(undefined, { style: "currency", currency: "USD" });

const STATUS_STYLES = {
  "Available":
    "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-800",
  "Out of Stock":
    "bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:ring-rose-800",
  "Expired":
    "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-800",
};

export default function ListMedicines() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // filters
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // mobile filters visibility
  const [showFilters, setShowFilters] = useState(false);

  // debounce search (400ms)
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // fetch
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE}/api/medicines`, {
        params: {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          search,
          category: filterCategory,
          status: filterStatus,
          startDate,
          endDate,
        },
      });
      setMedicines(Array.isArray(data?.medicines) ? data.medicines : []);
      setTotalPages(Number(data?.totalPages) || 1);
    } catch {
      toast.error("❌ Failed to fetch medicines");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search, filterCategory, filterStatus, startDate, endDate]);

  const clearAll = () => {
    setSearchInput("");
    setFilterCategory("");
    setFilterStatus("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    try {
      await axios.delete(`${API_BASE}/api/medicines/${id}`);
      toast.success("✅ Deleted");
      fetchMedicines();
    } catch {
      toast.error("❌ Delete failed");
    }
  };

  const pageButtons = useMemo(() => {
    const pages = [];
    const max = totalPages;
    const cur = currentPage;
    const add = (p) => pages.push(p);
    const start = Math.max(1, cur - 1);
    const end = Math.min(max, cur + 1);
    if (start > 1) add(1);
    if (start > 2) add("…");
    for (let p = start; p <= end; p++) add(p);
    if (end < max - 1) add("…");
    if (end < max) add(max);
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-slate-900 dark:to-black ml-0 sm:ml-4 mt-20 sm:mt-5">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <i className="fas fa-pills" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Medicines
              </h2>
              <p className="hidden sm:block text-sm text-gray-500 dark:text-gray-400">
                Manage inventory, pricing, and expirations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Filters toggle (mobile only) */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="sm:hidden inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/90 dark:bg-white/10"
              aria-expanded={showFilters}
              aria-controls="filters"
            >
              <i className="fas fa-sliders" /> Filters
            </button>

            <button
              onClick={() => navigate("/dashbord/AddMedicine")}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-md"
            >
              <i className="fas fa-plus" /> Add
            </button>
          </div>
        </div>

        {/* Filters Card */}
        <div
          id="filters"
          className={`mb-5 rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl p-4 sm:p-5
                     ${showFilters ? "block" : "hidden"} sm:block`}
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {/* search */}
            <div className="md:col-span-2">
              <div className="relative">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search medicines…"
                  className="w-full rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 pl-9 pr-10 py-2 outline-none focus:ring-indigo-500/60"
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
            </div>

            {/* category */}
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 px-3 py-2 outline-none"
            >
              <option value="">All Categories</option>
              <option value="Pain Relief">Pain Relief</option>
              <option value="Antibiotic">Antibiotic</option>
              <option value="Antihistamine">Antihistamine</option>
              <option value="Vitamin">Vitamin</option>
              <option value="Other">Other</option>
            </select>

            {/* status */}
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 px-3 py-2 outline-none"
            >
              <option value="">All Status</option>
              <option value="Available">Available</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Expired">Expired</option>
            </select>

            {/* reset */}
            <div className="flex md:justify-end">
              <button
                onClick={clearAll}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/90 dark:bg-white/5 hover:bg-white/100 dark:hover:bg-white/10"
              >
                <i className="fas fa-rotate-left" />
                Reset
              </button>
            </div>
          </div>

          {/* date range */}
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <i className="fas fa-calendar-day absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 pl-9 pr-3 py-2 outline-none"
              />
            </div>
            <div className="relative">
              <i className="fas fa-calendar-check absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl bg-white/90 dark:bg-white/5 ring-1 ring-gray-200/60 dark:ring-white/10 pl-9 pr-3 py-2 outline-none"
              />
            </div>
          </div>
        </div>

        {/* ===== Desktop TABLE ===== */}
        <div className="hidden md:block rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-gray-50/90 dark:bg-white/5 backdrop-blur-sm z-10">
                <tr className="text-left text-gray-600 dark:text-gray-300">
                  <th className="p-3 w-12 text-center">#</th>
                  <th className="p-3">Image</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Expiry</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100/70 dark:divide-white/10">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="p-3 text-center">
                        <span className="inline-block h-4 w-6 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-12 w-12 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-4 w-40 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-4 w-28 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-4 w-20 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-4 w-10 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-4 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3">
                        <span className="inline-block h-6 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                      <td className="p-3 text-right">
                        <span className="inline-block h-8 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                    </tr>
                  ))
                ) : medicines.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="p-8 text-center text-gray-500 dark:text-gray-400">
                      <i className="fas fa-inbox mr-2" />
                      No records
                    </td>
                  </tr>
                ) : (
                  medicines.map((m, index) => (
                    <tr
                      key={m._id}
                      className="hover:bg-gray-50/70 dark:hover:bg-white/5 transition"
                    >
                      <td className="p-3 text-center font-medium text-gray-700 dark:text-gray-300">
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </td>

                      <td className="p-3">
                        {m.image ? (
                          <img
                            src={`${API_BASE}/uploads/medicines/${m.image}`}
                            alt={m.name}
                            className="h-12 w-12 rounded object-cover ring-1 ring-gray-200/70 dark:ring-white/10"
                            onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/48x48?text=%20")}
                          />
                        ) : (
                          <div className="h-12 w-12 rounded bg-gray-200 dark:bg-gray-700 grid place-items-center text-gray-500">
                            <i className="fas fa-image" />
                          </div>
                        )}
                      </td>

                      <td className="p-3 font-semibold text-gray-900 dark:text-gray-100">
                        {m.name}
                      </td>
                      <td className="p-3">{m.category || "—"}</td>
                      <td className="p-3">{money(m.price)}</td>

                      <td
                        className={`p-3 font-semibold ${
                          Number(m.quantity) === 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-indigo-700 dark:text-indigo-300"
                        }`}
                      >
                        {m.quantity}
                      </td>

                      <td className="p-3">
                        {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : "—"}
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            STATUS_STYLES[m.status] || "bg-gray-100 text-gray-700 ring-1 ring-gray-200 dark:bg-white/10 dark:text-gray-300 dark:ring-white/10"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current/70" />
                          {m.status || "Unknown"}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/dashbord/medicines/edit/${m._id}`)}
                            className="px-3 py-1.5 rounded-lg ring-1 ring-amber-300/70 text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:ring-amber-800"
                            title="Edit"
                          >
                            <i className="fas fa-edit" />
                          </button>
                          <button
                            onClick={() => handleDelete(m._id)}
                            className="px-3 py-1.5 rounded-lg ring-1 ring-rose-300/70 text-rose-700 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-300 dark:ring-rose-800"
                            title="Delete"
                          >
                            <i className="fas fa-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageButtons={pageButtons}
            setCurrentPage={setCurrentPage}
          />
        </div>

        {/* ===== Mobile CARD LIST ===== */}
        <div className="md:hidden space-y-3">
          {loading &&
            [...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl p-4 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5 animate-pulse">
                <div className="flex gap-3">
                  <div className="h-16 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>
              </div>
            ))}

          {!loading && medicines.length === 0 && (
            <div className="rounded-2xl p-6 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5 text-center text-gray-500 dark:text-gray-400">
              <i className="fas fa-inbox mr-2" />
              No records
            </div>
          )}

          {!loading &&
            medicines.map((m, index) => (
              <div
                key={m._id}
                className="rounded-2xl p-4 ring-1 ring-gray-200/60 dark:ring-white/10 bg-white/80 dark:bg-white/5"
              >
                <div className="flex items-start gap-3">
                  {m.image ? (
                    <img
                      src={`${API_BASE}/uploads/medicines/${m.image}`}
                      alt={m.name}
                      className="h-16 w-16 rounded object-cover ring-1 ring-gray-200/70 dark:ring-white/10 flex-shrink-0"
                      onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/64x64?text=%20")}
                    />
                  ) : (
                    <div className="h-16 w-16 rounded bg-gray-200 dark:bg-gray-700 grid place-items-center text-gray-500 flex-shrink-0">
                      <i className="fas fa-image" />
                    </div>
                  )}

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {m.name}
                      </h3>
                      <span className="text-xs text-gray-500">
                        #{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1">
                          <i className="fas fa-tags w-4" /> {m.category || "—"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <i className="fas fa-dollar-sign w-4" /> {money(m.price)}
                        </span>
                        <span className={`inline-flex items-center gap-1 ${Number(m.quantity) === 0 ? "text-rose-600 dark:text-rose-400" : "text-indigo-700 dark:text-indigo-300"}`}>
                          <i className="fas fa-boxes-stacked w-4" /> {m.quantity}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <i className="fas fa-calendar-day w-4" />
                        {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : "—"}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          STATUS_STYLES[m.status] || "bg-gray-100 text-gray-700 ring-1 ring-gray-200 dark:bg-white/10 dark:text-gray-300 dark:ring-white/10"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current/70" />
                        {m.status || "Unknown"}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/dashbord/medicines/edit/${m._id}`)}
                          className="px-3 py-1.5 rounded-lg ring-1 ring-amber-300/70 text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:ring-amber-800"
                          title="Edit"
                        >
                          <i className="fas fa-edit" />
                        </button>
                        <button
                          onClick={() => handleDelete(m._id)}
                          className="px-3 py-1.5 rounded-lg ring-1 ring-rose-300/70 text-rose-700 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-300 dark:ring-rose-800"
                          title="Delete"
                        >
                          <i className="fas fa-trash" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

          {/* Mobile pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageButtons={pageButtons}
            setCurrentPage={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------- small reusable piece ---------- */
function Pagination({ currentPage, totalPages, pageButtons, setCurrentPage }) {
  return (
    <div className="flex items-center justify-between gap-2 px-2 sm:px-4 py-3">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </div>

      <div className="flex items-center gap-1">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(1)}
          className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
          title="First"
        >
          <i className="fas fa-angles-left" />
        </button>
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
          title="Prev"
        >
          <i className="fas fa-chevron-left" />
        </button>

        {pageButtons.map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-2 text-gray-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => setCurrentPage(p)}
              className={`px-3 py-1.5 rounded-lg text-sm ${
                currentPage === p
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "ring-1 ring-gray-200/60 dark:ring-white/10 hover:bg-white/70 dark:hover:bg-white/10"
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
          title="Next"
        >
          <i className="fas fa-chevron-right" />
        </button>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className="px-2.5 py-1.5 rounded-lg ring-1 ring-gray-200/60 dark:ring-white/10 disabled:opacity-40"
          title="Last"
        >
          <i className="fas fa-angles-right" />
        </button>
      </div>
    </div>
  );
}
