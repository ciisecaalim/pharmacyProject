import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const API_BASE = import.meta.env.VITE_API_URL;

/* ------------ helpers ------------ */
const money = (n) =>
  Number(n || 0).toLocaleString(undefined, { style: "currency", currency: "USD" });
const fmt = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d || ""));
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

/* CSV / Download utils */
const csvEscape = (v) => {
  if (v == null) return "";
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};
const toCSV = (rows, columns) => {
  const header = columns.map((c) => csvEscape(c.label)).join(",");
  const body = rows
    .map((r) =>
      columns.map((c) => csvEscape(typeof c.value === "function" ? c.value(r) : r[c.key])).join(",")
    )
    .join("\n");
  return `${header}\n${body}`;
};
const download = (filename, mime, content) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/* Weekday labels for aggregation */
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* Default last 30 days */
const today = new Date();
const start30 = new Date();
start30.setDate(today.getDate() - 29);

/* Quick presets */
const presetRanges = {
  "7d": () => {
    const t = new Date();
    const f = new Date(); f.setDate(t.getDate() - 6);
    return { from: fmt(f), to: fmt(t) };
  },
  "30d": () => {
    const t = new Date();
    const f = new Date(); f.setDate(t.getDate() - 29);
    return { from: fmt(f), to: fmt(t) };
  },
  "90d": () => {
    const t = new Date();
    const f = new Date(); f.setDate(t.getDate() - 89);
    return { from: fmt(f), to: fmt(t) };
  },
  "MTD": () => {
    const t = new Date();
    const f = new Date(t.getFullYear(), t.getMonth(), 1);
    return { from: fmt(f), to: fmt(t) };
  },
};

const STATUS_COLORS = {
  pending: "#f59e0b",   // amber-500
  paid: "#10b981",      // emerald-500
  shipped: "#3b82f6",   // blue-500
  completed: "#22c55e", // green-500
  cancelled: "#ef4444", // red-500
};

export default function Reports() {
  const [from, setFrom] = useState(fmt(start30));
  const [to, setTo] = useState(fmt(today));
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [summary, setSummary] = useState(null);
  const [daily, setDaily] = useState([]);
  const [byStatus, setByStatus] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const printRef = useRef(null);
  const downloadsRef = useRef(null);

  const [activePreset, setActivePreset] = useState("30d");

  // dark mode -> chart colors
  const [isDark, setIsDark] = useState(
    typeof document !== "undefined" && document.documentElement.classList.contains("dark")
  );
  useEffect(() => {
    const onTheme = () => setIsDark(document.documentElement.classList.contains("dark"));
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  const fetchAll = async (range) => {
    setLoading(true);
    setErr("");
    try {
      const params = { from: range?.from || from, to: range?.to || to };
      const headers = getAuthHeaders();

      const [
        summaryRes,
        dailyRes,
        statusRes,
        productsRes,
        customersRes,
        lowStockRes,
      ] = await Promise.all([
        axios.get(`${API_BASE}/api/reports/sales/summary`, { params, headers }),
        axios.get(`${API_BASE}/api/reports/sales/daily`, { params, headers }),
        axios.get(`${API_BASE}/api/reports/orders/status`, { params, headers }),
        axios.get(`${API_BASE}/api/reports/products/top`, { params: { ...params, limit: 10 }, headers }),
        axios.get(`${API_BASE}/api/reports/customers/top`, { params: { ...params, limit: 10 }, headers }),
        axios.get(`${API_BASE}/api/reports/inventory/low-stock`, { params: { threshold: 5, limit: 100 }, headers }),
      ]);

      setSummary(summaryRes.data);
      setDaily(dailyRes.data?.days || []);
      setByStatus(statusRes.data?.statuses || []);
      setTopProducts(productsRes.data?.products || []);
      setTopCustomers(customersRes.data?.customers || []);
      setLowStock(lowStockRes.data?.items || []);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); /* initial */ }, []);

  /* --------- aggregate API 'daily' into 7 weekday buckets --------- */
  const dailyByWeekday = useMemo(() => {
    const buckets = WEEKDAYS.map((name) => ({ dow: name, orders: 0, revenue: 0 }));
    for (const d of daily || []) {
      if (!d?.date) continue;
      const t = new Date(d.date);
      if (isNaN(t)) continue;
      const idx = t.getDay(); // 0 = Sun ... 6 = Sat
      buckets[idx].orders += Number(d.orders || 0);
      buckets[idx].revenue += Number(d.revenue || 0);
    }
    return buckets;
  }, [daily]);

  const hasWeekdayData = useMemo(
    () => dailyByWeekday.some((x) => (x.orders || 0) > 0 || (x.revenue || 0) > 0),
    [dailyByWeekday]
  );

  /* --------- Print only the report content --------- */
  const handlePrint = () => {
    if (!printRef.current) return;
    const win = window.open("", "PRINT", "width=1024,height=768");
    if (!win) return;
    const head = document.querySelector("head")?.innerHTML || "";
    win.document.write(`
      <html>
        <head>
          ${head}
          <style>
            @page { size: A4; margin: 16mm; }
            body { background: white; color: #111827; }
            @media print { .no-print { display: none !important; } }
            table { width: 100%; border-collapse: collapse; }
            th, td { border-top: 1px solid #e5e7eb; padding: 6px 8px; font-size: 12px; }
            thead th { background: #f9fafb; }
          </style>
        </head>
        <body>
          ${printRef.current.innerHTML}
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    setTimeout(() => win.close(), 250);
  };

  /* --------- Download: CSV builders --------- */
  const downloadSummaryCSV = () => {
    const rows = [summary || {}];
    const cols = [
      { key: "totalOrders", label: "Orders" },
      { key: "totalItems", label: "Items" },
      { key: "grandTotal", label: "Revenue" },
      { key: "shipping", label: "Shipping" },
      { key: "tax", label: "Tax" },
      { key: "from", label: "From", value: () => from },
      { key: "to", label: "To", value: () => to },
    ];
    download(`summary_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(rows, cols));
  };
  const downloadDailyWeekdayCSV = () => {
    const cols = [
      { key: "dow", label: "Weekday" },
      { key: "orders", label: "Orders" },
      { key: "revenue", label: "Revenue" },
    ];
    download(`sales_by_weekday_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(dailyByWeekday, cols));
  };
  const downloadDailyRawCSV = () => {
    const cols = [
      { key: "date", label: "Date" },
      { key: "orders", label: "Orders" },
      { key: "revenue", label: "Revenue" },
    ];
    download(`sales_by_date_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(daily, cols));
  };
  const downloadStatusCSV = () => {
    const cols = [
      { key: "status", label: "Status" },
      { key: "count", label: "Count" },
    ];
    download(`orders_by_status_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(byStatus, cols));
  };
  const downloadTopProductsCSV = () => {
    const cols = [
      { key: "name", label: "Product" },
      { key: "qty", label: "Qty" },
      { key: "revenue", label: "Revenue" },
    ];
    download(`top_products_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(topProducts, cols));
  };
  const downloadTopCustomersCSV = () => {
    const cols = [
      { key: "name", label: "Customer" },
      { key: "email", label: "Email" },
      { key: "orders", label: "Orders" },
      { key: "spent", label: "Spent" },
    ];
    download(`top_customers_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(topCustomers, cols));
  };
  const downloadLowStockCSV = () => {
    const cols = [
      { key: "name", label: "Medicine" },
      { key: "quantity", label: "Qty" },
      { key: "status", label: "Status" },
      { key: "price", label: "Price" },
    ];
    download(`low_stock_${from}_to_${to}.csv`, "text/csv;charset=utf-8", toCSV(lowStock, cols));
  };

  // close downloads on outside click or ESC
  useEffect(() => {
    const onClick = (e) => {
      if (!downloadsRef.current) return;
      if (downloadsOpen && !downloadsRef.current.contains(e.target)) setDownloadsOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setDownloadsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [downloadsOpen]);

  // chart colors for light/dark
  const axisStroke = isDark ? "#cbd5e1" : "#374151";
  const gridStroke = isDark ? "#475569" : "#e5e7eb";

  // donut data
  const statusChartData = useMemo(
    () =>
      (byStatus || []).map((s) => ({
        name: s.status,
        value: Number(s.count || 0),
        color: STATUS_COLORS[s.status] || "#64748b",
      })),
    [byStatus]
  );

  const applyPreset = (key) => {
    const r = presetRanges[key]();
    setActivePreset(key);
    setFrom(r.from);
    setTo(r.to);
    fetchAll(r);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/40 to-gray-100 dark:from-slate-950 dark:via-slate-900 dark:to-black sm:ml-10 mt-20 sm:mt-5 -ml-2 ">
      <div className="max-w-7xl mx-auto px-4 py-8 text-gray-900 dark:text-slate-100">

        {/* Page header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/25">
              <i className="fas fa-chart-pie" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sales performance, inventory health & customer insights
              </p>
            </div>
          </div>

          {/* Toolbar */}
          <div className="no-print flex items-center gap-2">
            <div className="hidden sm:block text-sm text-gray-500 dark:text-slate-400 mr-2">
              <i className="fas fa-calendar-alt mr-1" /> {from} → {to}
            </div>

            <button
              onClick={() => fetchAll()}
              disabled={loading}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-white ${
                loading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
              } shadow`}
              title="Refresh reports"
            >
              <i className={`fas ${loading ? "fa-spinner fa-spin" : "fa-rotate"}`} />
              Refresh
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20"
              title="Print"
            >
              <i className="fas fa-print" />
              Print
            </button>

            <div className="relative" ref={downloadsRef}>
              <button
                onClick={() => setDownloadsOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20"
                title="Download CSV"
                aria-haspopup="menu"
                aria-expanded={downloadsOpen}
              >
                <i className="fas fa-download" />
                Export
                <i className="fas fa-caret-down ml-1 opacity-70" />
              </button>
              {downloadsOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-xl ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl z-10"
                  role="menu"
                >
                  <div className="px-3 py-2 text-xs uppercase text-gray-500 dark:text-slate-400">CSV</div>
                  <MenuItem onClick={downloadSummaryCSV} icon="fa-table" label="Summary" />
                  <MenuItem onClick={downloadDailyWeekdayCSV} icon="fa-calendar-week" label="Sales by Weekday" />
                  <MenuItem onClick={downloadDailyRawCSV} icon="fa-calendar-day" label="Sales by Date (raw)" />
                  <MenuItem onClick={downloadStatusCSV} icon="fa-flag" label="Orders by Status" />
                  <MenuItem onClick={downloadTopProductsCSV} icon="fa-box-open" label="Top Products" />
                  <MenuItem onClick={downloadTopCustomersCSV} icon="fa-user-tie" label="Top Customers" />
                  <MenuItem onClick={downloadLowStockCSV} icon="fa-triangle-exclamation" label="Low Stock" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Presets & date inputs */}
        <div className="no-print mb-6 flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex items-center gap-1">
            {["7d", "30d", "90d", "MTD"].map((k) => (
              <button
                key={k}
                onClick={() => applyPreset(k)}
                className={`px-3 py-1.5 rounded-xl text-sm border ${
                  activePreset === k
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white/90 dark:bg-white/10 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-slate-700 hover:bg-white dark:hover:bg-white/20"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 dark:text-slate-300 w-14">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => { setFrom(e.target.value); setActivePreset(""); }}
              className="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 dark:text-slate-300 w-14">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => { setTo(e.target.value); setActivePreset(""); }}
              className="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            onClick={() => fetchAll()}
            className="md:ml-2 px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Apply
          </button>
        </div>

        {/* Error */}
        {err && (
          <div className="mb-6 rounded-xl ring-1 ring-red-200 dark:ring-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-red-700 dark:text-red-300">
            <i className="fas fa-triangle-exclamation mr-2" />
            {err}
          </div>
        )}

        {/* PRINTABLE CONTENT */}
        <div ref={printRef}>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <KPI icon="fa-receipt" label="Orders" value={summary?.totalOrders ?? "—"} />
            <KPI icon="fa-cubes" label="Items Sold" value={summary?.totalItems ?? "—"} />
            <KPI icon="fa-sack-dollar" label="Revenue" value={money(summary?.grandTotal)} />
            <KPI icon="fa-truck" label="Shipping Collected" value={money(summary?.shipping)} />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Sales by Day (weekday) */}
            <Card>
              <Section
                title="Sales by Day (Sun–Sat)"
                icon="fa-chart-area"
                actions={
                  <button
                    onClick={downloadDailyWeekdayCSV}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-sm"
                  >
                    <i className="fas fa-download mr-1" /> CSV
                  </button>
                }
              />
              <div className="h-64 w-full">
                {loading ? (
                  <Empty text="Loading chart…" icon="fa-spinner fa-spin" />
                ) : !hasWeekdayData ? (
                  <Empty text="No data for the selected range." />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyByWeekday} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="dow" stroke={axisStroke} />
                      <YAxis stroke={axisStroke} />
                      <Tooltip
                        contentStyle={{
                          background: isDark ? "#0f172a" : "#ffffff",
                          border: `1px solid ${isDark ? "#334155" : "#e5e7eb"}`
                        }}
                        labelStyle={{ color: isDark ? "#e2e8f0" : "#111827" }}
                        itemStyle={{ color: isDark ? "#e2e8f0" : "#111827" }}
                        formatter={(val, name) => (name === "revenue" ? money(val) : val)}
                      />
                      <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#4f46e5" strokeWidth={3} dot={{ r: 2 }} />
                      <Line type="monotone" dataKey="orders" name="Orders" stroke="#16a34a" strokeWidth={3} dot={{ r: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            {/* Orders by Status (donut) */}
            <Card className="lg:col-span-1">
              <Section
                title="Orders by Status (Donut)"
                icon="fa-chart-pie"
                actions={
                  <button
                    onClick={downloadStatusCSV}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-sm"
                  >
                    <i className="fas fa-download mr-1" /> CSV
                  </button>
                }
              />
              <div className="h-64 w-full flex items-center justify-center">
                {loading || !statusChartData.length ? (
                  <Empty text={loading ? "Loading…" : "No status data"} />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                      >
                        {statusChartData.map((e, i) => (
                          <Cell key={i} fill={e.color} />
                        ))}
                      </Pie>
                      <Legend verticalAlign="bottom" height={24} />
                      <Tooltip
                        formatter={(v, n) => [`${v}`, n]}
                        contentStyle={{
                          background: isDark ? "#0f172a" : "#ffffff",
                          border: `1px solid ${isDark ? "#334155" : "#e5e7eb"}`
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            {/* Period summary */}
            <Card>
              <Section title="Period Summary" icon="fa-circle-info" />
              <ul className="space-y-2 text-sm">
                <li className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Date Range</span>
                  <span className="font-medium">{from} → {to}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Total Orders</span>
                  <span className="font-semibold">{summary?.totalOrders ?? "—"}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Revenue</span>
                  <span className="font-semibold">{money(summary?.grandTotal)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Shipping</span>
                  <span className="font-semibold">{money(summary?.shipping)}</span>
                </li>
              </ul>
              <div className="mt-4">
                <button
                  onClick={downloadSummaryCSV}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 bg-indigo-600 text-white hover:bg-indigo-700 w-full"
                >
                  <i className="fas fa-download" /> Export Summary CSV
                </button>
              </div>
            </Card>
          </div>

          {/* ===== Stacked sections with vertical spacing ===== */}
          <div className="space-y-6">
            {/* Top Products */}
            <Card>
              <Section
                title="Top Products"
                icon="fa-box-open"
                actions={
                  <button
                    onClick={downloadTopProductsCSV}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-sm"
                  >
                    <i className="fas fa-download mr-1" /> CSV
                  </button>
                }
              />
              <TableWrapper>
                <table className="min-w-full text-sm border-separate [border-spacing:0_8px]">
                  <Thead cols={["Product", "Qty", "Revenue"]} />
                  <tbody>
                    {loading ? (
                      <TrLoading cols={3} />
                    ) : topProducts.length === 0 ? (
                      <TrEmpty cols={3} />
                    ) : (
                      topProducts.map((p) => (
                        <tr key={p.product || p.name}>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 first:rounded-l-xl">{p.name}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50">{p.qty}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 last:rounded-r-xl">
                            {money(p.revenue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </TableWrapper>
            </Card>

            {/* Top Customers */}
            <Card>
              <Section
                title="Top Customers"
                icon="fa-user-tie"
                actions={
                  <button
                    onClick={downloadTopCustomersCSV}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-sm"
                  >
                    <i className="fas fa-download mr-1" /> CSV
                  </button>
                }
              />
              <TableWrapper>
                <table className="min-w-full text-sm border-separate [border-spacing:0_8px]">
                  <Thead cols={["Customer", "Email", "Orders", "Spent"]} />
                  <tbody>
                    {loading ? (
                      <TrLoading cols={4} />
                    ) : topCustomers.length === 0 ? (
                      <TrEmpty cols={4} />
                    ) : (
                      topCustomers.map((c) => (
                        <tr key={c.email || c.name}>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 first:rounded-l-xl">
                            {c.name || "—"}
                          </td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50">{c.email || "—"}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50">{c.orders}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 last:rounded-r-xl">
                            {money(c.spent)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </TableWrapper>
            </Card>

            {/* Low Stock */}
            <Card>
              <Section
                title="Low-Stock Inventory"
                icon="fa-triangle-exclamation"
                actions={
                  <button
                    onClick={downloadLowStockCSV}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-gray-200/70 dark:ring-white/10 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-sm"
                  >
                    <i className="fas fa-download mr-1" /> CSV
                  </button>
                }
              />
              <TableWrapper>
                <table className="min-w-full text-sm border-separate [border-spacing:0_8px]">
                  <Thead cols={["Medicine", "Qty", "Status", "Price"]} />
                  <tbody>
                    {loading ? (
                      <TrLoading cols={4} />
                    ) : lowStock.length === 0 ? (
                      <TrEmpty cols={4} />
                    ) : (
                      lowStock.map((m) => (
                        <tr key={m._id}>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 first:rounded-l-xl">{m.name}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50">{m.quantity}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50">{m.status || "—"}</td>
                          <td className="px-4 py-2 bg-white/95 dark:bg-slate-900/50 last:rounded-r-xl">
                            {money(m.price)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </TableWrapper>
            </Card>
          </div>
          {/* ===== /stacked sections ===== */}
        </div>
      </div>
    </div>
  );
}

/* ------------ reusable UI bits ------------ */
function KPI({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/70 dark:ring-white/10 p-4 flex items-center gap-4 shadow-xl">
      <div className="h-12 w-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
        <i className={`fas ${icon}`} />
      </div>
      <div>
        <div className="text-sm text-gray-500 dark:text-slate-400">{label}</div>
        <div className="text-xl font-semibold">{value}</div>
      </div>
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <section className={`rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/70 dark:ring-white/10 shadow-xl p-4 ${className}`}>
      {children}
    </section>
  );
}

function Section({ title, icon, actions = null }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <i className={`fas ${icon} text-indigo-500`} />
        {title}
      </h2>
      {actions}
    </div>
  );
}

function TableWrapper({ children }) {
  return (
    <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-200/70 dark:ring-white/10">
      <div className="max-h-96 overflow-y-auto">{children}</div>
    </div>
  );
}

function Thead({ cols }) {
  return (
    <thead className="sticky top-0 bg-gray-50/90 dark:bg-white/10 backdrop-blur-sm text-left text-gray-600 dark:text-slate-200 z-10">
      <tr>
        {cols.map((c) => (
          <th key={c} className="px-4 py-2 font-medium">{c}</th>
        ))}
      </tr>
    </thead>
  );
}

function Empty({ text = "No data", icon = "fa-inbox" }) {
  return (
    <div className="h-full w-full flex items-center justify-center text-gray-500 dark:text-slate-400">
      <i className={`fas ${icon} mr-2`} />
      {text}
    </div>
  );
}

function TrLoading({ cols }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-8 text-center text-gray-500 dark:text-slate-400">
        <i className="fas fa-spinner fa-spin mr-2" />
        Loading…
      </td>
    </tr>
  );
}

function TrEmpty({ cols }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-8 text-center text-gray-500 dark:text-slate-400">
        <i className="fas fa-inbox mr-2" />
        No data.
      </td>
    </tr>
  );
}

function MenuItem({ onClick, icon, label }) {
  return (
    <button
      className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-white/10"
      onClick={onClick}
      role="menuitem"
    >
      <i className={`fas ${icon} w-4 mr-2`} /> {label}
    </button>
  );
}
