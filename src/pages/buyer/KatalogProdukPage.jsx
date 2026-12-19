import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { productService, categoryService } from "../../services/api";
import { ProductCard, EmptyState, LoadingSpinner, formatRupiah } from "../../components/common/UIComponents";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";

export default function KatalogProdukPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const requestId = useRef(0);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") ? Number(searchParams.get("category")) : 0
  );
  const [sortBy, setSortBy] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlCategory = searchParams.get("category") ? Number(searchParams.get("category")) : 0;
    setSearch(urlSearch);
    setCategory(urlCategory);
  }, [searchParams]);

  const fetchProducts = async (overrideSearch) => {
    const currentRequest = ++requestId.current;

    setLoading(true);

    try {
      const q = overrideSearch !== undefined ? overrideSearch : search;

      const params = {
        limit: 24,
        sort: sortBy,
      };

      if (q.trim()) params.search = q.trim();
      if (category) params.category_id = category;
      if (maxPrice < 1000000) params.max_price = maxPrice;

      const res = await productService.getAll(params);

      // Abaikan respons dari pencarian sebelumnya
      if (currentRequest !== requestId.current) return;

      setProducts(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      console.error("Gagal fetch products:", err);
      setProducts([]);
      setTotal(0);
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, sortBy, maxPrice, search]);

  useEffect(() => {
    categoryService
      .getAll()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const resetFilters = () => {
    setSearch("");
    setCategory(0);
    setSortBy("newest");
    setMaxPrice(1000000);
  };

  const activeCategoryName = categories.find((c) => c.category_id === category)?.name;
  const hasActiveFilter = Boolean(search) || category !== 0 || maxPrice < 1000000;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-[#EEF5F0] border border-[#DCE8E0] rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Kebutuhan &amp; Perawatan
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#11221B]">
            Katalog Produk &amp; Perlengkapan
          </h1>
          <p className="text-[#4B6155] text-sm mt-1">
            Pakan bernutrisi, vitamin, kandang, dan aksesoris terbaik untuk hewan peliharaan Anda.
          </p>
        </div>
        <div className="bg-white/90 border border-[#DCE6DF] rounded-2xl px-4 py-3 text-left sm:text-right flex-shrink-0">
          <p className="text-xs text-[#607569] font-medium">Total Tersedia</p>
          <p className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
            {total} Produk
          </p>
        </div>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form onSubmit={handleSearch} className="flex-1 relative flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk, pakan, atau perlengkapan..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#DCE6DF] focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-3 rounded-2xl text-sm transition-colors flex-shrink-0"
          >
            Cari
          </button>
        </form>

        <div className="flex gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Urutkan produk"
            className="flex-1 sm:flex-none px-4 py-3 rounded-2xl border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm font-medium bg-white text-[#314139]"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Termurah</option>
            <option value="price_desc">Termahal</option>
            <option value="rating">Rating Terbaik</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilter(!showFilter)}
            className={`lg:hidden flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm font-semibold transition-colors ${
              showFilter
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white border-[#DCE6DF] text-[#314139] hover:border-emerald-400"
            }`}
          >
            <FiSliders /> Filter
          </button>
        </div>
      </div>

      {/* Active filter chips */}
      {hasActiveFilter && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <span className="text-xs font-semibold text-[#607569]">Filter aktif:</span>
          {category !== 0 && (
            <button
              type="button"
              onClick={() => setCategory(0)}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Kategori: {activeCategoryName || category} <FiX />
            </button>
          )}
          {maxPrice < 1000000 && (
            <button
              type="button"
              onClick={() => setMaxPrice(1000000)}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Maks: {formatRupiah(maxPrice)} <FiX />
            </button>
          )}
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                fetchProducts("");
              }}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Kata kunci: "{search}" <FiX />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-rose-600 hover:underline ml-1"
          >
            Reset semua
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className={`${showFilter ? "block" : "hidden"} lg:block w-full lg:w-64 flex-shrink-0`}>
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-5 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFF4F0]">
              <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2 text-sm">
                <FiSliders className="text-emerald-600" /> Filter Produk
              </h3>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                >
                  <FiX /> Reset
                </button>
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#607569] mb-2.5">
                Kategori
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setCategory(0)}
                  className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    category === 0
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-[#3F5248] hover:bg-[#F4F8F5]"
                  }`}
                >
                  Semua Kategori
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.category_id}
                    type="button"
                    onClick={() => setCategory(cat.category_id)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                      category === cat.category_id
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-[#3F5248] hover:bg-[#F4F8F5]"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#607569]">
                  Harga Maksimal
                </p>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {maxPrice >= 1000000 ? "Semua" : formatRupiah(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="1000000"
                step="10000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#7B8B82] mt-1 tabular-nums">
                <span>Rp 10rb</span>
                <span>Rp 1jt+</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner />
          ) : products.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Produk tidak ditemukan"
              desc="Coba ubah kategori, rentang harga, atau kata kunci pencarian Anda."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors"
                >
                  Reset Filter
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
              {products.map((p) => (
                <ProductCard
                  key={p.product_id}
                  product={{ ...p, rating: p.avg_rating || 0, sold: p.review_count || 0 }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
