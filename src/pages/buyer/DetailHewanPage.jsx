import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { petService, reviewService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatRupiah, LoadingSpinner, FALLBACK_IMG } from "../../components/common/UIComponents";
import {
  FiStar,
  FiShoppingCart,
  FiArrowLeft,
  FiCheck,
  FiMapPin,
  FiZap,
  FiUser,
  FiShield,
  FiChevronRight,
  FiClock,
  FiPackage,
} from "react-icons/fi";
import toast from "react-hot-toast";

export default function DetailHewanPage() {
  const { id } = useParams();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ avg_rating: 0, total: 0 });
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const { addToCart, buyNow, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPet = async () => {
      setLoading(true);
      try {
        const res = await petService.getById(id);
        setPet(res.data);
      } catch (err) {
        setPet(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPet();
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await reviewService.getByPet(id);
        setReviews(res.data || []);
        setReviewSummary(res.summary || { avg_rating: 0, total: 0 });
      } catch (err) {
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Login dulu!");
      return;
    }
    addToCart({
      type: "pet",
      id: pet.pet_id,
      name: pet.pet_name,
      price: pet.price,
      image: pet.image_url,
      stock: pet.stock,
    });
    toast.success("Ditambahkan ke keranjang! 🛒");
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.error("Login dulu!");
      return;
    }
    buyNow({
      type: "pet",
      id: pet.pet_id,
      name: pet.pet_name,
      price: pet.price,
      image: pet.image_url,
      stock: pet.stock,
    });
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <LoadingSpinner />
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#E5ECE7] p-10 shadow-sm">
          <p className="text-6xl mb-4">🐾</p>
          <h2 className="font-display text-xl font-bold text-[#18221D] mb-2">
            Hewan tidak ditemukan
          </h2>
          <p className="text-sm text-[#607569] mb-6">
            Listing hewan ini mungkin sudah terjual atau dihapus oleh penjual.
          </p>
          <Link
            to="/katalog-hewan"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors"
          >
            <FiArrowLeft /> Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const details = [
    { label: "Spesies", value: pet.species },
    { label: "Ras / Breed", value: pet.breed || "-" },
    { label: "Umur", value: `${pet.age_month} bulan` },
    { label: "Jenis Kelamin", value: pet.gender },
    { label: "Stok Tersedia", value: `${pet.stock} ekor` },
  ];

  const avgRating = reviewSummary.avg_rating || pet.avg_rating || 0;
  const totalReviews = reviewSummary.total || pet.review_count || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-[#607569] mb-6 flex-wrap">
        <Link to="/" className="hover:text-emerald-700 transition-colors">
          Beranda
        </Link>
        <FiChevronRight className="text-xs" />
        <Link to="/katalog-hewan" className="hover:text-emerald-700 transition-colors">
          Katalog Hewan
        </Link>
        <FiChevronRight className="text-xs" />
        <span className="text-[#18221D] font-semibold truncate max-w-xs">{pet.pet_name}</span>
      </nav>

      {/* Main Detail Card */}
      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_4px_24px_-8px_rgba(6,78,59,0.08)] p-5 sm:p-8 lg:p-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Image Column */}
          <div className="lg:col-span-6">
            <div className="relative bg-[#EFF4F0] rounded-3xl overflow-hidden aspect-square border border-[#E5ECE7] group">
              <img
                src={pet.image_url || FALLBACK_IMG}
                alt={pet.pet_name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-white/92 backdrop-blur-md text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm">
                  {pet.species}
                </span>
                {pet.gender && (
                  <span className="bg-emerald-950/75 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full">
                    {pet.gender}
                  </span>
                )}
              </div>
              {pet.stock === 0 && (
                <div className="absolute inset-0 bg-emerald-950/55 backdrop-blur-[2px] flex items-center justify-center">
                  <span className="bg-white text-rose-600 font-bold text-sm px-5 py-2 rounded-full shadow-lg uppercase tracking-wide">
                    Stok Habis
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="bg-[#EAF4EE] text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                {pet.species}
              </span>
              {pet.stock > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
                  <FiCheck /> Tersedia ({pet.stock} ekor)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  Stok Habis
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D] leading-tight">
              {pet.pet_name}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-full">
                <FiStar className="text-amber-500 fill-amber-400 text-xs" />
                <span className="text-xs font-bold text-amber-900 tabular-nums">
                  {avgRating || "0"}
                </span>
              </div>
              <span className="text-sm text-[#607569] tabular-nums">
                {totalReviews} ulasan pembeli
              </span>
            </div>

            {/* Price Box */}
            <div className="mt-6 p-5 rounded-2xl bg-[#F4F8F5] border border-[#E1ECE4]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#607569] mb-1">
                Harga Adopsi / Pembelian
              </p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-700 tabular-nums">
                {formatRupiah(pet.price)}
              </p>
            </div>

            {/* Detail Specs */}
            <div className="mt-6">
              <h3 className="font-display font-bold text-[#18221D] text-sm mb-3">
                Informasi Hewan
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {details.map(({ label, value }) => (
                  <div
                    key={label}
                    className="bg-[#FAFBF9] border border-[#E9EFEA] rounded-2xl p-3.5"
                  >
                    <p className="text-[11px] font-medium text-[#7B8B82] mb-0.5">{label}</p>
                    <p className="text-sm font-bold text-[#18221D] truncate">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {pet.description && (
              <div className="mt-6">
                <h3 className="font-display font-bold text-[#18221D] text-sm mb-2">
                  Deskripsi &amp; Kondisi
                </h3>
                <p className="text-sm text-[#4B6155] leading-relaxed whitespace-pre-line">
                  {pet.description}
                </p>
              </div>
            )}

            {/* Seller Card */}
            <div className="mt-6 flex items-center gap-3.5 bg-[#F4F8F5] rounded-2xl p-4 border border-[#DCE8E0]">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0">
                {pet.seller_name ? pet.seller_name.charAt(0).toUpperCase() : "S"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#607569]">
                  Penjual
                </p>
                <p className="font-display font-bold text-[#18221D] text-sm truncate">
                  {pet.seller_name}
                </p>
                <p className="text-xs text-[#607569] flex items-center gap-1 mt-0.5">
                  <FiMapPin className="text-emerald-600 text-xs flex-shrink-0" />
                  <span>{pet.seller_phone || "Indonesia"}</span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1 bg-white border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-full flex-shrink-0">
                <FiShield className="text-emerald-600" /> Terverifikasi
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={pet.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-emerald-600 hover:bg-[#EAF4EE] disabled:border-gray-200 disabled:text-gray-400 text-emerald-700 font-bold py-4 rounded-2xl transition-colors text-sm"
              >
                <FiShoppingCart className="text-base" /> Tambah ke Keranjang
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={pet.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold py-4 rounded-2xl transition-all shadow-sm hover:shadow text-sm"
              >
                <FiZap className="text-base" /> Beli Sekarang
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#607569]">
              <span className="inline-flex items-center gap-1.5">
                <FiClock className="text-emerald-600" /> Respon seller terpantau
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiPackage className="text-emerald-600" /> Pengemasan aman untuk hewan
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ulasan Pembeli */}
      <div className="mt-8 bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EFF4F0] mb-6">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#18221D]">
              Ulasan Pembeli
            </h2>
            <p className="text-xs text-[#607569] mt-0.5">
              Berdasarkan transaksi yang telah selesai di Petopia
            </p>
          </div>
          {totalReviews > 0 && (
            <div className="inline-flex items-center gap-3 bg-[#F4F8F5] border border-[#DCE8E0] rounded-2xl px-4 py-2.5 self-start">
              <FiStar className="text-amber-500 fill-amber-400 text-xl" />
              <div>
                <span className="font-display text-lg font-extrabold text-[#18221D] tabular-nums">
                  {avgRating}
                </span>
                <span className="text-xs text-[#607569] ml-1.5">
                  / 5 ({totalReviews} ulasan)
                </span>
              </div>
            </div>
          )}
        </div>

        {reviewsLoading ? (
          <LoadingSpinner />
        ) : reviews.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-3xl mb-2">💬</p>
            <p className="text-sm font-semibold text-[#314139]">Belum ada ulasan</p>
            <p className="text-xs text-[#7B8B82] mt-1">
              Jadilah pembeli pertama yang membagikan pengalaman untuk hewan ini.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((r) => (
              <div
                key={r.review_id}
                className="border-b border-[#EFF4F0] last:border-0 pb-5 last:pb-0"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#EAF4EE] flex items-center justify-center text-emerald-700 flex-shrink-0 overflow-hidden">
                    {r.reviewer_avatar ? (
                      <img
                        src={r.reviewer_avatar}
                        alt={r.reviewer_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiUser />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#18221D]">{r.reviewer_name}</p>
                      <span className="text-xs text-[#7B8B82]">
                        {new Date(r.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <FiStar
                          key={n}
                          className={`text-xs ${
                            n <= r.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                    {r.comment && (
                      <p className="text-sm text-[#4B6155] mt-2 leading-relaxed">{r.comment}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
