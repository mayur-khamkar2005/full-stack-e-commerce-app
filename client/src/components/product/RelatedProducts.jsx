import ProductCard from "../ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";

const RelatedProducts = ({
  title,
  description,
  products = [],
  isLoading = false,
  emptyMessage = "No products available right now.",
}) => (
  <section className="space-y-4">
    <div>
      <h2 className="section-title">{title}</h2>
      {description ? <p className="mt-2 text-sm muted">{description}</p> : null}
    </div>

    {isLoading ? (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    ) : products.length ? (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    ) : (
      <div
        className="rounded-3xl border border-dashed px-5 py-10 text-center text-sm muted"
        style={{ borderColor: "var(--border)" }}
      >
        {emptyMessage}
      </div>
    )}
  </section>
);

export default RelatedProducts;
