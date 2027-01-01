import { petService } from "./api";

const PET_API_URL =
  import.meta.env.VITE_PET_API_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000/api/pets.php";

const isLocalhostHost = () => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
};

// Hanya coba panggil PHP API jika sedang di lokal atau URL API bukan localhost
const shouldTryPhpApi = () => {
  const apiIsLocal =
    PET_API_URL.includes("localhost") || PET_API_URL.includes("127.0.0.1");
  return isLocalhostHost() || !apiIsLocal;
};

// Samakan format field Supabase (pets_view) dengan format API PHP lama
function normalizePet(pet) {
  return {
    ...pet,
    id: pet.id ?? pet.pet_id,
    pet_id: pet.pet_id ?? pet.id,
    name: pet.name ?? pet.pet_name,
    pet_name: pet.pet_name ?? pet.name,
    category: pet.category ?? pet.species,
    species: pet.species ?? pet.category,
    price: Number(pet.price) || 0,
  };
}

async function fetchFromSupabase({
  category = "",
  keyword = "",
  sortBy = "newest",
  maxPrice = 1000000,
} = {}) {
  const res = await petService.getAll({
    species:
      category && category.toLowerCase() !== "semua"
        ? category.toLowerCase()
        : undefined,
    search: keyword.trim() || undefined,
    max_price: maxPrice < 1000000 ? Number(maxPrice) : undefined,
    sort: sortBy === "newest" ? undefined : sortBy,
  });

  return (res.data || []).map(normalizePet);
}

/**
 * Mengambil katalog hewan melalui REST API PHP (lokal)
 * atau otomatis fallback ke Supabase (production / saat PHP mati).
 */
export async function fetchPetCatalog(
  {
    category = "",
    keyword = "",
    sortBy = "newest",
    maxPrice = 1000000,
  } = {},
  onStateChange
) {
  onStateChange?.({
    status: "loading",
    data: [],
    meta: null,
    message: "Memuat daftar hewan peliharaan...",
  });

  try {
    let items = [];
    let usedPhpApi = false;

    if (shouldTryPhpApi()) {
      try {
        const params = new URLSearchParams();
        if (category && category.toLowerCase() !== "semua") {
          params.set("category", category.toLowerCase());
        }
        if (keyword.trim()) {
          params.set("keyword", keyword.trim());
        }

        const apiUrl = PET_API_URL.endsWith(".php")
          ? `${PET_API_URL}?${params.toString()}`
          : `${PET_API_URL.replace(/\/$/, "")}/pets.php?${params.toString()}`;

        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

        const result = await response.json();
        if (result.status !== "success") {
          throw new Error(result.message || "Gagal mengambil katalog.");
        }

        items = (result.data || []).map(normalizePet);
        usedPhpApi = true;
      } catch (phpError) {
        console.warn(
          "PHP API tidak tersedia, fallback ke Supabase:",
          phpError.message
        );
      }
    }

    if (!usedPhpApi) {
      items = await fetchFromSupabase({ category, keyword, sortBy, maxPrice });
    }

    // Filter harga maksimal & pengurutan
    items = items.filter((pet) => Number(pet.price) <= Number(maxPrice));

    if (sortBy === "price_asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      items.sort((a, b) => b.price - a.price);
    }

    if (items.length === 0) {
      onStateChange?.({
        status: "empty",
        data: [],
        meta: { total: 0 },
        message: "Hewan yang kamu cari belum tersedia.",
      });
      return [];
    }

    onStateChange?.({
      status: "success",
      data: items,
      meta: { total: items.length },
      message: "",
    });
    return items;
  } catch (error) {
    console.error("Gagal mengambil katalog hewan:", error);
    onStateChange?.({
      status: "error",
      data: [],
      meta: null,
      message: error.message || "Gagal mengambil data katalog.",
    });
    return [];
  }
}

/**
 * Mengambil detail hewan berdasarkan ID.
 */
export async function fetchPetById(id) {
  if (shouldTryPhpApi()) {
    try {
      const apiUrl = PET_API_URL.endsWith(".php")
        ? PET_API_URL
        : `${PET_API_URL.replace(/\/$/, "")}/pets.php`;

      const response = await fetch(apiUrl);
      if (response.ok) {
        const result = await response.json();
        if (result.status === "success") {
          const found = (result.data || []).find(
            (pet) => Number(pet.id) === Number(id)
          );
          if (found) return normalizePet(found);
        }
      }
    } catch {
      // Lanjut fallback ke Supabase
    }
  }

  const res = await petService.getById(id);
  return res.data ? normalizePet(res.data) : null;
}