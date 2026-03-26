import { PackageCheck } from "lucide-react";
import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { orderService } from "../services/orderService";
import { useUiStore } from "../store/uiStore";
import { formatCurrency, formatDate } from "../utils/formatters";
import { formatVariantLabel } from "../utils/productOptions";

const OrdersPage = () => {
  const pushToast = useUiStore((state) => state.pushToast);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setIsLoading(true);

      try {
        const data = await orderService.getMyOrders();

        if (active) {
          setOrders(data);
        }
      } catch (error) {
        pushToast({
          title: "Orders unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, [pushToast]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading orders..." />
      </div>
    );
  }

  if (!orders.length) {
    return (
      <EmptyState
        description="Orders will appear here after you complete checkout."
        icon={PackageCheck}
        title="No orders yet"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Your orders</h1>
        <p className="mt-2 text-sm muted">Track placed orders, totals, and statuses in one place.</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order._id} className="card-strong p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-2xl font-display">{order.orderNumber}</h2>
                <p className="mt-2 text-sm muted">
                  {formatDate(order.createdAt)} | {order.items.length} items | {order.paymentMethod.toUpperCase()}
                </p>
              </div>
              <OrderStatusBadge status={order.orderStatus} />
            </div>

            <div className="mt-6 grid gap-3">
              {order.items.map((item) => (
                <div key={`${order._id}-${item.sku || item.product?._id || item.product}`} className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: "var(--border)" }}>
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

            <div className="mt-6 flex flex-col gap-2 border-t pt-4 text-sm sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--border)" }}>
              <span className="muted">
                Payment: <span className="capitalize">{order.paymentStatus}</span>
              </span>
              <span className="text-lg font-display">{formatCurrency(order.total)}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default OrdersPage;
