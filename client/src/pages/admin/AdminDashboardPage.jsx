import { useEffect, useState } from "react";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import StatCard from "../../components/admin/StatCard";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { adminService } from "../../services/adminService";
import { useUiStore } from "../../store/uiStore";
import { formatCurrency, formatDate } from "../../utils/formatters";

const AdminDashboardPage = () => {
  const pushToast = useUiStore((state) => state.pushToast);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setIsLoading(true);

      try {
        const dashboard = await adminService.getDashboard();

        if (active) {
          setData(dashboard);
        }
      } catch (error) {
        pushToast({
          title: "Dashboard unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [pushToast]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="section-stack">
      <div>
        <h1 className="section-title">Admin dashboard</h1>
        <p className="mt-2 text-sm muted">High-level visibility into catalog, revenue, orders, and stock risk.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard description="Registered shoppers and administrators." title="Users" value={data.stats.usersCount} />
        <StatCard description="Products currently stored in the catalog." title="Products" value={data.stats.productsCount} />
        <StatCard description="All orders created through checkout." title="Orders" value={data.stats.ordersCount} />
        <StatCard description="Gross revenue tracked from order totals." title="Revenue" value={formatCurrency(data.stats.revenue)} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="card-strong p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display sm:text-2xl">Recent orders</h2>
              <p className="mt-2 text-sm muted">Monitor fresh orders and status transitions.</p>
            </div>
            <div className="rounded-2xl border border-black/10 px-3.5 py-2.5 text-sm font-semibold dark:border-white/10">
              {data.stats.pendingOrders} pending
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {data.recentOrders.map((order) => (
              <article key={order._id} className="rounded-3xl border p-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-display">{order.orderNumber}</h3>
                    <p className="mt-2 text-sm muted">
                      {order.user?.name || "Customer"} | {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.orderStatus} />
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="muted">{order.items.length} items</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card-strong p-5 sm:p-6">
          <h2 className="text-xl font-display sm:text-2xl">Low stock alerts</h2>
          <p className="mt-2 text-sm muted">Products that may need replenishment soon.</p>

          <div className="mt-5 space-y-3">
            {data.lowStockProducts.length ? (
              data.lowStockProducts.map((product) => (
                <div key={product._id} className="rounded-3xl border p-4" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-semibold">{product.name}</h3>
                      <p className="mt-1 text-sm muted">
                        {product.category} | {product.brand}
                      </p>
                    </div>
                    <span className="rounded-full border border-black/10 px-3 py-1 text-sm font-semibold dark:border-white/10">
                      {product.stock} left
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed p-6 text-sm muted" style={{ borderColor: "var(--border)" }}>
                No low stock products right now.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
