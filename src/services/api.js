// ============================================================================
// Service layer Petopia -> Supabase.
// Nama service, nama fungsi, dan bentuk return ({ data, pagination, summary })
// sengaja dibuat sama dengan versi REST API lama, sehingga halaman-halaman
// frontend tidak perlu diubah. Error dilempar dengan bentuk
// err.response.data.message agar toast error di UI tetap bekerja.
// ============================================================================
import { supabase, IMAGE_BUCKET } from "./supabase";

// ─── Helper error ───────────────────────────────────────────────
const MESSAGE_MAP = [
  [/row-level security/i, "Anda tidak memiliki izin untuk melakukan aksi ini."],
  [/violates check constraint/i, "Data tidak valid. Periksa kembali isian Anda."],
  [/violates foreign key/i, "Data terkait tidak ditemukan."],
  [/duplicate key/i, "Data sudah ada."],
  [/JSON object requested/i, "Data tidak ditemukan atau Anda tidak berhak mengaksesnya."],
  [/Invalid login credentials/i, "Email atau password salah."],
  [/already registered|already been registered|user_already_exists/i, "Email sudah terdaftar."],
  [/Password should be at least/i, "Password minimal 6 karakter."],
  [/different from the old password/i, "Password baru harus berbeda dari password lama."],
  [/Failed to fetch|NetworkError|Load failed/i, "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."],
  [/Email rate limit|over_email_send_rate_limit|rate limit/i, "Terlalu banyak percobaan. Coba lagi beberapa saat lagi."],
];

function translate(message, fallback) {
  const msg = message || fallback || "Terjadi kesalahan.";
  for (const [pattern, text] of MESSAGE_MAP) {
    if (pattern.test(msg)) return text;
  }
  return msg;
}

function makeError(message, status = 400, original) {
  const err = new Error(message);
  err.response = { status, data: { message } };
  err.original = original;
  return err;
}

// Lempar error dari objek error Supabase/PostgREST
function fail(error, fallback) {
  throw makeError(translate(error?.message, fallback), error?.status || 400, error);
}

function check({ data, error, count }) {
  if (error) fail(error);
  return { data, count };
}

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  const uid = data?.session?.user?.id;
  if (!uid) throw makeError("Sesi Anda telah berakhir. Silakan login kembali.", 401);
  return uid;
}

const emptyToNull = (v) => (v === "" || v === undefined || v === null ? null : v);

// Buang karakter yang punya arti khusus di filter PostgREST / ILIKE
const cleanSearch = (s) => String(s).replace(/[%,()*\\_]/g, " ").trim();

function range(params = {}, defaultLimit = 1000) {
  const limit = Math.min(Math.max(Number(params.limit) || defaultLimit, 1), 1000);
  const page = Math.max(Number(params.page) || 1, 1);
  const from = (page - 1) * limit;
  return { from, to: from + limit - 1 };
}

function applySort(query, sort) {
  switch (sort) {
    case "price_asc":
      return query.order("price", { ascending: true });
    case "price_desc":
      return query.order("price", { ascending: false });
    case "rating":
      return query
        .order("avg_rating", { ascending: false })
        .order("review_count", { ascending: false })
        .order("created_at", { ascending: false });
    default:
      return query.order("created_at", { ascending: false });
  }
}

// ==================== AUTH ====================
async function fetchProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle();
  if (error) fail(error);
  if (!data) throw makeError("Profil pengguna tidak ditemukan.", 404);
  return data;
}

export const authService = {
  // Login: email + password -> profil. Akun nonaktif / seller belum disetujui ditolak.
  login: async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || "").trim(),
      password,
    });
    if (error) fail(error, "Login gagal");

    const profile = await fetchProfile(data.user.id).catch(async (e) => {
      await supabase.auth.signOut();
      throw e;
    });
    if (!profile.is_active) {
      await supabase.auth.signOut();
      throw makeError("Akun Anda telah dinonaktifkan. Hubungi admin.", 403);
    }
    if (profile.role === "seller" && !profile.is_verified) {
      await supabase.auth.signOut();
      throw makeError("Akun seller Anda belum disetujui admin.", 403);
    }
    return { data: { user: profile } };
  },

  // Registrasi. Seller baru tidak dibiarkan login (menunggu persetujuan admin).
  register: async ({ name, email, phone, password, role }) => {
    const safeRole = role === "seller" ? "seller" : "buyer";
    const { data, error } = await supabase.auth.signUp({
      email: String(email || "").trim(),
      password,
      options: { data: { name: String(name || "").trim(), phone: phone || "", role: safeRole } },
    });
    if (error) fail(error, "Registrasi gagal");
    if (!data.user || data.user.identities?.length === 0) {
      throw makeError("Email sudah terdaftar.", 400);
    }
    if (!data.session) {
      throw makeError("Registrasi berhasil, tetapi akun perlu dikonfirmasi lewat email. Periksa inbox Anda.", 400);
    }

    const profile = await fetchProfile(data.user.id);
    if (profile.role === "seller" && !profile.is_verified) {
      await supabase.auth.signOut();
      return { data: { user: profile, pending: true } };
    }
    return { data: { user: profile, pending: false } };
  },

  // Validasi sesi ke server + ambil profil terbaru
  me: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error?.name === "AuthRetryableFetchError") {
      throw makeError("Tidak dapat terhubung ke server.", 0, error);
    }
    if (error || !data?.user) throw makeError("Sesi tidak valid.", 401, error);
    const profile = await fetchProfile(data.user.id);
    if (!profile.is_active) throw makeError("Akun Anda telah dinonaktifkan.", 403);
    return { data: profile };
  },

  logout: () => supabase.auth.signOut(),
};

// ==================== USERS ====================
const PROFILE_FIELDS = ["name", "phone", "avatar_url", "address", "city", "postal_code"];

export const userService = {
  getProfile: async () => ({ data: await fetchProfile(await currentUserId()) }),

  // - Ganti password: kirim { password (lama), new_password }
  // - Ubah profil: kirim sebagian/semua dari name, phone, avatar_url, address, city, postal_code
  updateProfile: async (payload = {}) => {
    const uid = await currentUserId();

    if (payload.new_password) {
      if (!payload.password) throw makeError("Password lama wajib diisi.");
      if (payload.new_password.length < 6) throw makeError("Password baru minimal 6 karakter.");
      const { data: sess } = await supabase.auth.getSession();
      const email = sess?.session?.user?.email;
      const { error: authErr } = await supabase.auth.signInWithPassword({ email, password: payload.password });
      if (authErr) throw makeError("Password lama salah.", 400, authErr);
      const { error } = await supabase.auth.updateUser({ password: payload.new_password });
      if (error) fail(error, "Gagal mengubah password.");
      return { data: await fetchProfile(uid) };
    }

    const patch = {};
    for (const key of PROFILE_FIELDS) {
      if (payload[key] !== undefined) patch[key] = key === "name" ? String(payload[key]).trim() : emptyToNull(payload[key]);
    }
    if ("name" in patch && !patch.name) throw makeError("Nama tidak boleh kosong.");
    if (Object.keys(patch).length === 0) return { data: await fetchProfile(uid) };

    const res = await supabase.from("profiles").update(patch).eq("user_id", uid).select().single();
    return { data: check(res).data };
  },
};

// ==================== CATEGORIES ====================
const toUiCategory = (c) => ({ ...c, name: c.category_name, icon: c.category_icon });

export const categoryService = {
  // UI membaca kategori sebagai { category_id, name, icon } (format API lama),
  // sedangkan kolom database bernama category_name / category_icon. Keduanya disediakan.
  getAll: async () => {
    const res = await supabase.from("categories").select("*").order("category_id");
    return { data: check(res).data.map(toUiCategory) };
  },
  create: async (data) => {
    const res = await supabase
      .from("categories")
      .insert({
        category_name: data.category_name ?? data.name,
        category_icon: emptyToNull(data.category_icon ?? data.icon),
      })
      .select()
      .single();
    return { data: toUiCategory(check(res).data) };
  },
};

// ==================== PETS ====================
function petPayload(d) {
  const price = Number(d.price);
  const stock = Number(d.stock);
  const age = Number(d.age_month || 0);
  if (!String(d.pet_name || "").trim()) throw makeError("Nama hewan wajib diisi.");
  if (!Number.isFinite(price) || price < 0) throw makeError("Harga tidak valid.");
  if (!Number.isInteger(stock) || stock < 0) throw makeError("Stok harus berupa bilangan bulat 0 atau lebih.");
  if (!Number.isInteger(age) || age < 0) throw makeError("Umur (bulan) tidak valid.");
  return {
    pet_name: String(d.pet_name).trim(),
    species: d.species,
    breed: emptyToNull(d.breed),
    age_month: age,
    gender: d.gender,
    price,
    stock,
    image_url: emptyToNull(d.image_url),
    description: emptyToNull(d.description),
  };
}


async function listPets(params = {}, { sellerId } = {}) {
  let q = supabase.from("pets_search_view").select("*", { count: "exact" });

  if (sellerId) q = q.eq("seller_id", sellerId);

  if (params.search) {
    const keywords = cleanSearch(params.search)
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    for (const word of keywords) {
      q = q.ilike("search_text", `%${word}%`);
    }
  }

  if (params.species) q = q.eq("species", params.species);
  if (params.gender) q = q.eq("gender", params.gender);
  if (params.max_price) q = q.lte("price", Number(params.max_price));

  q = applySort(q, params.sort);

  const { from, to } = range(params);
  const { data, count } = check(await q.range(from, to));

  return {
    data,
    pagination: { total: count ?? data.length },
  };
}


export const petService = {
  getAll: (params) => listPets(params),
  getMyPets: async (params) => listPets(params, { sellerId: await currentUserId() }),
  getById: async (id) => {
    const res = await supabase.from("pets_view").select("*").eq("pet_id", id).maybeSingle();
    const { data } = check(res);
    if (!data) throw makeError("Hewan tidak ditemukan.", 404);
    return { data };
  },
  create: async (data) => {
    const payload = petPayload(data);
    const res = await supabase.from("pets").insert({ ...payload, seller_id: await currentUserId() }).select().single();
    return { data: check(res).data };
  },
  update: async (id, data) => {
    const res = await supabase.from("pets").update(petPayload(data)).eq("pet_id", id).select().single();
    return { data: check(res).data };
  },
  delete: async (id) => {
    const res = await supabase.from("pets").delete().eq("pet_id", id).select("pet_id");
    if (check(res).data.length === 0) throw makeError("Hewan tidak ditemukan atau Anda tidak berhak menghapusnya.", 403);
    return { data: { pet_id: id } };
  },
};

// ==================== PRODUCTS ====================
function productPayload(d) {
  const price = Number(d.price);
  const stock = Number(d.stock);
  if (!String(d.product_name || "").trim()) throw makeError("Nama produk wajib diisi.");
  if (!Number.isFinite(price) || price < 0) throw makeError("Harga tidak valid.");
  if (!Number.isInteger(stock) || stock < 0) throw makeError("Stok harus berupa bilangan bulat 0 atau lebih.");
  return {
    product_name: String(d.product_name).trim(),
    category_id: d.category_id ? Number(d.category_id) : null,
    description: emptyToNull(d.description),
    price,
    stock,
    image_url: emptyToNull(d.image_url),
  };
}


async function listProducts(params = {}, { sellerId } = {}) {
  let q = supabase.from("products_view").select("*", { count: "exact" });

  if (sellerId) q = q.eq("seller_id", sellerId);

  // Pencarian mendukung beberapa kata sekaligus
  
  if (params.search) {
    const s = cleanSearch(params.search);

    if (s) {
      const keywords = s.split(/\s+/).filter(Boolean);

      keywords.forEach((word, index) => {
        const param = `search_${index}`;

        q = q.or(
          `product_name.ilike.%${word}%,description.ilike.%${word}%`
        );
      });
    }
  }


  if (params.category_id) {
    q = q.eq("category_id", Number(params.category_id));
  }

  if (params.max_price) {
    q = q.lte("price", Number(params.max_price));
  }

  q = applySort(q, params.sort);

  const { from, to } = range(params);
  const { data, count } = check(await q.range(from, to));

  return {
    data,
    pagination: { total: count ?? data.length },
  };
}


export const productService = {
  getAll: (params) => listProducts(params),
  getMyProducts: async (params) => listProducts(params, { sellerId: await currentUserId() }),
  getById: async (id) => {
    const res = await supabase.from("products_view").select("*").eq("product_id", id).maybeSingle();
    const { data } = check(res);
    if (!data) throw makeError("Produk tidak ditemukan.", 404);
    return { data };
  },
  create: async (data) => {
    const payload = productPayload(data);
    const res = await supabase.from("products").insert({ ...payload, seller_id: await currentUserId() }).select().single();
    return { data: check(res).data };
  },
  update: async (id, data) => {
    const res = await supabase.from("products").update(productPayload(data)).eq("product_id", id).select().single();
    return { data: check(res).data };
  },
  delete: async (id) => {
    const res = await supabase.from("products").delete().eq("product_id", id).select("product_id");
    if (check(res).data.length === 0) throw makeError("Produk tidak ditemukan atau Anda tidak berhak menghapusnya.", 403);
    return { data: { product_id: id } };
  },
};

// ==================== SETTINGS ====================
export const settingsService = {
  getPublic: async () => {
    const res = await supabase.from("app_settings").select("platform_fee_percent, shipping_cost").eq("id", 1).single();
    return { data: check(res).data };
  },
};

// ==================== ORDERS ====================
// Menempelkan daftar item ke setiap pesanan (bentuk sama seperti API lama: order.items)

async function attachItems(orders) {
  if (!orders.length) return orders;

  const res = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orders.map((o) => o.order_id));

  const { data } = check(res);

  // Ambil ID hewan dan produk dari item pesanan
  const petIds = [
    ...new Set(
      data
        .filter((item) => item.item_type === "pet" && item.pet_id)
        .map((item) => item.pet_id)
    ),
  ];

  const productIds = [
    ...new Set(
      data
        .filter((item) => item.item_type === "product" && item.product_id)
        .map((item) => item.product_id)
    ),
  ];

  // Ambil foto hewan dari katalog
  let petImages = {};

  if (petIds.length > 0) {
    const { data: pets, error } = await supabase
      .from("pets_view")
      .select("pet_id, image_url")
      .in("pet_id", petIds);

    if (error) fail(error);

    petImages = Object.fromEntries(
      (pets || []).map((pet) => [pet.pet_id, pet.image_url])
    );
  }

  // Ambil foto produk dari katalog
  let productImages = {};

  if (productIds.length > 0) {
    const { data: products, error } = await supabase
      .from("products_view")
      .select("product_id, image_url")
      .in("product_id", productIds);

    if (error) fail(error);

    productImages = Object.fromEntries(
      (products || []).map((product) => [
        product.product_id,
        product.image_url,
      ])
    );
  }

  // Gabungkan nama dan foto ke setiap item pesanan
  const byOrder = {};

  for (const item of data) {
    const imageUrl =
      item.item_type === "pet"
        ? petImages[item.pet_id]
        : productImages[item.product_id];

    const completedItem = {
      ...item,
      name: item.item_name,
      image_url: item.image_url || imageUrl || null,
    };

    (byOrder[item.order_id] ||= []).push(completedItem);
  }

  return orders.map((order) => ({
    ...order,
    items: byOrder[order.order_id] || [],
  }));
}


async function listOrders(params = {}, { buyerId } = {}) {
  let q = supabase.from("orders_view").select("*", { count: "exact" });
  if (buyerId) q = q.eq("buyer_id", buyerId);
  if (params.status) q = q.eq("status", params.status);
  q = q.order("created_at", { ascending: false });
  const { from, to } = range(params, 200);
  const { data, count } = check(await q.range(from, to));
  return { data, count };
}

export const orderService = {
  create: async (data) => {
    const res = await supabase.rpc("create_order", {
      p_items: data.items,
      p_shipping_address: data.shipping_address,
      p_shipping_city: data.shipping_city,
      p_shipping_postal: data.shipping_postal || null,
      p_notes: data.notes || null,
      p_payment_method: data.payment_method || "cod",
    });
    return { data: { order_id: check(res).data } };
  },

  getMyOrders: async (params) => {
    const { data, count } = await listOrders(params, { buyerId: await currentUserId() });
    return { data: await attachItems(data), pagination: { total: count ?? data.length } };
  },

  getById: async (id) => {
    const res = await supabase.from("orders_view").select("*").eq("order_id", id).maybeSingle();
    const { data } = check(res);
    if (!data) throw makeError("Pesanan tidak ditemukan.", 404);
    const [withItems] = await attachItems([data]);
    return { data: withItems };
  },

  // orders_view untuk akun seller hanya mengembalikan pesanan yang memuat item miliknya
  getSellerOrders: async (params) => {
    const { data, count } = await listOrders(params);
    return { data: await attachItems(data), pagination: { total: count ?? data.length } };
  },

  getSellerStats: async () => {
    const res = await supabase.rpc("seller_stats");
    return { data: check(res).data };
  },

  // Dipakai seller (maju satu langkah / batal), buyer (batal saat pending) dan admin
  updateStatus: async (id, status) => {
    const res = await supabase.rpc("set_order_status", { p_order_id: id, p_status: status });
    check(res);
    return { data: { order_id: id, status } };
  },

  cancel: (id) => orderService.updateStatus(id, "cancelled"),
};

// ==================== REVIEWS ====================
async function listReviews(column, id) {
  const res = await supabase.from("reviews_view").select("*").eq(column, id).order("created_at", { ascending: false });
  const { data } = check(res);
  const total = data.length;
  const avg = total ? Math.round((data.reduce((s, r) => s + r.rating, 0) / total) * 10) / 10 : 0;
  return { data, summary: { avg_rating: avg, total } };
}

export const reviewService = {
  create: async (data) => {
    const rating = Number(data.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw makeError("Rating harus antara 1 dan 5.");
    const res = await supabase
      .from("reviews")
      .insert({
        order_id: data.order_id,
        reviewer_id: await currentUserId(),
        item_type: data.item_type,
        pet_id: data.item_type === "pet" ? data.pet_id : null,
        product_id: data.item_type === "product" ? data.product_id : null,
        rating,
        comment: emptyToNull(data.comment),
      })
      .select()
      .single();
    if (res.error?.code === "23505") throw makeError("Anda sudah mengulas item ini pada pesanan tersebut.");
    if (res.error && /row-level security/i.test(res.error.message)) {
      throw makeError("Ulasan hanya dapat diberikan untuk item pada pesanan Anda yang sudah selesai.");
    }
    return { data: check(res).data };
  },
  getByProduct: (id) => listReviews("product_id", id),
  getByPet: (id) => listReviews("pet_id", id),
  // Daftar kunci item yang sudah diulas: "order:{id}:pet:{id}" / "order:{id}:product:{id}"
  getMine: async () => {
    const res = await supabase.rpc("my_reviewed_keys");
    return { data: check(res).data || [] };
  },
};

// ==================== ADMIN ====================
async function adminList(view, params = {}) {
  const q = supabase.from(view).select("*", { count: "exact" }).order("created_at", { ascending: false });
  const { from, to } = range(params, 100);
  const { data, count } = check(await q.range(from, to));
  return { data, pagination: { total: count ?? data.length } };
}

export const adminService = {
  getStats: async () => ({ data: check(await supabase.rpc("admin_dashboard")).data }),
  getEarnings: async () => ({ data: check(await supabase.rpc("admin_earnings")).data }),

  getUsers: async (params = {}) => {
    let q = supabase.from("profiles").select("*", { count: "exact" });
    // Default hanya akun aktif (akun yang dinonaktifkan dianggap sudah "dihapus")
    q = q.eq("is_active", params.is_active === undefined ? true : String(params.is_active) === "true");
    if (params.role) q = q.eq("role", params.role);
    if (params.search) {
      const s = cleanSearch(params.search);
      if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%`);
    }
    q = q.order("created_at", { ascending: false });
    const { from, to } = range(params, 100);
    const { data, count } = check(await q.range(from, to));
    return { data, pagination: { total: count ?? data.length } };
  },

  updateUser: async (id, data) => {
    const patch = {};
    for (const key of ["role", "is_verified", "is_active"]) {
      if (data[key] !== undefined) patch[key] = data[key];
    }
    if (Object.keys(patch).length === 0) throw makeError("Tidak ada perubahan.");
    const res = await supabase.from("profiles").update(patch).eq("user_id", id).select().single();
    return { data: check(res).data };
  },

  // "Hapus" user = nonaktifkan (soft delete)
  deleteUser: async (id) => {
    const res = await supabase.from("profiles").update({ is_active: false }).eq("user_id", id).select().single();
    return { data: check(res).data };
  },

  getOrders: async (params) => {
    const { data, count } = await listOrders(params);
    return { data, pagination: { total: count ?? data.length } };
  },
  updateOrderStatus: (id, status) => orderService.updateStatus(id, status),

  getAllProducts: (params) => adminList("products_view", params),
  getAllPets: (params) => adminList("pets_view", params),

  getSettings: async () => {
    const res = await supabase.from("app_settings").select("*").eq("id", 1).single();
    return { data: check(res).data };
  },
  updateSettings: async (data) => {
    const fee = Number(data.platform_fee_percent);
    const ship = Number(data.shipping_cost);
    if (!Number.isFinite(fee) || fee < 0 || fee > 100) throw makeError("Fee harus 0–100%.");
    if (!Number.isFinite(ship) || ship < 0) throw makeError("Ongkir tidak boleh negatif.");
    const res = await supabase
      .from("app_settings")
      .update({ platform_fee_percent: fee, shipping_cost: ship })
      .eq("id", 1)
      .select()
      .single();
    return { data: check(res).data };
  },
};

// ==================== UPLOAD ====================
const EXT_BY_TYPE = { "image/jpeg": "jpg", "image/jpg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export const uploadService = {
  // Upload satu gambar ke Supabase Storage. Mengembalikan { data: { url } }.
  // File disimpan di folder milik user: {user_id}/{uuid}.{ext} (sesuai policy Storage).
  uploadImage: async (file) => {
    const ext = EXT_BY_TYPE[file.type];
    if (!ext) throw makeError("File harus berupa gambar (JPG, PNG, WEBP, GIF).");
    if (file.size > 5 * 1024 * 1024) throw makeError("Ukuran file maksimal 5MB.");

    const uid = await currentUserId();
    const path = `${uid}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
    });
    if (error) fail(error, "Gagal mengupload foto.");

    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
    return { data: { url: data.publicUrl } };
  },
};
