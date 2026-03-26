import { useEffect, useState } from "react";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import Pagination from "../../components/Pagination";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { adminService } from "../../services/adminService";
import { useUiStore } from "../../store/uiStore";
import { orderStatusOptions } from "../../utils/constants";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { formatVariantLabel } from "../../utils/productOptions";

const AdminOrdersPage = () => {
  const pushToast = useUiStore((state) => state.pushToast);
  const [data, setData] = useState({
    orders: [],
    pagination: { page: 1, pages: 1 },
  });
  const [filters, setFilters] = useState({
    page: 1,
    orderStatus: "all",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async (pageOverride = filters.page) => {
    setIsLoading(true);

    try {
      const response = await adminService.getOrders({
        page: pageOverride,
        limit: 8,
        ...(filters.orderStatus !== "all" ? { orderStatus: filters.orderStatus } : {}),
      });
      setData(response);
    } catch (error) {
      pushToast({
        title: "Orders unavailable",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(filters.page);
  }, [filters.page, filters.orderStatus]);

  const handleStatusChange = async (order, orderStatus) => {
    setUpdatingId(order._id);

    try {
      await adminService.updateOrderStatus(order._id, {
        orderStatus,
        paymentStatus: order.paymentStatus,
      });
      pushToast({
        title: "Order updated",
        description: `${order.orderNumber} is now ${orderStatus}.`,
        tone: "success",
      });
      await fetchOrders();
    } catch (error) {
      pushToast({
        title: "Update failed",
        description: error.message,
        tone: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="section-stack">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="section-title">Order management</h1>
          <p className="mt-2 text-sm muted">Review all customer orders and move them across fulfillment states.</p>
        </div>
        <select
          className="input w-full max-w-56"
          value={filters.orderStatus}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              orderStatus: event.target.value,
              page: 1,
            }))
          }
        >
          <option value="all">All statuses</option>
          {orderStatusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex min-h-[45vh] items-center justify-center">
          <LoadingSpinner label="Loading orders..." />
        </div>
      ) : (
        <>
          <div className="space-y-3.5">
            {data.orders.map((order) => (
              <article key={order._id} className="card-strong p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-xl font-display sm:text-2xl">{order.orderNumber}</h2>
                    <p className="mt-2 text-sm muted">
                      {order.user?.name || "Customer"} | {order.user?.email || "No email"} | {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <OrderStatusBadge status={order.orderStatus} />
                    <select
                      className="input min-w-[10rem]"
                      disabled={updatingId === order._id}
                      value={order.orderStatus}
                      onChange={(event) => handleStatusChange(order, event.target.value)}
                    >
                      {orderStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5">
                  {order.items.map((item) => (
                    <div key={`${order._id}-${item.sku || item.product?._id || item.product}`} className="rounded-2xl border px-4 py-3" style={{ borderColor: "var(--border)" }}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{item.name}</p>
                          <p className="mt-1 text-xs muted">
                            Qty {item.quantity}
                            {formatVariantLabel(item) ? ` | ${formatVariantLabel(item)}` : ""}
                          </p>
                        </div>
                        <span className="text-sm">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--border)" }}>
                  <span className="muted">
                    Payment: <span className="capitalize">{order.paymentStatus}</span>
                  </span>
                  <span className="text-lg font-display">{formatCurrency(order.total)}</span>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            onChange={(page) => setFilters((current) => ({ ...current, page }))}
            page={data.pagination.page}
            pages={data.pagination.pages}
          />
        </>
      )}
    </div>
  );
};

export default AdminOrdersPage;
