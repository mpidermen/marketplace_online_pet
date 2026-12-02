import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiPlusCircle,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiExternalLink,
  FiInbox,
} from "react-icons/fi";
import { useState } from "react";

const sellerNav = [
  { label: "Dashboard", icon: FiGrid, to: "/seller/dashboard" },
  { label: "Kelola Hewan", icon: FiPackage, to: "/seller/hewan" },
  { label: "Tambah Hewan", icon: FiPlusCircle, to: "/seller/hewan/tambah" },
  { label: "Kelola Produk", icon: FiShoppingBag, to: "/seller/produk" },
  { label: "Tambah Produk", icon: FiPlusCircle, to: "/seller/produk/tambah" },
  { label: "Pesanan Masuk", icon: FiInbox, to: "/seller/pesanan" },
  { label: "Profil Toko", icon: FiUser, to: "/profile" },
];

export default function SellerLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#EFF4F0] flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF5F1] border border-emerald-950/5 flex items-center justify-center p-1">
            <img src="/LOGO.png" alt="Petopia Logo" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold text-emerald-800 block leading-none">
              Petopia
            </span>
            <span className="text-[11px] text-[#607569] font-medium">Seller Center</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="md:hidden p-1.5 text-[#607569] hover:bg-[#EFF5F1] rounded-lg"
        >
          <FiX />
        </button>
      </div>

      <Link
        to="/profile"
        onClick={() => setSidebarOpen(false)}
        className="mx-3 mt-4 p-3 rounded-2xl bg-[#F4F8F5] border border-[#E5ECE7] hover:border-emerald-300 transition-colors"
      >
        <div className="flex items-center gap-3">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt=""
              className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#18221D] truncate">{user?.name}</p>
            <p className="text-[11px] text-emerald-700 font-semibold">Penjual Terverifikasi</p>
          </div>
        </div>
      </Link>

      <nav className="p-3 mt-2 flex-1 space-y-1 overflow-y-auto">
        {sellerNav.map(({ label, icon: Icon, to }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-[#4D6056] hover:bg-[#EFF5F1] hover:text-emerald-800"
              }`}
            >
              <Icon className="text-base flex-shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#EFF4F0] space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4D6056] hover:bg-[#EFF5F1] hover:text-emerald-800 transition-colors"
        >
          <FiExternalLink className="text-base" /> Lihat Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 w-full transition-colors"
        >
          <FiLogOut className="text-base" /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAF8] text-[#18221D]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-[#E5ECE7] fixed top-0 bottom-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-emerald-950/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen min-w-0">
        <header className="bg-white/90 backdrop-blur-md border-b border-[#E5ECE7] px-4 py-3 flex items-center justify-between md:hidden sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-[#314139] hover:bg-[#EFF5F1] rounded-xl"
            >
              <FiMenu className="text-xl" />
            </button>
            <span className="font-display font-bold text-emerald-800">Seller Center</span>
          </div>
          <Link to="/" className="text-xs font-semibold text-emerald-700 bg-[#EAF4EE] px-3 py-1.5 rounded-full">
            Marketplace
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
