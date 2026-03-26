import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useUiStore } from "../store/uiStore";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const pushToast = useUiStore((state) => state.pushToast);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const redirectTo = location.state?.from?.pathname || "/";

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      pushToast({
        title: "Login failed",
        description: error.message,
        tone: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="card-strong p-6 sm:p-8">
        <h1 className="section-title">Welcome back</h1>
        <p className="mt-3 text-sm muted">
          Sign in to sync your cart, wishlist, orders, and admin tools.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Email</span>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Password</span>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
            />
          </label>

          <button className="btn-primary w-full" disabled={isLoading} type="submit">
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm muted">
          New here?{" "}
          <Link className="font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100" to="/register">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
