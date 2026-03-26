import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ProductGallery from "../components/product/ProductGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductExperienceSkeleton from "../components/product/ProductExperienceSkeleton";
import RelatedProducts from "../components/product/RelatedProducts";
import ReviewSystem from "../components/product/ReviewSystem";
import VariantSelector from "../components/product/VariantSelector";
import { productService } from "../services/productService";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { useProductExperienceStore } from "../store/productExperienceStore";
import { useUiStore } from "../store/uiStore";
import {
  findVariantById,
  formatVariantLabel,
  getDefaultVariant,
} from "../utils/productOptions";

const ProductDetailsPage = () => {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const toggleWishlist = useAuthStore((state) => state.toggleWishlist);
  const addItem = useCartStore((state) => state.addItem);
  const addRecentlyViewed = useProductExperienceStore((state) => state.addRecentlyViewed);
  const recentlyViewedIds = useProductExperienceStore((state) => state.recentlyViewedIds);
  const pushToast = useUiStore((state) => state.pushToast);
  const [data, setData] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRelatedLoading, setIsRelatedLoading] = useState(true);
  const [isRecentLoading, setIsRecentLoading] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      setIsLoading(true);
      setIsRelatedLoading(true);
      setErrorMessage("");

      try {
        const [result, related] = await Promise.all([
          productService.getProduct(identifier),
          productService.getRelatedProducts(identifier, { limit: 4 }),
        ]);

        if (active) {
          setData(result);
          setRelatedProducts(related);
          setQuantity(1);
          setSelectedVariantId(getDefaultVariant(result.product?.variants)?._id || null);

          if (result.product?._id) {
            addRecentlyViewed(result.product._id);
          }
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error.message);
        }

        pushToast({
          title: "Product unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsLoading(false);
          setIsRelatedLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      active = false;
    };
  }, [identifier, pushToast, addRecentlyViewed]);

  const product = data?.product;
  const reviews = data?.reviews || [];
  const selectedVariant = useMemo(
    () =>
      findVariantById(product?.variants, selectedVariantId) ||
      getDefaultVariant(product?.variants),
    [product?.variants, selectedVariantId]
  );

  useEffect(() => {
    if (!product?.variants?.length) {
      return;
    }

    if (!selectedVariantId || !findVariantById(product.variants, selectedVariantId)) {
      setSelectedVariantId(getDefaultVariant(product.variants)?._id || null);
    }
  }, [product?.variants, selectedVariantId]);

  useEffect(() => {
    let active = true;
    const ids = recentlyViewedIds
      .filter((recentId) => recentId !== product?._id)
      .slice(0, 4);

    if (!ids.length) {
      setRecentProducts([]);
      return undefined;
    }

    const loadRecentProducts = async () => {
      setIsRecentLoading(true);

      try {
        const response = await productService.getProducts({
          ids: ids.join(","),
          limit: ids.length,
        });

        if (active) {
          const sorted = ids
            .map((id) => response.products.find((item) => item._id === id))
            .filter(Boolean);
          setRecentProducts(sorted);
        }
      } catch {
        if (active) {
          setRecentProducts([]);
        }
      } finally {
        if (active) {
          setIsRecentLoading(false);
        }
      }
    };

    loadRecentProducts();

    return () => {
      active = false;
    };
  }, [product?._id, recentlyViewedIds]);

  const requireAuth = () => {
    pushToast({
      title: "Please sign in",
      description: "Authentication is required for this action.",
      tone: "info",
    });
    navigate("/login");
  };

  const handleAddToCart = async () => {
    if (!token) {
      requireAuth();
      return;
    }

    try {
      await addItem({
        productId: product._id,
        variantId: selectedVariant?._id,
        quantity,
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

  const handleReviewSubmit = async (payload) => {
    if (!token) {
      requireAuth();
      return;
    }

    setIsSubmittingReview(true);

    try {
      await productService.submitReview(product._id, payload);
      const refreshed = await productService.getProduct(identifier);
      setData(refreshed);
      pushToast({
        title: "Review saved",
        description: "Thanks for sharing thoughtful feedback.",
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Review failed",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return <ProductExperienceSkeleton />;
  }

  if (!product) {
    return (
      <div className="card-strong px-5 py-12 text-center sm:px-6">
        <h1 className="text-2xl font-display sm:text-3xl">Product not found</h1>
        <p className="mt-3 text-sm muted">
          {errorMessage || "The product may have been removed or is no longer published."}
        </p>
      </div>
    );
  }

  const isWishlisted = Boolean(
    user?.wishlist?.some((item) => item === product._id || item?._id === product._id)
  );

  return (
    <div className="section-stack">
      <section className="grid gap-5 lg:grid-cols-[0.94fr_1.06fr]">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="card-strong p-5 xs:p-6 sm:p-7">
          <ProductInfo
            isWishlisted={isWishlisted}
            onAddToCart={handleAddToCart}
            onQuantityChange={setQuantity}
            onToggleWishlist={handleToggleWishlist}
            product={product}
            quantity={quantity}
            selectedVariant={selectedVariant}
          />

          {product.variants?.length ? (
            <div className="mt-6 border-t pt-6" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-xl font-display sm:text-2xl">Choose your fit</h2>
              <p className="mt-2 text-sm muted">
                Size and tone options are variant-specific and update stock in real time.
              </p>
              <div className="mt-4">
                <VariantSelector
                  onChange={(variantId) => {
                    setSelectedVariantId(variantId);
                    setQuantity(1);
                  }}
                  value={selectedVariant?._id}
                  variants={product.variants}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-black/10 bg-zinc-100/60 p-4 dark:border-white/10 dark:bg-zinc-950/70">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
                Highlights
              </p>
              <div className="mt-3 space-y-2.5">
                {product.features?.length ? (
                  product.features.map((feature) => (
                    <div
                      key={feature}
                      className="rounded-2xl border border-black/10 px-3.5 py-2.5 text-sm dark:border-white/10"
                    >
                      {feature}
                    </div>
                  ))
                ) : (
                  <p className="text-sm muted">No additional highlights available.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-black/10 bg-zinc-100/60 p-4 dark:border-white/10 dark:bg-zinc-950/70">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
                Specs
              </p>
              <div className="mt-3 space-y-2.5">
                {product.specifications?.length ? (
                  product.specifications.map((item) => (
                    <div
                      key={`${item.label}-${item.value}`}
                      className="rounded-2xl border border-black/10 px-3.5 py-2.5 dark:border-white/10"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
                        {item.label}
                      </p>
                      <p className="mt-2 text-sm">{item.value}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm muted">Specifications will appear here when available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="card-strong px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] muted">
          Product positioning
        </p>
        <p className="mt-3 text-sm leading-7 muted">
          {product.shortDescription ||
            `${product.name} is designed for a sharp monochrome wardrobe with clean materials, thoughtful structure, and a premium fit.`}
        </p>
        {selectedVariant ? (
          <p className="mt-3 text-sm">
            Active selection:{" "}
            <span className="font-semibold">{formatVariantLabel(selectedVariant)}</span>
          </p>
        ) : null}
      </div>

      <ReviewSystem
        averageRating={product.averageRating}
        isSubmitting={isSubmittingReview}
        onSubmit={handleReviewSubmit}
        reviewCount={product.reviewCount}
        reviews={reviews}
      />

      <RelatedProducts
        description="Smart matches based on category, brand, and catalog momentum."
        isLoading={isRelatedLoading}
        products={relatedProducts}
        title="Related products"
      />

      <RelatedProducts
        description="A quick way back into products you already explored."
        emptyMessage="Browse a few more products to start building your recently viewed rail."
        isLoading={isRecentLoading}
        products={recentProducts}
        title="Recently viewed"
      />
    </div>
  );
};

export default ProductDetailsPage;
