import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiSearch,
  FiChevronDown,
  FiLogOut,
  FiPackage,
  FiGrid,
} from "react-icons/fi";

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchTarget, setSearchTarget] = useState(
    location.pathname.startsWith("/katalog-produk") ? "produk" : "hewan"
  );
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    const base = searchTarget === "produk" ? "/katalog-produk" : "/katalog-hewan";
    navigate(`${base}?search=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const navLinks = [
    { label: "Beranda", to: "/" },
    { label: "Hewan", to: "/katalog-hewan" },
    { label: "Produk", to: "/katalog-produk" },
  ];

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === "admin") return "/admin/dashboard";
    if (user.role === "seller") return "/seller/dashboard";
    return null;
  };

  const isActive = (to) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname.startsWith(to);
  };

  return (
    <nav className="bg-white/92 backdrop-blur-md sticky top-0 z-50 border-b border-[#E5ECE7] shadow-[0_1px_12px_-4px_rgba(6,78,59,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px] gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-[#EFF5F1] border border-emerald-950/5 flex items-center justify-center p-1 group-hover:scale-105 transition-transform">
              <img src="/LOGO.png" alt="Petopia Logo" className="h-8 w-8 object-contain" />
            </div>
            <div>
              <span className="font-display text-xl font-extrabold tracking-tight text-emerald-800 block leading-none">
                Petopia
              </span>
              <span className="text-[10px] font-medium text-[#607569] tracking-wide hidden sm:block mt-0.5">
                Pet Marketplace
              </span>
            </div>
          </Link>

          {/* Search bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-4">
            <div className="relative flex items-center w-full bg-[#F4F8F5] rounded-full border border-[#DCE6DF] focus-within:border-emerald-500 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.08)] transition-all">
              <select
                value={searchTarget}
                onChange={(e) => setSearchTarget(e.target.value)}
                aria-label="Kategori pencarian"
                className="pl-4 pr-2 py-2.5 bg-transparent text-xs font-semibold text-emerald-800 focus:outline-none cursor-pointer border-r border-[#DCE6DF]"
              >
                <option value="hewan">Hewan</option>
                <option value="produk">Produk</option>
              </select>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  searchTarget === "produk"
                    ? "Cari pakan, kandang, atau aksesoris..."
                    : "Cari kucing, anjing, ras hewan..."
                }
                className="flex-1 px-3.5 py-2.5 bg-transparent text-sm text-[#18221D] placeholder:text-[#7B8B82] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Cari"
                className="mr-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-2 transition-colors flex-shrink-0"
              >
                <FiSearch className="text-sm" />
              </button>
            </div>
          </form>

          {/* Right section */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Nav links - Desktop */}
            <div className="hidden lg:flex items-center gap-1 mr-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive(link.to)
                      ? "bg-[#EAF4EE] text-emerald-800"
                      : "text-[#4D6056] hover:text-emerald-800 hover:bg-[#F3F7F4]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Cart */}
            {user?.role === "buyer" && (
              <Link
                to="/cart"
                aria-label="Keranjang Belanja"
                className="relative p-2.5 text-[#3F5248] hover:text-emerald-700 bg-[#F4F8F5] hover:bg-[#EAF4EE] border border-[#E5ECE7] rounded-full transition-colors"
              >
                <FiShoppingCart className="text-lg" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[10px] rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center font-bold shadow-sm tabular-nums">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-[#F4F8F5] hover:bg-[#EAF4EE] border border-[#DCE6DF] transition-colors"
                >
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover bg-emerald-100"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="hidden md:block text-sm font-semibold text-[#18221D] max-w-28 truncate">
                    {user?.name ? user.name.split(" ")[0] : "User"}
                  </span>
                  <FiChevronDown
                    className={`text-[#607569] text-xs transition-transform duration-200 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-56 bg-white rounded-2xl shadow-[0_16px_40px_-12px_rgba(6,78,59,0.2)] border border-[#E5ECE7] py-2 z-50 animate-fade-up">
                    <div className="px-4 py-2.5 border-b border-[#EFF4F0] mb-1">
                      <p className="font-display font-bold text-sm text-[#18221D] truncate">
                        {user.name}
                      </p>
                      <span className="inline-block mt-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EAF4EE] text-emerald-700">
                        {user.role}
                      </span>
                    </div>
                    {getDashboardLink() && (
                      <Link
                        to={getDashboardLink()}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#314139] hover:bg-[#F4F8F5] hover:text-emerald-700 transition-colors"
                      >
                        <FiGrid className="text-emerald-600" /> Dashboard
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#314139] hover:bg-[#F4F8F5] hover:text-emerald-700 transition-colors"
                    >
                      <FiUser className="text-emerald-600" /> Profil Saya
                    </Link>
                    {user.role === "buyer" && (
                      <Link
                        to="/riwayat-pesanan"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#314139] hover:bg-[#F4F8F5] hover:text-emerald-700 transition-colors"
                      >
                        <FiPackage className="text-emerald-600" /> Riwayat Pesanan
                      </Link>
                    )}
                    <div className="border-t border-[#EFF4F0] mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 w-full transition-colors"
                      >
                        <FiLogOut /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#314139] hover:text-emerald-700 px-3.5 py-2 rounded-full hover:bg-[#F3F7F4] transition-colors hidden md:block"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full transition-all shadow-sm hover:shadow"
                >
                  Daftar
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 text-[#314139] hover:bg-[#EFF5F1] rounded-xl transition-colors"
            >
              {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#EFF4F0] py-4 space-y-2 animate-fade-up">
            <form onSubmit={handleSearch} className="mb-3">
              <div className="flex items-center bg-[#F4F8F5] rounded-full border border-[#DCE6DF] focus-within:border-emerald-500">
                <select
                  value={searchTarget}
                  onChange={(e) => setSearchTarget(e.target.value)}
                  className="pl-3.5 pr-2 py-2.5 bg-transparent text-xs font-semibold text-emerald-800 focus:outline-none border-r border-[#DCE6DF]"
                >
                  <option value="hewan">Hewan</option>
                  <option value="produk">Produk</option>
                </select>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari hewan atau produk..."
                  className="flex-1 px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="mr-1.5 bg-emerald-600 text-white rounded-full p-2"
                >
                  <FiSearch className="text-sm" />
                </button>
              </div>
            </form>
            <div className="grid grid-cols-3 gap-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`text-center px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive(link.to)
                      ? "bg-[#EAF4EE] text-emerald-800"
                      : "text-[#4D6056] bg-[#F8FAF8] hover:bg-[#EFF5F1]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            {!user && (
              <div className="pt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#DCE6DF] text-[#314139]"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
