import { useEffect, useState } from "react";
import { CreditCard, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { paymentMethods } from "../utils/constants";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { useUiStore } from "../store/uiStore";
import { orderService } from "../services/orderService";
import { formatCurrency } from "../utils/formatters";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { formatVariantLabel } from "../utils/productOptions";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const cart = useCartStore((state) => state.cart);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const isCartLoading = useCartStore((state) => state.isLoading);
  const resetCart = useCartStore((state) => state.resetCart);
  const pushToast = useUiStore((state) => state.pushToast);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    shippingAddress: {
      fullName: user?.name || "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
      phone: "",
    },
    paymentMethod: "card",
    notes: "",
  });

  useEffect(() => {
    fetchCart().catch(() => null);
  }, [fetchCart]);

  const handleAddressChange = (key, value) => {
    setForm((current) => ({
      ...current,
      shippingAddress: {
        ...current.shippingAddress,
        [key]: value,
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const order = await orderService.createOrder(form);
      resetCart();
      pushToast({
        title: "Order placed",
        description: `Order ${order.orderNumber} was created successfully.`,
        tone: "success",
      });
      navigate("/orders");
    } catch (error) {
      pushToast({
        title: "Checkout failed",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCartLoading && !cart.items.length) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner label="Preparing checkout..." />
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <EmptyState
        actionLabel="Return to cart"
        description="Add at least one product before you start the checkout flow."
        icon={ShoppingBag}
        onAction={() => navigate("/cart")}
        title="Your cart is empty"
      />
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
      <form className="card-strong space-y-5 p-5 sm:p-6" onSubmit={handleSubmit}>
        <div>
          <h1 className="section-title">Checkout</h1>
          <p className="mt-2 text-sm muted">Shipping, payment, and final review in one clean flow.</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Full name</span>
            <input className="input" value={form.shippingAddress.fullName} onChange={(event) => handleAddressChange("fullName", event.target.value)} />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Address line 1</span>
            <input className="input" value={form.shippingAddress.line1} onChange={(event) => handleAddressChange("line1", event.target.value)} />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Address line 2</span>
            <input className="input" value={form.shippingAddress.line2} onChange={(event) => handleAddressChange("line2", event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">City</span>
            <input className="input" value={form.shippingAddress.city} onChange={(event) => handleAddressChange("city", event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">State</span>
            <input className="input" value={form.shippingAddress.state} onChange={(event) => handleAddressChange("state", event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Postal code</span>
            <input className="input" value={form.shippingAddress.postalCode} onChange={(event) => handleAddressChange("postalCode", event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Country</span>
            <input className="input" value={form.shippingAddress.country} onChange={(event) => handleAddressChange("country", event.target.value)} />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Phone number</span>
            <input className="input" value={form.shippingAddress.phone} onChange={(event) => handleAddressChange("phone", event.target.value)} />
          </label>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <CreditCard className="h-5 w-5" />
            <h2 className="text-lg font-display sm:text-xl">Payment method</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {paymentMethods.map((method) => (
              <label key={method.value} className="card flex cursor-pointer items-center gap-3 p-3.5">
                <input
                  checked={form.paymentMethod === method.value}
                  name="paymentMethod"
                  type="radio"
                  value={method.value}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      paymentMethod: event.target.value,
                    }))
                  }
                />
                <span className="text-sm font-semibold">{method.label}</span>
              </label>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Notes</span>
          <textarea
            className="input min-h-28"
            placeholder="Delivery instructions or apartment details"
            value={form.notes}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                notes: event.target.value,
              }))
            }
          />
        </label>

        <button className="btn-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Placing order..." : "Place order"}
        </button>
      </form>

      <aside className="card-strong h-fit p-5 sm:p-6">
        <h2 className="text-xl font-display sm:text-2xl">Review</h2>
        <div className="mt-5 space-y-3.5">
          {cart.items.map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{item.name}</p>
                <p className="mt-1 text-xs muted">
                  Qty {item.quantity}
                  {formatVariantLabel(item) ? ` | ${formatVariantLabel(item)}` : ""}
                </p>
              </div>
              <span className="text-sm">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-3 border-t pt-4 text-sm" style={{ borderColor: "var(--border)" }}>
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
          <div className="flex items-center justify-between text-lg font-display">
            <span>Total</span>
            <span>{formatCurrency(cart.total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default CheckoutPage;
