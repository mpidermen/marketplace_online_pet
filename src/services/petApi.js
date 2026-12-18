
import { supabase } from "./supabase";

/**
 * Mengambil katalog hewan langsung dari Supabase.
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
    let query = supabase
      .from("pets_view")
      .select("*", { count: "exact" });

    // Filter jenis hewan
    if (category && category !== "semua") {
      query = query.ilike("species", category);
    }

    // Filter pencarian
    const search = keyword.trim().replace(/[%(),]/g, " ");

    if (search) {
      query = query.or(
        `pet_name.ilike.%${search}%,breed.ilike.%${search}%,description.ilike.%${search}%`
      );
    }

    // Filter harga maksimal
    if (maxPrice < 1000000) {
      query = query.lte("price", maxPrice);
    }

    // Pengurutan
    if (sortBy === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (sortBy === "price_desc") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error, count } = await query;

    if (error) throw error;

    const items = data || [];

    if (items.length === 0) {
      onStateChange?.({
        status: "empty",
        data: [],
        meta: { total: count || 0 },
        message:
          "Hewan atau ras yang kamu cari belum tersedia di katalog.",
      });

      return [];
    }

    onStateChange?.({
      status: "success",
      data: items,
      meta: { total: count || items.length },
      message: "",
    });

    return items;
  } catch (error) {
    console.error("Gagal mengambil katalog hewan:", error);

    onStateChange?.({
      status: "error",
      data: [],
      meta: null,
      message:
        error.message || "Gagal terhubung ke Supabase.",
    });

    return [];
  }
}

/**
 * Mengambil detail satu hewan berdasarkan ID.
 */
export async function fetchPetById(id) {
  const { data, error } = await supabase
    .from("pets_view")
    .select("*")
    .eq("pet_id", id)
    .maybeSingle();

  if (error) throw error;

  return data || null;
}
