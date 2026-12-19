
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchPetCatalog } from "../services/petApi";
import {
  PetCard,
  EmptyState,
  LoadingSpinner,
  formatRupiah,
} from "./common/UIComponents";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";

const CATEGORIES = [
  { id: "", label: "Semua Hewan", icon: "🐾" },
  { id: "kucing", label: "Kucing", icon: "🐱" },
  { id: "anjing", label: "Anjing", icon: "🐶" },
  { id: "burung", label: "Burung", icon: "🐦" },
  { id: "ikan", label: "Ikan", icon: "🐠" },
  { id: "hamster", label: "Hamster", icon: "🐹" },
  { id: "kelinci", label: "Kelinci", icon: "🐰" },
];

export default function LivePetCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Membaca keyword dari URL navbar
  const initialSearch = searchParams.get("search") || "";

  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState(initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch);

  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [showFilter, setShowFilter] = useState(false);

  // Sinkronisasi pencarian ketika URL berubah
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";

    setSearch(urlSearch);
    setSubmittedSearch(urlSearch);
  }, [searchParams]);

  // Mengambil data katalog dari API PHP
  useEffect(() => {
    let active = true;

    const loadPets = async () => {
      setLoading(true);
      setError("");

      await fetchPetCatalog(
        {
          category,
          keyword: submittedSearch,
          sortBy,
          maxPrice,
        },
        (result) => {
          if (!active) return;

          setPets(result.data || []);
          setTotal(result.meta?.total || 0);

          if (result.status === "error") {
            setError(result.message);
          }
        }
      );

      if (active) {
        setLoading(false);
      }
    };

    loadPets();

    return () => {
      active = false;
    };
  }, [category, submittedSearch, sortBy, maxPrice]);

  // Menjalankan pencarian dari kolom katalog
  const handleSearch = (e) => {
    e.preventDefault();

    const keyword = search.trim();

    setSubmittedSearch(keyword);

    const nextParams = new URLSearchParams(searchParams);

    if (keyword) {
      nextParams.set("search", keyword);
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams);
  };

  // Menghapus keyword pencarian
  const clearSearch = () => {
    setSearch("");
    setSubmittedSearch("");

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("search");

    setSearchParams(nextParams);
  };

  // Menghapus seluruh filter
  const resetFilters = () => {
    setSearch("");
    setSubmittedSearch("");
    setCategory("");
    setSortBy("newest");
    setMaxPrice(1000000);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("search");

    setSearchParams(nextParams);
  };

  const hasActiveFilter =
    Boolean(submittedSearch) ||
    category !== "" ||
    maxPrice < 1000000 ||
    sortBy !== "newest";

  const activeCategoryName =
    CATEGORIES.find((item) => item.id === category)?.label;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* HEADER */}
      <div className="bg-[#EEF5F0] border border-[#DCE8E0] rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Temukan Sahabat Baru
          </p>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#11221B]">
            Katalog Hewan Peliharaan
          </h1>

          <p className="text-[#4B6155] text-sm mt-1">
            Temukan hewan peliharaan favorit dan sahabat terbaik Anda.
          </p>
        </div>

        <div className="bg-white/90 border border-[#DCE6DF] rounded-2xl px-4 py-3 text-left sm:text-right flex-shrink-0">
          <p className="text-xs text-[#607569] font-medium">
            Total Tersedia
          </p>

          <p className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
            {total} Hewan
          </p>
        </div>
      </div>

      {/* SEARCH & SORT */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form
          onSubmit={handleSearch}
          className="flex-1 relative flex gap-2"
        >
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama hewan, ras, atau jenis..."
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
            aria-label="Urutkan hewan"
            className="flex-1 sm:flex-none px-4 py-3 rounded-2xl border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm font-medium bg-white text-[#314139]"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Termurah</option>
            <option value="price_desc">Termahal</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilter(!showFilter)}
            className={`lg:hidden flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm font-semibold transition-colors ${
              showFilter
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white border-[#DCE6DF] text-[#314139]"
            }`}
          >
            <FiSliders /> Filter
          </button>
        </div>
      </div>

      {/* ACTIVE FILTERS */}
      {hasActiveFilter && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <span className="text-xs font-semibold text-[#607569]">
            Filter aktif:
          </span>

          {category && (
            <button
              type="button"
              onClick={() => setCategory("")}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              {activeCategoryName} <FiX />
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

          {submittedSearch && (
            <button
              type="button"
              onClick={clearSearch}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Kata kunci: {submittedSearch} <FiX />
            </button>
          )}

          {sortBy !== "newest" && (
            <button
              type="button"
              onClick={() => setSortBy("newest")}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              {sortBy === "price_asc" ? "Termurah" : "Termahal"} <FiX />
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

      {/* MAIN CONTENT */}
      <div className="flex flex-col lg:flex-row gap-6">

        {/* SIDEBAR */}
        <aside
          className={`${
            showFilter ? "block" : "hidden"
          } lg:block w-full lg:w-64 flex-shrink-0`}
        >
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-5 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] lg:sticky lg:top-24 space-y-6">

            <div className="flex items-center justify-between pb-3 border-b border-[#EFF4F0]">
              <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2 text-sm">
                <FiSliders className="text-emerald-600" />
                Filter Hewan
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

            {/* CATEGORY */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#607569] mb-2.5">
                Jenis Hewan
              </p>

              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id || "all"}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                      category === cat.id
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-[#3F5248] hover:bg-[#F4F8F5]"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* PRICE FILTER */}
            <div className="pt-5 border-t border-[#EFF4F0]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#607569]">
                  Harga Maksimal
                </p>

                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {maxPrice >= 1000000
                    ? "Semua"
                    : formatRupiah(maxPrice)}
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

        {/* PET CATALOG */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner />
          ) : error ? (
            <EmptyState
              icon="⚠️"
              title="Gagal memuat katalog"
              desc={error}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedSearch(search.trim());
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  Coba lagi
                </button>
              }
            />
          ) : pets.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Hewan tidak ditemukan"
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
              {pets.map((pet) => (
                <PetCard
                  key={pet.id}
                  pet={pet}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
