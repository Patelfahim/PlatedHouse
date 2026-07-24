import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LogoMark from "../common/LogoMark";

const navItems = [
  { label: "Dashboard", to: "/admin", icon: "dashboard", end: true },
  { label: "Inventory", to: "/admin/products", icon: "diamond" },
  { label: "Categories", to: "/admin/categories", icon: "category" },
  { label: "Orders", to: "/admin/orders", icon: "shopping_cart" },
  { label: "Returns", to: "/admin/returns", icon: "assignment_return" },
  { label: "Bespoke", to: "/admin/bespoke", icon: "draw" },
  { label: "Customers", to: "/admin/customers", icon: "groups" },
  { label: "Coupons", to: "/admin/coupons", icon: "sell" },
  { label: "Analytics", to: "/admin/analytics", icon: "bar_chart" },
  { label: "Email Blast", to: "/admin/email-blast", icon: "campaign" },
  { label: "Back to Store", to: "/", icon: "arrow_back" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-surface-container-lowest">
      <aside className="w-64 flex-shrink-0 bg-white border-r border-outline-variant/40 flex flex-col fixed h-full hidden lg:flex">
        <div className="p-unit-lg border-b border-outline-variant/30 flex items-center gap-2">
          <LogoMark size={32} />
          <div>
            <h1 className="font-headline-md text-headline-md text-primary leading-tight">
              Plated House
            </h1>
            <p className="font-body-md text-xs text-on-surface-variant opacity-70">
              Management Panel
            </p>
          </div>
        </div>

        <nav className="flex-1 p-unit-md flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-colors ${
                  isActive
                    ? "shiny-gold-gradient text-white shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container-low"
                }`
              }
            >
              <span className="material-symbols-outlined text-xl">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-unit-md border-t border-outline-variant/30 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full shiny-gold-gradient flex items-center justify-center text-white font-label-md flex-shrink-0">
            {user?.name?.slice(0, 2).toUpperCase() || "AD"}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="font-label-md text-label-sm text-on-surface truncate">
              {user?.name}
            </p>
            <p className="font-body-md text-xs text-on-surface-variant opacity-70">
              Super Admin
            </p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            aria-label="Logout"
            className="text-on-surface-variant hover:text-error"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-outline-variant/40 z-40 px-margin-mobile py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div>
            <h1 className="font-headline-md text-headline-md text-primary leading-tight text-sm">
              Plated House
            </h1>
            <p className="font-body-md text-[10px] text-on-surface-variant opacity-70 leading-tight">
              Management Panel
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin menu"
          className="text-on-surface-variant hover:text-primary"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <div
              className="absolute inset-0 bg-on-surface/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] bg-surface shadow-2xl p-unit-lg flex flex-col overflow-y-auto animate-fadeIn">
              <div className="flex items-center justify-between mb-unit-lg">
                <div className="flex items-center gap-2">
                  <div>
                    <h2 className="font-headline-md text-headline-md text-primary leading-tight">
                      Plated House
                    </h2>
                    <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                      Management Panel
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <span className="material-symbols-outlined text-on-surface-variant">
                    close
                  </span>
                </button>
              </div>

              <nav className="flex-1 flex flex-col gap-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-colors ${
                        isActive
                          ? "shiny-gold-gradient text-white shadow-sm"
                          : "text-on-surface-variant hover:bg-surface-container-low"
                      }`
                    }
                  >
                    <span className="material-symbols-outlined text-xl">
                      {item.icon}
                    </span>
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-auto pt-unit-lg border-t border-outline-variant/30 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full shiny-gold-gradient flex items-center justify-center text-white font-label-md flex-shrink-0">
                  {user?.name?.slice(0, 2).toUpperCase() || "AD"}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-label-md text-label-sm text-on-surface truncate">
                    {user?.name}
                  </p>
                  <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                    Super Admin
                  </p>
                </div>
                <button
                  onClick={() => {
                    logout();
                    navigate("/");
                    setMobileOpen(false);
                  }}
                  aria-label="Logout"
                  className="text-on-surface-variant hover:text-error"
                >
                  <span className="material-symbols-outlined">logout</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <main className="flex-1 lg:ml-64 p-margin-mobile md:p-unit-xl pt-20 lg:pt-unit-xl max-w-full overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
