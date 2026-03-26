const ProductExperienceSkeleton = () => (
  <div className="section-stack">
    <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="card-strong overflow-hidden p-4">
        <div className="aspect-[4/5] animate-pulse rounded-[28px] bg-zinc-200 dark:bg-zinc-900" />
        <div className="mt-4 grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[4/5] animate-pulse rounded-[22px] bg-zinc-200 dark:bg-zinc-900"
            />
          ))}
        </div>
      </div>

      <div className="card-strong space-y-4 p-5">
        <div className="flex gap-2">
          <div className="h-8 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
          <div className="h-8 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
        </div>
        <div className="h-12 w-4/5 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
          <div className="h-4 w-11/12 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
          <div className="h-4 w-4/5 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-900" />
        </div>
        <div className="h-20 w-full animate-pulse rounded-[24px] bg-zinc-200 dark:bg-zinc-900" />
        <div className="h-16 w-full animate-pulse rounded-[24px] bg-zinc-200 dark:bg-zinc-900" />
      </div>
    </section>
  </div>
);

export default ProductExperienceSkeleton;
