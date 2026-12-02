import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { orderService, settingsService, userService } from "../../services/api";
import { formatRupiah, FALLBACK_IMG } from "../../components/common/UIComponents";
import { FiCheck, FiMapPin, FiCreditCard, FiMinus, FiPlus, FiFileText, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const { cart, cartTotal, user, clearCart, buyNowItem, updateBuyNowQty, clearBuyNow, updateUser } = useAuth();
  const navigate = useNavigate();

  const isBuyNow = Boolean(buyNowItem);
  const checkoutItems = isBuyNow ? [buyNowItem] : cart;
  const itemsTotal = isBuyNow ? buyNowItem.price * buyNowItem.quantity : cartTotal;

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    postal: user?.postal_code || "",
    payment: "cod",
    notes: "",
  });
  const [saveAddress, setSaveAddress] = useState(true);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [shipping, setShipping] = useState(0);

  useEffect(() => {
    settingsService
      .getPublic()
      .then((res) => setShipping(parseFloat(res.data?.shipping_cost ?? 15000)))
      .catch(() => setShipping(15000));
  }, []);

  const total = itemsTotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address || !form.city) {
      toast.error("Lengkapi alamat pengiriman!");
      return;
    }
    if (checkoutItems.length === 0) {
      toast.error("Tidak ada item untuk di-checkout.");
      return;
    }
    setLoading(true);
    try {
      const orderItems = checkoutItems.map((item) => ({
        item_type: item.type,
        pet_id: item.type === "pet" ? item.id : undefined,
        product_id: item.type === "product" ? item.id : undefined,
        quantity: item.quantity,
      }));

      await orderService.create({
        shipping_address: form.address,
        shipping_city: form.city,
        shipping_postal: form.postal,
        notes: form.notes,
        payment_method: form.payment,
        items: orderItems,
      });

      if (saveAddress) {
        const addressChanged =
          form.address !== (user?.address || "") ||
          form.city !== (user?.city || "") ||
          form.postal !== (user?.postal_code || "");
        if (addressChanged) {
          try {
            const res = await userService.updateProfile({
              address: form.address,
              city: form.city,
              postal_code: form.postal,
            });
            updateUser(res.data);
          } catch {
            // Gagal simpan alamat tidak menggagalkan checkout
          }
        }
      }

      if (isBuyNow) {
        clearBuyNow();
      } else {
        clearCart();
      }
      setDone(true);
      toast.success("Pesanan berhasil dibuat! 🎉");
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal membuat pesanan.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-[0_16px_40px_-14px_rgba(6,78,59,0.16)] border border-[#E5ECE7]">
          <div className="w-20 h-20 bg-[#EAF4EE] border border-emerald-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <FiCheck className="text-emerald-600 text-4xl" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#18221D] mb-2">
            Pesanan Berhasil Dibuat!
          </h2>
          <p className="text-[#4B6155] text-sm mb-2">
            Terima kasih telah berbelanja di Petopia.
          </p>
          <p className="text-[#7B8B82] text-xs mb-8 leading-relaxed">
            Pesanan Anda sedang diteruskan ke penjual dan dapat dipantau melalui halaman Riwayat Pesanan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate("/riwayat-pesanan")}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-colors text-sm"
            >
              Lihat Pesanan Saya
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex-1 border border-[#DCE6DF] hover:border-emerald-400 text-[#314139] font-bold py-3.5 rounded-2xl transition-colors text-sm"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-10 border border-[#E5ECE7] shadow-sm">
          <p className="text-5xl mb-4">🛒</p>
          <h2 className="font-display text-xl font-bold text-[#18221D] mb-2">
            Tidak ada item untuk checkout
          </h2>
          <p className="text-[#607569] text-sm mb-6">
            Keranjang Anda kosong dan tidak ada item "Beli Sekarang" yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => navigate("/katalog-hewan")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-full font-semibold text-sm transition-colors"
          >
            Mulai Belanja
          </button>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full px-4 py-3 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
          Langkah Terakhir
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Checkout Pesanan
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col lg:flex-row gap-7">
          <div className="flex-1 space-y-6">
            {/* Shipping */}
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center font-display font-bold text-sm">
                  1
                </span>
                <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2 text-base">
                  <FiMapPin className="text-emerald-600" /> Alamat Pengiriman
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    Nama Penerima
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    No. HP
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    required
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    Alamat Lengkap
                  </label>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    required
                    rows={3}
                    className={`${inputCls} resize-none`}
                    placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    Kota / Kabupaten
                  </label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    Kode Pos
                  </label>
                  <input
                    value={form.postal}
                    onChange={(e) => setForm((p) => ({ ...p, postal: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 mt-4 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="accent-emerald-600 w-4 h-4 rounded"
                />
                <span className="text-xs font-medium text-[#607569]">
                  Simpan alamat ini ke profil untuk checkout berikutnya
                </span>
              </label>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center font-display font-bold text-sm">
                  2
                </span>
                <h3 className="font-display font-bold text-[#18221D] flex items-center gap-2 text-base">
                  <FiCreditCard className="text-emerald-600" /> Metode Pembayaran
                </h3>
              </div>

              <div className="space-y-3">
                {[
                  { value: "cod", label: "COD (Bayar di Tempat)", desc: "Bayar tunai saat pesanan tiba", disabled: false },
                  { value: "transfer", label: "Transfer Bank", desc: "BCA, BNI, Mandiri, BRI", disabled: true },
                  { value: "ewallet", label: "E-Wallet", desc: "GoPay, OVO, Dana, ShopeePay", disabled: true },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3.5 p-4 rounded-2xl border-2 transition-all ${
                      opt.disabled
                        ? "border-[#EFF4F0] bg-[#FAFBF9] cursor-not-allowed opacity-60"
                        : form.payment === opt.value
                        ? "border-emerald-600 bg-[#EEF6F0] cursor-pointer"
                        : "border-[#E5ECE7] hover:border-emerald-300 cursor-pointer"
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      checked={form.payment === opt.value}
                      disabled={opt.disabled}
                      onChange={(e) => setForm((p) => ({ ...p, payment: e.target.value }))}
                      className="accent-emerald-600"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#18221D]">{opt.label}</p>
                      <p className="text-xs text-[#607569]">
                        {opt.desc}
                        {opt.disabled && " · Segera hadir"}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
              <p className="text-xs text-[#7B8B82] mt-3">
                * Saat ini pembayaran mendukung metode COD (Bayar di Tempat). Metode pembayaran digital akan segera tersedia.
              </p>
            </div>

            {/* Notes */}
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-8 rounded-xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center font-display font-bold text-sm">
                  3
                </span>
                <label className="font-display font-bold text-[#18221D] flex items-center gap-2 text-base">
                  <FiFileText className="text-emerald-600" /> Catatan Tambahan (Opsional)
                </label>
              </div>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder="Catatan khusus untuk penjual atau kurir..."
              />
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:w-96 flex-shrink-0">
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 shadow-[0_4px_20px_-6px_rgba(6,78,59,0.08)] sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-extrabold text-[#18221D] text-lg">
                  Ringkasan ({checkoutItems.length} item)
                </h3>
                {isBuyNow && (
                  <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    Beli Sekarang
                  </span>
                )}
              </div>

              <div className="space-y-3.5 mb-5 max-h-64 overflow-y-auto pr-1">
                {checkoutItems.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex gap-3 p-2.5 rounded-2xl bg-[#FAFBF9] border border-[#EFF4F0]"
                  >
                    <img
                      src={item.image || FALLBACK_IMG}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#EFF4F0] flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#18221D] truncate">{item.name}</p>
                      {isBuyNow ? (
                        <div className="flex items-center justify-between mt-1.5">
                          <p className="text-xs text-[#607569] tabular-nums">
                            {formatRupiah(item.price)}
                          </p>
                          <div className="flex items-center gap-1 bg-white border border-[#DCE6DF] rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => updateBuyNowQty(item.quantity - 1)}
                              className="w-5 h-5 flex items-center justify-center rounded hover:bg-[#F4F8F5] text-[#314139]"
                            >
                              <FiMinus className="text-[10px]" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBuyNowQty(item.quantity + 1)}
                              disabled={item.quantity >= item.stock}
                              className="w-5 h-5 flex items-center justify-center rounded hover:bg-[#F4F8F5] text-[#314139] disabled:opacity-35"
                            >
                              <FiPlus className="text-[10px]" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#607569] mt-0.5 tabular-nums">
                          {item.quantity}x {formatRupiah(item.price)}
                        </p>
                      )}
                      <p className="text-xs text-emerald-700 font-bold mt-1 tabular-nums">
                        {formatRupiah(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#EFF4F0] pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#4B6155]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#18221D] tabular-nums">
                    {formatRupiah(itemsTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B6155]">
                  <span>Ongkos Kirim</span>
                  <span className="font-semibold text-[#18221D] tabular-nums">
                    {formatRupiah(shipping)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-[#EFF4F0] pt-3 mt-2">
                  <span className="font-display font-bold text-[#18221D]">Total</span>
                  <span className="font-display font-extrabold text-emerald-700 text-xl tabular-nums">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3.5 rounded-2xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                    Memproses Pesanan...
                  </>
                ) : (
                  "Buat Pesanan Sekarang"
                )}
              </button>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#607569]">
                <FiShield className="text-emerald-600 flex-shrink-0" />
                <span>Pesanan diproses langsung oleh penjual terverifikasi.</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
