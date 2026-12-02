import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FiEye,
  FiEyeOff,
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiShoppingBag,
  FiInfo,
  FiCheckCircle,
  FiArrowRight,
} from "react-icons/fi";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    role: "buyer",
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Password tidak cocok!");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password minimal 6 karakter!");
      return;
    }
    setLoading(true);
    try {
      const result = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
      });
      if (result.pending) {
        toast.success(
          "Registrasi berhasil! Akun seller Anda menunggu persetujuan admin. Silakan login setelah disetujui. 🎉"
        );
        navigate("/login");
      } else {
        toast.success(`Akun berhasil dibuat! Selamat datang, ${result.name}! 🎉`);
        if (form.role === "seller") navigate("/seller/dashboard");
        else navigate("/");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registrasi gagal";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full pl-11 pr-4 py-3 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all";

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F8FAF8] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_20px_50px_-18px_rgba(6,78,59,0.14)] overflow-hidden grid lg:grid-cols-12">
        {/* Left Info Panel */}
        <div className="lg:col-span-5 bg-[#0F241D] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none"
          />
          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center p-1">
                <img src="/LOGO.png" alt="Petopia Logo" className="h-8 w-8 object-contain" />
              </div>
              <span className="font-display text-xl font-extrabold text-white">Petopia</span>
            </Link>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight mb-3">
              Bergabung dengan Komunitas Pecinta Hewan
            </h2>
            <p className="text-sm text-[#B3C8BC] leading-relaxed">
              Buat akun sebagai pembeli untuk menemukan hewan impian, atau daftar sebagai penjual untuk memasarkan toko Anda.
            </p>
          </div>

          <div className="relative space-y-3 mt-10 pt-6 border-t border-white/10 text-xs text-[#C8DBD0]">
            {[
              "Pendaftaran gratis tanpa biaya langganan",
              "Alamat pengiriman tersimpan otomatis",
              "Dashboard lengkap khusus seller terverifikasi",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <FiCheckCircle className="text-emerald-400 flex-shrink-0 text-sm" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-7 sm:p-10">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-6">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
                Buat Akun Petopia
              </h1>
              <p className="text-sm text-[#607569] mt-1">
                Pilih peran akun dan lengkapi data diri Anda.
              </p>
            </div>

            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { value: "buyer", label: "Pembeli", icon: "🛒", desc: "Adopsi hewan & beli produk" },
                { value: "seller", label: "Penjual", icon: "🏪", desc: "Kelola toko & listing" },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role: r.value }))}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    form.role === r.value
                      ? "border-emerald-600 bg-[#EEF6F0] shadow-xs"
                      : "border-[#E5ECE7] hover:border-emerald-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{r.icon}</span>
                    <p className="font-display font-bold text-sm text-[#18221D]">{r.label}</p>
                  </div>
                  <p className="text-xs text-[#607569] mt-1">{r.desc}</p>
                </button>
              ))}
            </div>

            {form.role === "seller" && (
              <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-2xl px-4 py-3 flex items-start gap-2.5">
                <FiInfo className="text-amber-600 text-base flex-shrink-0 mt-0.5" />
                <span>
                  Akun penjual perlu disetujui admin terlebih dahulu sebelum bisa login dan mulai berjualan.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                  {form.role === "seller" ? "Nama Toko" : "Nama Lengkap"}
                </label>
                <div className="relative">
                  {form.role === "seller" ? (
                    <FiShoppingBag className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                  ) : (
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                  )}
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder={form.role === "seller" ? "Toko Hewan Sejahtera" : "Budi Santoso"}
                    required
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="nama@email.com"
                      required
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                    No. HP
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="08xxxxxxxxxx"
                      required
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Minimal 6 karakter"
                    required
                    className={`${inputCls} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    aria-label="Tampilkan password"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7B8B82] hover:text-[#18221D]"
                  >
                    {showPw ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={form.confirm}
                    onChange={(e) => setForm((p) => ({ ...p, confirm: e.target.value }))}
                    placeholder="Ulangi password"
                    required
                    className={inputCls}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3.5 rounded-2xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-sm mt-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                    Mendaftar...
                  </>
                ) : (
                  <>
                    Daftar Sekarang <FiArrowRight />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-[#607569] mt-6">
              Sudah punya akun?{" "}
              <Link to="/login" className="text-emerald-700 font-bold hover:underline">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
