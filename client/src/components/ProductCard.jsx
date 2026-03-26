import { motion } from "framer-motion";
import { ArrowUpRight, Heart, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { useUiStore } from "../store/uiStore";
import { formatCurrency, getDiscountPercent } from "../utils/formatters";
import {
  getDefaultVariant,
  getPrimaryProductImage,
} from "../utils/productOptions";
import RatingStars from "./product/RatingStars";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const toggleWishlist = useAuthStore((state) => state.toggleWishlist);
  const addItem = useCartStore((state) => state.addItem);
  const pushToast = useUiStore((state) => state.pushToast);
  const isWishlisted = Boolean(
    user?.wishlist?.some((item) => item === product._id || item?._id === product._id)
  );
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const productLink = `/product/${product.slug || product._id}`;
  const hasVariants = Boolean(product.variants?.length);
  const defaultVariant = getDefaultVariant(product.variants);

  const requireAuth = () => {
    pushToast({
      title: "Please sign in",
      description: "You need an account for cart and wishlist actions.",
      tone: "info",
    });
    navigate("/login");
  };

  const handlePrimaryAction = async () => {
    if (hasVariants) {
      navigate(productLink);
      return;
    }

    if (!token) {
      requireAuth();
      return;
    }

    try {
      await addItem({
        productId: product._id,
        variantId: defaultVariant?._id,
        quantity: 1,
      });
    } catch (error) {
      pushToast({
        title: "Could not add item",
        description: error.message,
        tone: "error",
      });
    }
  };

  const handleToggleWishlist = async () => {
    if (!token) {
      requireAuth();
      return;
    }

    try {
      await toggleWishlist(product._id);
    } catch (error) {
      pushToast({
        title: "Wishlist update failed",
        description: error.message,
        tone: "error",
      });
    }
  };

  return (
    <motion.article
      className="card-strong group overflow-hidden"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
    >
      <div className="relative overflow-hidden border-b border-black/10 bg-zinc-100 dark:border-white/10 dark:bg-zinc-950">
        <button
          className={`absolute right-3 top-3 z-10 rounded-full p-2 transition ${
            isWishlisted
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
              : "bg-white/85 text-zinc-900 dark:bg-zinc-950/85 dark:text-zinc-100"
          }`}
          onClick={handleToggleWishlist}
          type="button"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {discount ? (
          <span className="absolute left-3 top-3 z-10 inline-flex rounded-full bg-zinc-900 px-2.5 py-1 text-[0.75rem] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
            Save {discount}%
          </span>
        ) : null}

        <img
          alt={product.name}
          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          decoding="async"
          loading="lazy"
          src={getPrimaryProductImage(product)}
        />
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-black/10 px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] dark:border-white/10">
              {product.category}
            </span>
            <span className="rounded-full border border-black/10 px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] dark:border-white/10">
              {product.brand}
            </span>
          </div>
          <RatingStars showValue size="sm" value={product.averageRating} />
        </div>

        <div>
          <Link className="text-lg font-display transition hover:opacity-70 sm:text-[1.25rem]" to={productLink}>
            {product.name}
          </Link>
          <p className="mt-2 line-clamp-2 text-sm muted">
            {product.shortDescription || product.description}
          </p>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-lg font-display sm:text-xl">{formatCurrency(product.price)}</p>
            {product.compareAtPrice ? (
              <p className="text-sm line-through muted">
                {formatCurrency(product.compareAtPrice)}
              </p>
            ) : null}
          </div>
          <span className="text-xs font-semibold muted">
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>

        <div className="flex flex-col gap-2 xs:flex-row">
          <button
            className="btn-primary flex-1"
            disabled={product.stock <= 0}
            onClick={handlePrimaryAction}
            type="button"
          >
            <ShoppingBag className="h-4 w-4" />
            {hasVariants ? "Choose size" : "Add to bag"}
          </button>
          <Link className="btn-secondary" to={productLink}>
            <ArrowUpRight className="h-4 w-4" />
            View
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
