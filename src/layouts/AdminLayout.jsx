import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FiGrid,
  FiUsers,
  FiPackage,
  FiShoppingBag,
  FiBarChart2,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiSettings,
  FiDollarSign,
  FiExternalLink,
  FiShield,
} from "react-icons/fi";
import { useState } from "react";

const adminNav = [
  { label: "Dashboard", icon: FiGrid, to: "/admin/dashboard" },
  { label: "Kelola User", icon: FiUsers, to: "/admin/users" },
  { label: "Kelola Seller", icon: FiShield, to: "/admin/sellers" },
  { label: "Kelola Produk", icon: FiShoppingBag, to: "/admin/produk" },
  { label: "Kelola Order", icon: FiPackage, to: "/admin/orders" },
  { label: "Statistik", icon: FiBarChart2, to: "/admin/statistik" },
  { label: "Keuntungan", icon: FiDollarSign, to: "/admin/earnings" },
  { label: "Pengaturan", icon: FiSettings, to: "/admin/settings" },
  { label: "Profil Saya", icon: FiUser, to: "/profile" },
];

export default function AdminLayout() {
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
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center p-1">
            <img src="/LOGO.png" alt="Petopia Logo" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold text-white block leading-none">
              Petopia
            </span>
            <span className="text-[11px] text-emerald-300/80 font-medium">Admin Console</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="md:hidden p-1.5 text-emerald-200 hover:bg-white/10 rounded-lg"
        >
          <FiX />
        </button>
      </div>

      <Link
        to="/profile"
        onClick={() => setSidebarOpen(false)}
        className="mx-3 mt-4 p-3 rounded-2xl bg-white/[0.06] border border-white/10 hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt=""
              className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-bold text-sm flex-shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-emerald-400 font-medium">Administrator</p>
          </div>
        </div>
      </Link>

      <nav className="p-3 mt-2 flex-1 space-y-1 overflow-y-auto">
        {adminNav.map(({ label, icon: Icon, to }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-[#A7BEB0] hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <Icon className="text-base flex-shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A7BEB0] hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <FiExternalLink className="text-base" /> Lihat Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/15 w-full transition-colors"
        >
          <FiLogOut className="text-base" /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7F5] text-[#18221D]">
      <aside className="hidden md:flex flex-col w-64 bg-[#0F241D] fixed top-0 bottom-0 z-30">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-[#0F241D] shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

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
            <span className="font-display font-bold text-[#0F241D]">Admin Console</span>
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
