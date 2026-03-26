import { ShoppingCart, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import QuantitySelector from "../components/QuantitySelector";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { useUiStore } from "../store/uiStore";
import { formatCurrency } from "../utils/formatters";
import {
  formatVariantLabel,
  getPrimaryProductImage,
} from "../utils/productOptions";

const CartPage = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const pushToast = useUiStore((state) => state.pushToast);
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => {
    if (token) {
      fetchCart().catch(() => null);
    }
  }, [token, fetchCart]);

  if (!token) {
    return (
      <EmptyState
        actionLabel="Sign in to continue"
        description="Your cart is tied to your account so totals, orders, and wishlist stay in sync."
        icon={ShoppingCart}
        onAction={() => navigate("/login")}
        title="Sign in to use your cart"
      />
    );
  }

  if (isLoading && !cart.items.length) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading cart..." />
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <EmptyState
        actionLabel="Browse products"
        description="Your cart is currently empty. Explore the catalog and add something that fits your stack."
        icon={ShoppingCart}
        onAction={() => navigate("/")}
        title="Your cart is empty"
      />
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
      <section className="space-y-4">
        <div>
          <h1 className="section-title">Cart</h1>
          <p className="mt-2 text-sm muted">{cart.itemCount} items ready for checkout.</p>
        </div>

        {cart.items.map((item) => {
          const product = item.product || item;

          return (
            <article key={item._id} className="card-strong flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
              <img
                alt={item.name}
                className="h-20 w-20 flex-shrink-0 rounded-3xl border border-black/10 object-cover dark:border-white/10 sm:h-24 sm:w-24"
                decoding="async"
                loading="lazy"
                src={item.image || getPrimaryProductImage(product)}
              />

              <div className="min-w-0 flex-1">
                <Link className="text-lg font-display transition hover:opacity-70 sm:text-xl" to={`/product/${item.slug}`}>
                  {item.name}
                </Link>
                <p className="mt-2 text-sm muted">{product?.brand || "Curated product"}</p>
                {formatVariantLabel(item) ? (
                  <p className="mt-1 text-xs muted">{formatVariantLabel(item)}</p>
                ) : null}
                <p className="mt-4 text-lg font-display">{formatCurrency(item.price)}</p>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <QuantitySelector
                  debounceMs={180}
                  max={Math.max(product?.stock || item.stock || 1, 1)}
                  onChange={async (value) => {
                    try {
                      await updateItem(item._id, value);
                    } catch (error) {
                      pushToast({
                        title: "Cart update failed",
                        description: error.message,
                        tone: "error",
                      });
                    }
                  }}
                  value={item.quantity}
                />
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    try {
                      await removeItem(item._id);
                    } catch (error) {
                      pushToast({
                        title: "Remove failed",
                        description: error.message,
                        tone: "error",
                      });
                    }
                  }}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <aside className="card-strong h-fit p-5 sm:p-6">
        <h2 className="text-xl font-display sm:text-2xl">Order summary</h2>
        <div className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="muted">Subtotal</span>
            <span>{formatCurrency(cart.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="muted">Shipping</span>
            <span>{cart.shippingFee ? formatCurrency(cart.shippingFee) : "Free"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="muted">Tax</span>
            <span>{formatCurrency(cart.taxFee)}</span>
          </div>
          <div className="flex items-center justify-between border-t pt-4 text-lg font-display" style={{ borderColor: "var(--border)" }}>
            <span>Total</span>
            <span>{formatCurrency(cart.total)}</span>
          </div>
        </div>

        <button className="btn-primary mt-5 w-full" onClick={() => navigate("/checkout")} type="button">
          Continue to checkout
        </button>
        <button className="btn-secondary mt-3 w-full" onClick={() => navigate("/")} type="button">
          Keep shopping
        </button>
      </aside>
    </div>
  );
};

export default CartPage;
