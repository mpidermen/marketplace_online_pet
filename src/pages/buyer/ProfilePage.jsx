import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/api";
import { ImageUploadField } from "../../components/common/UIComponents";
import { FiUser, FiMail, FiPhone, FiEdit2, FiCheck, FiMapPin, FiLock, FiCalendar, FiX } from "react-icons/fi";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    avatar_url: user?.avatar_url || "",
    address: user?.address || "",
    city: user?.city || "",
    postal_code: user?.postal_code || "",
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ password: "", new_password: "", confirm_password: "" });

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await userService.updateProfile(form);
      updateUser(res.data);
      toast.success("Profil berhasil diperbarui!");
      setEditing(false);
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal memperbarui profil.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwForm.password || !pwForm.new_password || !pwForm.confirm_password) {
      toast.error("Semua kolom password wajib diisi.");
      return;
    }
    if (pwForm.new_password.length < 6) {
      toast.error("Password baru minimal 6 karakter.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error("Konfirmasi password baru tidak cocok.");
      return;
    }
    setPwLoading(true);
    try {
      await userService.updateProfile({
        password: pwForm.password,
        new_password: pwForm.new_password,
      });
      toast.success("Password berhasil diubah!");
      setPwForm({ password: "", new_password: "", confirm_password: "" });
      setChangingPassword(false);
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal mengubah password.";
      toast.error(msg);
    } finally {
      setPwLoading(false);
    }
  };

  const inputCls =
    "w-full px-4 py-3 rounded-2xl bg-[#FAFBF9] border border-emerald-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm font-medium transition-all";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18221D] flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center">
            <FiUser className="text-lg" />
          </span>
          Profil Akun
        </h1>
        <p className="text-sm text-[#607569] mt-1">
          Kelola informasi pribadi, alamat pengiriman, dan keamanan akun Anda.
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_4px_20px_-6px_rgba(6,78,59,0.08)] overflow-hidden">
        <div className="bg-gradient-to-r from-[#0F241D] via-[#174032] to-emerald-700 h-32 relative" />
        <div className="px-6 sm:px-8 pb-8 -mt-14 relative">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div className="relative">
              <div className="w-24 h-24 rounded-3xl border-4 border-white shadow-lg bg-[#EAF4EE] flex items-center justify-center text-4xl overflow-hidden">
                {(editing ? form.avatar_url : user?.avatar_url) ? (
                  <img
                    src={editing ? form.avatar_url : user.avatar_url}
                    alt={user?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display font-extrabold text-emerald-800 text-3xl">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "🐾"}
                  </span>
                )}
              </div>
              <span className="absolute -bottom-1 -right-2 bg-emerald-600 text-white text-[11px] px-2.5 py-0.5 rounded-full capitalize font-bold shadow-xs border-2 border-white">
                {user?.role}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-semibold border border-[#DCE6DF] text-[#4B6155] hover:bg-[#F4F8F5] transition-colors"
                >
                  <FiX /> Batal
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (editing) {
                    handleSave();
                  } else {
                    setForm({
                      name: user?.name || "",
                      phone: user?.phone || "",
                      avatar_url: user?.avatar_url || "",
                      address: user?.address || "",
                      city: user?.city || "",
                      postal_code: user?.postal_code || "",
                    });
                    setEditing(true);
                  }
                }}
                disabled={loading}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                  editing
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                    : "border border-[#DCE6DF] bg-white text-[#314139] hover:border-emerald-400 hover:text-emerald-800"
                }`}
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : editing ? (
                  <>
                    <FiCheck /> Simpan Perubahan
                  </>
                ) : (
                  <>
                    <FiEdit2 /> Edit Profil
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  Nama
                </label>
                {editing ? (
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl">
                    <FiUser className="text-emerald-600 flex-shrink-0" />
                    <p className="text-[#18221D] font-semibold text-sm">{user?.name}</p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  No. HP
                </label>
                {editing ? (
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className={inputCls}
                  />
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl">
                    <FiPhone className="text-emerald-600 flex-shrink-0" />
                    <p className="text-[#314139] text-sm">{user?.phone || "-"}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  Email
                </label>
                <div className="flex items-center gap-3 px-4 py-3 bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl">
                  <FiMail className="text-[#7B8B82] flex-shrink-0" />
                  <p className="text-[#4B6155] text-sm truncate">{user?.email}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  Bergabung Sejak
                </label>
                <div className="flex items-center gap-3 px-4 py-3 bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl">
                  <FiCalendar className="text-[#7B8B82] flex-shrink-0" />
                  <p className="text-[#4B6155] text-sm">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : "-"}
                  </p>
                </div>
              </div>
            </div>

            {editing && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-2">
                  Foto Profil
                </label>
                <ImageUploadField
                  value={form.avatar_url}
                  onChange={(url) => setForm((p) => ({ ...p, avatar_url: url }))}
                  shape="circle"
                  label="Pilih dari Galeri"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                Alamat Pengiriman
              </label>
              {editing ? (
                <div className="space-y-2.5">
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    rows={2}
                    placeholder="Nama jalan, nomor rumah, RT/RW..."
                    className={`${inputCls} resize-none`}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      placeholder="Kota"
                      className={inputCls}
                    />
                    <input
                      value={form.postal_code}
                      onChange={(e) => setForm((p) => ({ ...p, postal_code: e.target.value }))}
                      placeholder="Kode Pos"
                      className={inputCls}
                    />
                  </div>
                  <p className="text-xs text-[#7B8B82]">
                    Alamat ini akan otomatis terisi setiap Anda melakukan checkout.
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-3 px-4 py-3 bg-[#F8FAF8] border border-[#EFF4F0] rounded-2xl">
                  <FiMapPin className="text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p className="text-[#314139] text-sm">
                    {user?.address
                      ? `${user.address}${user.city ? `, ${user.city}` : ""}${
                          user.postal_code ? ` ${user.postal_code}` : ""
                        }`
                      : "Belum diisi"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Security */}
      <div className="mt-6 bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF4EE] text-emerald-700 flex items-center justify-center flex-shrink-0">
              <FiLock />
            </div>
            <div>
              <p className="font-display text-base font-bold text-[#18221D]">Keamanan Akun</p>
              <p className="text-xs text-[#607569] mt-0.5">
                Perbarui password akun secara berkala untuk menjaga keamanan.
              </p>
            </div>
          </div>
          {!changingPassword && (
            <button
              type="button"
              onClick={() => setChangingPassword(true)}
              className="px-4 py-2.5 rounded-2xl text-sm font-semibold border border-[#DCE6DF] text-[#314139] hover:border-emerald-400 hover:text-emerald-800 transition-colors"
            >
              Ubah Password
            </button>
          )}
        </div>

        {changingPassword && (
          <div className="mt-6 pt-5 border-t border-[#EFF4F0] space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                Password Lama
              </label>
              <input
                type="password"
                value={pwForm.password}
                onChange={(e) => setPwForm((p) => ({ ...p, password: e.target.value }))}
                className={inputCls}
                placeholder="Masukkan password lama"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  Password Baru
                </label>
                <input
                  type="password"
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm((p) => ({ ...p, new_password: e.target.value }))}
                  className={inputCls}
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#607569] mb-1.5">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={pwForm.confirm_password}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, confirm_password: e.target.value }))
                  }
                  className={inputCls}
                  placeholder="Ulangi password baru"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={pwLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
              >
                {pwLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FiCheck /> Simpan Password
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setChangingPassword(false);
                  setPwForm({ password: "", new_password: "", confirm_password: "" });
                }}
                disabled={pwLoading}
                className="px-5 py-2.5 rounded-2xl text-sm font-semibold border border-[#DCE6DF] text-[#4B6155] hover:bg-[#F4F8F5] transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
