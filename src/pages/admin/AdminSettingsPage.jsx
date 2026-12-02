import { useState, useEffect } from "react";
import { adminService } from "../../services/api";
import { LoadingSpinner, formatRupiah } from "../../components/common/UIComponents";
import { FiSettings, FiSave, FiPercent, FiTruck, FiInfo } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [feePct, setFeePct] = useState("");
  const [shippingCost, setShipping] = useState("");

  useEffect(() => {
    adminService
      .getSettings()
      .then((res) => {
        const s = res.data;
        setSettings(s);
        setFeePct(s.platform_fee_percent ?? 10);
        setShipping(s.shipping_cost ?? 15000);
      })
      .catch(() => toast.error("Gagal memuat pengaturan."))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    const fee = parseFloat(feePct);
    const ship = parseFloat(shippingCost);
    if (isNaN(fee) || fee < 0 || fee > 100) {
      toast.error("Fee harus 0–100%.");
      return;
    }
    if (isNaN(ship) || ship < 0) {
      toast.error("Ongkir tidak boleh negatif.");
      return;
    }

    setSaving(true);
    try {
      const res = await adminService.updateSettings({
        platform_fee_percent: fee,
        shipping_cost: ship,
      });
      setSettings(res.data);
      toast.success("Pengaturan berhasil disimpan!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const exampleSubtotal = 500000;
  const simFee = Math.round((exampleSubtotal * (parseFloat(feePct) || 0)) / 100);
  const simPayout = exampleSubtotal - simFee;
  const simTotal = exampleSubtotal + (parseFloat(shippingCost) || 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D] flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center">
            <FiSettings className="text-lg" />
          </span>
          Pengaturan Platform
        </h1>
        <p className="text-[#607569] text-sm mt-1">
          Atur fee admin dan ongkos kirim yang berlaku untuk semua transaksi baru.
        </p>
      </div>

      <div className="space-y-5">
        {/* Fee Admin */}
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <FiPercent className="text-emerald-600" />
            <h2 className="font-display text-base font-bold text-[#18221D]">
              Fee Platform (Admin)
            </h2>
          </div>
          <p className="text-xs text-[#607569] mb-4">
            Persentase yang dipotong dari subtotal penjualan seller.
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={feePct}
              onChange={(e) => setFeePct(e.target.value)}
              className="w-36 bg-[#FAFBF9] border border-[#DCE6DF] rounded-2xl px-4 py-3 text-sm text-center font-bold text-[#18221D] tabular-nums focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
            <span className="text-[#4B6155] text-sm font-bold">%</span>
          </div>
        </div>

        {/* Ongkir */}
        <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <FiTruck className="text-emerald-600" />
            <h2 className="font-display text-base font-bold text-[#18221D]">
              Ongkos Kirim (Flat)
            </h2>
          </div>
          <p className="text-xs text-[#607569] mb-4">
            Biaya pengiriman flat yang ditambahkan ke total bayar pembeli.
          </p>
          <div className="flex items-center gap-3">
            <span className="text-[#4B6155] text-sm font-bold">Rp</span>
            <input
              type="number"
              min="0"
              step="1000"
              value={shippingCost}
              onChange={(e) => setShipping(e.target.value)}
              className="w-48 bg-[#FAFBF9] border border-[#DCE6DF] rounded-2xl px-4 py-3 text-sm font-bold text-[#18221D] tabular-nums focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Simulasi */}
        <div className="bg-[#EEF5F0] border border-[#DCE8E0] rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <FiInfo className="text-emerald-700" />
            <h2 className="font-display text-sm font-bold text-emerald-900">
              Simulasi Transaksi Rp 500.000
            </h2>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#4B6155]">
              <span>Subtotal produk</span>
              <span className="tabular-nums font-medium">{formatRupiah(exampleSubtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4B6155]">
              <span>Ongkos kirim</span>
              <span className="tabular-nums font-medium">
                + {formatRupiah(parseFloat(shippingCost) || 0)}
              </span>
            </div>
            <div className="border-t border-[#DCE8E0] pt-2.5 flex justify-between font-bold text-[#18221D]">
              <span>Total dibayar pembeli</span>
              <span className="tabular-nums">{formatRupiah(simTotal)}</span>
            </div>
            <div className="border-t border-[#DCE8E0] pt-2.5 flex justify-between text-rose-600 font-medium">
              <span>Fee platform ({feePct || 0}%)</span>
              <span className="tabular-nums">- {formatRupiah(simFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-emerald-800">
              <span>Pendapatan seller</span>
              <span className="tabular-nums">{formatRupiah(simPayout)}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-sm transition-colors shadow-xs"
        >
          <FiSave />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>

        <p className="text-center text-xs text-[#7B8B82]">
          Perubahan hanya berlaku untuk pesanan baru. Pesanan yang sudah ada tidak terpengaruh.
        </p>
      </div>
    </div>
  );
}
