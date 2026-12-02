import { useState, useEffect } from "react";
import { adminService } from "../../services/api";
import { formatRupiah, LoadingSpinner } from "../../components/common/UIComponents";
import { FiTrendingUp, FiDollarSign, FiPackage, FiClock } from "react-icons/fi";

const STATUS_LABEL = {
  pending: "Pending",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
  cancelled: "Dibatalkan",
};

export default function AdminEarningsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getEarnings()
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error("Admin earnings error:", err?.response?.data || err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data)
    return <p className="text-center text-[#607569] mt-10">Gagal memuat data.</p>;

  const potensiFee = data.total_fee_on_going;
  const cairFee = data.total_fee_delivered;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Keuntungan Platform
        </h1>
        <p className="text-[#607569] text-sm mt-1">
          Fee platform {data.fee_percent}% dari setiap transaksi + ongkos kirim{" "}
          {formatRupiah(data.shipping_cost || 0)}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Fee Sudah Cair",
            value: formatRupiah(cairFee),
            icon: FiDollarSign,
            bg: "bg-emerald-600",
            text: "text-white",
            sub: `${data.total_orders_delivered} pesanan selesai`,
            highlight: true,
          },
          {
            label: "Fee Dalam Proses",
            value: formatRupiah(potensiFee),
            icon: FiClock,
            bg: "bg-amber-50",
            text: "text-amber-700",
            sub: "Potensi, belum cair",
          },
          {
            label: "Total Fee (semua)",
            value: formatRupiah(cairFee + potensiFee),
            icon: FiTrendingUp,
            bg: "bg-sky-50",
            text: "text-sky-700",
            sub: "Cair + dalam proses",
          },
          {
            label: "Persentase Fee",
            value: `${data.fee_percent}%`,
            icon: FiPackage,
            bg: "bg-[#EAF4EE]",
            text: "text-emerald-700",
            sub: "Dari subtotal produk",
          },
        ].map((c) => (
          <div
            key={c.label}
            className={`rounded-3xl p-5 border ${
              c.highlight
                ? "bg-[#0F241D] border-emerald-950 text-white shadow-[0_10px_25px_-10px_rgba(6,78,59,0.4)]"
                : "bg-white border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]"
            }`}
          >
            <div className={`w-10 h-10 ${c.bg} rounded-2xl flex items-center justify-center mb-4`}>
              <c.icon className={c.text} />
            </div>
            <p
              className={`font-display text-2xl font-extrabold tabular-nums ${
                c.highlight ? "text-white" : "text-[#18221D]"
              }`}
            >
              {c.value}
            </p>
            <p
              className={`text-xs font-bold mt-1 ${
                c.highlight ? "text-emerald-200" : "text-[#314139]"
              }`}
            >
              {c.label}
            </p>
            <p
              className={`text-[11px] mt-0.5 ${
                c.highlight ? "text-emerald-300/80" : "text-[#607569]"
              }`}
            >
              {c.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <h3 className="font-display font-bold text-[#18221D] mb-4">Fee per Status Pesanan</h3>
          <div className="space-y-3">
            {Object.entries(data.by_status).map(([status, info]) => (
              <div
                key={status}
                className="flex items-center justify-between py-2.5 border-b border-[#EFF4F0] last:border-0"
              >
                <div>
                  <p className="text-sm font-bold text-[#18221D]">
                    {STATUS_LABEL[status] || status}
                  </p>
                  <p className="text-xs text-[#607569] tabular-nums">
                    {info.order_count} pesanan · Omzet {formatRupiah(info.gross_subtotal)}
                  </p>
                </div>
                <span
                  className={`text-sm font-extrabold tabular-nums ${
                    status === "delivered"
                      ? "text-emerald-700"
                      : status === "cancelled"
                      ? "text-[#7B8B82]"
                      : "text-amber-600"
                  }`}
                >
                  {formatRupiah(info.platform_fee)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <h3 className="font-display font-bold text-[#18221D] mb-4">
            Tren Fee Bulanan (Pesanan Selesai)
          </h3>
          {data.monthly.length === 0 ? (
            <div className="text-center py-12 text-[#7B8B82]">
              <p className="text-3xl mb-2">📊</p>
              <p className="text-sm font-medium">Belum ada data bulanan</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(() => {
                const maxFee = Math.max(...data.monthly.map((m) => m.platform_fee), 1);
                return data.monthly.map((m) => (
                  <div key={m.month} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-[#607569] w-16 shrink-0 tabular-nums">
                      {m.month}
                    </span>
                    <div className="flex-1 bg-[#EFF4F0] rounded-full h-4 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${Math.max(4, (m.platform_fee / maxFee) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#18221D] w-24 text-right shrink-0 tabular-nums">
                      {formatRupiah(m.platform_fee)}
                    </span>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
