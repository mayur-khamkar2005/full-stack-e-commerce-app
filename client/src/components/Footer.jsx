import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="mt-10 border-t py-6 sm:mt-12 sm:py-7" style={{ borderColor: "var(--border)" }}>
    <div className="shell flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-base font-display sm:text-lg">NovaCart Commerce</p>
        <p className="mt-2 text-sm muted">
          MERN storefront with custom auth, cart, checkout, reviews, wishlist, and admin controls.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 text-[0.875rem] font-semibold">
        <Link className="muted transition hover:text-[var(--text)]" to="/">
          Shop
        </Link>
        <Link className="muted transition hover:text-[var(--text)]" to="/cart">
          Cart
        </Link>
        <Link className="muted transition hover:text-[var(--text)]" to="/orders">
          Orders
        </Link>
      </div>
    </div>
  </footer>
);

export default Footer;
