import { useState, useEffect } from "react";
import { adminService, orderService } from "../../services/api";
import { formatRupiah, StatusBadge, LoadingSpinner } from "../../components/common/UIComponents";
import { FiSearch, FiChevronDown, FiChevronUp, FiMapPin, FiPhone, FiCreditCard } from "react-icons/fi";
import toast from "react-hot-toast";

const PAYMENT_LABELS = {
  cod: "COD (Bayar di Tempat)",
  transfer: "Transfer Bank",
  ewallet: "E-Wallet",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [expanded, setExpanded] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== "Semua") params.status = statusFilter;
      const res = await adminService.getOrders(params);
      setOrders(res.data || []);
    } catch (err) {
      toast.error("Gagal memuat pesanan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const filtered = orders.filter((o) => {
    const matchSearch =
      String(o.order_id).toLowerCase().includes(search.toLowerCase()) ||
      o.buyer_name?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  const toggleExpand = async (orderId) => {
    if (expanded === orderId) {
      setExpanded(null);
      return;
    }
    setExpanded(orderId);
    if (!orderDetails[orderId]) {
      try {
        const res = await orderService.getById(orderId);
        setOrderDetails((prev) => ({ ...prev, [orderId]: res.data }));
      } catch (err) {
        toast.error("Gagal memuat detail pesanan.");
      }
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await adminService.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.order_id === id ? { ...o, status } : o)));
      toast.success("Status pesanan diperbarui!");
    } catch (err) {
      toast.error("Gagal memperbarui status.");
    }
  };

  const statuses = ["Semua", "pending", "processing", "shipped", "delivered", "cancelled"];
  const statusLabels = {
    pending: "Menunggu",
    processing: "Diproses",
    shipped: "Dikirim",
    delivered: "Selesai",
    cancelled: "Dibatalkan",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Kelola Pesanan
        </h1>
        <p className="text-[#607569] text-sm mt-1 tabular-nums">{orders.length} total pesanan</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID pesanan atau nama buyer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-2xl border border-[#DCE6DF] focus:border-emerald-500 bg-white text-sm font-semibold text-[#314139] focus:outline-none"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s === "Semua" ? "Semua Status" : statusLabels[s]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((order) => {
            const isExpanded = expanded === order.order_id;
            const detail = orderDetails[order.order_id];
            return (
              <div
                key={order.order_id}
                className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden"
              >
                <div
                  className="flex flex-wrap items-center gap-4 px-5 py-4 cursor-pointer hover:bg-[#FAFBF9] transition-colors"
                  onClick={() => toggleExpand(order.order_id)}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#EAF4EE] flex items-center justify-center text-emerald-800 font-display font-bold text-sm flex-shrink-0">
                      {order.buyer_name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#18221D] truncate">
                        {order.buyer_name}
                      </p>
                      <p className="text-xs text-[#607569] font-mono mt-0.5">
                        Order #{String(order.order_id).slice(0, 8)} ·{" "}
                        {new Date(order.created_at).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold text-emerald-700 hidden sm:block tabular-nums">
                      {formatRupiah(order.total_price)}
                    </p>
                    <StatusBadge status={order.status} />
                    <select
                      value={order.status}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateStatus(order.order_id, e.target.value);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold border border-[#DCE6DF] rounded-xl px-2.5 py-1.5 bg-[#FAFBF9] text-[#18221D] focus:outline-none focus:border-emerald-500 hidden sm:block"
                    >
                      {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                        <option key={s} value={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                    {isExpanded ? (
                      <FiChevronUp className="text-[#607569]" />
                    ) : (
                      <FiChevronDown className="text-[#607569]" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#EFF4F0] px-5 py-5 bg-[#F8FAF8] space-y-4">
                    {!detail ? (
                      <LoadingSpinner />
                    ) : (
                      <>
                        <div className="bg-white rounded-2xl border border-[#E5ECE7] px-4 py-3.5 space-y-2">
                          <p className="text-[11px] font-bold text-[#607569] uppercase tracking-wider mb-1">
                            Info Pengiriman
                          </p>
                          <div className="flex items-start gap-2.5">
                            <FiMapPin className="text-emerald-600 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-[#314139]">
                              {detail.shipping_address}
                              {detail.shipping_city && `, ${detail.shipping_city}`}
                              {detail.shipping_postal && ` ${detail.shipping_postal}`}
                            </p>
                          </div>
                          {detail.buyer_phone && (
                            <div className="flex items-center gap-2.5">
                              <FiPhone className="text-emerald-600 flex-shrink-0" />
                              <p className="text-sm text-[#314139]">{detail.buyer_phone}</p>
                            </div>
                          )}
                          <div className="flex items-center gap-2.5">
                            <FiCreditCard className="text-emerald-600 flex-shrink-0" />
                            <p className="text-sm text-[#314139]">
                              {PAYMENT_LABELS[detail.payment_method] || detail.payment_method || "-"}
                            </p>
                          </div>
                          {detail.notes && (
                            <p className="text-xs text-[#607569] italic pl-6">
                              Catatan: {detail.notes}
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] font-bold text-[#607569] uppercase tracking-wider mb-2">
                            Item Pesanan
                          </p>
                          <div className="space-y-2">
                            {(detail.items || []).filter(Boolean).map((item, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-3 bg-white border border-[#E5ECE7] rounded-2xl px-4 py-3"
                              >
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${
                                    item.item_type === "pet"
                                      ? "bg-[#EAF4EE] text-emerald-800"
                                      : "bg-amber-50 text-amber-800"
                                  }`}
                                >
                                  {item.item_type === "pet" ? "🐾" : "📦"}
                                </span>
                                <p className="text-sm font-semibold text-[#18221D] flex-1">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#607569] tabular-nums">
                                  {item.quantity}x
                                </p>
                                <p className="text-sm font-bold text-[#18221D] tabular-nums">
                                  {formatRupiah(item.subtotal)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between items-center pt-3 border-t border-[#E5ECE7]">
                      <p className="text-sm font-semibold text-[#607569]">Total Pesanan</p>
                      <p className="font-display text-lg font-extrabold text-emerald-700 tabular-nums">
                        {formatRupiah(order.total_price)}
                      </p>
                    </div>
                    <div className="sm:hidden">
                      <label className="block text-xs font-bold text-[#607569] mb-1.5">
                        Ubah Status:
                      </label>
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.order_id, e.target.value)}
                        className="w-full text-sm font-semibold border border-[#DCE6DF] rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:border-emerald-500"
                      >
                        {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                          <option key={s} value={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-12 text-center text-[#7B8B82]">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm font-medium">Tidak ada pesanan yang cocok.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
