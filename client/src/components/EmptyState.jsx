const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="card-strong flex flex-col items-center justify-center px-6 py-16 text-center">
    {Icon ? (
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
        <Icon className="h-7 w-7" />
      </div>
    ) : null}
    <h2 className="text-2xl font-display">{title}</h2>
    <p className="mt-3 max-w-md text-sm muted">{description}</p>
    {actionLabel && onAction ? (
      <button className="btn-primary mt-6" onClick={onAction} type="button">
        {actionLabel}
      </button>
    ) : null}
  </div>
);

export default EmptyState;
