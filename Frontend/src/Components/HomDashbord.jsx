import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ComposedChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "../theme/ThemeProvider";
import { money } from "../utils/money";

/* ---------- API base ---------- */
const API_BASE = import.meta.env.VITE_API_URL;
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d || ""));
const monthLabel = (year, monthIdx) =>
  new Date(year, monthIdx, 1).toLocaleDateString(undefined, { month: "short" });

function buildMonthlySeries(days, year) {
  const revenueByMonth = Array(12).fill(0);

  (Array.isArray(days) ? days : []).forEach((d) => {
    const dt = new Date(d.date);
    if (dt.getFullYear() !== year) return;
    revenueByMonth[dt.getMonth()] += Number(d.revenue || 0);
  });

  const hasData = revenueByMonth.some((v) => v > 0);
  if (!hasData) {
    const incomesBase = [0, 1800, 3000, 4500, 4300, 6100, 7000, 7600, 6900, null, null, null];
    const expensesBase = [1900, 1400, 2600, 2100, 3300, 7400, 8700, 10200, 9800, 9600, 9200, 8400];
    const projection = [null, null, null, null, null, null, null, null, null, 8200, 8200, 9800];
    return Array.from({ length: 12 }, (_, idx) => ({
      month: monthLabel(year, idx),
      incomes: incomesBase[idx],
      expenses: expensesBase[idx],
      incomesProjected: projection[idx],
    }));
  }

  const nowMonth = new Date().getMonth();
  const actual = revenueByMonth.map((v, idx) => (idx <= nowMonth ? Math.round(v) : null));
  const expenses = actual.map((v) => (v == null ? null : Math.round(v * 0.72)));

  const last = actual[nowMonth] ?? 0;
  const prev = nowMonth > 0 ? (actual[nowMonth - 1] ?? last) : last;
  const slope = last - prev;

  const projection = Array(12).fill(null);
  for (let idx = nowMonth; idx < 12; idx += 1) {
    const step = idx - nowMonth;
    projection[idx] = Math.max(0, Math.round(last + slope * step * 0.6));
  }

  return Array.from({ length: 12 }, (_, idx) => ({
    month: monthLabel(year, idx),
    incomes: actual[idx],
    expenses: expenses[idx],
    incomesProjected: projection[idx],
  }));
}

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

/* ---------- auth user ---------- */
const getAuthUser = () => {
  const raw =
    localStorage.getItem("customer") ||
    localStorage.getItem("costumer") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken");

  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    return {
      name: obj?.name || "Unknown",
      role: obj?.role || "user",
    };
  } catch {
    return { name: "Unknown", role: "user" };
  }
};

export default function HomeDashboard() {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ name: "", role: "" });

  const [totalMedicines, setTotalMedicines] = useState(0);
  const [outOfStock, setOutOfStock] = useState(0);
  const [expiringSoon, setExpiringSoon] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState("");

  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueToday, setRevenueToday] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);

  const [salesData, setSalesData] = useState([]);

  useEffect(() => {
    const u = getAuthUser();
    if (u) setUser(u);
  }, []);

  // Chart colors
  const axisColor = isDark ? "#cbd5e1" : "#9ca3af";
  const gridColor = isDark ? "#334155" : "#e5e7eb";
  const incomeColor = "#4f6bed";
  const expenseColor = "#22c38e";
  const areaFrom = isDark ? "rgba(79,107,237,0.28)" : "rgba(79,107,237,0.22)";
  const areaTo = isDark ? "rgba(79,107,237,0.05)" : "rgba(79,107,237,0.03)";

  const filteredInventory = useMemo(
    () =>
      inventory.filter((item) =>
        (item?.name || "").toLowerCase().includes(search.toLowerCase())
      ),
    [inventory, search]
  );

  /* ---------- Logout ---------- */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/"); // redirect to home
  };

  /* ---------- Fetch KPIs + lists ---------- */
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);

        const [statsRes, invRes, customerRes] = await Promise.all([
          axios.get(`${API_BASE}/api/medicines/stats`, { headers: getAuthHeaders() }),
          axios.get(`${API_BASE}/api/medicines`, { params: { page: 1, limit: 50 }, headers: getAuthHeaders() }),
          axios.get(`${API_BASE}/api/customers/stats/total`, { headers: getAuthHeaders() }),
        ]);

        const today = new Date();
        const todayStr = iso(today);
        const allTimeFrom = "1970-01-01";

        const [allTimeSum, todaySum] = await Promise.all([
          axios.get(`${API_BASE}/api/reports/sales/summary`, {
            params: { from: allTimeFrom, to: todayStr },
            headers: getAuthHeaders(),
          }),
          axios.get(`${API_BASE}/api/reports/sales/summary`, {
            params: { from: todayStr, to: todayStr },
            headers: getAuthHeaders(),
          }),
        ]);

        if (!mounted) return;

        setTotalMedicines(statsRes.data.totalMedicines || 0);
        setOutOfStock(statsRes.data.outOfStock || 0);
        setExpiringSoon(statsRes.data.expiringSoonList || []);
        setInventory(invRes.data.medicines || []);
        setTotalCustomers(customerRes.data.totalCustomers || 0);

        setTotalRevenue(Number(allTimeSum.data?.itemsTotal ?? 0));
        setRevenueToday(Number(todaySum.data?.itemsTotal ?? 0));
        setTotalOrders(Number(allTimeSum.data?.totalOrders ?? 0));
      } catch (err) {
        console.error("Dashboard load error", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  /* ---------- Fetch chart ---------- */
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const today = new Date();
        const year = today.getFullYear();
        const from = new Date(year, 0, 1);
        const to = new Date(year, 11, 31);

        const daily = await axios.get(`${API_BASE}/api/reports/sales/daily`, {
          params: { from: iso(from), to: iso(to) },
          headers: getAuthHeaders(),
        });

        if (!mounted) return;
        const days = Array.isArray(daily.data?.days) ? daily.data.days : [];
        const chart = buildMonthlySeries(days, year);
        setSalesData(chart);
      } catch (e) {
        console.error("Sales chart load error", e);
      }
    })();
    return () => (mounted = false);
  }, []);

  /* ---------- Trend vs yesterday ---------- */
  const revenueYesterday = useMemo(() => {
    if (!salesData?.length) return 0;
    const prev = salesData[salesData.length - 2]?.incomes ?? 0;
    return prev || 0;
  }, [salesData]);

  const pctDelta = useMemo(() => {
    const y = revenueYesterday || 0;
    if (!y) return null;
    return ((revenueToday - y) / y) * 100;
  }, [revenueToday, revenueYesterday]);

  const sparkline = salesData.slice(-10).map((d) => ({ ...d, revenue: d.incomes }));

  return (
    <div className="md:ml-5 md:mt-5 mt-16 sm:mt-10 w-full">
      <div className="min-h-screen p-4 sm:p-6 bg-gradient-to-br from-white via-indigo-50/60 to-gray-100 dark:from-gray-950 dark:via-slate-900 dark:to-black">
        
        {/* Top bar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <i className="fas fa-chart-pie" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Executive Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Overview of sales, inventory, and customers
              </p>
            </div>
          </div>

          {/* 🔹 User Profile + Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center">
                <i className="fas fa-user text-indigo-600 dark:text-indigo-200" />
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.role}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition"
            >
              <i className="fas fa-sign-out-alt mr-1" /> Logout
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 sm:gap-6">
          <StatCard icon="fa-receipt" label="Total Orders" value={loading ? null : totalOrders} accent="sky" />
          <StatCard icon="fa-capsules" label="Total Medicines" value={loading ? null : totalMedicines} accent="indigo" />
          <StatCard icon="fa-triangle-exclamation" label="Out of Stock" value={loading ? null : outOfStock} accent="rose" />
          <StatCard icon="fa-users" label="Total Customers" value={loading ? null : totalCustomers} accent="emerald" />
          <StatCard icon="fa-sack-dollar" label="Total Revenue" value={loading ? null : money(totalRevenue)} accent="violet" />
        </div>

        {/* Chart + Today */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mt-6">
          {/* SALES REPORT */}
          <div className="xl:col-span-2 rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-gray-200 dark:ring-slate-700 shadow-sm">
            <div className="px-5 pt-5 pb-2 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Sales Report</h3>
                <div className="mt-1 flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: incomeColor }} />
                    Incomes
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: expenseColor }} />
                    Expenses
                  </span>
                </div>
              </div>
              <div className="text-xs px-2 py-1 rounded-md bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-300">
                Year
              </div>
            </div>

            <div className="p-5">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGradMain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={areaFrom} />
                        <stop offset="100%" stopColor={areaTo} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={gridColor} strokeDasharray="4 4" />
                    <XAxis
                      dataKey="month"
                      stroke={axisColor}
                      tickMargin={8}
                      axisLine={false}
                      tickLine={false}
                      padding={{ left: 0, right: 0 }}
                    />
                    <YAxis
                      stroke={axisColor}
                      width={44}
                      tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                      domain={[0, "dataMax"]}
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ stroke: "#9ca3af", strokeDasharray: "3 3" }}
                      formatter={(v, n) => [money(v), n === "incomes" || n === "incomesProjected" ? "Incomes" : "Expenses"]}
                      contentStyle={{
                        background: "#111827",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: 8,
                        padding: "6px 10px",
                      }}
                      labelStyle={{ color: "#9ca3af" }}
                    />
                    <Area type="monotone" dataKey="incomes" fill="url(#revGradMain)" stroke="none" />
                    <Line
                      type="monotone"
                      dataKey="incomes"
                      stroke={incomeColor}
                      strokeWidth={3}
                      connectNulls
                      dot={false}
                      activeDot={{ r: 5, fill: incomeColor, stroke: "#ffffff", strokeWidth: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="incomesProjected"
                      stroke={incomeColor}
                      strokeWidth={3}
                      strokeDasharray="3 4"
                      dot={false}
                      connectNulls
                    />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke={expenseColor}
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5, fill: expenseColor, stroke: "#ffffff", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* REVENUE TODAY */}
          <div className="rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <i className="fas fa-money-bill-wave text-emerald-500" />
                Revenue Today
              </h4>
              {pctDelta != null && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    pctDelta >= 0
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-800"
                      : "bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:ring-rose-800"
                  }`}
                  title="Change vs yesterday"
                >
                  <i className={`fas ${pctDelta >= 0 ? "fa-arrow-up" : "fa-arrow-down"}`} />
                  {Math.abs(pctDelta).toFixed(1)}%
                </span>
              )}
            </div>

            <div className="text-4xl font-black tracking-tight text-gray-900 dark:text-gray-100">
              {loading ? <Skeleton w="10ch" h="2.6rem" /> : money(revenueToday)}
            </div>

            <div className="h-12 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={sparkline} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={areaFrom} />
                      <stop offset="100%" stopColor={areaTo} />
                    </linearGradient>
                  </defs>
                  <YAxis hide domain={["dataMin", "dataMax"]} />
                  <XAxis hide dataKey="month" />
                  <Area type="monotone" dataKey="revenue" fill="url(#sparkGrad)" stroke="none" />
                  <Line type="monotone" dataKey="revenue" stroke={incomeColor} dot={false} strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="text-sm text-gray-500 dark:text-gray-400">
              Yesterday: {money(revenueYesterday)}
            </div>
          </div>
        </div>

        {/* Inventory + Expiring Soon */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mt-6">
          <Panel title="Inventory" icon="fa-warehouse">
            <div className="mb-3">
              <div className="relative">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name…"
                  className="w-full rounded-xl bg-white/90 dark:bg-white/5 backdrop-blur-sm ring-1 ring-gray-200/60 dark:ring-white/10 pl-9 pr-3 py-2 text-sm outline-none focus:ring-indigo-500/60"
                />
              </div>
            </div>

            <div className="overflow-y-auto max-h-80 rounded-xl ring-1 ring-gray-200/60 dark:ring-white/10">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-gray-50/90 dark:bg-white/5 backdrop-blur-sm z-10">
                  <tr className="text-gray-600 dark:text-gray-300">
                    <th className="p-3">#</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={i} className="border-t border-gray-100/60 dark:border-white/10">
                        <td className="p-3"><Skeleton w="2ch" /></td>
                        <td className="p-3"><Skeleton w="16ch" /></td>
                        <td className="p-3"><Skeleton w="10ch" /></td>
                        <td className="p-3"><Skeleton w="6ch" /></td>
                      </tr>
                    ))
                  ) : filteredInventory.length ? (
                    filteredInventory.map((item, index) => (
                      <tr
                        key={item._id}
                        className="border-t border-gray-100/60 dark:border-white/10 hover:bg-gray-50/60 dark:hover:bg-white/5 transition"
                      >
                        <td className="p-3 font-medium">{index + 1}</td>
                        <td className="p-3">{item.name}</td>
                        <td className="p-3">{item.category}</td>
                        <td
                          className={`p-3 font-semibold ${
                            item.quantity === 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-indigo-700 dark:text-indigo-300"
                          }`}
                        >
                          {item.quantity}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-gray-500 dark:text-gray-400">
                        <i className="fas fa-inbox mr-2" />
                        No items found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Expiring Soon" icon="fa-hourglass-half">
            <div className="overflow-y-auto max-h-80 rounded-xl ring-1 ring-gray-200/60 dark:ring-white/10">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-gray-50/90 dark:bg-white/5 backdrop-blur-sm z-10">
                  <tr className="text-gray-600 dark:text-gray-300">
                    <th className="p-3">#</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Expiry Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={i} className="border-t border-gray-100/60 dark:border-white/10">
                        <td className="p-3"><Skeleton w="2ch" /></td>
                        <td className="p-3"><Skeleton w="16ch" /></td>
                        <td className="p-3"><Skeleton w="10ch" /></td>
                        <td className="p-3"><Skeleton w="8ch" /></td>
                      </tr>
                    ))
                  ) : expiringSoon.length ? (
                    expiringSoon.map((item, index) => (
                      <tr
                        key={`${item.name}-${item.expiryDate}-${index}`}
                        className="border-t border-gray-100/60 dark:border-white/10 hover:bg-gray-50/60 dark:hover:bg-white/5 transition"
                      >
                        <td className="p-3 font-medium">{index + 1}</td>
                        <td className="p-3">{item.name}</td>
                        <td className="p-3">{new Date(item.expiryDate).toLocaleDateString()}</td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-current/70" />
                            Expiring
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-gray-500 dark:text-gray-400">
                        <i className="fas fa-inbox mr-2" />
                        Nothing expiring soon.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ---------- UI components ---------- */
function StatCard({ icon, label, value, accent = "indigo" }) {
  const accentMap = {
    indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-900/30 dark:text-violet-300",
    sky: "bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300",
  };
  return (
    <div className="rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${accentMap[accent]}`}>
          <i className={`fas ${icon} text-xl`} />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <div className="mt-1 text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            {value == null ? <Skeleton w="8ch" h="1.9rem" /> : value}
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, icon, children }) {
  return (
    <div className="rounded-3xl bg-white/80 dark:bg-white/5 backdrop-blur-xl ring-1 ring-gray-200/60 dark:ring-white/10 shadow-xl">
      <div className="px-5 py-4 flex items-center gap-2">
        <i className={`fas ${icon} text-indigo-500`} />
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      </div>
      <div className="px-5 pb-5">{children}</div>
    </div>
  );
}

function Skeleton({ w = "100%", h = "1rem" }) {
  return (
    <span
      className="inline-block animate-pulse rounded bg-gray-200 dark:bg-gray-700"
      style={{ width: w, height: h }}
    />
  );
}
