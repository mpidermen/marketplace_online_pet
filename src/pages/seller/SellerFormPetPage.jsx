import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { petService } from "../../services/api";
import { ImageUploadField, LoadingSpinner } from "../../components/common/UIComponents";
import { FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";

const Field = ({ label, children }) => (
  <div>
    <label className="block text-xs font-bold uppercase tracking-wider text-[#4B6155] mb-1.5">
      {label}
    </label>
    {children}
  </div>
);

export default function SellerFormPetPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  const [form, setForm] = useState({
    pet_name: "",
    species: "Kucing",
    breed: "",
    age_month: "",
    gender: "Jantan",
    price: "",
    stock: "",
    image_url: "",
    description: "",
  });

  useEffect(() => {
    if (!isEdit) return;
    const fetchPet = async () => {
      try {
        const res = await petService.getById(id);
        const p = res.data;
        setForm({
          pet_name: p.pet_name,
          species: p.species,
          breed: p.breed || "",
          age_month: p.age_month,
          gender: p.gender,
          price: p.price,
          stock: p.stock,
          image_url: p.image_url || "",
          description: p.description || "",
        });
      } catch (err) {
        toast.error("Gagal memuat data hewan.");
      } finally {
        setFetchLoading(false);
      }
    };
    fetchPet();
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await petService.update(id, form);
        toast.success("Hewan berhasil diperbarui!");
      } else {
        await petService.create(form);
        toast.success("Hewan berhasil ditambahkan!");
      }
      navigate("/seller/hewan");
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menyimpan hewan.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full px-4 py-3 rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm transition-all";

  if (fetchLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2.5 bg-white border border-[#E5ECE7] hover:bg-[#EAF4EE] rounded-2xl transition-colors text-[#314139]"
        >
          <FiArrowLeft />
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#18221D]">
            {isEdit ? "Edit Hewan" : "Tambah Hewan Baru"}
          </h1>
          <p className="text-[#607569] text-sm">
            Lengkapi informasi hewan peliharaan dengan jelas dan akurat
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)] p-6 sm:p-7 space-y-5"
      >
        <Field label="Foto Hewan">
          <ImageUploadField
            value={form.image_url}
            onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
            label="Pilih dari Galeri"
          />
        </Field>

        <Field label="Nama Hewan">
          <input
            value={form.pet_name}
            onChange={(e) => setForm((p) => ({ ...p, pet_name: e.target.value }))}
            required
            placeholder="Contoh: Kucing Persia Putih"
            className={inputCls}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Spesies">
            <select
              value={form.species}
              onChange={(e) => setForm((p) => ({ ...p, species: e.target.value }))}
              className={`${inputCls} bg-white`}
            >
              {["Kucing", "Anjing", "Burung", "Ikan", "Hamster", "Kelinci", "Reptil", "Lainnya"].map(
                (s) => (
                  <option key={s}>{s}</option>
                )
              )}
            </select>
          </Field>
          <Field label="Ras / Breed">
            <input
              value={form.breed}
              onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
              placeholder="Contoh: Persia"
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Umur (bulan)">
            <input
              type="number"
              min="0"
              value={form.age_month}
              onChange={(e) => setForm((p) => ({ ...p, age_month: e.target.value }))}
              required
              placeholder="3"
              className={inputCls}
            />
          </Field>
          <Field label="Jenis Kelamin">
            <select
              value={form.gender}
              onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
              className={`${inputCls} bg-white`}
            >
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Harga (Rp)">
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              required
              placeholder="1500000"
              className={inputCls}
            />
          </Field>
          <Field label="Stok">
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
              required
              placeholder="1"
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="Deskripsi">
          <textarea
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={4}
            placeholder="Jelaskan kondisi hewan, vaksinasi, kebiasaan makan, dll..."
            className={`${inputCls} resize-none`}
          />
        </Field>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-3.5 rounded-2xl border border-[#DCE6DF] text-[#4B6155] font-semibold text-sm hover:bg-[#F4F8F5] transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                Menyimpan...
              </>
            ) : isEdit ? (
              "Perbarui Hewan"
            ) : (
              "Tambah Hewan"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
