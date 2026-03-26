import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import RelatedProducts from "../components/product/RelatedProducts";
import ProductCardSkeleton from "../components/product/ProductCardSkeleton";
import SearchFilters from "../components/SearchFilters";
import { useDebounce } from "../hooks/useDebounce";
import { productService } from "../services/productService";
import { useProductExperienceStore } from "../store/productExperienceStore";
import { useUiStore } from "../store/uiStore";
import { heroMetrics } from "../utils/constants";

const HomePage = () => {
  const pushToast = useUiStore((state) => state.pushToast);
  const trendingProducts = useProductExperienceStore((state) => state.trendingProducts);
  const setTrendingProducts = useProductExperienceStore(
    (state) => state.setTrendingProducts
  );
  const recentlyViewedIds = useProductExperienceStore((state) => state.recentlyViewedIds);
  const [catalog, setCatalog] = useState({
    products: [],
    pagination: { page: 1, pages: 1 },
    facets: { categories: [], brands: [] },
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 9,
    search: "",
    category: "all",
    brand: "all",
    sort: "popular",
    minPrice: "",
    maxPrice: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isTrendingLoading, setIsTrendingLoading] = useState(!trendingProducts.length);
  const [isRecentLoading, setIsRecentLoading] = useState(false);
  const debouncedSearch = useDebounce(filters.search, 450);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setIsLoading(true);

      try {
        const data = await productService.getProducts({
          ...filters,
          search: debouncedSearch,
        });

        if (active) {
          setCatalog(data);
        }
      } catch (error) {
        pushToast({
          title: "Catalog unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [
    filters.page,
    filters.limit,
    filters.category,
    filters.brand,
    filters.sort,
    filters.minPrice,
    filters.maxPrice,
    debouncedSearch,
    pushToast,
  ]);

  useEffect(() => {
    let active = true;

    if (trendingProducts.length) {
      setIsTrendingLoading(false);
      return undefined;
    }

    const loadTrending = async () => {
      setIsTrendingLoading(true);

      try {
        const products = await productService.getTrendingProducts({ limit: 4 });

        if (active) {
          setTrendingProducts(products);
        }
      } catch (error) {
        pushToast({
          title: "Trending products unavailable",
          description: error.message,
          tone: "error",
        });
      } finally {
        if (active) {
          setIsTrendingLoading(false);
        }
      }
    };

    loadTrending();

    return () => {
      active = false;
    };
  }, [pushToast, setTrendingProducts, trendingProducts.length]);

  useEffect(() => {
    let active = true;
    const ids = recentlyViewedIds.slice(0, 4);

    if (!ids.length) {
      setRecentProducts([]);
      return undefined;
    }

    const loadRecent = async () => {
      setIsRecentLoading(true);

      try {
        const response = await productService.getProducts({
          ids: ids.join(","),
          limit: ids.length,
        });

        if (active) {
          const sorted = ids
            .map((id) => response.products.find((product) => product._id === id))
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

    loadRecent();

    return () => {
      active = false;
    };
  }, [recentlyViewedIds]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: key === "page" ? Number(value) : 1,
    }));
  };

  const handleReset = () => {
    setFilters({
      page: 1,
      limit: 9,
      search: "",
      category: "all",
      brand: "all",
      sort: "popular",
      minPrice: "",
      maxPrice: "",
    });
  };

  return (
    <div className="section-stack">
      <motion.section
        className="card-strong overflow-hidden p-5 xs:p-6 sm:p-7"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="grid items-center gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-7">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-1.5 text-[0.8125rem] font-semibold dark:border-white/10">
              <Sparkles className="h-4 w-4" />
              Product experience system
            </span>
            <h1 className="mt-5 max-w-3xl text-[2rem] leading-tight xs:text-[2.35rem] sm:text-[2.8rem] lg:text-[3.35rem]">
              Monochrome commerce with a premium product journey built to scale.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 muted sm:text-[0.975rem]">
              Browse a high-contrast black and white catalog, open a richer Zara-style
              product detail page, and move through cart, checkout, reviews, and admin
              tooling on top of a fully custom MERN backend.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a className="btn-primary" href="#catalog">
                Explore catalog
                <ArrowRight className="h-4 w-4" />
              </a>
              <div className="btn-secondary">
                <ShieldCheck className="h-4 w-4" />
                JWT auth + RBAC
              </div>
              <div className="btn-secondary">
                <TrendingUp className="h-4 w-4" />
                Related + trending
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {heroMetrics.map((metric, index) => (
              <motion.div
                key={metric.label}
                className="card p-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * index }}
              >
                <p className="text-[1.75rem] font-display sm:text-[2rem]">{metric.value}</p>
                <p className="mt-2 text-sm muted">{metric.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <RelatedProducts
        description="Popular products are ranked by order momentum, rating quality, and catalog recency."
        isLoading={isTrendingLoading}
        products={trendingProducts}
        title="Trending now"
      />

      <RelatedProducts
        description="Recently visited product detail pages stay one click away."
        emptyMessage="Recently viewed products will appear here after you open a few product pages."
        isLoading={isRecentLoading}
        products={recentProducts}
        title="Recently viewed"
      />

      <section id="catalog" className="space-y-5">
        <SearchFilters
          facets={catalog.facets}
          loading={isLoading}
          onChange={handleFilterChange}
          onReset={handleReset}
          values={filters}
        />

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title">Catalog</h2>
                <p className="mt-2 text-sm muted">
                  {catalog.pagination.total || 0} products matched your current filters.
                </p>
              </div>
            </div>

            {catalog.products.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {catalog.products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="card-strong px-5 py-12 text-center sm:px-6">
                <h3 className="text-xl font-display sm:text-2xl">No products matched</h3>
                <p className="mt-3 text-sm muted">Try broadening the search or clearing filters.</p>
              </div>
            )}

            <Pagination
              onChange={(nextPage) => handleFilterChange("page", nextPage)}
              page={catalog.pagination.page}
              pages={catalog.pagination.pages}
            />
          </>
        )}
      </section>
    </div>
  );
};

export default HomePage;
