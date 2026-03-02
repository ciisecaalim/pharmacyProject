import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { path: "/dashbord", label: "Dashboard", icon: "fa-home", end: true },
    { path: "/dashbord/ListMedicines", label: "Medicines", icon: "fa-capsules" },
    { path: "/dashbord/orders", label: "Orders", icon: "fa-shopping-cart" },
    { path: "/dashbord/ListCustomers", label: "Customers", icon: "fa-users" },
    { path: "/dashbord/reports", label: "Reports", icon: "fa-chart-line" },
    { path: "/dashbord/ListUsers", label: "Users", icon: "fa-users" },
    { path: "/dashbord/settings", label: "Settings", icon: "fa-cog" },
  ];

  const base =
    "flex items-center gap-3 px-2 py-2 rounded-lg transition relative";
  const active =
    "bg-blue-700 text-white font-semibold before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-1 before:bg-white/80 before:rounded-full pl-3";
  const idle = "hover:bg-blue-800";

  /* ---------- Logout ---------- */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/"); // redirect to home
  };

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 text-2xl text-blue-900"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <i className="fas fa-bars" />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-blue-900 text-white p-6 flex flex-col justify-between transform transition-transform duration-300 z-40
        ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold flex items-center">
            <i className="fas fa-prescription-bottle-medical mr-2" /> PHARMACY
          </h1>
          <button
            className="md:hidden text-2xl"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <i className="fas fa-times" />
          </button>
        </div>

        {/* Nav */}
        <nav className="space-y-4 flex-1">
          {navItems.map(({ path, label, icon, end }, idx) => (
            <NavLink
              key={idx}
              to={path}
              end={end}
              onClick={() => setOpen(false)} // close on mobile click
              className={({ isActive }) =>
                `${base} ${isActive ? active : idle}`
              }
              aria-label={label}
            >
              <i className={`fas ${icon}`} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer with Logout */}
        <div className="space-y-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold transition"
          >
            <i className="fas fa-sign-out-alt" />
            Logout
          </button>
          <p className="text-sm text-blue-200 text-center">
            &copy; {new Date().getFullYear()} Pharmacy
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
