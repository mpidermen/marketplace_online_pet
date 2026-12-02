import { useState, useEffect } from "react";
import { adminService } from "../../services/api";
import { LoadingSpinner } from "../../components/common/UIComponents";
import { FiSearch, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Semua");
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { is_active: true };
      if (search) params.search = search;
      if (roleFilter !== "Semua") params.role = roleFilter;
      const res = await adminService.getUsers(params);
      setUsers(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      toast.error("Gagal memuat user.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await adminService.updateUser(id, { role: newRole });
      toast.success("Role user diperbarui!");
      fetchUsers();
    } catch (err) {
      toast.error("Gagal mengubah role.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin nonaktifkan user ini?")) return;
    try {
      await adminService.deleteUser(id);
      toast.success("User berhasil dinonaktifkan!");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus user.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D]">
          Kelola User
        </h1>
        <p className="text-[#607569] text-sm mt-1 tabular-nums">{total} user terdaftar aktif</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B82]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DCE6DF] focus:border-emerald-500 focus:outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Cari
          </button>
        </form>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["Semua", "buyer", "seller", "admin"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold capitalize transition-all flex-shrink-0 ${
                roleFilter === r
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white border border-[#DCE6DF] text-[#4B6155] hover:bg-[#EAF4EE]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[11px] font-bold text-[#607569] uppercase tracking-wider border-b border-[#EFF4F0] bg-[#FAFBF9]">
                  <th className="text-left px-5 py-3.5">User</th>
                  <th className="text-left px-5 py-3.5 hidden md:table-cell">Email</th>
                  <th className="text-left px-5 py-3.5 hidden sm:table-cell">No. HP</th>
                  <th className="text-left px-5 py-3.5">Role</th>
                  <th className="text-left px-5 py-3.5 hidden lg:table-cell">Status</th>
                  <th className="text-right px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F0]">
                {users.map((u) => (
                  <tr key={u.user_id} className="hover:bg-[#F8FAF8] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#EAF4EE] flex items-center justify-center text-sm font-bold text-emerald-800 flex-shrink-0 overflow-hidden">
                          {u.avatar_url ? (
                            <img
                              src={u.avatar_url}
                              alt={u.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            u.name?.charAt(0).toUpperCase() || "U"
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#18221D] truncate">{u.name}</p>
                          <p className="text-xs text-[#607569] md:hidden truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell text-sm text-[#4B6155]">
                      {u.email}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell text-sm text-[#4B6155]">
                      {u.phone || "-"}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.user_id, e.target.value)}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[#DCE6DF] bg-[#FAFBF9] text-[#18221D] focus:outline-none focus:border-emerald-500"
                      >
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          u.is_active
                            ? "bg-[#EAF4EE] text-emerald-800"
                            : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {u.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleDelete(u.user_id)}
                          title="Nonaktifkan User"
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-12 text-[#7B8B82]">
                <p className="text-3xl mb-2">👤</p>
                <p className="text-sm font-medium">Tidak ada user ditemukan.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
