import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { petService } from "../../services/api";
import { PetCard, EmptyState, LoadingSpinner, formatRupiah } from "../../components/common/UIComponents";
import { petSpecies } from "../../data/dummy";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";

export default function KatalogHewanPage() {
  const [searchParams] = useSearchParams();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [species, setSpecies] = useState(searchParams.get("species") || "Semua");
  const [gender, setGender] = useState("Semua");
  const [sortBy, setSortBy] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(10000000);
  const [showFilter, setShowFilter] = useState(false);

  // Sinkronkan bila user menavigasi dari Navbar search/link saat sudah di halaman ini
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlSpecies = searchParams.get("species") || "Semua";
    setSearch(urlSearch);
    setSpecies(urlSpecies);
  }, [searchParams]);

  const fetchPets = async (overrideSearch) => {
    setLoading(true);
    try {
      const q = overrideSearch !== undefined ? overrideSearch : search;
      const params = { limit: 24, sort: sortBy };
      if (q) params.search = q;
      if (species !== "Semua") params.species = species;
      if (gender !== "Semua") params.gender = gender;
      if (maxPrice < 10000000) params.max_price = maxPrice;

      const res = await petService.getAll(params);
      setPets(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      console.error("Gagal fetch pets:", err);
      setPets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, [species, gender, sortBy, maxPrice, searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPets();
  };

  const resetFilters = () => {
    setSearch("");
    setSpecies("Semua");
    setGender("Semua");
    setSortBy("newest");
    setMaxPrice(10000000);
    fetchPets("");
  };

  const hasActiveFilter =
    Boolean(search) || species !== "Semua" || gender !== "Semua" || maxPrice < 10000000;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="bg-[#EEF5F0] border border-[#DCE8E0] rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Marketplace Petopia
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#11221B]">
            Katalog Hewan Peliharaan
          </h1>
          <p className="text-[#4B6155] text-sm mt-1">
            Temukan sahabat berbulu, bersayap, atau akuatik dari seller terverifikasi.
          </p>
        </div>
        <div className="bg-white/90 border border-[#DCE6DF] rounded-2xl px-4 py-3 text-left sm:text-right flex-shrink-0">
          <p className="text-xs text-[#607569] font-medium">Total Tersedia</p>
          <p className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
            {total} Hewan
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
              placeholder="Cari nama hewan, ras, atau deskripsi..."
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
            <option value="price_asc">Harga: Rendah ke Tinggi</option>
            <option value="price_desc">Harga: Tinggi ke Rendah</option>
            <option value="rating">Rating Tertinggi</option>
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
          {species !== "Semua" && (
            <button
              type="button"
              onClick={() => setSpecies("Semua")}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Spesies: {species} <FiX />
            </button>
          )}
          {gender !== "Semua" && (
            <button
              type="button"
              onClick={() => setGender("Semua")}
              className="inline-flex items-center gap-1.5 bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              Kelamin: {gender} <FiX />
            </button>
          )}
          {maxPrice < 10000000 && (
            <button
              type="button"
              onClick={() => setMaxPrice(10000000)}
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
                fetchPets("");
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
        {/* Sidebar Filter */}
        <aside className={`${showFilter ? "block" : "hidden"} lg:block w-full lg:w-64 flex-shrink-0`}>
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-5 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFF4F0]">
              <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2 text-sm">
                <FiSliders className="text-emerald-600" /> Filter Pencarian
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
                Spesies
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                {petSpecies.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpecies(s)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                      species === s
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-[#3F5248] hover:bg-[#F4F8F5]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#607569] mb-2.5">
                Jenis Kelamin
              </p>
              <div className="flex flex-wrap gap-2">
                {["Semua", "Jantan", "Betina"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      gender === g
                        ? "border-emerald-600 bg-[#EAF4EE] text-emerald-800"
                        : "border-[#DCE6DF] text-[#607569] hover:border-emerald-300"
                    }`}
                  >
                    {g}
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
                  {maxPrice >= 10000000 ? "Semua" : formatRupiah(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min="50000"
                max="10000000"
                step="50000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#7B8B82] mt-1 tabular-nums">
                <span>Rp 50rb</span>
                <span>Rp 10jt+</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner />
          ) : pets.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Hewan tidak ditemukan"
              desc="Coba ubah filter spesies, rentang harga, atau kata kunci pencarian Anda."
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
                  key={pet.pet_id}
                  pet={{ ...pet, rating: pet.avg_rating || 0, sold: pet.review_count || 0 }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
