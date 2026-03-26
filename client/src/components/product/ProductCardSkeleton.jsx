const ProductCardSkeleton = () => (
  <article className="card-strong overflow-hidden">
    <div className="aspect-[4/5] animate-pulse bg-zinc-200 dark:bg-zinc-900" />
    <div className="space-y-4 p-5">
      <div className="h-4 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
      <div className="space-y-2">
        <div className="h-6 w-4/5 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
        <div className="h-4 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
        <div className="h-4 w-3/4 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
      </div>
      <div className="h-10 w-full animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
    </div>
  </article>
);

export default ProductCardSkeleton;
