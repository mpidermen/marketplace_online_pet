import { useState, useEffect } from "react";
import { adminService } from "../../services/api";
import { formatRupiah, StatusBadge, LoadingSpinner } from "../../components/common/UIComponents";
import { Link } from "react-router-dom";
import { FiUsers, FiPackage, FiShoppingBag, FiTrendingUp, FiArrowRight, FiShield } from "react-icons/fi";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminService.getStats();
        setData(res.data);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data)
    return (
      <div className="bg-white rounded-3xl border border-[#E5ECE7] p-12 text-center text-[#607569]">
        Gagal memuat data dashboard.
      </div>
    );

  const stats = [
    {
      label: "Total User",
      value: data.users.total,
      sub: `${data.users.buyers} buyer · ${data.users.sellers} seller`,
      icon: FiUsers,
      bg: "bg-sky-50",
      text: "text-sky-700",
      link: "/admin/users",
    },
    {
      label: "Total Hewan",
      value: data.pets.total,
      sub: `${data.pets.available} tersedia`,
      icon: FiPackage,
      bg: "bg-[#EAF4EE]",
      text: "text-emerald-700",
      link: "/admin/produk",
    },
    {
      label: "Total Produk",
      value: data.products.total,
      sub: `${data.products.available} tersedia`,
      icon: FiShoppingBag,
      bg: "bg-amber-50",
      text: "text-amber-700",
      link: "/admin/produk",
    },
    {
      label: "Total Pesanan",
      value: data.orders.total,
      sub: formatRupiah(data.revenue.total) + " revenue",
      icon: FiTrendingUp,
      bg: "bg-emerald-600",
      text: "text-white",
      link: "/admin/orders",
      highlight: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Ringkasan Platform
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
            Admin Dashboard
          </h1>
          <p className="text-[#607569] text-sm mt-1">
            Pantau pengguna, seller, listing, dan transaksi Petopia secara menyeluruh.
          </p>
        </div>
        <Link
          to="/admin/sellers"
          className="inline-flex items-center gap-2 bg-[#0F241D] hover:bg-emerald-800 text-white font-semibold px-5 py-2.5 rounded-2xl text-xs sm:text-sm transition-colors"
        >
          <FiShield /> Kelola Verifikasi Seller
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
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
              className={`font-display text-2xl font-extrabold tabular-nums ${
                s.highlight ? "text-white" : "text-[#18221D]"
              }`}
            >
              {s.value}
            </p>
            <p
              className={`text-xs font-bold mt-1 ${
                s.highlight ? "text-emerald-200" : "text-[#314139]"
              }`}
            >
              {s.label}
            </p>
            <p
              className={`text-[11px] mt-0.5 truncate tabular-nums ${
                s.highlight ? "text-emerald-300/80" : "text-[#607569]"
              }`}
            >
              {s.sub}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFF4F0]">
            <h3 className="font-display font-bold text-[#18221D]">Pesanan Terbaru</h3>
            <Link
              to="/admin/orders"
              className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              Lihat semua <FiArrowRight />
            </Link>
          </div>
          <div className="divide-y divide-[#EFF4F0]">
            {(data.recent_orders || []).length === 0 ? (
              <div className="text-center py-10 text-sm text-[#7B8B82]">Belum ada pesanan</div>
            ) : (
              (data.recent_orders || []).map((order) => (
                <div
                  key={order.order_id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[#18221D]">{order.buyer_name}</p>
                    <p className="text-xs text-[#607569] mt-0.5">
                      {new Date(order.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <p className="text-sm font-bold text-emerald-700 hidden sm:block tabular-nums">
                      {formatRupiah(order.total_price)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Revenue summary */}
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-[#18221D] mb-5">Ringkasan Revenue</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-[#EFF4F0]">
                <span className="text-[#607569]">Total Revenue</span>
                <span className="font-bold text-[#18221D] tabular-nums">
                  {formatRupiah(data.revenue.total)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[#EFF4F0]">
                <span className="text-[#607569]">Revenue Terbayar</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {formatRupiah(data.revenue.paid)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[#EFF4F0]">
                <span className="text-[#607569]">Pesanan Selesai</span>
                <span className="font-bold text-[#18221D] tabular-nums">
                  {data.orders.delivered || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#607569]">Pesanan Pending</span>
                <span className="font-bold text-amber-600 tabular-nums">
                  {data.orders.pending || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-5 bg-[#EEF5F0] border border-[#DCE8E0] rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                Total Seller Aktif
              </p>
              <p className="font-display text-3xl font-extrabold text-emerald-800 mt-1 tabular-nums">
                {data.users.sellers}
              </p>
            </div>
            <Link
              to="/admin/earnings"
              className="text-xs font-bold bg-white border border-[#DCE6DF] text-emerald-800 hover:bg-emerald-600 hover:text-white px-4 py-2.5 rounded-xl transition-colors"
            >
              Detail Keuntungan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
