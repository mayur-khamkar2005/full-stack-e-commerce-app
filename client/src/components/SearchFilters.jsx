import { Search, SlidersHorizontal } from "lucide-react";
import { sortOptions } from "../utils/constants";

const fallbackCategories = ["Men", "Women", "Jackets", "Shoes"];
const fallbackBrands = ["Nike", "Zara", "H&M"];

const SearchFilters = ({ values, facets, onChange, onReset, loading }) => {
  const categories = facets.categories?.length ? facets.categories : fallbackCategories;
  const brands = facets.brands?.length ? facets.brands : fallbackBrands;

  return (
    <div className="card-strong p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
          <SlidersHorizontal className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-lg font-display sm:text-xl">Refine the catalog</h2>
          <p className="text-sm muted">Search, filter, and sort products in real time.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
        <label className="xl:col-span-2">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Search
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              className="input pl-10"
              placeholder="Search products or brands"
              value={values.search}
              onChange={(event) => onChange("search", event.target.value)}
            />
          </div>
        </label>

        <label>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Category
          </span>
          <select className="input" value={values.category} onChange={(event) => onChange("category", event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Brand
          </span>
          <select className="input" value={values.brand} onChange={(event) => onChange("brand", event.target.value)}>
            <option value="all">All brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Sort
          </span>
          <select className="input" value={values.sort} onChange={(event) => onChange("sort", event.target.value)}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Min price
          </span>
          <input
            className="input"
            min="0"
            placeholder="0"
            type="number"
            value={values.minPrice}
            onChange={(event) => onChange("minPrice", event.target.value)}
          />
        </label>

        <label>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] muted">
            Max price
          </span>
          <input
            className="input"
            min="0"
            placeholder="500"
            type="number"
            value={values.maxPrice}
            onChange={(event) => onChange("maxPrice", event.target.value)}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm muted">
          {loading ? "Refreshing results..." : "Filters update instantly across devices."}
        </div>
        <button className="btn-secondary" onClick={onReset} type="button">
          Reset filters
        </button>
      </div>
    </div>
  );
};

export default SearchFilters;
