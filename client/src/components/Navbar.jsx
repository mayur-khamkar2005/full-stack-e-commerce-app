import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { useUiStore } from "../store/uiStore";
import ThemeToggle from "./ThemeToggle";

const linkClassName = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-[0.875rem] font-semibold transition ${
    isActive
      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
      : "text-zinc-600 hover:bg-zinc-900/5 dark:text-zinc-300 dark:hover:bg-white/5"
  }`;

const Navbar = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const cartCount = useCartStore((state) => state.cart.itemCount);
  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
  const openMobileMenu = useUiStore((state) => state.openMobileMenu);
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu);

  const navLinks = [
    { label: "Shop", href: "/" },
    ...(token ? [{ label: "Wishlist", href: "/wishlist" }] : []),
    ...(token ? [{ label: "Orders", href: "/orders" }] : []),
  ];

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate("/");
  };

  const handleNavigate = (href) => {
    closeMobileMenu();
    navigate(href);
  };

  return (
    <header className="sticky top-0 z-40 py-2">
      <div className="shell">
        <div className="card-strong border px-3 py-2.5 shadow-glow sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <Link className="flex min-w-0 items-center gap-2.5" to="/">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-display sm:text-[1.0625rem]">NovaCart</p>
                <p className="truncate text-[0.6875rem] uppercase tracking-[0.18em] muted sm:text-[0.75rem]">
                  Commerce Suite
                </p>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => (
                <NavLink key={link.href} className={linkClassName} end={link.href === "/"} to={link.href}>
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden items-center gap-2 lg:flex">
              {user?.role === "admin" ? (
                <button className="btn-secondary" onClick={() => navigate("/admin/dashboard")} type="button">
                  <LayoutDashboard className="h-4 w-4" />
                  Admin
                </button>
              ) : null}
              {token ? (
                <>
                  <button className="btn-secondary" onClick={() => navigate("/wishlist")} type="button">
                    <Heart className="h-4 w-4" />
                    Saved
                  </button>
                  <button className="btn-secondary" onClick={() => navigate("/orders")} type="button">
                    <User className="h-4 w-4" />
                    {user?.name?.split(" ")[0] || "Account"}
                  </button>
                  <button className="btn-secondary" onClick={handleLogout} type="button">
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button className="btn-secondary" onClick={() => navigate("/login")} type="button">
                  <User className="h-4 w-4" />
                  Sign in
                </button>
              )}
              <ThemeToggle />
              <button className="btn-primary" onClick={() => navigate("/cart")} type="button">
                <ShoppingCart className="h-4 w-4" />
                Cart
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{cartCount}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden">
              <ThemeToggle />
              <button className="btn-primary px-3" onClick={() => navigate("/cart")} type="button">
                <ShoppingCart className="h-4 w-4" />
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{cartCount}</span>
              </button>
              <button
                className="btn-secondary px-3"
                onClick={mobileMenuOpen ? closeMobileMenu : openMobileMenu}
                type="button"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen ? (
              <motion.div
                className="mt-3 border-t pt-3 lg:hidden"
                style={{ borderColor: "var(--border)" }}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex flex-col gap-2">
                  {navLinks.map((link) => (
                    <button
                      key={link.href}
                      className="btn-secondary justify-start"
                      onClick={() => handleNavigate(link.href)}
                      type="button"
                    >
                      {link.label}
                    </button>
                  ))}
                  {user?.role === "admin" ? (
                    <button
                      className="btn-secondary justify-start"
                      onClick={() => handleNavigate("/admin/dashboard")}
                      type="button"
                    >
                      Admin dashboard
                    </button>
                  ) : null}
                  {token ? (
                    <button className="btn-secondary justify-start" onClick={handleLogout} type="button">
                      Sign out
                    </button>
                  ) : (
                    <button
                      className="btn-secondary justify-start"
                      onClick={() => handleNavigate("/login")}
                      type="button"
                    >
                      Sign in
                    </button>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
