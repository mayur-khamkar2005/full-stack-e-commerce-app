export const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="flex flex-col items-center gap-3">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-100" />
    <p className="text-sm muted">{label}</p>
  </div>
);
