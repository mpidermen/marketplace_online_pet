import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { orderService, reviewService } from "../../services/api";
import {
  formatRupiah,
  StatusBadge,
  EmptyState,
  LoadingSpinner,
  FALLBACK_IMG,
} from "../../components/common/UIComponents";
import { FiPackage, FiStar, FiX, FiCheckCircle, FiClock } from "react-icons/fi";
import toast from "react-hot-toast";

const STATUS_TABS = ["Semua", "pending", "processing", "shipped", "delivered", "cancelled"];
const STATUS_LABELS = {
  pending: "Menunggu",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
  cancelled: "Dibatalkan",
};

const itemKey = (order_id, item) =>
  item.item_type === "pet"
    ? `order:${order_id}:pet:${item.pet_id}`
    : `order:${order_id}:product:${item.product_id}`;

export default function RiwayatPesananPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");
  const [refreshKey, setRefreshKey] = useState(0);

  const [reviewedSet, setReviewedSet] = useState(new Set());

  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const params = {};
        if (activeTab !== "Semua") params.status = activeTab;
        const res = await orderService.getMyOrders(params);
        setOrders(res.data || []);
      } catch (err) {
        console.error("Gagal fetch orders:", err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [activeTab, refreshKey]);

  const cancelOrder = async (order_id) => {
    if (!confirm("Yakin batalkan pesanan ini?")) return;
    try {
      await orderService.cancel(order_id);
      toast.success("Pesanan dibatalkan.");
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal membatalkan pesanan.");
    }
  };

  useEffect(() => {
    reviewService
      .getMine()
      .then((res) => setReviewedSet(new Set(res.data || [])))
      .catch(() => {});
  }, []);

  const openReviewModal = (order_id, item) => {
    setReviewModal({ order_id, item });
    setRating(0);
    setHoverRating(0);
    setComment("");
  };

  const closeReviewModal = () => setReviewModal(null);

  const submitReview = async () => {
    if (rating === 0) {
      toast.error("Pilih rating terlebih dahulu.");
      return;
    }
    setSubmitting(true);
    try {
      const { order_id, item } = reviewModal;
      await reviewService.create({
        item_type: item.item_type,
        pet_id: item.item_type === "pet" ? item.pet_id : undefined,
        product_id: item.item_type === "product" ? item.product_id : undefined,
        order_id,
        rating,
        comment: comment.trim() || undefined,
      });
      toast.success("Ulasan berhasil dikirim!");
      setReviewedSet((prev) => new Set([...prev, itemKey(order_id, item)]));
      closeReviewModal();
    } catch (err) {
      const msg = err?.response?.data?.message || "Gagal mengirim ulasan.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D] flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center">
            <FiPackage className="text-lg" />
          </span>
          Riwayat Pesanan
        </h1>
        <p className="text-sm text-[#607569] mt-1">
          Pantau status pesanan Anda dan berikan ulasan setelah pesanan selesai.
        </p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              activeTab === tab
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white text-[#4B6155] hover:bg-[#EAF4EE] border border-[#DCE6DF]"
            }`}
          >
            {tab === "Semua" ? "Semua" : STATUS_LABELS[tab]}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="Belum ada pesanan"
          desc={
            activeTab !== "Semua"
              ? `Tidak ada pesanan dengan status "${STATUS_LABELS[activeTab]}".`
              : "Yuk mulai temukan hewan peliharaan atau perlengkapan favoritmu!"
          }
          action={
            <Link
              to="/katalog-hewan"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-2.5 rounded-full font-semibold text-sm transition-colors"
            >
              Mulai Belanja
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.order_id}
              className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EFF4F0] bg-[#FAFBF9]">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#607569]">
                    Order #{String(order.order_id).slice(0, 8)}
                  </p>
                  <p className="text-sm font-bold text-[#18221D] mt-0.5">
                    {new Date(order.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="px-6 py-4 space-y-4">
                {(order.items || []).filter(Boolean).map((item, i) => {
                  const alreadyReviewed = reviewedSet.has(itemKey(order.order_id, item));
                  return (
                    <div key={i} className="flex gap-4 items-center">
                      <img
                        src={item.image_url || FALLBACK_IMG}
                        alt={item.name}
                        className="w-16 h-16 rounded-2xl object-cover bg-[#EFF4F0] border border-[#E5ECE7] flex-shrink-0"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            item.item_type === "pet"
                              ? "bg-[#EAF4EE] text-emerald-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {item.item_type === "pet" ? "🐾 Hewan" : "📦 Produk"}
                        </span>
                        <p className="text-sm font-bold text-[#18221D] mt-1 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#607569] tabular-nums">
                          {item.quantity}x · {formatRupiah(item.unit_price)}
                        </p>
                      </div>

                      {order.status === "delivered" &&
                        (alreadyReviewed ? (
                          <span className="flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-[#EAF4EE] px-3 py-1.5 rounded-full">
                            <FiCheckCircle /> Sudah Diulas
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewModal(order.order_id, item)}
                            className="flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 border border-emerald-300 bg-white hover:bg-[#EAF4EE] px-3.5 py-1.5 rounded-full transition-colors"
                          >
                            <FiStar className="text-xs" /> Beri Ulasan
                          </button>
                        ))}
                    </div>
                  );
                })}
              </div>

              <div className="px-6 py-4 bg-[#F4F8F5] border-t border-[#EFF4F0] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#607569]">Total Pembayaran</p>
                  <p className="font-display text-lg font-extrabold text-emerald-700 tabular-nums">
                    {formatRupiah(order.total_price)}
                  </p>
                </div>
                {order.status === "pending" && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#607569] bg-white border border-[#DCE6DF] px-3 py-2 rounded-xl">
                      <FiClock className="text-amber-500" /> Menunggu diproses seller
                    </span>
                    <button
                      type="button"
                      onClick={() => cancelOrder(order.order_id)}
                      className="border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm transition-colors"
                    >
                      Batalkan Pesanan
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ulasan */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/45 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-2xl w-full max-w-md p-6 sm:p-7 animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-extrabold text-[#18221D]">
                Beri Ulasan
              </h2>
              <button
                type="button"
                onClick={closeReviewModal}
                className="p-1.5 text-[#607569] hover:bg-[#EFF5F1] rounded-xl transition-colors"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="flex items-center gap-3.5 mb-6 p-3.5 bg-[#F4F8F5] border border-[#DCE8E0] rounded-2xl">
              <img
                src={reviewModal.item.image_url || FALLBACK_IMG}
                alt={reviewModal.item.name}
                className="w-12 h-12 rounded-xl object-cover bg-[#EFF4F0] flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
              <div className="min-w-0">
                <span
                  className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    reviewModal.item.item_type === "pet"
                      ? "bg-[#EAF4EE] text-emerald-800"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {reviewModal.item.item_type === "pet" ? "🐾 Hewan" : "📦 Produk"}
                </span>
                <p className="text-sm font-bold text-[#18221D] mt-0.5 truncate">
                  {reviewModal.item.name}
                </p>
              </div>
            </div>

            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-2">
                Rating Anda
              </p>
              <div className="flex gap-1.5 items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="text-3xl transition-transform hover:scale-110"
                  >
                    <FiStar
                      className={`transition-colors ${
                        star <= (hoverRating || rating)
                          ? "text-amber-400 fill-amber-400"
                          : "text-gray-200"
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-xs font-semibold text-emerald-700 bg-[#EAF4EE] px-2.5 py-1 rounded-full">
                    {["", "Buruk", "Kurang", "Cukup", "Bagus", "Sangat Bagus"][rating]}
                  </span>
                )}
              </div>
            </div>

            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-2">
                Komentar <span className="text-[#7B8B82] font-normal lowercase">(opsional)</span>
              </p>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan kondisi hewan/produk dan pelayanan penjual..."
                rows={3}
                className="w-full bg-[#FAFBF9] border border-[#DCE6DF] rounded-2xl px-4 py-3 text-sm text-[#18221D] resize-none focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeReviewModal}
                className="flex-1 border border-[#DCE6DF] text-[#4B6155] font-semibold py-3 rounded-2xl text-sm hover:bg-[#F4F8F5] transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitReview}
                disabled={submitting || rating === 0}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-2xl text-sm transition-colors"
              >
                {submitting ? "Mengirim..." : "Kirim Ulasan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
