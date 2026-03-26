import { useEffect, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/Pagination";
import ProductForm from "../../components/admin/ProductForm";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { adminService } from "../../services/adminService";
import { productService } from "../../services/productService";
import { useDebounce } from "../../hooks/useDebounce";
import { useUiStore } from "../../store/uiStore";
import { formatCurrency } from "../../utils/formatters";
import { getPrimaryProductImage } from "../../utils/productOptions";

const AdminProductsPage = () => {
  const pushToast = useUiStore((state) => state.pushToast);
  const [data, setData] = useState({
    products: [],
    pagination: { page: 1, pages: 1 },
  });
  const [filters, setFilters] = useState({
    page: 1,
    search: "",
    isPublished: "all",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const debouncedSearch = useDebounce(filters.search, 400);

  const fetchProducts = async (pageOverride = filters.page) => {
    setIsLoading(true);

    try {
      const response = await adminService.getProducts({
        page: pageOverride,
        limit: 8,
        search: debouncedSearch,
        ...(filters.isPublished !== "all" ? { isPublished: filters.isPublished } : {}),
      });
      setData(response);
    } catch (error) {
      pushToast({
        title: "Products unavailable",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(filters.page);
  }, [filters.page, filters.isPublished, debouncedSearch]);

  const handleSubmit = async (payload) => {
    setIsSaving(true);

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct._id, payload);
        pushToast({
          title: "Product updated",
          description: "Catalog changes are now live.",
          tone: "success",
        });
      } else {
        await productService.createProduct(payload);
        pushToast({
          title: "Product created",
          description: "The new catalog entry is ready.",
          tone: "success",
        });
      }

      setIsModalOpen(false);
      setEditingProduct(null);
      await fetchProducts(1);
      setFilters((current) => ({ ...current, page: 1 }));
    } catch (error) {
      pushToast({
        title: "Save failed",
        description: error.message,
        tone: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    const shouldDelete = window.confirm("Delete this product permanently?");

    if (!shouldDelete) {
      return;
    }

    try {
      await productService.deleteProduct(productId);
      pushToast({
        title: "Product deleted",
        description: "The product was removed from the catalog.",
        tone: "info",
      });
      await fetchProducts();
    } catch (error) {
      pushToast({
        title: "Delete failed",
        description: error.message,
        tone: "error",
      });
    }
  };

  return (
    <div className="section-stack">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="section-title">Product management</h1>
          <p className="mt-2 text-sm muted">Create, update, publish, and monitor inventory from a single workspace.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          type="button"
        >
          <Plus className="h-4 w-4" />
          New product
        </button>
      </div>

      <div className="card-strong p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              className="input pl-11"
              placeholder="Search products, brand, category"
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                  page: 1,
                }))
              }
            />
          </label>

          <select
            className="input"
            value={filters.isPublished}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                isPublished: event.target.value,
                page: 1,
              }))
            }
          >
            <option value="all">All visibility</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[45vh] items-center justify-center">
          <LoadingSpinner label="Loading products..." />
        </div>
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            {data.products.map((product) => (
              <article key={product._id} className="card-strong overflow-hidden">
                <div className="space-y-3.5 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <img
                        alt={product.name}
                        className="h-20 w-20 rounded-[22px] border border-black/10 object-cover dark:border-white/10"
                        decoding="async"
                        loading="lazy"
                        src={getPrimaryProductImage(product)}
                      />
                      <div>
                        <h2 className="text-xl font-display sm:text-2xl">{product.name}</h2>
                        <p className="mt-2 text-sm muted">
                          {product.category} | {product.brand}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                        product.isPublished
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                          : "border-black/10 dark:border-white/10"
                      }`}
                    >
                      {product.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-sm muted">{product.shortDescription || product.description}</p>

                  <div className="flex flex-wrap gap-3 text-sm">
                    <div className="rounded-2xl border border-black/10 px-4 py-3 dark:border-white/10">
                      Price: <span className="font-semibold">{formatCurrency(product.price)}</span>
                    </div>
                    <div className="rounded-2xl border border-black/10 px-4 py-3 dark:border-white/10">
                      Stock: <span className="font-semibold">{product.stock}</span>
                    </div>
                    <div className="rounded-2xl border border-black/10 px-4 py-3 dark:border-white/10">
                      Rating: <span className="font-semibold">{product.averageRating}</span>
                    </div>
                    <div className="rounded-2xl border border-black/10 px-4 py-3 dark:border-white/10">
                      Variants: <span className="font-semibold">{product.variants?.length || 0}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setEditingProduct(product);
                        setIsModalOpen(true);
                      }}
                      type="button"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>
                    <button className="btn-secondary" onClick={() => handleDelete(product._id)} type="button">
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            onChange={(page) => setFilters((current) => ({ ...current, page }))}
            page={data.pagination.page}
            pages={data.pagination.pages}
          />
        </>
      )}

      <Modal
        description="Define product details, visuals, specs, publish state, and optional product images."
        maxWidth="max-w-5xl"
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        open={isModalOpen}
        title={editingProduct ? "Edit product" : "Create product"}
      >
        <ProductForm isSubmitting={isSaving} onSubmit={handleSubmit} product={editingProduct} />
      </Modal>
    </div>
  );
};

export default AdminProductsPage;
