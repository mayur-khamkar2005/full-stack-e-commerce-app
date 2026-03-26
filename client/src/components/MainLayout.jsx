import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { ToastRegion } from "./ui/ToastRegion";

const MainLayout = () => {
  const token = useAuthStore((state) => state.token);
  const fetchCurrentUser = useAuthStore((state) => state.fetchCurrentUser);
  const fetchCart = useCartStore((state) => state.fetchCart);

  useEffect(() => {
    if (!token) {
      return;
    }

    fetchCurrentUser().catch(() => null);
    fetchCart().catch(() => null);
  }, [token, fetchCurrentUser, fetchCart]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="shell pb-8 pt-3 sm:pb-10 sm:pt-4">
        <Outlet />
      </main>
      <Footer />
      <ToastRegion />
    </div>
  );
};

export default MainLayout;
