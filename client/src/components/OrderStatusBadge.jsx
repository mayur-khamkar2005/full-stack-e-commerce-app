const statusClasses = {
  processing: "border border-zinc-400/40 bg-zinc-400/10 text-zinc-700 dark:text-zinc-200",
  confirmed: "border border-zinc-500/40 bg-zinc-500/10 text-zinc-700 dark:text-zinc-200",
  packed: "border border-zinc-600/40 bg-zinc-600/10 text-zinc-800 dark:text-zinc-100",
  shipped: "border border-zinc-700/40 bg-zinc-700/10 text-zinc-800 dark:text-zinc-100",
  delivered: "border border-zinc-900/40 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950",
  cancelled: "border border-zinc-500/25 bg-zinc-500/10 text-zinc-500",
};

const OrderStatusBadge = ({ status }) => (
  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClasses[status] || "border border-zinc-400/30 bg-zinc-400/10 text-zinc-500"}`}>
    {status}
  </span>
);

export default OrderStatusBadge;
