import { useState, useEffect } from "react";
import { orderService } from "../../services/api";
import { formatRupiah, StatusBadge, LoadingSpinner } from "../../components/common/UIComponents";
import { FiMapPin, FiPhone, FiCreditCard, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";

const STATUS_TABS = ["Semua", "pending", "processing", "shipped", "delivered"];
const STATUS_LABELS = {
  pending: "Menunggu",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
};
const NEXT_STATUS = {
  pending: "processing",
  processing: "shipped",
  shipped: "delivered",
};
const PAYMENT_LABELS = {
  cod: "COD (Bayar di Tempat)",
  transfer: "Transfer Bank",
  ewallet: "E-Wallet",
};

export default function SellerPesananPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== "Semua") params.status = activeTab;
      const res = await orderService.getSellerOrders(params);
      setOrders(res.data || []);
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      const msg = err?.response?.data?.message || err?.message || "Gagal memuat pesanan.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, newStatus);
      toast.success(`Status diperbarui ke "${STATUS_LABELS[newStatus]}"`);
      fetchOrders();
    } catch (err) {
      toast.error("Gagal memperbarui status.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Pesanan Masuk
        </h1>
        <p className="text-[#607569] text-sm mt-1 tabular-nums">{orders.length} pesanan ditemukan</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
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
        <div className="bg-white rounded-3xl border border-[#E5ECE7] p-14 text-center text-[#7B8B82]">
          <p className="text-4xl mb-3">📭</p>
          <p className="font-display font-bold text-[#18221D] mb-1">Tidak ada pesanan</p>
          <p className="text-sm">Belum ada pesanan pada kategori status ini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const next = NEXT_STATUS[order.status];
            return (
              <div
                key={order.order_id}
                className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EFF4F0] bg-[#FAFBF9]">
                  <div>
                    <p className="text-sm font-bold text-[#18221D]">{order.buyer_name}</p>
                    <p className="text-xs text-[#607569] mt-0.5 font-mono">
                      Order #{String(order.order_id).slice(0, 8)} ·{" "}
                      {new Date(order.created_at).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={order.status} />
                    {next && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.order_id, next)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full transition-colors shadow-xs"
                      >
                        Proses ke {STATUS_LABELS[next]} <FiArrowRight />
                      </button>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 space-y-3">
                  {(order.items || []).map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${
                          item.item_type === "pet"
                            ? "bg-[#EAF4EE] text-emerald-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {item.item_type === "pet" ? "🐾 Hewan" : "📦 Produk"}
                      </span>
                      <p className="text-sm font-semibold text-[#18221D] flex-1 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#607569] tabular-nums">{item.quantity}x</p>
                      <p className="text-sm font-bold text-[#18221D] tabular-nums">
                        {formatRupiah(item.unit_price)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-4 bg-[#F4F8F5] border-t border-b border-[#EFF4F0] space-y-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    <FiMapPin className="text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-[#314139]">
                      {order.shipping_address}
                      {order.shipping_city && `, ${order.shipping_city}`}
                      {order.shipping_postal && ` ${order.shipping_postal}`}
                    </p>
                  </div>
                  {order.buyer_phone && (
                    <div className="flex items-center gap-2.5">
                      <FiPhone className="text-emerald-600 flex-shrink-0" />
                      <p className="text-[#314139]">{order.buyer_phone}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5">
                    <FiCreditCard className="text-emerald-600 flex-shrink-0" />
                    <p className="text-[#314139]">
                      {PAYMENT_LABELS[order.payment_method] || order.payment_method || "-"}
                    </p>
                  </div>
                  {order.notes && (
                    <p className="text-xs text-[#607569] italic pl-6">Catatan: {order.notes}</p>
                  )}
                </div>

                <div className="px-6 py-3.5 bg-white flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#607569]">Total Pesanan</p>
                  <p className="font-display text-lg font-extrabold text-emerald-700 tabular-nums">
                    {formatRupiah(order.total_price)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
