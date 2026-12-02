import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { petService, productService, orderService } from "../../services/api";
import { formatRupiah, StatusBadge, LoadingSpinner } from "../../components/common/UIComponents";
import { Link } from "react-router-dom";
import {
  FiPackage,
  FiShoppingBag,
  FiTrendingUp,
  FiDollarSign,
  FiArrowRight,
  FiInfo,
  FiPlus,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pets: 0,
    products: 0,
    orders: 0,
    grossDelivered: 0,
    netDelivered: 0,
    grossOnGoing: 0,
    netOnGoing: 0,
    feePct: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [petsRes, prodsRes, ordersRes, statsRes] = await Promise.all([
          petService.getMyPets(),
          productService.getMyProducts(),
          orderService.getSellerOrders({ limit: 5 }),
          orderService.getSellerStats(),
        ]);

        const s = statsRes.data;
        setStats({
          pets: petsRes.pagination?.total || 0,
          products: prodsRes.pagination?.total || 0,
          orders: ordersRes.pagination?.total || 0,
          grossDelivered: s.gross_delivered,
          netDelivered: s.net_delivered,
          grossOnGoing: s.gross_on_going,
          netOnGoing: s.net_on_going,
          feePct: s.fee_percent,
          totalOrders: s.total_orders,
        });
        setRecentOrders(ordersRes.data || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 sm:p-7 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Ringkasan Toko
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
            Halo, {user?.name}!
          </h1>
          <p className="text-[#607569] text-sm mt-1">
            Pantau performa penjualan, stok listing, dan pesanan masuk hari ini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/seller/hewan/tambah"
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-2xl text-xs sm:text-sm transition-colors shadow-xs"
          >
            <FiPlus /> Tambah Hewan
          </Link>
          <Link
            to="/seller/produk/tambah"
            className="inline-flex items-center gap-1.5 bg-[#EAF4EE] hover:bg-[#DDF0E4] text-emerald-800 font-semibold px-4 py-2.5 rounded-2xl text-xs sm:text-sm transition-colors"
          >
            <FiPlus /> Tambah Produk
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Hewan",
            value: stats.pets,
            icon: FiPackage,
            bg: "bg-[#EAF4EE]",
            text: "text-emerald-700",
            link: "/seller/hewan",
          },
          {
            label: "Total Produk",
            value: stats.products,
            icon: FiShoppingBag,
            bg: "bg-sky-50",
            text: "text-sky-700",
            link: "/seller/produk",
          },
          {
            label: "Pesanan Masuk",
            value: stats.orders,
            icon: FiTrendingUp,
            bg: "bg-amber-50",
            text: "text-amber-700",
            link: "/seller/pesanan",
          },
          {
            label: "Keuntungan Bersih",
            value: formatRupiah(stats.netDelivered),
            icon: FiDollarSign,
            bg: "bg-emerald-600",
            text: "text-white",
            link: "/seller/pesanan",
            highlight: true,
          },
        ].map((s) => (
          <Link
            key={s.label}
            to={s.link}
            className={`rounded-3xl p-5 border transition-all duration-200 hover:-translate-y-0.5 ${
              s.highlight
                ? "bg-[#0F241D] border-emerald-950 text-white shadow-[0_10px_25px_-10px_rgba(6,78,59,0.4)]"
                : "bg-white border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] hover:border-emerald-300"
            }`}
          >
            <div className={`w-10 h-10 ${s.bg} rounded-2xl flex items-center justify-center mb-4`}>
              <s.icon className={s.text} />
            </div>
            <p
              className={`font-display text-xl sm:text-2xl font-extrabold tabular-nums truncate ${
                s.highlight ? "text-white" : "text-[#18221D]"
              }`}
            >
              {s.value}
            </p>
            <p
              className={`text-xs font-medium mt-1 ${
                s.highlight ? "text-emerald-200" : "text-[#607569]"
              }`}
            >
              {s.label}
            </p>
          </Link>
        ))}
      </div>

      {/* Earnings Detail */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2">
              <FiCheckCircle className="text-emerald-600" /> Pendapatan Selesai
            </h3>
            <span className="text-xs font-semibold bg-[#EAF4EE] text-emerald-800 px-3 py-1 rounded-full">
              Sudah cair
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#607569]">Omzet kotor</span>
              <span className="font-semibold text-[#18221D] tabular-nums">
                {formatRupiah(stats.grossDelivered)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#607569]">Biaya platform ({stats.feePct}%)</span>
              <span className="font-semibold text-rose-600 tabular-nums">
                - {formatRupiah(stats.grossDelivered - stats.netDelivered)}
              </span>
            </div>
            <div className="border-t border-[#EFF4F0] pt-3.5 flex justify-between items-center">
              <span className="font-display font-bold text-[#18221D]">Keuntungan bersih</span>
              <span className="font-display font-extrabold text-emerald-700 text-lg tabular-nums">
                {formatRupiah(stats.netDelivered)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2">
              <FiClock className="text-amber-500" /> Estimasi Dalam Proses
            </h3>
            <span className="text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/70 px-3 py-1 rounded-full">
              Belum cair
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#607569]">Omzet kotor</span>
              <span className="font-semibold text-[#18221D] tabular-nums">
                {formatRupiah(stats.grossOnGoing)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#607569]">Biaya platform ({stats.feePct}%)</span>
              <span className="font-semibold text-rose-600 tabular-nums">
                - {formatRupiah(stats.grossOnGoing - stats.netOnGoing)}
              </span>
            </div>
            <div className="border-t border-[#EFF4F0] pt-3.5 flex justify-between items-center">
              <span className="font-display font-bold text-[#18221D]">Estimasi bersih</span>
              <span className="font-display font-extrabold text-amber-600 text-lg tabular-nums">
                {formatRupiah(stats.netOnGoing)}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#7B8B82] mt-4 flex items-center gap-1.5">
            <FiInfo size={12} className="text-emerald-600 flex-shrink-0" />
            Dari pesanan berstatus pending, processing &amp; shipped
          </p>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFF4F0]">
            <h3 className="font-display font-bold text-[#18221D]">Pesanan Terbaru</h3>
            <Link
              to="/seller/pesanan"
              className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              Lihat semua <FiArrowRight />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="text-center py-12 text-[#7B8B82]">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm font-medium">Belum ada pesanan masuk</p>
            </div>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {recentOrders.map((order) => (
                <div
                  key={order.order_id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[#18221D] font-mono">
                      Order #{String(order.order_id).slice(0, 8)}
                    </p>
                    <p className="text-xs text-[#607569] mt-0.5">
                      {new Date(order.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <p className="text-sm font-bold text-emerald-700 hidden sm:block tabular-nums">
                      {formatRupiah(order.total_price)}
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-5">
            <h3 className="font-display font-bold text-[#18221D] mb-4">Navigasi Cepat</h3>
            <div className="space-y-2">
              {[
                { label: "Kelola Listing Hewan", to: "/seller/hewan" },
                { label: "Kelola Listing Produk", to: "/seller/produk" },
                { label: "Proses Pesanan Masuk", to: "/seller/pesanan" },
              ].map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex items-center justify-between text-sm text-[#314139] hover:text-emerald-800 bg-[#F8FAF8] hover:bg-[#EAF4EE] px-4 py-3 rounded-2xl transition-colors font-semibold"
                >
                  <span>{a.label}</span>
                  <FiArrowRight className="text-emerald-600" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#EEF5F0] border border-[#DCE8E0] rounded-3xl p-5">
            <p className="font-display font-bold text-emerald-900 mb-1.5 text-sm">
              Tips Penjualan Petopia
            </p>
            <p className="text-xs text-[#4B6155] leading-relaxed">
              Gunakan foto pencahayaan alami yang jelas dan tuliskan riwayat perawatan atau spesifikasi produk secara lengkap untuk meningkatkan kepercayaan pembeli.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
