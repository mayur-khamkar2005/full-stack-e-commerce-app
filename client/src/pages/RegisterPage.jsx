import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useUiStore } from "../store/uiStore";

const RegisterPage = () => {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const pushToast = useUiStore((state) => state.pushToast);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (error) {
      pushToast({
        title: "Registration failed",
        description: error.message,
        tone: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="card-strong p-6 sm:p-8">
        <h1 className="section-title">Create your account</h1>
        <p className="mt-3 text-sm muted">
          Set up a secure account to manage cart, wishlist, reviews, and orders.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Full name</span>
            <input
              className="input"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
            />
          </label>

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
            {isLoading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm muted">
          Already have an account?{" "}
          <Link className="font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100" to="/login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
