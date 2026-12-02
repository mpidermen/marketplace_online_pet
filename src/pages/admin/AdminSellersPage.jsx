import { useState, useEffect } from "react";
import { adminService } from "../../services/api";
import { LoadingSpinner, FALLBACK_IMG } from "../../components/common/UIComponents";
import { FiSearch, FiCheck, FiX, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState([]);
  const [petCounts, setPetCounts] = useState({});
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sellersRes, petsRes, productsRes] = await Promise.all([
        adminService.getUsers({ role: "seller", limit: 100 }),
        adminService.getAllPets({ limit: 1000 }),
        adminService.getAllProducts({ limit: 1000 }),
      ]);
      setSellers(sellersRes.data || []);

      const pCounts = {};
      (petsRes.data || []).forEach((p) => {
        pCounts[p.seller_id] = (pCounts[p.seller_id] || 0) + 1;
      });
      setPetCounts(pCounts);

      const prCounts = {};
      (productsRes.data || []).forEach((p) => {
        prCounts[p.seller_id] = (prCounts[p.seller_id] || 0) + 1;
      });
      setProductCounts(prCounts);
    } catch (err) {
      toast.error("Gagal memuat data seller.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = sellers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const getPetCount = (sellerId) => petCounts[sellerId] || 0;
  const getProductCount = (sellerId) => productCounts[sellerId] || 0;

  const handleApprove = async (id) => {
    try {
      await adminService.updateUser(id, { is_verified: true });
      toast.success("Seller berhasil diverifikasi!");
      fetchData();
    } catch (err) {
      toast.error("Gagal memverifikasi seller.");
    }
  };
  const handleRevoke = async (id) => {
    try {
      await adminService.updateUser(id, { is_verified: false });
      toast.success("Verifikasi seller dicabut.");
      fetchData();
    } catch (err) {
      toast.error("Gagal mencabut verifikasi.");
    }
  };
  const handleDelete = async (id) => {
    if (!confirm("Yakin hapus seller ini?")) return;
    try {
      await adminService.deleteUser(id);
      toast.success("Seller dinonaktifkan!");
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menghapus seller.";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Kelola Seller
        </h1>
        <p className="text-[#607569] text-sm mt-1 tabular-nums">{sellers.length} seller terdaftar</p>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau email seller..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4">
          {filtered.map((seller) => (
            <div
              key={seller.user_id}
              className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-[#EAF4EE] flex items-center justify-center font-display font-bold text-emerald-800 text-lg overflow-hidden flex-shrink-0">
                    {seller.avatar_url ? (
                      <img
                        src={seller.avatar_url}
                        alt={seller.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                    ) : (
                      seller.name?.charAt(0).toUpperCase() || "S"
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display font-bold text-[#18221D] truncate">
                        {seller.name}
                      </p>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          seller.is_verified
                            ? "bg-[#EAF4EE] text-emerald-800"
                            : "bg-amber-50 text-amber-700 border border-amber-200/70"
                        }`}
                      >
                        {seller.is_verified ? "✓ Terverifikasi" : "Menunggu Verifikasi"}
                      </span>
                    </div>
                    <p className="text-sm text-[#4B6155] mt-0.5 truncate">{seller.email}</p>
                    <p className="text-xs text-[#7B8B82]">{seller.phone || "-"}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#EFF4F0]">
                  <div className="flex items-center gap-5">
                    <div className="text-center">
                      <p className="font-display text-xl font-extrabold text-[#18221D] tabular-nums">
                        {getPetCount(seller.user_id)}
                      </p>
                      <p className="text-[11px] text-[#607569]">Hewan</p>
                    </div>
                    <div className="text-center">
                      <p className="font-display text-xl font-extrabold text-[#18221D] tabular-nums">
                        {getProductCount(seller.user_id)}
                      </p>
                      <p className="text-[11px] text-[#607569]">Produk</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {seller.is_verified ? (
                      <button
                        type="button"
                        onClick={() => handleRevoke(seller.user_id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                      >
                        <FiX /> Cabut
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApprove(seller.user_id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                      >
                        <FiCheck /> Verifikasi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(seller.user_id)}
                      title="Nonaktifkan Seller"
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="bg-white rounded-3xl border border-[#E5ECE7] p-12 text-center text-[#7B8B82]">
              <p className="text-3xl mb-2">🏪</p>
              <p className="text-sm font-medium">Tidak ada seller yang cocok.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
