import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import { apiFetch } from "../lib/api";
import type { Product } from "../types";

export function ShopPage() {
  const { categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "popular";
  const priceRange = searchParams.get("price") || "all";
  const bundleOnly = searchParams.get("bundle") === "true";
  const onSaleOnly = searchParams.get("sale") === "true";

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "all") params.set("category", category);
    if (sort) params.set("sort", sort);
    if (bundleOnly) params.set("bundle", "true");
    if (onSaleOnly) params.set("on_sale", "true");
    if (priceRange === "under15") params.set("max_price", "1500");
    if (priceRange === "15to25") {
      params.set("min_price", "1500");
      params.set("max_price", "2500");
    }
    if (priceRange === "over25") params.set("min_price", "2500");

    setLoading(true);
    apiFetch<Product[]>(`/api/products?${params.toString()}`)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, sort, priceRange, bundleOnly, onSaleOnly]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || value === "false") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("search", searchInput.trim() || null);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Marketplace Catalog</span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
          Explore Editable Canva Templates
        </h1>
        <p className="text-[#4B5563] mt-2">
          Filter by category, price tier, or popularity. Instant Canva template links on every purchase.
        </p>
      </div>

      {/* Search & Controls */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <label htmlFor="shop-search" className="sr-only">
                Search templates
              </label>
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="shop-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search templates, pitch decks, resumes, planners..."
                className="w-full rounded-xl border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="price-filter" className="sr-only">
              Price range
            </label>
            <select
              id="price-filter"
              value={priceRange}
              onChange={(e) => updateParam("price", e.target.value)}
              className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            >
              <option value="all">All Prices</option>
              <option value="under15">Under $15</option>
              <option value="15to25">$15 – $25</option>
              <option value="over25">$25+</option>
            </select>

            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            >
              <option value="popular">Popularity</option>
              <option value="best_selling">Best Selling</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills + Quick Toggles */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1F5F9]">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4B5563] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Categories:
          </span>
          <button
            type="button"
            onClick={() => updateParam("category", "all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              category === "all"
                ? "bg-[#6D28D9] text-white"
                : "bg-[#F3F4F6] text-[#374151] hover:bg-[#EDE9FE] hover:text-[#4C1D95]"
            }`}
          >
            All Templates
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => updateParam("category", c.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                category === c.slug
                  ? "bg-[#6D28D9] text-white"
                  : "bg-[#F3F4F6] text-[#374151] hover:bg-[#EDE9FE] hover:text-[#4C1D95]"
              }`}
            >
              {c.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => updateParam("bundle", bundleOnly ? null : "true")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
              bundleOnly
                ? "bg-[#4C1D95] text-white border-[#4C1D95]"
                : "bg-white text-[#4C1D95] border-[#C4B5FD] hover:bg-[#EDE9FE]"
            }`}
          >
            Bundles Only
          </button>

          <button
            type="button"
            onClick={() => updateParam("sale", onSaleOnly ? null : "true")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
              onSaleOnly
                ? "bg-[#4C1D95] text-white border-[#4C1D95]"
                : "bg-white text-[#4C1D95] border-[#C4B5FD] hover:bg-[#EDE9FE]"
            }`}
          >
            On Sale
          </button>

          {(search || category !== "all" || priceRange !== "all" || bundleOnly || onSaleOnly) && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-sm text-[#4B5563]">
        <span>
          Showing <strong className="text-[#1F2937]">{products.length}</strong> templates
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-white border border-[#E5E7EB] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-12 text-center">
          <h2 className="font-heading text-xl font-semibold text-[#1F2937]">No matching templates found</h2>
          <p className="text-sm text-[#4B5563] mt-2 mb-5">
            Try clearing your search term or switching to another category.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
