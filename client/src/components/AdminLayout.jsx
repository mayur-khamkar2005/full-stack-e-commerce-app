import { useEffect } from "react";
import { BarChart3, ChevronLeft, LogOut, Package, ShoppingBag } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { adminLinks } from "../utils/constants";
import { useAuthStore } from "../store/authStore";
import { ToastRegion } from "./ui/ToastRegion";

const iconMap = {
  Dashboard: BarChart3,
  Products: Package,
  Orders: ShoppingBag,
};

const AdminLayout = () => {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const token = useAuthStore((state) => state.token);
  const fetchCurrentUser = useAuthStore((state) => state.fetchCurrentUser);

  useEffect(() => {
    if (token) {
      fetchCurrentUser().catch(() => null);
    }
  }, [token, fetchCurrentUser]);

  return (
    <div className="shell py-4 sm:py-5">
      <div className="page-grid">
        <aside className="card-strong h-fit p-4 sm:p-5">
          <button className="btn-secondary mb-4 w-full justify-start" onClick={() => navigate("/")} type="button">
            <ChevronLeft className="h-4 w-4" />
            Back to storefront
          </button>
          <div className="space-y-2">
            {adminLinks.map((link) => {
              const Icon = iconMap[link.label];

              return (
                <NavLink
                  key={link.href}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.875rem] font-semibold transition ${
                      isActive
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                        : "hover:bg-zinc-900/5 dark:hover:bg-white/5"
                    }`
                  }
                  to={link.href}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              );
            })}
          </div>
          <button
            className="btn-secondary mt-4 w-full justify-start"
            onClick={() => {
              logout();
              navigate("/");
            }}
            type="button"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </aside>
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
      <ToastRegion />
    </div>
  );
};

export default AdminLayout;
