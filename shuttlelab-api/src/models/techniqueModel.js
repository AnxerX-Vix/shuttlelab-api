import { supabase } from '../config/supabaseClient.js';

export const findAllTechniques = async ({ difficulty, category } = {}) => {
  // Ambil seluruh materi teknik diurutkan berdasarkan ID
  let query = supabase
    .from('techniques')
    .select('*')
    .order('id', { ascending: true });

  // Saring teknik berdasarkan tingkat kesulitan jika dipilih
  if (difficulty) {
    query = query.eq('difficulty', difficulty);
  }

  // Saring teknik berdasarkan kategori pukulan atau footwork
  if (category) {
    query = query.ilike('category', `%${category}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const findTechniqueById = async (id) => {
  // Ambil satu data teknik lengkap beserta array langkahnya
  const { data, error } = await supabase
    .from('techniques')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const insertTechnique = async (techniqueData) => {
  // Tambahkan materi teknik baru ke tabel techniques
  const { data, error } = await supabase
    .from('techniques')
    .insert([techniqueData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateTechniqueById = async (id, techniqueData) => {
  // Perbarui isi materi teknik berdasarkan ID target
  const { data, error } = await supabase
    .from('techniques')
    .update(techniqueData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteTechniqueById = async (id) => {
  // Hapus materi teknik dari database berdasarkan ID
  const { data, error } = await supabase
    .from('techniques')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return data;
};
