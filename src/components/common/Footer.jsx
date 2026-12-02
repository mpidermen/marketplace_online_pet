import { Link } from "react-router-dom";
import { FiInstagram, FiMail, FiMapPin, FiShield, FiHeart } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-[#0F241D] text-[#C5D5CB] mt-auto border-t border-emerald-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center p-1">
                <img src="/LOGO.png" alt="Petopia Logo" className="h-8 w-8 object-contain" />
              </div>
              <div>
                <span className="font-display text-xl font-extrabold text-white block leading-none">
                  Petopia
                </span>
                <span className="text-[11px] text-emerald-300/80 font-medium">
                  Happy Pets, Happy Owners
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#9CB3A5] leading-relaxed mb-5">
              Marketplace hewan peliharaan dan perlengkapan terpercaya di Indonesia. Menghubungkan pecinta hewan dengan seller terverifikasi.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/petopia.id__?igsh=MXd4czkxc2plcHY0Ng=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Petopia"
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-emerald-600 text-white rounded-xl border border-white/10 text-xs font-medium transition-colors"
              >
                <FiInstagram className="text-sm" /> @petopia.id__
              </a>
            </div>
          </div>

          {/* Jelajahi */}
          <div>
            <h4 className="font-display text-white font-bold text-sm uppercase tracking-wider mb-4">
              Jelajahi
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/katalog-hewan" className="hover:text-emerald-300 transition-colors">
                  Katalog Hewan Peliharaan
                </Link>
              </li>
              <li>
                <Link to="/katalog-produk" className="hover:text-emerald-300 transition-colors">
                  Perlengkapan &amp; Pakan
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-300 transition-colors">
                  Gabung Sebagai Seller
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-300 transition-colors">
                  Masuk ke Akun
                </Link>
              </li>
            </ul>
          </div>

          {/* Kategori Populer */}
          <div>
            <h4 className="font-display text-white font-bold text-sm uppercase tracking-wider mb-4">
              Hewan Populer
            </h4>
            <ul className="space-y-2.5 text-sm">
              {["Kucing", "Anjing", "Burung", "Ikan", "Kelinci"].map((sp) => (
                <li key={sp}>
                  <Link
                    to={`/katalog-hewan?species=${sp}`}
                    className="hover:text-emerald-300 transition-colors"
                  >
                    Adopsi &amp; Beli {sp}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak & Keamanan */}
          <div>
            <h4 className="font-display text-white font-bold text-sm uppercase tracking-wider mb-4">
              Hubungi Kami
            </h4>
            <ul className="space-y-3 text-sm text-[#9CB3A5]">
              <li className="flex items-center gap-2.5">
                <FiMail className="text-emerald-400 flex-shrink-0" />
                <span>idpetopia@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiMapPin className="text-emerald-400 flex-shrink-0" />
                <span>Malang, Jawa Timur, Indonesia</span>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <FiShield className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  Setiap seller melalui proses verifikasi admin untuk menjaga keamanan transaksi.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#89A193]">
          <p>© 2026 Petopia Indonesia. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Dibuat dengan <FiHeart className="text-emerald-400" /> untuk komunitas pecinta hewan
          </p>
        </div>
      </div>
    </footer>
  );
}
