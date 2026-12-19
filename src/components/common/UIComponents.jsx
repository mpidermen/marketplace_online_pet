import { FiStar, FiShoppingCart, FiZap, FiCamera, FiImage, FiCheckCircle, FiClock, FiTruck, FiXCircle, FiPackage } from "react-icons/fi";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { uploadService } from "../../services/api";
import toast from "react-hot-toast";

export const FALLBACK_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23eef4f0'/><text x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' font-size='56'>🐾</text><text x='50%25' y='64%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='16' fill='%235a7465'>Foto tidak tersedia</text></svg>";

// ==================== PET CARD ====================

export function PetCard({ pet }) {
  const { addToCart, buyNow, user } = useAuth();
  const navigate = useNavigate();

  // Menyesuaikan data API PHP dan data Supabase lama
  const petId = pet.id ?? pet.pet_id;
  const petName = pet.name ?? pet.pet_name;
  const species = pet.category ?? pet.species;
  const ageMonth = pet.age_months ?? pet.age_month;
  const imageUrl = pet.image_url;
  const stock = pet.stock;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Login dulu untuk beli!");
      return;
    }

    addToCart({
      type: "pet",
      id: petId,
      name: petName,
      price: pet.price,
      image: imageUrl,
      stock,
    });

    toast.success(`${petName} ditambahkan ke keranjang!`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Login dulu untuk beli!");
      return;
    }

    buyNow({
      type: "pet",
      id: petId,
      name: petName,
      price: pet.price,
      image: imageUrl,
      stock,
    });

    navigate("/checkout");
  };

  const ratingVal = Number(pet.rating ?? pet.avg_rating ?? 0);
  const soldVal = Number(pet.sold ?? pet.review_count ?? 0);

  return (
    <Link
      to={`/hewan/${petId}`}
      className="group bg-white rounded-2xl overflow-hidden border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.06)] hover:shadow-[0_14px_30px_-10px_rgba(6,78,59,0.14)] hover:border-emerald-200 transition-all duration-300 hover:-translate-y-1 flex flex-col"
    >
      <div className="relative overflow-hidden aspect-[4/3] bg-[#EFF4F0]">
        <img
          src={imageUrl || FALLBACK_IMG}
          alt={petName || "Hewan peliharaan"}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />

        <div className="absolute inset-x-0 top-0 p-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center bg-white/92 backdrop-blur-md text-emerald-800 text-[11px] px-2.5 py-1 rounded-full font-semibold shadow-sm border border-emerald-950/5">
            {species}
          </span>

          {pet.gender && (
            <span className="inline-flex items-center bg-emerald-950/65 backdrop-blur-md text-white text-[11px] px-2.5 py-1 rounded-full font-medium">
              {pet.gender}
            </span>
          )}
        </div>

        {stock === 0 && (
          <div className="absolute inset-0 bg-emerald-950/55 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white text-red-600 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md tracking-wide uppercase">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-xs font-medium text-[#607569] truncate">
            {pet.breed || species}
          </p>

          <span className="text-[11px] font-medium text-[#607569] bg-[#F2F6F3] px-2 py-0.5 rounded-md flex-shrink-0">
            {ageMonth ?? "-"} bln
          </span>
        </div>

        <h3 className="font-display font-bold text-[#18221D] text-sm sm:text-[15px] leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors flex-1">
          {petName}
        </h3>

        <div className="flex items-center justify-between gap-2 mt-2.5">
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-400 fill-amber-400 text-xs flex-shrink-0" />

            <span className="text-xs font-semibold text-[#314139] tabular-nums">
              {ratingVal > 0 ? ratingVal : "Baru"}
            </span>

            {soldVal > 0 && (
              <span className="text-xs text-[#7B8B82] tabular-nums">
                ({soldVal})
              </span>
            )}
          </div>

          {pet.seller_name && (
            <span className="text-[11px] text-[#7B8B82] truncate max-w-[100px]">
              {pet.seller_name}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-[#EFF4F0]">
          <p className="font-display font-extrabold text-emerald-700 text-sm sm:text-base tabular-nums truncate">
            {formatRupiah(pet.price)}
          </p>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={stock === 0}
              title="Beli Sekarang"
              className="p-2 bg-amber-50 hover:bg-amber-500 text-amber-600 hover:text-white rounded-xl border border-amber-200/70 hover:border-amber-500 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiZap className="text-sm" />
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={stock === 0}
              title="Tambah ke Keranjang"
              className="p-2 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-xl border border-emerald-200/80 hover:border-emerald-600 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiShoppingCart className="text-sm" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}


// ==================== PRODUCT CARD ====================
export function ProductCard({ product }) {
  const { addToCart, buyNow, user } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Login dulu untuk beli!");
      return;
    }
    addToCart({
      type: "product",
      id: product.product_id,
      name: product.product_name,
      price: product.price,
      image: product.image_url,
      stock: product.stock,
    });
    toast.success(`${product.product_name} ditambahkan!`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Login dulu untuk beli!");
      return;
    }
    buyNow({
      type: "product",
      id: product.product_id,
      name: product.product_name,
      price: product.price,
      image: product.image_url,
      stock: product.stock,
    });
    navigate("/checkout");
  };

  const ratingVal = Number(product.rating ?? product.avg_rating ?? 0);
  const soldVal = Number(product.sold ?? product.review_count ?? 0);
  const catLabel = product.category_name || product.category || "Perlengkapan";

  return (
    <Link
      to={`/produk/${product.product_id}`}
      className="group bg-white rounded-2xl overflow-hidden border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.06)] hover:shadow-[0_14px_30px_-10px_rgba(6,78,59,0.14)] hover:border-emerald-200 transition-all duration-300 hover:-translate-y-1 flex flex-col"
    >
      <div className="relative overflow-hidden aspect-[4/3] bg-[#EFF4F0]">
        <img
          src={product.image_url || FALLBACK_IMG}
          alt={product.product_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
        <div className="absolute top-2.5 left-2.5">
          <span className="inline-flex items-center gap-1 bg-white/92 backdrop-blur-md text-amber-800 text-[11px] px-2.5 py-1 rounded-full font-semibold shadow-sm border border-amber-900/10">
            {product.category_icon && <span>{product.category_icon}</span>}
            {catLabel}
          </span>
        </div>
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-emerald-950/55 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white text-red-600 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md tracking-wide uppercase">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-[#18221D] text-sm sm:text-[15px] leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors flex-1">
          {product.product_name}
        </h3>

        <div className="flex items-center justify-between gap-2 mt-2.5">
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-400 fill-amber-400 text-xs flex-shrink-0" />
            <span className="text-xs font-semibold text-[#314139] tabular-nums">
              {ratingVal > 0 ? ratingVal : "Baru"}
            </span>
            {soldVal > 0 && (
              <span className="text-xs text-[#7B8B82] tabular-nums">({soldVal})</span>
            )}
          </div>
          {product.seller_name && (
            <span className="text-[11px] text-[#7B8B82] truncate max-w-[100px]">
              {product.seller_name}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-[#EFF4F0]">
          <p className="font-display font-extrabold text-emerald-700 text-sm sm:text-base tabular-nums truncate">
            {formatRupiah(product.price)}
          </p>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              title="Beli Sekarang"
              className="p-2 bg-amber-50 hover:bg-amber-500 text-amber-600 hover:text-white rounded-xl border border-amber-200/70 hover:border-amber-500 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiZap className="text-sm" />
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              title="Tambah ke Keranjang"
              className="p-2 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-xl border border-emerald-200/80 hover:border-emerald-600 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiShoppingCart className="text-sm" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ==================== STATUS BADGE ====================
export function StatusBadge({ status }) {
  const map = {
    pending: {
      label: "Menunggu",
      cls: "bg-amber-50 text-amber-700 border-amber-200/80",
      dot: "bg-amber-500",
      Icon: FiClock,
    },
    processing: {
      label: "Diproses",
      cls: "bg-sky-50 text-sky-700 border-sky-200/80",
      dot: "bg-sky-500",
      Icon: FiPackage,
    },
    shipped: {
      label: "Dikirim",
      cls: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
      dot: "bg-indigo-500",
      Icon: FiTruck,
    },
    delivered: {
      label: "Selesai",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      dot: "bg-emerald-500",
      Icon: FiCheckCircle,
    },
    cancelled: {
      label: "Dibatalkan",
      cls: "bg-rose-50 text-rose-700 border-rose-200/80",
      dot: "bg-rose-500",
      Icon: FiXCircle,
    },
  };
  const { label, cls, dot } = map[status] || {
    label: status,
    cls: "bg-gray-100 text-gray-700 border-gray-200",
    dot: "bg-gray-400",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

// ==================== LOADING ====================
export function LoadingSpinner({ label = "Memuat data..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="relative w-11 h-11">
        <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-600 animate-spin" />
      </div>
      {label && <p className="text-xs font-medium text-[#607569]">{label}</p>}
    </div>
  );
}

// ==================== EMPTY STATE ====================
export function EmptyState({ icon = "🐾", title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white rounded-3xl border border-[#E5ECE7] shadow-[0_2px_12px_-4px_rgba(6,78,59,0.05)]">
      <div className="w-20 h-20 rounded-2xl bg-[#EFF5F1] border border-emerald-950/5 flex items-center justify-center text-4xl mb-4">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold text-[#18221D] mb-1.5">{title}</h3>
      <p className="text-[#607569] text-sm max-w-sm mb-6 leading-relaxed">{desc}</p>
      {action}
    </div>
  );
}

// ==================== IMAGE UPLOAD FIELD ====================
export function ImageUploadField({ value, onChange, shape = "square", label = "Pilih Foto" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 5MB.");
      return;
    }

    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      onChange(res.data.url);
      toast.success("Foto berhasil diupload!");
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal mengupload foto.";
      toast.error(msg);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const isCircle = shape === "circle";
  const boxCls = isCircle ? "w-24 h-24 rounded-2xl" : "w-32 h-32 rounded-2xl";

  return (
    <div className={isCircle ? "" : "space-y-2"}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
      <div className="flex flex-wrap items-center gap-4">
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className={`relative ${boxCls} overflow-hidden border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-[#F4F8F5] flex-shrink-0 flex items-center justify-center cursor-pointer transition-colors group`}
        >
          {value ? (
            <img
              src={value}
              alt="preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMG;
              }}
            />
          ) : (
            <FiImage className="text-emerald-300 group-hover:text-emerald-500 text-2xl transition-colors" />
          )}
          {uploading && (
            <div className="absolute inset-0 bg-emerald-950/50 backdrop-blur-[1px] flex items-center justify-center">
              <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-600 text-emerald-700 hover:text-white font-semibold text-sm transition-all disabled:opacity-50"
          >
            <FiCamera /> {uploading ? "Mengupload..." : label}
          </button>
          <p className="text-xs text-[#7B8B82]">JPG, PNG, WEBP, atau GIF · maks 5MB</p>
        </div>
      </div>
    </div>
  );
}

// ==================== UTILS ====================
export function formatRupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}
