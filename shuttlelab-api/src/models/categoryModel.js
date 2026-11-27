import { supabase } from '../config/supabaseClient.js';

export const findAllCategories = async () => {
  // Ambil seluruh kategori gear untuk chip filter frontend
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('id', { ascending: true });

  if (error) throw error;
  return data;
};

export const findCategoryById = async (id) => {
  // Ambil detail satu kategori berdasarkan ID
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};
