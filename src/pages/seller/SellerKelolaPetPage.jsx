import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { petService } from "../../services/api";
import { formatRupiah, EmptyState, LoadingSpinner, FALLBACK_IMG } from "../../components/common/UIComponents";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiStar } from "react-icons/fi";
import toast from "react-hot-toast";

export default function SellerKelolaPetPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  const fetchPets = async () => {
    setLoading(true);
    try {
      const res = await petService.getMyPets();
      setPets(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data hewan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  const filtered = pets.filter((p) =>
    p.pet_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!confirm("Yakin hapus hewan ini?")) return;
    try {
      await petService.delete(id);
      toast.success("Hewan berhasil dihapus!");
      fetchPets();
    } catch (err) {
      toast.error("Gagal menghapus hewan.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
            Kelola Hewan
          </h1>
          <p className="text-[#607569] text-sm mt-1 tabular-nums">{total} hewan terdaftar</p>
        </div>
        <Link
          to="/seller/hewan/tambah"
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-2xl transition-colors text-sm shadow-xs"
        >
          <FiPlus /> Tambah Hewan
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#EFF4F0]">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama hewan..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:outline-none text-sm transition-all"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon="🐾"
              title="Belum ada hewan"
              desc="Tambahkan hewan pertama untuk mulai berjualan di Petopia."
              action={
                <Link
                  to="/seller/hewan/tambah"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  Tambah Hewan
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[11px] font-bold text-[#607569] uppercase tracking-wider border-b border-[#EFF4F0] bg-[#FAFBF9]">
                  <th className="text-left px-5 py-3.5">Hewan</th>
                  <th className="text-left px-5 py-3.5 hidden md:table-cell">Spesies</th>
                  <th className="text-left px-5 py-3.5 hidden sm:table-cell">Harga</th>
                  <th className="text-left px-5 py-3.5 hidden lg:table-cell">Stok</th>
                  <th className="text-left px-5 py-3.5 hidden lg:table-cell">Rating</th>
                  <th className="text-right px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F0]">
                {filtered.map((pet) => (
                  <tr key={pet.pet_id} className="hover:bg-[#F8FAF8] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={pet.image_url || FALLBACK_IMG}
                          alt={pet.pet_name}
                          className="w-12 h-12 rounded-2xl object-cover bg-[#EFF4F0] border border-[#E5ECE7] flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                        <div>
                          <p className="text-sm font-bold text-[#18221D]">{pet.pet_name}</p>
                          <p className="text-xs text-[#607569]">
                            {pet.breed || "-"} · {pet.gender}
                          </p>
                          <p className="text-xs font-bold text-emerald-700 sm:hidden mt-0.5 tabular-nums">
                            {formatRupiah(pet.price)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="bg-[#EAF4EE] text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
                        {pet.species}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell text-sm font-bold text-emerald-700 tabular-nums">
                      {formatRupiah(pet.price)}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          pet.stock === 0
                            ? "bg-rose-50 text-rose-600"
                            : "bg-[#EAF4EE] text-emerald-800"
                        }`}
                      >
                        {pet.stock === 0 ? "Habis" : `${pet.stock} ekor`}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-sm text-[#4B6155]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <FiStar className="text-amber-400 fill-amber-400 text-xs" />
                        {pet.avg_rating || "-"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/seller/hewan/edit/${pet.pet_id}`}
                          className="p-2 text-emerald-700 hover:bg-[#EAF4EE] rounded-xl transition-colors"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(pet.pet_id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                          title="Hapus"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
