import { Heart, ShoppingBag, Truck } from "lucide-react";
import QuantitySelector from "../QuantitySelector";
import { formatCurrency } from "../../utils/formatters";
import RatingStars from "./RatingStars";

const ProductInfo = ({
  product,
  selectedVariant,
  isWishlisted,
  quantity,
  onQuantityChange,
  onAddToCart,
  onToggleWishlist,
}) => {
  const currentStock = selectedVariant?.stock ?? product.stock;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] dark:border-white/10">
          {product.category}
        </span>
        <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] dark:border-white/10">
          {product.brand}
        </span>
        {product.isFeatured ? (
          <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white dark:bg-zinc-100 dark:text-zinc-950">
            Featured
          </span>
        ) : null}
      </div>

      <div>
        <h1 className="text-[2rem] font-display leading-tight xs:text-[2.4rem] sm:text-[2.9rem]">
          {product.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 muted sm:text-[0.975rem]">
          {product.description}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="text-[1.85rem] font-display xs:text-[2.2rem]">
            {formatCurrency(product.price)}
          </p>
          {product.compareAtPrice ? (
            <p className="mt-2 text-sm line-through muted">
              {formatCurrency(product.compareAtPrice)}
            </p>
          ) : null}
        </div>
        <div className="rounded-2xl border border-black/10 px-3.5 py-2.5 dark:border-white/10">
          <RatingStars
            reviewCount={product.reviewCount}
            showValue
            size="lg"
            value={product.averageRating}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl border border-black/10 bg-zinc-100/60 p-3.5 dark:border-white/10 dark:bg-zinc-950/70">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">Stock</p>
          <p className="mt-2.5 text-base font-semibold sm:text-lg">
            {currentStock > 0 ? `${currentStock} ready to ship` : "Sold out"}
          </p>
        </div>
        <div className="rounded-3xl border border-black/10 bg-zinc-100/60 p-3.5 dark:border-white/10 dark:bg-zinc-950/70">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">Selected</p>
          <p className="mt-2.5 text-base font-semibold sm:text-lg">
            {[selectedVariant?.size, selectedVariant?.color].filter(Boolean).join(" / ") || "One size"}
          </p>
        </div>
        <div className="rounded-3xl border border-black/10 bg-zinc-100/60 p-3.5 dark:border-white/10 dark:bg-zinc-950/70">
          <div className="flex items-center gap-2.5">
            <Truck className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">Shipping</p>
          </div>
          <p className="mt-2.5 text-base font-semibold sm:text-lg">Free over $250</p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 xs:flex-row xs:flex-wrap">
        <QuantitySelector
          debounceMs={0}
          max={Math.max(currentStock, 1)}
          onChange={onQuantityChange}
          value={quantity}
        />
        <button
          className="btn-primary min-w-[10rem] flex-1 xs:flex-none"
          disabled={currentStock <= 0}
          onClick={onAddToCart}
          type="button"
        >
          <ShoppingBag className="h-4 w-4" />
          {currentStock > 0 ? "Add to bag" : "Sold out"}
        </button>
        <button className="btn-secondary min-w-[8.75rem] flex-1 xs:flex-none" onClick={onToggleWishlist} type="button">
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          {isWishlisted ? "Saved" : "Wishlist"}
        </button>
      </div>
    </div>
  );
};

export default ProductInfo;
