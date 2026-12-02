import { useState, useEffect } from "react";
import { adminService, petService } from "../../services/api";
import { formatRupiah, LoadingSpinner } from "../../components/common/UIComponents";

const statusData = [
  { label: "Menunggu", key: "pending", color: "bg-amber-400" },
  { label: "Diproses", key: "processing", color: "bg-sky-500" },
  { label: "Dikirim", key: "shipped", color: "bg-indigo-500" },
  { label: "Selesai", key: "delivered", color: "bg-emerald-600" },
  { label: "Dibatalkan", key: "cancelled", color: "bg-rose-400" },
];

const speciesList = ["Kucing", "Anjing", "Burung", "Ikan", "Hamster", "Kelinci"];
const speciesColors = {
  Kucing: "bg-emerald-600",
  Anjing: "bg-amber-500",
  Burung: "bg-sky-500",
  Ikan: "bg-teal-500",
  Hamster: "bg-orange-400",
  Kelinci: "bg-emerald-400",
};

function BarChart({ data, maxVal }) {
  return (
    <div className="flex items-end gap-3 h-36 pt-4">
      {data.map((d, i) => {
        const pct = maxVal > 0 ? Math.round((d.count / maxVal) * 100) : 0;
        return (
          <div key={i} className="flex flex-col items-center flex-1 gap-1.5 h-full justify-end">
            <span className="text-xs font-bold text-[#18221D] tabular-nums">{d.count}</span>
            <div className="w-full flex-1 flex items-end bg-[#F4F8F5] rounded-xl overflow-hidden p-0.5">
              <div
                className={`w-full rounded-lg transition-all duration-500 ${
                  d.colorClass || "bg-emerald-600"
                }`}
                style={{ height: `${Math.max(pct, 6)}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-[#607569] text-center leading-tight">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminStatistikPage() {
  const [stats, setStats] = useState(null);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, petsRes] = await Promise.all([
          adminService.getStats(),
          petService.getAll({ limit: 1000 }),
        ]);
        setStats(statsRes.data);
        setPets(petsRes.data || []);
      } catch (err) {
        console.error("Gagal memuat statistik:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !stats) return <LoadingSpinner />;

  const totalRevenue = stats.revenue?.total || 0;
  const totalOrders = stats.orders?.total || 0;
  const avgOrder = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
  const buyers = stats.users?.buyers || 0;
  const sellers = stats.users?.sellers || 0;
  const totalUsers = stats.users?.total || 0;
  const totalPets = stats.pets?.total || 0;
  const availablePets = stats.pets?.available || 0;
  const totalProducts = stats.products?.total || 0;
  const availableProducts = stats.products?.available || 0;
  const deliveredOrders = stats.orders?.delivered || 0;

  const orderByStatus = statusData.map((s) => ({
    label: s.label,
    count: stats.orders?.[s.key] || 0,
    colorClass: s.color,
  }));
  const maxStatus = Math.max(...orderByStatus.map((d) => d.count), 1);

  const petsBySpecies = speciesList.map((sp) => ({
    label: sp,
    count: pets.filter((p) => p.species === sp).length,
    colorClass: speciesColors[sp],
  }));
  const maxSpecies = Math.max(...petsBySpecies.map((d) => d.count), 1);

  const summaryCards = [
    { label: "Total Revenue", value: formatRupiah(totalRevenue), icon: "💰", accent: true },
    { label: "Total Pesanan", value: totalOrders, icon: "📦" },
    { label: "Rata-rata Order", value: formatRupiah(avgOrder), icon: "📊" },
    { label: "Total User", value: totalUsers, icon: "👥" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Statistik Platform
        </h1>
        <p className="text-[#607569] text-sm mt-1">Overview performa marketplace Petopia</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-3xl p-5 border ${
              card.accent
                ? "bg-[#0F241D] border-emerald-950 text-white shadow-[0_10px_25px_-10px_rgba(6,78,59,0.4)]"
                : "bg-white border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]"
            }`}
          >
            <span className="text-2xl">{card.icon}</span>
            <p
              className={`font-display text-xl sm:text-2xl font-extrabold mt-3 tabular-nums ${
                card.accent ? "text-white" : "text-[#18221D]"
              }`}
            >
              {card.value}
            </p>
            <p
              className={`text-xs font-medium mt-1 ${
                card.accent ? "text-emerald-200" : "text-[#607569]"
              }`}
            >
              {card.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <h3 className="font-display font-bold text-[#18221D] mb-1">Status Pesanan</h3>
          <p className="text-xs text-[#607569] mb-4">Distribusi status seluruh pesanan</p>
          <BarChart data={orderByStatus} maxVal={maxStatus} />
          <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-[#EFF4F0]">
            {statusData.map((s) => (
              <div key={s.key} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                <span className="text-xs text-[#607569]">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <h3 className="font-display font-bold text-[#18221D] mb-1">Hewan per Spesies</h3>
          <p className="text-xs text-[#607569] mb-4">Jumlah listing hewan per spesies</p>
          <BarChart data={petsBySpecies} maxVal={maxSpecies} />
          <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-[#EFF4F0]">
            {speciesList.map((sp) => (
              <div key={sp} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${speciesColors[sp]}`} />
                <span className="text-xs text-[#607569]">{sp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6 sm:p-7">
        <h3 className="font-display font-bold text-[#18221D] mb-6">Ringkasan Platform</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Buyer", value: buyers, icon: "🛒", color: "text-sky-700" },
            { label: "Total Seller", value: sellers, icon: "🏪", color: "text-emerald-700" },
            { label: "Total Hewan", value: totalPets, icon: "🐾", color: "text-amber-700" },
            { label: "Total Produk", value: totalProducts, icon: "📦", color: "text-indigo-700" },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl p-4"
            >
              <p className="text-3xl mb-1.5">{s.icon}</p>
              <p className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums ${s.color}`}>
                {s.value}
              </p>
              <p className="text-xs font-medium text-[#607569] mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-[#314139]">Pesanan Selesai</span>
              <span className="text-[#607569] tabular-nums">
                {deliveredOrders} / {totalOrders}
              </span>
            </div>
            <div className="w-full bg-[#EFF4F0] rounded-full h-2.5">
              <div
                className="bg-emerald-600 h-2.5 rounded-full transition-all"
                style={{ width: `${totalOrders ? (deliveredOrders / totalOrders) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-[#314139]">Hewan Tersedia (stok &gt; 0)</span>
              <span className="text-[#607569] tabular-nums">
                {availablePets} / {totalPets}
              </span>
            </div>
            <div className="w-full bg-[#EFF4F0] rounded-full h-2.5">
              <div
                className="bg-sky-600 h-2.5 rounded-full"
                style={{ width: `${totalPets ? (availablePets / totalPets) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-[#314139]">Produk Tersedia (stok &gt; 0)</span>
              <span className="text-[#607569] tabular-nums">
                {availableProducts} / {totalProducts}
              </span>
            </div>
            <div className="w-full bg-[#EFF4F0] rounded-full h-2.5">
              <div
                className="bg-amber-500 h-2.5 rounded-full"
                style={{ width: `${totalProducts ? (availableProducts / totalProducts) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
