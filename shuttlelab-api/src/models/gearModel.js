import { supabase } from '../config/supabaseClient.js';

export const findAllGears = async ({ category, search } = {}) => {
  // Join tabel gears dengan categories berdasarkan category_id
  let query = supabase
    .from('gears')
    .select('*, categories(id, name, slug)')
    .order('id', { ascending: true });

  // Filter berdasarkan ID numerik atau slug kategori memakai inner join
  if (category) {
    if (!isNaN(category)) {
      query = query.eq('category_id', Number(category));
    } else {
      query = supabase
        .from('gears')
        .select('*, categories!inner(id, name, slug)')
        .eq('categories.slug', category)
        .order('id', { ascending: true });
    }
  }

  // Filter pencarian nama produk secara case-insensitive
  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const findGearById = async (id) => {
  // Ambil satu baris data gear lengkap dengan relasi kategorinya
  const { data, error } = await supabase
    .from('gears')
    .select('*, categories(id, name, slug)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const insertGear = async (gearData) => {
  // Simpan data gear baru dan kembalikan hasil berikut kategorinya
  const { data, error } = await supabase
    .from('gears')
    .insert([gearData])
    .select('*, categories(id, name, slug)')
    .single();

  if (error) throw error;
  return data;
};

export const updateGearById = async (id, gearData) => {
  // Perbarui kolom gear target berdasarkan ID
  const { data, error } = await supabase
    .from('gears')
    .update(gearData)
    .eq('id', id)
    .select('*, categories(id, name, slug)')
    .single();

  if (error) throw error;
  return data;
};

export const deleteGearById = async (id) => {
  // Hapus permanen baris data gear berdasarkan ID
  const { data, error } = await supabase
    .from('gears')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return data;
};
