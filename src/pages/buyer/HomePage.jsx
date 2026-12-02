import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { petService, productService, categoryService } from "../../services/api";
import { PetCard, ProductCard, LoadingSpinner, FALLBACK_IMG, formatRupiah } from "../../components/common/UIComponents";
import {
  FiArrowRight,
  FiShield,
  FiTruck,
  FiStar,
  FiSearch,
  FiCheckCircle,
  FiHeart,
  FiBookOpen,
  FiAward,
} from "react-icons/fi";
import { GiPawPrint } from "react-icons/gi";

const SPECIES_LIST = [
  { name: "Kucing", icon: "🐱", desc: "Persia, Anggora, Domestik" },
  { name: "Anjing", icon: "🐶", desc: "Poodle, Golden, Pomeranian" },
  { name: "Burung", icon: "🦜", desc: "Lovebird, Parkit, Kenari" },
  { name: "Ikan", icon: "🐟", desc: "Cupang, Koi, Arwana" },
  { name: "Hamster", icon: "🐹", desc: "Syrian, Campbell, Winter" },
  { name: "Kelinci", icon: "🐰", desc: "Holland Lop, Rex, Anggora" },
];

const CARE_GUIDES = [
  {
    tag: "Persiapan Awal",
    title: "Checklist Menyambut Hewan Baru di Rumah",
    desc: "Siapkan area nyaman, tempat makan higienis, dan masa adaptasi 3–7 hari pertama agar hewan tidak stres.",
    to: "/katalog-produk",
    cta: "Cari Perlengkapan",
  },
  {
    tag: "Nutrisi & Pakan",
    title: "Memilih Pakan Sesuai Usia & Jenis Hewan",
    desc: "Perhatikan kandungan protein, usia anakan atau dewasa, serta ketersediaan air bersih setiap hari.",
    to: "/katalog-produk",
    cta: "Lihat Pakan Pilihan",
  },
  {
    tag: "Adopsi Aman",
    title: "Tips Memilih Seller & Memeriksa Detail Listing",
    desc: "Baca deskripsi kondisi hewan, periksa usia dan jenis kelamin, serta cek ulasan pembeli sebelumnya.",
    to: "/katalog-hewan",
    cta: "Jelajahi Katalog",
  },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const [featuredPets, setFeaturedPets] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHome = async () => {
      setLoading(true);
      try {
        const [petsRes, productsRes, catRes] = await Promise.all([
          petService.getAll({ limit: 4, sort: "newest" }),
          productService.getAll({ limit: 4, sort: "newest" }),
          categoryService.getAll(),
        ]);
        setFeaturedPets(petsRes.data || []);
        setFeaturedProducts(productsRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error("Gagal memuat data beranda:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHome();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/katalog-hewan?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="bg-[#F8FAF8]">
      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden bg-[#EEF5F0] border-b border-[#E1ECE4]">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-200/35 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-100/50 blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 relative">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 bg-white/90 border border-emerald-900/10 rounded-full px-4 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm mb-6">
                <GiPawPrint className="text-emerald-600 text-sm" />
                Marketplace Hewan Peliharaan Terpercaya
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-[#11221B] leading-[1.12] tracking-tight mb-5">
                Temukan Sahabat Terbaik untuk{" "}
                <span className="text-emerald-700">Keluarga Anda</span>
              </h1>

              <p className="text-[#4B6155] text-base sm:text-lg mb-8 leading-relaxed max-w-xl">
                Jelajahi hewan peliharaan sehat dan perlengkapan berkualitas dari seller terverifikasi di seluruh Indonesia dengan transaksi yang aman dan transparan.
              </p>

              {/* Modern Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl bg-white p-2 rounded-2xl sm:rounded-full border border-[#D8E5DC] shadow-[0_12px_32px_-12px_rgba(6,78,59,0.14)]"
              >
                <div className="flex items-center flex-1 pl-3">
                  <FiSearch className="text-[#607569] text-lg flex-shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari kucing persia, anjing poodle, atau ras..."
                    className="w-full py-2 text-sm text-[#18221D] placeholder:text-[#7B8B82] focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-7 py-3 rounded-xl sm:rounded-full transition-colors shadow-sm flex-shrink-0"
                >
                  Cari Sekarang
                </button>
              </form>

              {/* Quick CTAs + Species Pills */}
              <div className="flex flex-wrap items-center gap-2 mt-6">
                <span className="text-xs font-semibold text-[#607569] mr-1">Populer:</span>
                {SPECIES_LIST.map((sp) => (
                  <Link
                    key={sp.name}
                    to={`/katalog-hewan?species=${sp.name}`}
                    className="inline-flex items-center gap-1.5 bg-white/85 hover:bg-emerald-600 text-[#2E4237] hover:text-white border border-[#DCE6DF] hover:border-emerald-600 px-3 py-1.5 rounded-full text-xs font-semibold transition-all shadow-xs"
                  >
                    <span>{sp.icon}</span>
                    <span>{sp.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              {featuredPets.length > 0 ? (
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {featuredPets.slice(0, 4).map((pet, idx) => (
                    <Link
                      key={pet.pet_id}
                      to={`/hewan/${pet.pet_id}`}
                      className={`group relative rounded-2xl overflow-hidden aspect-square bg-white border border-white/80 shadow-[0_14px_30px_-10px_rgba(6,78,59,0.18)] hover:-translate-y-1 transition-all duration-300 ${
                        idx % 2 === 1 ? "sm:translate-y-4" : ""
                      }`}
                    >
                      <img
                        src={pet.image_url || FALLBACK_IMG}
                        alt={pet.pet_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1D16]/85 via-[#0B1D16]/15 to-transparent" />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="bg-white/90 backdrop-blur-sm text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          {pet.species}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-white text-xs sm:text-sm font-bold truncate">
                          {pet.pet_name}
                        </p>
                        <p className="text-emerald-300 text-xs font-semibold tabular-nums mt-0.5">
                          {formatRupiah(pet.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-[#DCE6DF] p-6 sm:p-8 shadow-[0_20px_40px_-16px_rgba(6,78,59,0.14)]">
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    {SPECIES_LIST.slice(0, 4).map((sp) => (
                      <Link
                        key={sp.name}
                        to={`/katalog-hewan?species=${sp.name}`}
                        className="p-4 rounded-2xl bg-[#F4F8F5] hover:bg-[#EAF4EE] border border-[#E5ECE7] transition-colors text-center"
                      >
                        <span className="text-3xl block mb-1.5">{sp.icon}</span>
                        <p className="text-sm font-bold text-[#18221D]">{sp.name}</p>
                        <p className="text-[11px] text-[#607569] mt-0.5">{sp.desc}</p>
                      </Link>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EFF4F0]">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#4B6155]">
                      <FiCheckCircle className="text-emerald-600 text-base flex-shrink-0" />
                      Seller terverifikasi admin
                    </div>
                    <Link
                      to="/katalog-hewan"
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                    >
                      Lihat Katalog <FiArrowRight />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== TRUST / KEUNGGULAN BAR ==================== */}
      <section className="bg-white border-b border-[#E5ECE7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: FiShield,
                title: "Seller Terverifikasi",
                desc: "Setiap penjual diseleksi dan disetujui admin.",
              },
              {
                icon: FiTruck,
                title: "Pengiriman Terpantau",
                desc: "Status pesanan diperbarui secara real-time.",
              },
              {
                icon: FiStar,
                title: "Ulasan Asli Pembeli",
                desc: "Rating hanya dari transaksi yang selesai.",
              },
              {
                icon: FiAward,
                title: "Biaya Transparan",
                desc: "Harga dan ongkos kirim jelas sejak checkout.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#ECF5EF] border border-emerald-900/5 flex items-center justify-center flex-shrink-0">
                  <Icon className="text-emerald-700 text-lg" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#18221D]">{title}</p>
                  <p className="text-xs text-[#607569] mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== KATEGORI HEWAN PELIHARAAN ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              Berdasarkan Spesies
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#18221D]">
              Kategori Hewan Peliharaan
            </h2>
          </div>
          <Link
            to="/katalog-hewan"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1.5"
          >
            Semua Hewan <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {SPECIES_LIST.map((sp) => (
            <Link
              key={sp.name}
              to={`/katalog-hewan?species=${sp.name}`}
              className="group bg-white hover:bg-[#EFF6F1] border border-[#E5ECE7] hover:border-emerald-300 rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_2px_10px_-4px_rgba(6,78,59,0.05)] text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F4F8F5] group-hover:bg-white mx-auto flex items-center justify-center text-2xl mb-3 transition-colors">
                {sp.icon}
              </div>
              <p className="font-display text-sm font-bold text-[#18221D] group-hover:text-emerald-800">
                {sp.name}
              </p>
              <p className="text-[11px] text-[#607569] mt-0.5 line-clamp-1">{sp.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== HEWAN PILIHAN ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              Rekomendasi Terbaru
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#18221D]">
              Hewan Pilihan Minggu Ini
            </h2>
          </div>
          <Link
            to="/katalog-hewan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 bg-[#EAF4EE] hover:bg-[#DDF0E4] px-4 py-2 rounded-full transition-colors"
          >
            Lihat semua <FiArrowRight />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : featuredPets.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-12 text-center">
            <p className="text-4xl mb-3">🐾</p>
            <p className="font-display font-bold text-[#18221D] mb-1">Belum ada hewan yang terdaftar</p>
            <p className="text-sm text-[#607569]">Jadilah seller pertama yang menawarkan hewan peliharaan di Petopia.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {featuredPets.map((pet) => (
              <PetCard
                key={pet.pet_id}
                pet={{ ...pet, rating: pet.avg_rating || 0, sold: pet.review_count || 0 }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ==================== KATEGORI PRODUK ==================== */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 sm:p-7 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#18221D]">
                Kategori Perlengkapan &amp; Pakan
              </h2>
              <Link
                to="/katalog-produk"
                className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
              >
                Jelajahi Produk <FiArrowRight />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((cat) => (
                <Link
                  key={cat.category_id}
                  to={`/katalog-produk?category=${cat.category_id}`}
                  className="flex-shrink-0 inline-flex items-center gap-2.5 bg-[#F4F8F5] hover:bg-emerald-600 text-[#2E4237] hover:text-white border border-[#E5ECE7] hover:border-emerald-600 rounded-2xl px-4 py-3 transition-all group"
                >
                  <span className="text-xl">{cat.icon || "📦"}</span>
                  <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== PRODUK TERBARU ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
              Kebutuhan Harian
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#18221D]">
              Perlengkapan &amp; Pakan Terbaik
            </h2>
          </div>
          <Link
            to="/katalog-produk"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 bg-[#EAF4EE] hover:bg-[#DDF0E4] px-4 py-2 rounded-full transition-colors"
          >
            Lihat semua <FiArrowRight />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : featuredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-12 text-center">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-display font-bold text-[#18221D] mb-1">Belum ada produk yang dijual</p>
            <p className="text-sm text-[#607569]">Perlengkapan dan nutrisi hewan akan segera hadir.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {featuredProducts.map((p) => (
              <ProductCard
                key={p.product_id}
                product={{ ...p, rating: p.avg_rating || 0, sold: p.review_count || 0 }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ==================== EDUKASI & PANDUAN PERAWATAN ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-[#EEF5F0] rounded-3xl border border-[#DCE8E0] p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
                <FiBookOpen /> Edukasi Pecinta Hewan
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#11221B]">
                Panduan Merawat Sahabat Kesayangan
              </h2>
            </div>
            <p className="text-sm text-[#4B6155] max-w-md">
              Bekal pengetahuan dasar sebelum memelihara agar hewan tumbuh sehat, aktif, dan bahagia.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {CARE_GUIDES.map((g) => (
              <div
                key={g.title}
                className="bg-white rounded-2xl border border-[#E5ECE7] p-6 flex flex-col shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]"
              >
                <span className="inline-block self-start text-[11px] font-bold uppercase tracking-wider bg-[#EAF4EE] text-emerald-800 px-3 py-1 rounded-full mb-4">
                  {g.tag}
                </span>
                <h3 className="font-display font-bold text-base text-[#18221D] mb-2 leading-snug">
                  {g.title}
                </h3>
                <p className="text-sm text-[#607569] leading-relaxed flex-1 mb-5">
                  {g.desc}
                </p>
                <Link
                  to={g.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {g.cta} <FiArrowRight />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== SELLER CTA BANNER ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        <div className="relative overflow-hidden bg-[#0F241D] rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-emerald-500/20 blur-2xl pointer-events-none"
          />
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-white/10 px-3 py-1 rounded-full mb-4">
              <FiHeart className="text-emerald-300" /> Untuk Peternak &amp; Pet Shop
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold mb-3 leading-tight">
              Kembangkan Bisnis Hewan &amp; Perlengkapan Anda di Petopia
            </h3>
            <p className="text-[#B6CBC0] text-sm sm:text-base leading-relaxed">
              Daftarkan toko Anda, kelola katalog hewan dan produk dengan mudah, serta pantau pesanan masuk dalam satu dashboard terpadu.
            </p>
          </div>
          <div className="relative flex flex-wrap gap-3 flex-shrink-0">
            <Link
              to="/register"
              className="bg-emerald-500 hover:bg-emerald-400 text-[#091712] font-bold px-7 py-3.5 rounded-full transition-colors text-sm shadow-lg"
            >
              Daftar Jadi Seller
            </Link>
            <Link
              to="/katalog-hewan"
              className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold px-6 py-3.5 rounded-full transition-colors text-sm"
            >
              Lihat Marketplace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
