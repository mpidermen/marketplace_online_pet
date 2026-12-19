
const PET_API_URL =
  import.meta.env.VITE_PET_API_URL ||
  "http://localhost:8000/api/pets.php";

/**
 * Mengambil katalog hewan melalui REST API PHP.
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
    const params = new URLSearchParams();

    if (category && category.toLowerCase() !== "semua") {
      params.set("category", category.toLowerCase());
    }

    if (keyword.trim()) {
      params.set("keyword", keyword.trim());
    }

    const response = await fetch(
      `${PET_API_URL}?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const result = await response.json();

    if (result.status !== "success") {
      throw new Error(result.message || "Gagal mengambil katalog.");
    }

    let items = result.data || [];

    // Filter harga maksimal
    items = items.filter(
      (pet) => Number(pet.price) <= Number(maxPrice)
    );

    // Pengurutan harga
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
      message: error.message || "Gagal mengambil data API.",
    });

    return [];
  }
}

/**
 * Mengambil detail hewan berdasarkan ID.
 * Sementara menggunakan data dari endpoint katalog.
 */
export async function fetchPetById(id) {
  const response = await fetch(PET_API_URL);

  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }

  const result = await response.json();

  if (result.status !== "success") {
    throw new Error(result.message || "Gagal mengambil data hewan.");
  }

  return (
    result.data.find((pet) => Number(pet.id) === Number(id)) || null
  );
}
