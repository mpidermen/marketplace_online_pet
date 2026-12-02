import { useState, useEffect } from "react";
import { adminService, petService, productService } from "../../services/api";
import { formatRupiah, LoadingSpinner, FALLBACK_IMG } from "../../components/common/UIComponents";
import { FiSearch, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminProdukPage() {
  const [tab, setTab] = useState("hewan");
  const [pets, setPets] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [petsRes, productsRes] = await Promise.all([
        adminService.getAllPets({ limit: 1000 }),
        adminService.getAllProducts({ limit: 1000 }),
      ]);
      setPets(petsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err) {
      toast.error("Gagal memuat data produk/hewan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPets = pets.filter((p) =>
    p.pet_name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredProducts = products.filter((p) =>
    p.product_name.toLowerCase().includes(search.toLowerCase())
  );

  const deletePet = async (id) => {
    if (!confirm("Hapus hewan ini?")) return;
    try {
      await petService.delete(id);
      toast.success("Hewan dihapus!");
      fetchData();
    } catch (err) {
      toast.error("Gagal menghapus hewan.");
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm("Hapus produk ini?")) return;
    try {
      await productService.delete(id);
      toast.success("Produk dihapus!");
      fetchData();
    } catch (err) {
      toast.error("Gagal menghapus produk.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Kelola Listing Marketplace
        </h1>
        <p className="text-[#607569] text-sm mt-1">
          Moderasi seluruh listing hewan dan produk dari semua seller
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setTab("hewan")}
            className={`px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all ${
              tab === "hewan"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white border border-[#DCE6DF] text-[#4B6155] hover:bg-[#EAF4EE]"
            }`}
          >
            🐾 Hewan ({pets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("produk")}
            className={`px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all ${
              tab === "produk"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white border border-[#DCE6DF] text-[#4B6155] hover:bg-[#EAF4EE]"
            }`}
          >
            📦 Produk ({products.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari ${tab}...`}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : tab === "hewan" ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[11px] font-bold text-[#607569] uppercase tracking-wider border-b border-[#EFF4F0] bg-[#FAFBF9]">
                  <th className="text-left px-5 py-3.5">Hewan</th>
                  <th className="text-left px-5 py-3.5 hidden md:table-cell">Seller</th>
                  <th className="text-left px-5 py-3.5 hidden sm:table-cell">Spesies</th>
                  <th className="text-left px-5 py-3.5">Harga</th>
                  <th className="text-left px-5 py-3.5 hidden lg:table-cell">Stok</th>
                  <th className="text-right px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F0]">
                {filteredPets.map((pet) => (
                  <tr key={pet.pet_id} className="hover:bg-[#F8FAF8] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={pet.image_url || FALLBACK_IMG}
                          alt={pet.pet_name}
                          className="w-11 h-11 rounded-2xl object-cover bg-[#EFF4F0] border border-[#E5ECE7] flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                        <div>
                          <p className="text-sm font-bold text-[#18221D]">{pet.pet_name}</p>
                          <p className="text-xs text-[#607569]">
                            {pet.breed || "-"} · {pet.age_month} bln
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell text-sm text-[#4B6155]">
                      {pet.seller_name}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                        {pet.species}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-emerald-700 tabular-nums">
                      {formatRupiah(pet.price)}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-sm text-[#4B6155] tabular-nums">
                      {pet.stock}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => deletePet(pet.pet_id)}
                        title="Hapus Hewan"
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredPets.length === 0 && (
              <div className="text-center py-12 text-[#7B8B82]">
                <p className="text-3xl mb-2">🐾</p>
                <p className="text-sm font-medium">Tidak ada hewan.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[11px] font-bold text-[#607569] uppercase tracking-wider border-b border-[#EFF4F0] bg-[#FAFBF9]">
                  <th className="text-left px-5 py-3.5">Produk</th>
                  <th className="text-left px-5 py-3.5 hidden md:table-cell">Seller</th>
                  <th className="text-left px-5 py-3.5 hidden sm:table-cell">Kategori</th>
                  <th className="text-left px-5 py-3.5">Harga</th>
                  <th className="text-left px-5 py-3.5 hidden lg:table-cell">Stok</th>
                  <th className="text-right px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F0]">
                {filteredProducts.map((prod) => (
                  <tr key={prod.product_id} className="hover:bg-[#F8FAF8] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image_url || FALLBACK_IMG}
                          alt={prod.product_name}
                          className="w-11 h-11 rounded-2xl object-cover bg-[#EFF4F0] border border-[#E5ECE7] flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                        <p className="text-sm font-bold text-[#18221D] line-clamp-2 max-w-48">
                          {prod.product_name}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell text-sm text-[#4B6155]">
                      {prod.seller_name}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="bg-amber-50 text-amber-800 border border-amber-200/70 text-xs font-semibold px-2.5 py-1 rounded-full">
                        {prod.category_icon} {prod.category_name || "-"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-emerald-700 tabular-nums">
                      {formatRupiah(prod.price)}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-sm text-[#4B6155] tabular-nums">
                      {prod.stock}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteProduct(prod.product_id)}
                        title="Hapus Produk"
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredProducts.length === 0 && (
              <div className="text-center py-12 text-[#7B8B82]">
                <p className="text-3xl mb-2">📦</p>
                <p className="text-sm font-medium">Tidak ada produk.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
