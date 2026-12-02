import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { settingsService } from "../../services/api";
import { formatRupiah, EmptyState, FALLBACK_IMG } from "../../components/common/UIComponents";
import { FiTrash2, FiMinus, FiPlus, FiShoppingCart, FiArrowRight, FiShield } from "react-icons/fi";

export default function CartPage() {
  const { cart, removeFromCart, updateCartQty, cartTotal, clearBuyNow } = useAuth();
  const navigate = useNavigate();
  const [shipping, setShipping] = useState(15000);

  useEffect(() => {
    settingsService
      .getPublic()
      .then((res) => setShipping(parseFloat(res.data?.shipping_cost ?? 15000)))
      .catch(() => setShipping(15000));
  }, []);

  const total = cartTotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon="🛒"
          title="Keranjang belanja masih kosong"
          desc="Belum ada hewan atau perlengkapan yang ditambahkan. Yuk mulai jelajahi katalog Petopia!"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/katalog-hewan"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 rounded-full font-semibold text-sm transition-colors"
              >
                Jelajahi Hewan
              </Link>
              <Link
                to="/katalog-produk"
                className="bg-[#EAF4EE] hover:bg-[#DDF0E4] text-emerald-800 px-7 py-3 rounded-full font-semibold text-sm transition-colors"
              >
                Lihat Produk
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D] flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center">
              <FiShoppingCart className="text-lg" />
            </span>
            Keranjang Belanja
          </h1>
          <p className="text-sm text-[#607569] mt-1">
            {cart.length} item siap untuk di-checkout
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-7">
        {/* Cart items */}
        <div className="flex-1 space-y-4">
          {cart.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="bg-white rounded-2xl border border-[#E5ECE7] p-4 sm:p-5 flex gap-4 shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]"
            >
              <Link
                to={item.type === "pet" ? `/hewan/${item.id}` : `/produk/${item.id}`}
                className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 bg-[#EFF4F0] border border-[#E5ECE7]"
              >
                <img
                  src={item.image || FALLBACK_IMG}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        item.type === "pet"
                          ? "bg-[#EAF4EE] text-emerald-800"
                          : "bg-amber-50 text-amber-800 border border-amber-200/70"
                      }`}
                    >
                      {item.type === "pet" ? "🐾 Hewan" : "📦 Produk"}
                    </span>
                    <Link
                      to={item.type === "pet" ? `/hewan/${item.id}` : `/produk/${item.id}`}
                      className="block font-display font-bold text-[#18221D] hover:text-emerald-700 text-sm sm:text-base mt-1.5 line-clamp-2 transition-colors"
                    >
                      {item.name}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.type, item.id)}
                    title="Hapus item"
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors flex-shrink-0"
                  >
                    <FiTrash2 />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-[#EFF4F0]">
                  <div>
                    <p className="font-display font-extrabold text-emerald-700 text-base tabular-nums">
                      {formatRupiah(item.price)}
                    </p>
                    <p className="text-xs text-[#607569] tabular-nums">
                      Subtotal: {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-[#F4F8F5] border border-[#DCE6DF] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.type, item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white transition-colors text-[#314139]"
                    >
                      <FiMinus className="text-xs" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-[#18221D] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.type, item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white transition-colors text-[#314139] disabled:opacity-35"
                    >
                      <FiPlus className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:w-96 flex-shrink-0">
          <div className="bg-white rounded-3xl border border-[#E5ECE7] p-6 shadow-[0_4px_20px_-6px_rgba(6,78,59,0.08)] sticky top-24">
            <h3 className="font-display font-extrabold text-[#18221D] text-lg mb-5">
              Ringkasan Pesanan
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#4B6155]">
                <span>Subtotal ({cart.length} item)</span>
                <span className="font-semibold text-[#18221D] tabular-nums">
                  {formatRupiah(cartTotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B6155]">
                <span>Ongkos Kirim (Flat)</span>
                <span className="font-semibold text-[#18221D] tabular-nums">
                  {formatRupiah(shipping)}
                </span>
              </div>
              <div className="border-t border-[#EFF4F0] pt-4 flex justify-between items-center">
                <span className="font-display font-bold text-[#18221D]">Total Pembayaran</span>
                <span className="font-display font-extrabold text-emerald-700 text-xl tabular-nums">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                clearBuyNow();
                navigate("/checkout");
              }}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-sm"
            >
              Lanjut ke Checkout <FiArrowRight />
            </button>

            <Link
              to="/katalog-hewan"
              className="block text-center text-xs font-semibold text-[#607569] hover:text-emerald-700 mt-4 transition-colors"
            >
              + Tambah hewan atau produk lain
            </Link>

            <div className="mt-5 pt-4 border-t border-[#EFF4F0] flex items-center gap-2 text-xs text-[#607569]">
              <FiShield className="text-emerald-600 flex-shrink-0" />
              <span>Transaksi aman dengan penjual terverifikasi Petopia.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
