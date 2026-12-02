import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiEye, FiEyeOff, FiMail, FiLock, FiShield, FiCheckCircle, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Selamat datang, ${user.name}! 🐾`);
      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "seller") navigate("/seller/dashboard");
      else navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login gagal";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F8FAF8] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_20px_50px_-18px_rgba(6,78,59,0.14)] overflow-hidden grid lg:grid-cols-12">
        {/* Brand Panel */}
        <div className="lg:col-span-5 bg-[#0F241D] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none"
          />
          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center p-1">
                <img src="/LOGO.png" alt="Petopia Logo" className="h-8 w-8 object-contain" />
              </div>
              <span className="font-display text-xl font-extrabold text-white">Petopia</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-white/10 px-3 py-1 rounded-full mb-4">
              <FiShield /> Ekosistem Aman &amp; Terpercaya
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight mb-3">
              Selamat Datang Kembali di Petopia
            </h2>
            <p className="text-sm text-[#B3C8BC] leading-relaxed">
              Masuk untuk melanjutkan adopsi hewan peliharaan, melacak pesanan, atau mengelola toko Anda.
            </p>
          </div>

          <div className="relative space-y-3 mt-10 pt-6 border-t border-white/10 text-xs text-[#C8DBD0]">
            {[
              "Seller terverifikasi admin sebelum berjualan",
              "Ulasan dan rating transparan dari pembeli",
              "Pantau status pengiriman langsung dari akun",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <FiCheckCircle className="text-emerald-400 flex-shrink-0 text-sm" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-7">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
                Masuk ke Akun
              </h1>
              <p className="text-sm text-[#607569] mt-1.5">
                Masukkan email dan password yang sudah terdaftar.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-2">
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
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-2">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Masukkan password"
                    required
                    className="w-full pl-11 pr-12 py-3.5 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all"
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

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3.5 rounded-2xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk Sekarang <FiArrowRight />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-[#607569] mt-7">
              Belum punya akun?{" "}
              <Link to="/register" className="text-emerald-700 font-bold hover:underline">
                Daftar gratis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
